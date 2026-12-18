import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { campaignService, characterService, creatureService } from '../services/firestore';
import type { Campaign, Character, Creature, MagicCard } from '../types';
import { useIsMobile } from '../hooks/useIsMobile';
import AddCharacterModal from '../components/campaign/AddCharacterModal';
import CampaignChat from '../components/campaign/CampaignChat';
import CampaignHeader from '../components/campaign/CampaignHeader';
import MagicBoard from '../components/campaign/MagicBoard';
import MagicDrawer from '../components/campaign/MagicDrawer';
import ParticipantList from '../components/campaign/ParticipantList';
import { buildRollSources } from '../components/campaign/rolls';
import UndoToast from '../components/UndoToast';

const GM_BOARD = 'gm';

export default function NewCampaign() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [campaignCharacters, setCampaignCharacters] = useState<Character[]>([]);
  const [allUserCharacters, setAllUserCharacters] = useState<Character[]>([]);
  /** Creatures the GM can see; the campaign's are picked out for rolling. */
  const [visibleCreatures, setVisibleCreatures] = useState<Creature[]>([]);

  const [isChatVisible, setIsChatVisible] = useState(!isMobile);
  const [isMagicDrawerOpen, setMagicDrawerOpen] = useState(false);
  const [showAddCharacterModal, setShowAddCharacterModal] = useState(false);
  /** Card picked in the drawer on mobile, placed by tapping a board. */
  const [selectedCard, setSelectedCard] = useState<MagicCard | null>(null);
  /** Last card taken off a board, offered back for a few seconds. */
  const [removed, setRemoved] = useState<{ id: number; boardId: string; index: number; card: MagicCard } | null>(
    null
  );
  /** Read out by screen readers after a card is placed or removed. */
  const [announcement, setAnnouncement] = useState('');

  // The chat starts collapsed on small screens.
  useEffect(() => {
    if (isMobile) setIsChatVisible(false);
  }, [isMobile]);

  useEffect(() => {
    if (!campaignId || !user?.id) {
      setLoading(false);
      return;
    }

    const unsubscribeCampaign = campaignService.onCampaignChange(
      campaignId,
      (campaignData) => {
        setCampaign(campaignData);
        setError(campaignData ? null : 'Campanha não encontrada.');
        setLoading(false);
      },
      (err) => {
        console.error('Error loading campaign:', err);
        setError('Não foi possível carregar a campanha.');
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
    setRemoved({ id: Date.now(), boardId, index: cardIndex, card });
    setAnnouncement(`${card.name} removida do ${boardTitle(boardId)}.`);
    return saveBoard(boardId, cards);
  };

  const undoRemove = () => {
    if (!removed) return;
    const cards = [...(boards[removed.boardId] || [])];
    cards.splice(Math.min(removed.index, cards.length), 0, removed.card);
    setAnnouncement(`${removed.card.name} voltou ao ${boardTitle(removed.boardId)}.`);
    setRemoved(null);
    return saveBoard(removed.boardId, cards);
  };

  const handleDropCard = (boardId: string, card: MagicCard) => {
    setSelectedCard(null);
    setAnnouncement(`${card.name} colocada no ${boardTitle(boardId)}.`);
    return saveBoard(boardId, [...(boards[boardId] || []), card]);
  };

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

  const handleCardSelect = (card: MagicCard) => {
    setSelectedCard(selectedCard?.id === card.id ? null : card);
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
    return <div className="min-h-screen bg-[#0D0B14] p-24 text-center">Carregando campanha...</div>;
  }
  if (error) {
    return <div className="min-h-screen bg-[#0D0B14] p-24 text-center text-red-400">{error}</div>;
  }
  if (!campaign) {
    return (
      <div className="min-h-screen bg-[#0D0B14] p-24 text-center">Campanha não encontrada.</div>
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

  return (
    <div className="min-h-screen bg-[#0D0B14] font-sans text-gray-200">
      <style>{`
        .touch-drag-over {
          background-color: rgba(212, 175, 55, 0.2) !important;
          border: 2px solid rgba(212, 175, 55, 0.6) !important;
          transform: scale(1.02);
        }
        .touch-drag-zone {
          transition: all 0.2s ease;
        }
        .shadow-gold-glow {
          box-shadow: 0 0 20px rgba(212, 175, 55, 0.6);
        }
      `}</style>

      <CampaignHeader
        campaign={campaign}
        isOwner={isOwner}
        onToggleChat={() => setIsChatVisible(!isChatVisible)}
        onToggleDrawer={() => setMagicDrawerOpen(!isMagicDrawerOpen)}
      />

      <main
        className={`content-safe transition-all duration-500 ${
          isMagicDrawerOpen
            ? isMobile
              ? 'min-h-screen pb-[25rem]'
              : 'min-h-screen pb-[20rem]'
            : 'h-screen pb-4'
        }`}
      >
        <div className="mx-auto h-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={`grid h-full gap-4 lg:gap-6 ${
              isChatVisible ? 'grid-cols-1 lg:grid-cols-4' : 'grid-cols-1'
            }`}
          >
            {/* Main Content - Player Stats & Boards */}
            <div
              className={`scrollbar-thin scrollbar-thumb-purple-700 scrollbar-track-transparent flex h-full max-h-[calc(100vh-8rem)] flex-col gap-4 overflow-y-auto lg:gap-6 ${
                isChatVisible ? 'lg:col-span-3' : 'lg:col-span-4'
              }`}
            >
              <ParticipantList
                characters={campaignCharacters}
                isOwner={isOwner}
                currentUserId={user?.id}
                onAddCharacter={() => setShowAddCharacterModal(true)}
                onRemoveCharacter={handleRemoveCharacter}
              />

              <div className="rounded-lg bg-[#1A1625] p-4">
                <h3 className="mb-4 text-lg font-bold text-gold">Tabuleiros de Partículas</h3>
                <div className="space-y-4">
                  {/* 1. GM board, visible to everyone */}
                  <MagicBoard
                    boardId={GM_BOARD}
                    cards={boards[GM_BOARD]}
                    title="Tabuleiro do Mestre"
                    canRemove={isOwner}
                    canDrop={isOwner}
                    canReorder={isOwner}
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
                      {...boardProps}
                    />
                  ))}
                </div>
              </div>
            </div>

            {isChatVisible && (
              <CampaignChat
                campaignId={campaign.id!}
                userId={user?.id}
                userName={user?.displayName || 'Anônimo'}
                isGM={isOwner}
                gmId={campaign.gmId}
                campaignCharacters={campaignCharacters}
                rollSources={rollSources}
              />
            )}
          </div>
        </div>
      </main>

      <MagicDrawer
        isOpen={isMagicDrawerOpen}
        onClose={() => {
          setMagicDrawerOpen(false);
          setSelectedCard(null);
        }}
        userCharacters={userCharacters}
        campaignCharacters={campaignCharacters}
        isOwner={isOwner}
        onCardSelect={handleCardSelect}
        selectedCard={selectedCard}
        placementTargets={placementTargets}
        onPlace={handleBoardTap}
      />

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      {removed ? (
        <UndoToast
          key={removed.id}
          message={`${removed.card.name} removida`}
          onUndo={() => void undoRemove()}
          onDismiss={() => setRemoved(null)}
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
    </div>
  );
}
