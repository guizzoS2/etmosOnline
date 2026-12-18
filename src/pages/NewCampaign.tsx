import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { campaignService, characterService, creatureService } from '../services/firestore';
import type { Campaign, Character, Creature, MagicCard } from '../types';
import { useIsMobile } from '../hooks/useIsMobile';
import AddCharacterModal from '../components/campaign/AddCharacterModal';
import CampaignChat from '../components/campaign/CampaignChat';
import CampaignHeader from '../components/campaign/CampaignHeader';
import MagicBoard from '../components/campaign/MagicBoard';
import ParticipantList from '../components/campaign/ParticipantList';
import { buildRollSources } from '../components/campaign/rolls';
import UndoToast from '../components/UndoToast';
import StatusScreen from '../components/StatusScreen';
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

const GM_BOARD = 'gm';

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
  const [toast, setToast] = useState<{ id: number; message: string; onUndo?: () => void } | null>(null);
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
  const otherCharacters = useMemo(
    () => campaignCharacters.filter((c) => c.userId !== user?.id),
    [campaignCharacters, user?.id]
  );

  const isGM = Boolean(user?.id && campaign?.gmId === user.id);

  // Only the GM rolls for creatures, so only the GM loads them.
  useEffect(() => {
    if (!isGM || !user?.id) return;
    return creatureService.onAllCreaturesChange(user.id, setVisibleCreatures);
  }, [isGM, user?.id]);

  const rollSources = useMemo(() => {
    const npcIds = campaign?.npcIds || [];
    const creatureIds = campaign?.creatureIds || [];
    return buildRollSources({
      isGM,
      // An NPC sits in the campaign under the GM's account; list it once, as an NPC.
      characters: userCharacters.filter((c) => !npcIds.includes(c.id!)),
      npcs: allUserCharacters.filter((c) => npcIds.includes(c.id!)),
      creatures: visibleCreatures.filter((c) => creatureIds.includes(c.id!)),
    });
  }, [isGM, userCharacters, allUserCharacters, visibleCreatures, campaign?.npcIds, campaign?.creatureIds]);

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

  const boardTitle = (boardId: string) =>
    boardId === GM_BOARD
      ? 'Tabuleiro do Mestre'
      : `Tabuleiro de ${campaignCharacters.find((c) => c.id === boardId)?.nome ?? 'personagem'}`;

  const handleRemoveCard = (boardId: string, cardIndex: number) => {
    const cards = [...(boards[boardId] || [])];
    if (cardIndex < 0 || cardIndex >= cards.length) return;
    const [card] = cards.splice(cardIndex, 1);
    setAnnouncement(`${card.name} removida do ${boardTitle(boardId)}.`);
    setToast({
      id: Date.now(),
      message: `${card.name} removida`,
      onUndo: () => {
        const now = [...(boardsRef.current[boardId] || [])];
        now.splice(Math.min(cardIndex, now.length), 0, card);
        setAnnouncement(`${card.name} voltou ao ${boardTitle(boardId)}.`);
        setToast(null);
        void saveBoard(boardId, now);
      },
    });
    return saveBoard(boardId, cards);
  };

  const handleDropCard = (boardId: string, card: MagicCard) => {
    const index = (boards[boardId] || []).length;
    const title = boardTitle(boardId);
    setSelectedCard(null);
    setAnnouncement(`${card.name} colocada no ${title}.`);
    setHighlight({ id: Date.now(), boardId, index });
    setToast({
      id: Date.now(),
      message: `${card.name} colocada no ${title}`,
      onUndo: () => {
        const now = [...(boardsRef.current[boardId] || [])];
        if (now[index]?.id !== card.id) return setToast(null);
        now.splice(index, 1);
        setAnnouncement(`${card.name} tirada do ${title}.`);
        setToast(null);
        void saveBoard(boardId, now);
      },
    });
    return saveBoard(boardId, [...(boards[boardId] || []), card]);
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
  useEffect(() => {
    if (mobileTab === 'chat' && chatCount !== null) setSeenChatCount(chatCount);
  }, [mobileTab, chatCount]);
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
    return saveBoard(boardId, cards);
  };

  const handleBoardTap = (boardId: string) => {
    if (selectedCard) handleDropCard(boardId, selectedCard);
  };

  const addCharacterToCampaign = async (characterId: string) => {
    if (!characterId || !campaignId) return;
    try {
      await characterService.update(characterId, { campaignId });
      setShowAddCharacterModal(false);
    } catch (err) {
      console.error('Error adding character to campaign:', err);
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
    ...(isOwner ? [{ id: GM_BOARD, title: 'Tabuleiro do Mestre' }] : []),
    ...userCharacters.map((c) => ({ id: c.id!, title: c.nome })),
  ];
  const boardProps = {
    onRemoveCard: handleRemoveCard,
    onDropCard: handleDropCard,
    onReorderCard: handleReorderCard,
    selectedCard,
    onTapBoard: handleBoardTap,
  };
  const highlightFor = (boardId: string) => (highlight?.boardId === boardId ? highlight.index : null);

  const boardList = (
    <div className="space-y-4">
      {/* 1. GM board, visible to everyone */}
      <MagicBoard
        boardId={GM_BOARD}
        cards={boards[GM_BOARD]}
        title="Tabuleiro do Mestre"
        canRemove={isOwner}
        canDrop={isOwner}
        canReorder={isOwner}
        highlightIndex={highlightFor(GM_BOARD)}
        {...boardProps}
      />

      {/* 2. The user's own character boards */}
      {userCharacters.map((char) => (
        <MagicBoard
          key={`user-${char.id}`}
          boardId={char.id!}
          cards={boards[char.id!] || []}
          title={`Tabuleiro de ${char.nome}`}
          canRemove
          canDrop
          canReorder
          highlightIndex={highlightFor(char.id!)}
          {...boardProps}
        />
      ))}

      {/* 3. Everyone else's boards */}
      {otherCharacters.map((char) => (
        <MagicBoard
          key={`other-${char.id}`}
          boardId={char.id!}
          cards={boards[char.id!] || []}
          title={`Tabuleiro de ${char.nome}`}
          canRemove={isOwner}
          canDrop={false}
          canReorder={isOwner}
          highlightIndex={highlightFor(char.id!)}
          {...boardProps}
        />
      ))}
    </div>
  );

  const participantList = (
    <ParticipantList
      characters={campaignCharacters}
      isOwner={isOwner}
      currentUserId={user?.id}
      onAddCharacter={() => setShowAddCharacterModal(true)}
      onRemoveCharacter={handleRemoveCharacter}
      npcIds={campaign.npcIds}
    />
  );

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
      {/* Touch drag feedback, set by ParticleCard on the board under the finger. */}
      <style>{`
        .touch-drag-over {
          background-color: rgba(212, 175, 55, 0.2) !important;
          border: 2px solid rgba(212, 175, 55, 0.6) !important;
          transform: scale(1.02);
        }
        .touch-drag-zone {
          transition: all 0.2s ease;
        }
      `}</style>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      {toast ? (
        <UndoToast
          key={toast.id}
          message={toast.message}
          onUndo={toast.onUndo}
          onDismiss={() => setToast(null)}
        />
      ) : null}
      {showAddCharacterModal && (
        <AddCharacterModal
          availableCharacters={availableCharacters}
          onAdd={addCharacterToCampaign}
          onCreate={createAndAddCharacter}
          onClose={() => setShowAddCharacterModal(false)}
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
          className={`content-safe ${
            onChat ? 'pb-[calc(env(safe-area-inset-bottom)+4.5rem)]' : 'pb-[calc(env(safe-area-inset-bottom)+9rem)]'
          }`}
        >
          {mobileTab === 'mesa' ? (
            <section aria-labelledby="mesa-title" className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 id="mesa-title" className="playfair-display text-lg font-bold text-gold">
                  Tabuleiros
                </h2>
                {placementTargets.length > 0 ? (
                  <button
                    type="button"
                    onClick={openPicker}
                    className="inter inline-flex min-h-11 items-center rounded-lg bg-lilac px-4 text-sm font-semibold text-deep-purple active:bg-lilac/80"
                  >
                    Colocar partícula
                  </button>
                ) : null}
              </div>
              {!isOwner && userCharacters.length === 0 ? (
                <div className="inter flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-lilac/30 p-4 text-sm text-gray-300">
                  <p>Você ainda não tem personagem nesta campanha.</p>
                  <button
                    type="button"
                    onClick={() => setShowAddCharacterModal(true)}
                    className="inter min-h-11 rounded-lg border border-lilac/40 px-4 font-semibold text-soft-white"
                  >
                    Adicionar personagem
                  </button>
                </div>
              ) : null}
              {boardList}
            </section>
          ) : null}

          {mobileTab === 'personagens' ? participantList : null}

          {/* Mounted on every tab so new messages are counted while it is hidden. */}
          <CampaignChat
            {...chatProps}
            active={onChat}
            onMessageCount={handleChatCount}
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
        rollAction={
          user?.id ? (
            <RollPopover
              campaignId={campaign.id!}
              userId={user.id}
              userName={user.displayName || 'Anônimo'}
              isGM={isOwner}
              gmId={campaign.gmId}
              sources={rollSources}
              // With the chat open, its log reads the new roll out already.
              announceResult={sidePanel !== 'chat'}
            />
          ) : null
        }
      />

      <main className="content-safe h-screen pb-4">
        <div className="mx-auto h-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={`grid h-full gap-4 lg:gap-6 ${
              sidePanel
                ? 'lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem]'
                : 'grid-cols-1'
            }`}
          >
            <div className="scrollbar-thin scrollbar-thumb-purple-700 scrollbar-track-transparent flex h-full max-h-[calc(100vh-8rem)] min-w-0 flex-col gap-4 overflow-y-auto lg:gap-6">
              {participantList}

              <section
                id="mesa-boards"
                aria-labelledby="mesa-boards-title"
                className="scroll-mt-2 rounded-lg bg-[#1A1625] p-4"
              >
                <h2 id="mesa-boards-title" className="playfair-display mb-4 text-lg font-bold text-gold">
                  Tabuleiros de Partículas
                </h2>
                {boardList}
              </section>
            </div>

            <div className={sidePanel ? 'h-full max-h-[calc(100vh-8rem)] min-h-0' : 'hidden'}>
              {/* Mounted while hidden, so a draft or the scroll position survives a switch. */}
              <CampaignChat
                {...chatProps}
                active={sidePanel === 'chat'}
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
