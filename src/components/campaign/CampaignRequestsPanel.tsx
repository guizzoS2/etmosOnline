import { useEffect, useState } from 'react';
import type { CampaignRequest } from '../../types';
import { campaignRequestService } from '../../services/firestore';
import {
  campaignNestedClass,
  campaignPrimaryBtnClass,
  campaignSecondaryBtnClass,
  campaignTitleClass,
} from './campaignClasses';

type CampaignRequestsPanelProps = {
  campaignId: string;
};

export default function CampaignRequestsPanel({ campaignId }: CampaignRequestsPanelProps) {
  const [requests, setRequests] = useState<CampaignRequest[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    return campaignRequestService.onCampaignRequests(campaignId, setRequests, 'pending');
  }, [campaignId]);

  const handleAccept = async (id: string) => {
    setBusyId(id);
    setError('');
    try {
      await campaignRequestService.acceptRequest(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao aceitar.');
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (id: string) => {
    setBusyId(id);
    setError('');
    try {
      await campaignRequestService.rejectRequest(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao recusar.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="space-y-4">
      <div>
        <h2 className={campaignTitleClass}>Solicitações de ingresso</h2>
        <p className="inter mt-1 text-sm text-gray-400">
          Pedidos feitos pelo mural. Ao aceitar, a pessoa entra na mesa se ainda houver vaga.
        </p>
      </div>

      {error ? (
        <p className="inter rounded-lg border border-red-500/40 bg-[#1A1625] px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      ) : null}

      {requests.length === 0 ? (
        <div className={campaignNestedClass}>
          <p className="inter text-sm text-gray-400">Nenhuma solicitação pendente.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {requests.map((req) => (
            <li key={req.id} className={campaignNestedClass}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="inter font-semibold text-soft-white">
                    {req.applicantName || 'Jogador'}
                  </p>
                  <p className="inter mt-1 text-sm text-gray-300">{req.message}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    disabled={busyId === req.id}
                    onClick={() => req.id && handleReject(req.id)}
                    className={campaignSecondaryBtnClass}
                  >
                    Recusar
                  </button>
                  <button
                    type="button"
                    disabled={busyId === req.id}
                    onClick={() => req.id && handleAccept(req.id)}
                    className={campaignPrimaryBtnClass}
                  >
                    {busyId === req.id ? '...' : 'Aceitar'}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
