import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  where,
  onSnapshot,
  orderBy,
  limit,
  Timestamp,
  runTransaction,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import type { Campaign, CampaignRequest } from '../../types';

const REQUESTS = 'campaign_requests';
const CAMPAIGNS = 'campaigns';

export const campaignRequestService = {
  async hasPendingRequest(campaignId: string, applicantId: string): Promise<boolean> {
    const q = query(
      collection(db, REQUESTS),
      where('campaignId', '==', campaignId),
      where('applicantId', '==', applicantId),
      where('status', '==', 'pending'),
      limit(1)
    );
    const snap = await getDocs(q);
    return !snap.empty;
  },

  async submitRequest(input: {
    campaignId: string;
    applicantId: string;
    message: string;
    campaignName?: string;
    applicantName?: string;
  }): Promise<string> {
    const duplicate = await this.hasPendingRequest(input.campaignId, input.applicantId);
    if (duplicate) {
      throw new Error('Você já possui uma solicitação pendente nesta campanha.');
    }

    const campaignDoc = await getDoc(doc(db, CAMPAIGNS, input.campaignId));
    if (!campaignDoc.exists()) {
      throw new Error('Campanha não encontrada.');
    }

    const campaign = campaignDoc.data() as Campaign;
    if (!campaign.isPublic) {
      throw new Error('Esta campanha não aceita solicitações públicas.');
    }
    if (campaign.gmId === input.applicantId) {
      throw new Error('Você já é o mestre desta campanha.');
    }
    if (campaign.playerIds?.includes(input.applicantId)) {
      throw new Error('Você já faz parte desta campanha.');
    }

    const maxPlayers = campaign.maxPlayers ?? 4;
    const current = campaign.currentPlayersCount ?? campaign.playerIds?.length ?? 0;
    if (current >= maxPlayers) {
      throw new Error('Esta campanha está lotada.');
    }

    const docRef = await addDoc(collection(db, REQUESTS), {
      campaignId: input.campaignId,
      applicantId: input.applicantId,
      status: 'pending',
      message: input.message.trim() || 'Gostaria de entrar na mesa.',
      campaignName: input.campaignName || campaign.name,
      applicantName: input.applicantName || 'Jogador',
      createdAt: Timestamp.now(),
    } satisfies Omit<CampaignRequest, 'id'>);

    return docRef.id;
  },

  async rejectRequest(requestId: string): Promise<void> {
    await updateDoc(doc(db, REQUESTS, requestId), { status: 'rejected' });
  },

  async acceptRequest(requestId: string): Promise<void> {
    const requestRef = doc(db, REQUESTS, requestId);

    await runTransaction(db, async (tx) => {
      const requestSnap = await tx.get(requestRef);
      if (!requestSnap.exists()) {
        throw new Error('Solicitação não encontrada.');
      }

      const request = requestSnap.data() as CampaignRequest;
      if (request.status !== 'pending') {
        throw new Error('Esta solicitação já foi processada.');
      }

      const campaignRef = doc(db, CAMPAIGNS, request.campaignId);
      const campaignSnap = await tx.get(campaignRef);
      if (!campaignSnap.exists()) {
        throw new Error('Campanha não encontrada.');
      }

      const campaign = campaignSnap.data() as Campaign;
      const playerIds = [...(campaign.playerIds || [])];
      const maxPlayers = campaign.maxPlayers ?? 4;
      const currentCount = campaign.currentPlayersCount ?? playerIds.length;

      if (playerIds.includes(request.applicantId)) {
        tx.update(requestRef, { status: 'accepted' });
        return;
      }

      if (currentCount >= maxPlayers) {
        throw new Error('Não há vagas disponíveis nesta campanha.');
      }

      playerIds.push(request.applicantId);

      tx.update(campaignRef, {
        playerIds,
        currentPlayersCount: playerIds.length,
        updatedAt: Timestamp.now(),
      });
      tx.update(requestRef, { status: 'accepted' });
    });
  },

  onCampaignRequests(
    campaignId: string,
    callback: (requests: CampaignRequest[]) => void,
    status: CampaignRequest['status'] = 'pending'
  ) {
    const q = query(
      collection(db, REQUESTS),
      where('campaignId', '==', campaignId),
      where('status', '==', status),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    return onSnapshot(q, (snap) => {
      callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as CampaignRequest));
    });
  },

  onApplicantRequests(applicantId: string, callback: (requests: CampaignRequest[]) => void) {
    const q = query(
      collection(db, REQUESTS),
      where('applicantId', '==', applicantId),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as CampaignRequest));
    });
  },
};
