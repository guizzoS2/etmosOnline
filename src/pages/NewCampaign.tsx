import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { campaignService, characterService, creatureService } from '../services/firestore';
import type { Campaign, Character, Creature, MagicCard } from '../types';
import { useIsMobile } from '../hooks/useIsMobile';
import AddCharacterModal from '../components/campaign/AddCharacterModal';
import CampaignChat from '../components/campaign/CampaignChat';
import CampaignHeader from '../components/campaign/CampaignHeader';
import Mesa, { GM_SEAT, type HealthKind } from '../components/campaign/Mesa';
import { buildRollSources } from '../components/campaign/rolls';
import UndoToast from '../components/UndoToast';
import StatusScreen from '../components/StatusScreen';
import { resourceMaxima } from '../components/character-sheet/utils';
import {
  campaignPrimaryBtnClass,
  campaignSecondaryBtnClass,
} from '../components/campaign/campaignClasses';
import BottomSheet from '../components/BottomSheet';
import D6Icon from '../components/icons/D6Icon';
import CampaignTabBar, { type CampaignTab } from '../components/campaign/CampaignTabBar';
import ParticlePicker from '../components/campaign/ParticlePicker';
import RollComposer from '../components/campaign/RollComposer';
import RollPopover from '../components/campaign/RollPopover';

const GM_BOARD = GM_SEAT;

export default function NewCampaign() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  /** Why the campaign cannot be shown: missing, closed to this user, or the load failed. */
  const [error, setError] = useState<'missing' | 'denied' | 'failed' | null>(null);
  const [campaignCharacters, setCampaignCharacters] = useState<Character[]>([]);
  const [allUserCharacters, setAllUserCharacters] = useState<Character[]>([]);
  /** Creatures the GM can see; the campaign's are picked out for rolling. */
  const [visibleCreatures, setVisibleCreatures] = useState<Creature[]>([]);

  /** Desktop: the column beside the boards shows the chat, the particles, or nothing. */
  const [sidePanel, setSidePanel] = useState<'chat' | 'particles' | null>('chat');
  const [showAddCharacterModal, setShowAddCharacterModal] = useState(false);
  /** Card picked in the particle panel, placed by clicking a board. */
  const [selectedCard, setSelectedCard] = useState<MagicCard | null>(null);
  const panelBeforeParticles = useRef<'chat' | null>('chat');
  /** Short notice at the bottom, with Desfazer when the action can be taken back. */
  const [toast, setToast] = useState<{
    id: number;
    message: string;
    onUndo?: () => void;
    actionLabel?: string;
  } | null>(null);
  const [addingCharacter, setAddingCharacter] = useState(false);
  /** A card just placed: its board scrolls into view and the card is outlined. */
  const [highlight, setHighlight] = useState<{ id: number; boardId: string; index: number } | null>(null);
  // Phone: tabs, the full-screen particle picker and the roll sheet.
  const [mobileTab, setMobileTab] = useState<CampaignTab>('mesa');
  const [isPickerOpen, setPickerOpen] = useState(false);
  const [isRollSheetOpen, setRollSheetOpen] = useState(false);
  const [chatCount, setChatCount] = useState<number | null>(null);
  const [seenChatCount, setSeenChatCount] = useState(0);
  /** Read out by screen readers after a card is placed or removed. */
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    if (!campaignId || !user?.id) {
      setLoading(false);
      return;
    }

    const unsubscribeCampaign = campaignService.onCampaignChange(
      campaignId,
      (campaignData) => {
        setCampaign(campaignData);
        setError(campaignData ? null : 'missing');
        setLoading(false);
      },
      (err) => {
        console.error('Error loading campaign:', err);
        setError((err as { code?: string }).code === 'permission-denied' ? 'denied' : 'failed');
        setLoading(false);
      }
    );
    const unsubscribeCharacters = characterService.onCampaignCharactersChange(
      campaignId,
      setCampaignCharacters
    );
    const unsubscribeUserCharacters = characterService.onUserCharactersChange(
      user.id,
      setAllUserCharacters
    );

    return () => {
      unsubscribeCampaign();
      unsubscribeCharacters();
      unsubscribeUserCharacters();
    };
  }, [campaignId, user?.id]);

  const userCharacters = useMemo(
    () => campaignCharacters.filter((c) => c.userId === user?.id),
    [campaignCharacters, user?.id]
  );

  const isGM = Boolean(user?.id && campaign?.gmId === user.id);

  // Only the GM rolls for creatures, so only the GM loads them.
  useEffect(() => {
    if (!isGM || !user?.id) return;
    return creatureService.onAllCreaturesChange(user.id, setVisibleCreatures);
  }, [isGM, user?.id]);

  const campaignCreatures = useMemo(() => {
    const creatureIds = campaign?.creatureIds || [];
    return visibleCreatures.filter((c) => creatureIds.includes(c.id!));
  }, [visibleCreatures, campaign?.creatureIds]);

  const rollSources = useMemo(() => {
    const npcIds = campaign?.npcIds || [];
    return buildRollSources({
      isGM,
      // An NPC sits in the campaign under the GM's account; list it once, as an NPC.
      characters: userCharacters.filter((c) => !npcIds.includes(c.id!)),
      npcs: allUserCharacters.filter((c) => npcIds.includes(c.id!)),
      creatures: campaignCreatures,
    });
  }, [isGM, userCharacters, allUserCharacters, campaignCreatures, campaign?.npcIds]);

  /** Cards on each board, keyed by character id plus the GM board. */
  const boards = useMemo(() => {
    const result: Record<string, MagicCard[]> = { [GM_BOARD]: campaign?.gmCards || [] };
    campaignCharacters.forEach((c) => {
      if (c.id) result[c.id] = c.activeCards || [];
    });
    return result;
  }, [campaign?.gmCards, campaignCharacters]);

  // Undo runs after later renders; it must read the boards as they are then.
  const boardsRef = useRef(boards);
  boardsRef.current = boards;

  /** The user's characters that are in no campaign and are not NPCs here. */
  const availableCharacters = useMemo(() => {
    const npcIds = campaign?.npcIds || [];
    return allUserCharacters.filter((c) => !c.campaignId && !npcIds.includes(c.id!));
  }, [allUserCharacters, campaign?.npcIds]);

  const saveBoard = async (boardId: string, cards: MagicCard[]) => {
    if (boardId === GM_BOARD) {
      if (campaign?.id) await campaignService.update(campaign.id, { gmCards: cards });
    } else {
      await characterService.update(boardId, { activeCards: cards });
    }
  };

  /** "do Mestre" / "de Lia": the seat a card went to or came from. */
  const ofSeat = (boardId: string) =>
    boardId === GM_BOARD
      ? 'do Mestre'
      : `de ${campaignCharacters.find((c) => c.id === boardId)?.nome ?? 'personagem'}`;

  /**
   * Writes a board; the screen already shows the change (the listener sees it locally),
   * so a failed write takes the notice back and offers to try again.
   */
  const commitBoard = (
    boardId: string,
    cards: MagicCard[],
    failure: string,
    retry: () => void = () => void commitBoard(boardId, cards, failure)
  ): Promise<void> =>
    saveBoard(boardId, cards).catch((err) => {
      console.error('Error saving board:', err);
      setHighlight(null);
      setAnnouncement(`${failure}.`);
      setToast({ id: Date.now(), message: failure, onUndo: retry, actionLabel: 'Tentar de novo' });
    });

  const handleRemoveCard = (boardId: string, cardIndex: number) => {
    const cards = [...(boards[boardId] || [])];
    if (cardIndex < 0 || cardIndex >= cards.length) return;
    const [card] = cards.splice(cardIndex, 1);
    setAnnouncement(`${card.name} removida da frente ${ofSeat(boardId)}.`);
    setToast({
      id: Date.now(),
      message: `${card.name} removida`,
      onUndo: () => {
        const now = [...(boardsRef.current[boardId] || [])];
        now.splice(Math.min(cardIndex, now.length), 0, card);
        setAnnouncement(`${card.name} voltou para a frente ${ofSeat(boardId)}.`);
        setToast(null);
        void commitBoard(boardId, now, `Não deu para devolver ${card.name}`);
      },
    });
    return commitBoard(boardId, cards, `Não deu para remover ${card.name}`, () =>
      handleRemoveCard(boardId, cardIndex)
    );
  };

  const handleDropCard = (boardId: string, card: MagicCard) => {
    const index = (boards[boardId] || []).length;
    const seat = ofSeat(boardId);
    setSelectedCard(null);
    setAnnouncement(`${card.name} colocada diante ${seat}.`);
    setHighlight({ id: Date.now(), boardId, index });
    setToast({
      id: Date.now(),
      message: `${card.name} colocada diante ${seat}`,
      onUndo: () => {
        const now = [...(boardsRef.current[boardId] || [])];
        if (now[index]?.id !== card.id) return setToast(null);
        now.splice(index, 1);
        setAnnouncement(`${card.name} tirada da frente ${seat}.`);
        setToast(null);
        void commitBoard(boardId, now, `Não deu para tirar ${card.name}`);
      },
    });
    return commitBoard(boardId, [...(boards[boardId] || []), card], `Não deu para colocar ${card.name}`, () =>
      handleDropCard(boardId, card)
    );
  };

  // Bring a just-placed card into view, then let the outline go.
  useEffect(() => {
    if (!highlight) return;
    const frame = requestAnimationFrame(() =>
      document
        .getElementById(`board-${highlight.boardId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    );
    const timer = window.setTimeout(() => setHighlight(null), 2400);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [highlight]);

  // Phone: notices float above the tab bar and the Rolar button.
  useEffect(() => {
    if (!isMobile) return;
    const root = document.documentElement;
    root.style.setProperty('--floating-stack-offset', '7.5rem');
    return () => {
      root.style.removeProperty('--floating-stack-offset');
    };
  }, [isMobile]);

  // Phone chat tab: count what arrived while another tab was open.
  const handleChatCount = useCallback((count: number) => {
    setChatCount((prev) => {
      if (prev === null) setSeenChatCount(count); // the history on arrival is not "new"
      return count;
    });
  }, []);
  const chatInView = isMobile ? mobileTab === 'chat' : sidePanel === 'chat';
  useEffect(() => {
    if (chatInView && chatCount !== null) setSeenChatCount(chatCount);
  }, [chatInView, chatCount]);
  const unreadChat = chatCount === null ? 0 : Math.max(0, chatCount - seenChatCount);

  const handleReorderCard = (boardId: string, fromIndex: number, toIndex: number) => {
    const cards = [...(boards[boardId] || [])];
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= cards.length ||
      toIndex >= cards.length
    ) {
      return;
    }
    const [moved] = cards.splice(fromIndex, 1);
    cards.splice(toIndex, 0, moved);
    return commitBoard(boardId, cards, `Não deu para mover ${moved.name}`, () =>
      handleReorderCard(boardId, fromIndex, toIndex)
    );
  };

  /**
   * One step of Estresse or Ferimentos from the table, with Desfazer. Steps on the
   * same bar while its notice is up fold into one undo, back to the first value.
   */
  const lastHealthStep = useRef<{ key: string; from: number; toastId: number } | null>(null);
  const stepHealth = (
    key: string,
    name: string,
    label: string,
    current: number,
    to: number,
    write: (value: number) => Promise<void>
  ) => {
    if (to === current) return;
    const prev = lastHealthStep.current;
    const from = prev && prev.key === key && prev.toastId === toast?.id ? prev.from : current;
    const toastId = Date.now();
    lastHealthStep.current = { key, from, toastId };
    const failure = `Não deu para mudar ${label} de ${name}`;
    const save = (value: number) =>
      write(value).catch((err) => {
        console.error('Error saving health:', err);
        lastHealthStep.current = null;
        setToast({ id: Date.now(), message: failure, onUndo: () => void save(value), actionLabel: 'Tentar de novo' });
      });
    setAnnouncement(`${name}: ${label} ${to}.`);
    setToast({
      id: toastId,
      message: `${name} · ${label}: ${from} → ${to}`,
      onUndo: () => {
        lastHealthStep.current = null;
        setToast(null);
        setAnnouncement(`${name}: ${label} ${from}.`);
        void save(from);
      },
    });
    void save(to);
  };

  const handleAdjustCharacter = (character: Character, kind: HealthKind, delta: 1 | -1) => {
    const field = kind === 'estresse' ? 'fadiga' : 'ferimentos';
    const current = character[field].current;
    const max = resourceMaxima(character);
    // Same limits as the sheet: wounds stop 4 past the maximum, stress has no cap.
    const to =
      delta < 0
        ? Math.max(0, current - 1)
        : kind === 'ferimentos' && current >= max.ferimentos + 4
          ? current
          : current + 1;
    stepHealth(
      `${character.id}:${kind}`,
      character.nome,
      kind === 'estresse' ? 'Estresse' : 'Ferimentos',
      current,
      to,
      (value) => characterService.update(character.id!, { [field]: { ...character[field], current: value } })
    );
  };

  const handleAdjustCreature = (creature: Creature, kind: HealthKind, delta: 1 | -1) => {
    if (!campaign?.id) return;
    const health = campaign.creatureHealth?.[creature.id!] ?? { estresse: 0, ferimentos: 0 };
    const current = health[kind];
    const to =
      delta < 0
        ? Math.max(0, current - 1)
        : kind === 'ferimentos' && current >= creature.limite_ferimento + 4
          ? current
          : current + 1;
    const campaignRef = campaign.id;
    stepHealth(
      `creature:${creature.id}:${kind}`,
      creature.nome,
      kind === 'estresse' ? 'Estresse' : 'Ferimentos',
      current,
      to,
      (value) =>
        campaignService.update(campaignRef, {
          creatureHealth: {
            ...(campaign.creatureHealth || {}),
            [creature.id!]: { ...health, [kind]: value },
          },
        })
    );
  };

  const handleBoardTap = (boardId: string) => {
    if (selectedCard) handleDropCard(boardId, selectedCard);
  };

  const addCharacterToCampaign = async (characterId: string) => {
    if (!characterId || !campaignId) return;
    setAddingCharacter(true);
    try {
      await characterService.update(characterId, { campaignId });
      setShowAddCharacterModal(false);
    } catch (err) {
      console.error('Error adding character to campaign:', err);
      setToast({ id: Date.now(), message: 'Não deu para adicionar o personagem. Confira a conexão e tente de novo.' });
    } finally {
      setAddingCharacter(false);
    }
  };

  const createAndAddCharacter = (name: string) => {
    if (!name) return;
    navigate(
      `/characters/new?name=${encodeURIComponent(name)}&campaignId=${campaignId}&returnTo=campaign`
    );
  };

  const handleRemoveCharacter = async (characterId: string) => {
    try {
      await characterService.update(characterId, { campaignId: '' });
    } catch (err) {
      console.error('Error removing character from campaign:', err);
      setToast({ id: Date.now(), message: 'Não deu para tirar o personagem da mesa. Tente de novo.' });
    }
  };

  if (loading) {
    return <StatusScreen tone="loading" title="Abrindo a mesa..." />;
  }
  if (error === 'failed') {
    return (
      <StatusScreen
        title="Não deu para abrir a mesa"
        message="A campanha não carregou. Confira a conexão e tente de novo."
      >
        <button
          type="button"
          onClick={() => window.location.reload()}
          className={campaignPrimaryBtnClass}
        >
          Tentar de novo
        </button>
        <Link to="/dashboard" className={campaignSecondaryBtnClass}>
          Voltar ao painel
        </Link>
      </StatusScreen>
    );
  }
  if (error === 'denied') {
    return (
      <StatusScreen
        title="Você não está nesta campanha"
        message="Só quem participa abre a mesa. Peça ao Mestre para te aceitar, ou procure uma mesa aberta no Mural."
      >
        <Link to="/mural" className={campaignPrimaryBtnClass}>
          Ver o Mural
        </Link>
        <Link to="/dashboard" className={campaignSecondaryBtnClass}>
          Voltar ao painel
        </Link>
      </StatusScreen>
    );
  }
  if (error || !campaign) {
    return (
      <StatusScreen
        title="Campanha não encontrada"
        message="O link pode estar incompleto, ou a campanha foi excluída pelo Mestre."
      >
        <Link to="/dashboard" className={campaignPrimaryBtnClass}>
          Voltar ao painel
        </Link>
        <Link to="/mural" className={campaignSecondaryBtnClass}>
          Ver o Mural
        </Link>
      </StatusScreen>
    );
  }

  const isOwner = user?.id === campaign.gmId;
  /** Boards the user may place a card on: the GM board for the GM, then their own characters. */
  const placementTargets = [
    ...(isOwner ? [{ id: GM_BOARD, title: 'Mestre' }] : []),
    ...userCharacters.map((c) => ({ id: c.id!, title: c.nome })),
  ];
  const boardProps = {
    onRemoveCard: handleRemoveCard,
    onDropCard: handleDropCard,
    onReorderCard: handleReorderCard,
    selectedCard,
    onTapBoard: handleBoardTap,
    onOpenCard: () => setToast(null),
  };
  const highlightFor = (boardId: string) => (highlight?.boardId === boardId ? highlight.index : null);
  const mesaProps = {
    characters: campaignCharacters,
    npcIds: campaign.npcIds || [],
    isOwner,
    currentUserId: user?.id,
    boards,
    board: boardProps,
    highlightFor,
    onAddCharacter: () => setShowAddCharacterModal(true),
    onRemoveCharacter: handleRemoveCharacter,
    onAdjustCharacter: handleAdjustCharacter,
    creatures: isOwner ? campaignCreatures : [],
    creatureHealth: campaign.creatureHealth,
    onAdjustCreature: isOwner ? handleAdjustCreature : undefined,
    campaignId: campaign.id,
  };

  const chatProps = {
    campaignId: campaign.id!,
    userId: user?.id,
    userName: user?.displayName || 'Anônimo',
    isGM: isOwner,
    gmId: campaign.gmId,
    campaignCharacters,
    rollSources,
  };

  const shared = (
    <>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      {toast ? (
        <UndoToast
          key={toast.id}
          message={toast.message}
          onUndo={toast.onUndo}
          actionLabel={toast.actionLabel}
          onDismiss={() => setToast(null)}
        />
      ) : null}
      {showAddCharacterModal && (
        <AddCharacterModal
          availableCharacters={availableCharacters}
          onAdd={addCharacterToCampaign}
          onCreate={createAndAddCharacter}
          onClose={() => setShowAddCharacterModal(false)}
          busy={addingCharacter}
        />
      )}
    </>
  );

  // A notice belongs to the view it was raised in: it goes when the view changes,
  // so it never sits on top of the next screen's controls.
  const goToTab = (tab: CampaignTab) => {
    if (tab !== mobileTab) setToast(null);
    setMobileTab(tab);
  };
  const openPicker = () => {
    setToast(null);
    setPickerOpen(true);
  };
  const openRollSheet = () => {
    setToast(null);
    setRollSheetOpen(true);
  };

  // Phone: one section at a time, switched from a tab bar in thumb reach.
  if (isMobile) {
    const onChat = mobileTab === 'chat';
    return (
      <div className="min-h-[100dvh] bg-[#0D0B14] font-sans text-gray-200">
        <CampaignHeader
          campaign={campaign}
          isOwner={isOwner}
          onToggleChat={() => goToTab('chat')}
          onToggleDrawer={openPicker}
        />

        <main
          className={`content-safe [--navbar-top-offset:0rem] ${
            onChat ? 'pb-[calc(env(safe-area-inset-bottom)+4.5rem)]' : 'pb-[calc(env(safe-area-inset-bottom)+9rem)]'
          }`}
        >
          {mobileTab === 'mesa' ? (
            <Mesa
              {...mesaProps}
              onPlaceHere={openPicker}
              action={
                placementTargets.length > 0 ? (
                  <button
                    type="button"
                    onClick={openPicker}
                    className="inter inline-flex min-h-11 items-center rounded-lg bg-lilac px-4 text-sm font-semibold text-deep-purple active:bg-lilac/80"
                  >
                    Colocar partícula
                  </button>
                ) : null
              }
            />
          ) : null}

          {/* Mounted on every tab so new messages are counted while it is hidden. */}
          <CampaignChat
            {...chatProps}
            active={onChat}
            onMessageCount={handleChatCount}
            onOpenRoll={openRollSheet}
            className={
              onChat
                ? 'flex h-[calc(100dvh-var(--navbar-clearance)-var(--safe-area-inset-top)-var(--safe-area-inset-bottom)-5.5rem)] flex-col rounded-lg bg-[#1A1625]'
                : 'hidden'
            }
          />
        </main>

        {!onChat && user?.id ? (
          <button
            type="button"
            onClick={openRollSheet}
            className="inter fixed bottom-[calc(env(safe-area-inset-bottom)+4.25rem)] right-4 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-5 text-sm font-semibold text-deep-purple shadow-[0_8px_24px_rgba(0,0,0,0.5)] active:bg-gold/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac"
          >
            <D6Icon size={18} />
            Rolar
          </button>
        ) : null}

        <CampaignTabBar active={mobileTab} onChange={goToTab} unreadChat={unreadChat} />

        {isRollSheetOpen && user?.id ? (
          <BottomSheet title="Rolar dados" onClose={() => setRollSheetOpen(false)}>
            <RollComposer
              campaignId={campaign.id!}
              userId={user.id}
              userName={user.displayName || 'Anônimo'}
              isGM={isOwner}
              gmId={campaign.gmId}
              sources={rollSources}
              showResult
              // On the Chat tab the log reads the new roll out already.
              announceResult={!onChat}
            />
          </BottomSheet>
        ) : null}

        {isPickerOpen ? (
          <ParticlePicker
            onClose={() => setPickerOpen(false)}
            isOwner={isOwner}
            userCharacters={userCharacters}
            campaignCharacters={campaignCharacters}
            placementTargets={placementTargets}
            onPlace={(boardId, card) => {
              setPickerOpen(false);
              setMobileTab('mesa');
              void handleDropCard(boardId, card);
            }}
          />
        ) : null}

        {shared}
      </div>
    );
  }

  // Desktop: the boards lead; chat or the particle panel sits beside them.
  const toggleParticles = () => {
    if (sidePanel === 'particles') {
      closeParticles();
      return;
    }
    panelBeforeParticles.current = sidePanel;
    setSidePanel('particles');
    // The boards are where cards go: bring them up beside the open panel.
    requestAnimationFrame(() =>
      document.getElementById('mesa-boards')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    );
  };
  function closeParticles() {
    setSelectedCard(null);
    setSidePanel(panelBeforeParticles.current ?? 'chat');
  }

  return (
    <div className="min-h-screen bg-[#0D0B14] font-sans text-gray-200">
      <CampaignHeader
        campaign={campaign}
        isOwner={isOwner}
        activePanel={sidePanel}
        onToggleChat={() => setSidePanel(sidePanel === 'chat' ? null : 'chat')}
        onToggleDrawer={toggleParticles}
        unreadChat={sidePanel === 'chat' ? 0 : unreadChat}
        // The chat holds a roll composer; with it open, a second one in the header would only repeat it.
        rollAction={
          user?.id && sidePanel !== 'chat' ? (
            <RollPopover
              campaignId={campaign.id!}
              userId={user.id}
              userName={user.displayName || 'Anônimo'}
              isGM={isOwner}
              gmId={campaign.gmId}
              sources={rollSources}
              // Shown only while the chat is closed, so the popover reads the result out itself.
              announceResult
            />
          ) : null
        }
      />

      <main className="content-safe h-screen pb-4 [--navbar-top-offset:0rem]">
        <div className="mx-auto h-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={`grid h-full gap-4 lg:gap-6 ${
              sidePanel
                ? 'lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem]'
                : 'grid-cols-1'
            }`}
          >
            <div className="scrollbar-thin scrollbar-thumb-purple-700 scrollbar-track-transparent flex h-full max-h-[calc(100vh-8rem)] min-w-0 flex-col gap-4 overflow-y-auto lg:gap-6">
              <Mesa
                {...mesaProps}
                onPlaceHere={() => {
                  if (sidePanel !== 'particles') toggleParticles();
                }}
              />
            </div>

            <div className={sidePanel ? 'h-full max-h-[calc(100vh-8rem)] min-h-0' : 'hidden'}>
              {/* Mounted while hidden, so a draft or the scroll position survives a switch. */}
              <CampaignChat
                {...chatProps}
                active={sidePanel === 'chat'}
                onMessageCount={handleChatCount}
                className={
                  sidePanel === 'chat' ? 'flex h-full min-h-0 flex-col rounded-lg bg-[#1A1625]' : 'hidden'
                }
              />
              {sidePanel === 'particles' ? (
                <ParticlePicker
                  variant="panel"
                  onClose={closeParticles}
                  isOwner={isOwner}
                  userCharacters={userCharacters}
                  campaignCharacters={campaignCharacters}
                  placementTargets={placementTargets}
                  picked={selectedCard}
                  onPickedChange={setSelectedCard}
                  onPlace={(boardId, card) => void handleDropCard(boardId, card)}
                />
              ) : null}
            </div>
          </div>
        </div>
      </main>

      {shared}
    </div>
  );
}
