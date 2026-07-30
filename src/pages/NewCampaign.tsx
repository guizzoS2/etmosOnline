import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { campaignService, characterService, chatService } from '../services/firestore';
import type { Campaign, Character, ChatMessage } from '../types/index';
import { FiSend, FiBookOpen, FiSettings, FiX, FiEye, FiMessageSquare, FiFilter, FiSearch, FiChevronDown, FiStar, FiChevronLeft, FiPlus, FiUserMinus } from 'react-icons/fi';
import { magicCardsData } from '../lib/magicCardsData';
import { preloadParticleImages } from '../lib/imageUtils';

const particleImageMap = preloadParticleImages();



const PlayerStatsList: React.FC<{ 
  characters: Character[], 
  isOwner: boolean, 
  onAddCharacter: () => void, 
  onRemoveCharacter: (characterId: string) => void,
  user: any 
}> = ({ characters, isOwner, onAddCharacter, onRemoveCharacter, user }) => {
  const navigate = useNavigate();

  const handleRemoveOwnCharacter = async (characterId: string) => {
    if (confirm('Remover seu personagem desta campanha?')) {
      onRemoveCharacter(characterId);
    }
  };

  return (
    <div className="bg-[#1A1625] rounded-lg p-3 lg:p-4">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-4 mb-4">
        <h3 className="text-lg font-bold text-gold">Personagens na Campanha</h3>
        <button 
          onClick={onAddCharacter}
          className="inter flex items-center justify-center gap-2 rounded-lg bg-lilac px-3 py-1.5 text-sm font-semibold text-deep-purple transition-colors hover:bg-gold sm:justify-start"
        >
          <FiPlus size={16} /> 
          <span className="sm:inline">Novo Personagem</span>
        </button>
      </div>
      
      {/* Mobile Card View */}
      <div className="block lg:hidden space-y-3">
        {characters.map((character) => {
          const isUserCharacter = character.userId === user?.id;
          const canViewSheet = isUserCharacter || isOwner;
          
          const handleCharacterClick = () => {
            if (canViewSheet) {
              navigate(`/characters/${character.id}`);
            }
          };

          const handleRemoveClick = (e: React.MouseEvent) => {
            e.stopPropagation(); // Prevent row click when clicking remove button
            if (isOwner) {
              onRemoveCharacter(character.id!);
            } else {
              handleRemoveOwnCharacter(character.id!);
            }
          };
          
          return (
            <div 
              key={character.id} 
              onClick={handleCharacterClick}
              className={`relative group rounded-lg border border-lilac/15 bg-[#1A1625] p-3 transition-colors ${
                canViewSheet ? 'cursor-pointer hover:border-gold/30' : ''
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-gold pr-16">{character.nome}</h4>
                <div className="absolute top-3 right-3 flex items-center gap-1">
                  {canViewSheet && (
                    <div className="p-1 text-gray-400 group-hover:text-gold transition-colors rounded-full">
                      <FiEye size={14} />
                    </div>
                  )}
                  {(isOwner || isUserCharacter) && (
                    <button 
                      onClick={handleRemoveClick}
                      className="p-1 text-red-400 hover:text-red-300 transition-colors rounded-full hover:bg-red-500/10"
                      title={isOwner ? `Remover ${character.nome} da campanha` : 'Remover meu personagem da campanha'}
                    >
                      <FiUserMinus size={14} />
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-300">
                <div><span className="text-gray-400">Ano:</span> {character.anoEscolar}º</div>
                <div><span className="text-gray-400">Idade:</span> {character.idade}</div>
                <div><span className="text-gray-400">Ferim:</span> {character.ferimentos.current}/{character.ferimentos.max}</div>
                <div><span className="text-gray-400">Fadiga:</span> {character.fadiga.current}/{character.fadiga.max}</div>
              </div>
            </div>
          );
        })}
        {characters.length === 0 && (
          <p className="text-gray-400 text-center py-4">Nenhum personagem na campanha.</p>
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/10">
                <th className="p-3 text-sm font-semibold uppercase text-gray-400">Nome</th>
                <th className="p-3 text-sm font-semibold uppercase text-gray-400">Ano</th>
                <th className="p-3 text-sm font-semibold uppercase text-gray-400">Ferim.</th>
                <th className="p-3 text-sm font-semibold uppercase text-gray-400">Fadiga</th>
                <th className="p-3 text-sm font-semibold uppercase text-gray-400">Idade</th>
                <th className="p-3 text-sm font-semibold uppercase text-gray-400">Ações</th>
              </tr>
            </thead>
            <tbody>
              {characters.map((character) => {
                const isUserCharacter = character.userId === user?.id;
                const canViewSheet = isUserCharacter || isOwner;
                
                const handleRowClick = () => {
                  if (canViewSheet) {
                    navigate(`/characters/${character.id}`);
                  }
                };

                const handleRemoveClick = (e: React.MouseEvent) => {
                  e.stopPropagation(); // Prevent row click when clicking remove button
                  if (isOwner) {
                    onRemoveCharacter(character.id!);
                  } else {
                    handleRemoveOwnCharacter(character.id!);
                  }
                };
                
                return (
                  <tr 
                    key={character.id} 
                    onClick={handleRowClick}
                    className={`border-b border-white/5 last:border-b-0 group transition-colors ${
                      canViewSheet ? 'cursor-pointer hover:bg-white/10' : 'hover:bg-white/5'
                    }`}
                  >
                    <td className="p-3 font-medium text-white">
                      {character.nome}
                      {canViewSheet && (
                        <FiEye className="inline-block ml-2 text-gray-400 group-hover:text-gold transition-colors" size={14} />
                      )}
                    </td>
                    <td className="p-3 text-gray-300">{character.anoEscolar}º</td>
                    <td className="p-3 text-gray-300">{`${character.ferimentos.current} / ${character.ferimentos.max}`}</td>
                    <td className="p-3 text-gray-300">{`${character.fadiga.current} / ${character.fadiga.max}`}</td>
                    <td className="p-3 text-gray-300">{character.idade}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                        {(isOwner || isUserCharacter) && (
                          <button 
                            onClick={handleRemoveClick}
                            className="text-red-400 hover:text-red-300 transition-colors p-1 rounded-full hover:bg-red-500/10"
                            title={isOwner ? `Remover ${character.nome} da campanha` : 'Remover meu personagem da campanha'}
                          >
                            <FiUserMinus size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
    </div>
  );
};

// =======================================================================================
// NEW MAGIC DRAWER & PARTICLE CARD COMPONENTS
// =======================================================================================

const ParticleCard: React.FC<{ 
  card: any; 
  onDragStart?: (e: React.DragEvent, card: any) => void;
  isTableau?: boolean;
  style?: React.CSSProperties;
  isSelected?: boolean;
  onTap?: (card: any) => void;
  index?: number;
  boardId?: string;
  onReorder?: (boardId: string, fromIndex: number, toIndex: number) => void;
  canReorder?: boolean;
}> = ({ card, onDragStart, isTableau = false, style, isSelected = false, onTap, index, boardId, onReorder, canReorder = false }) => {
  const [isMobile, setIsMobile] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragPreviewRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Mobile tap interaction
  const handleTap = (e: React.TouchEvent | React.MouseEvent) => {
    if (isMobile && !isTableau && onTap) {
      e.preventDefault();
      e.stopPropagation();
      onTap(card);
    }
  };

  // Enhanced drag start for reordering
  const handleDragStart = (e: React.DragEvent) => {
    if (isTableau && canReorder && index !== undefined && boardId) {
      // This is a reorder operation within a board
      e.dataTransfer.setData('application/json', JSON.stringify({
        ...card,
        sourceIndex: index,
        sourceBoardId: boardId,
        isReorder: true
      }));
    } else if (onDragStart) {
      // This is a regular drag from the drawer
      onDragStart(e, card);
    }
  };

  // Touch drag and drop implementation for both placing and reordering
  const handleTouchStart = (e: React.TouchEvent) => {
    if (isMobile && isTableau && !canReorder) return; // Don't allow touch drag for view-only boards
    if (!onDragStart && !canReorder) return;
    
    e.preventDefault();
    setIsDragging(true);
    
    // Create drag preview
    const touch = e.touches[0];
    const preview = document.createElement('div');
    preview.className = 'fixed pointer-events-none z-[70] opacity-80 transform -translate-x-1/2 -translate-y-1/2';
    preview.style.width = isTableau ? '96px' : '128px';
    preview.style.height = isTableau ? '144px' : '176px';
    preview.style.backgroundImage = `url(${particleImageMap[card.id]})`;
    preview.style.backgroundSize = 'cover';
    preview.style.backgroundPosition = 'center';
    preview.style.borderRadius = '8px';
    preview.style.left = `${touch.clientX}px`;
    preview.style.top = `${touch.clientY}px`;
    document.body.appendChild(preview);
    dragPreviewRef.current = preview;

    // Add visual feedback to original card
    if (cardRef.current) {
      cardRef.current.style.opacity = '0.5';
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !dragPreviewRef.current) return;
    
    e.preventDefault();
    const touch = e.touches[0];
    
    // Update preview position
    dragPreviewRef.current.style.left = `${touch.clientX}px`;
    dragPreviewRef.current.style.top = `${touch.clientY}px`;

    // Highlight drop zones
    const elementUnder = document.elementFromPoint(touch.clientX, touch.clientY);
    
    // Remove previous highlight
    document.querySelectorAll('.touch-drag-over').forEach(el => {
      el.classList.remove('touch-drag-over');
    });

    // Add highlight to valid drop zone
    const dropZone = elementUnder?.closest('[data-drop-zone]');
    if (dropZone) {
      dropZone.classList.add('touch-drag-over');
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isDragging) return;
    
    e.preventDefault();
    setIsDragging(false);

    // Remove drag preview
    if (dragPreviewRef.current) {
      document.body.removeChild(dragPreviewRef.current);
      dragPreviewRef.current = null;
    }

    // Restore original card opacity
    if (cardRef.current) {
      cardRef.current.style.opacity = '1';
    }

    // Remove all highlights
    document.querySelectorAll('.touch-drag-over').forEach(el => {
      el.classList.remove('touch-drag-over');
    });

    // Handle drop
    const touch = e.changedTouches[0];
    const elementUnder = document.elementFromPoint(touch.clientX, touch.clientY);
    const dropZone = elementUnder?.closest('[data-drop-zone]');
    
    if (dropZone) {
      const targetBoardId = dropZone.getAttribute('data-board-id');
      const targetIndex = dropZone.getAttribute('data-card-index');
      
      if (targetBoardId) {
        if (isTableau && canReorder && index !== undefined && boardId && targetIndex !== null) {
          // This is a reorder operation
          const toIndex = parseInt(targetIndex);
          if (targetBoardId === boardId && toIndex !== index && onReorder) {
            onReorder(boardId, index, toIndex);
          }
        } else {
          // This is a placement operation
          const dropEvent = new Event('touchDrop') as any;
          dropEvent.card = card;
          dropEvent.boardId = targetBoardId;
          dropZone.dispatchEvent(dropEvent);
        }
      }
    }
  };

  // Enhanced drag handlers for desktop reordering
  const handleCardDragOver = (e: React.DragEvent) => {
    if (isTableau && canReorder) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleCardDrop = (e: React.DragEvent) => {
    if (isTableau && canReorder && index !== undefined && boardId && onReorder) {
      e.preventDefault();
      e.stopPropagation();
      
      try {
        const dragData = JSON.parse(e.dataTransfer.getData('application/json'));
        
        if (dragData.isReorder && dragData.sourceBoardId === boardId) {
          const sourceIndex = dragData.sourceIndex;
          const targetIndex = index;
          
          if (sourceIndex !== targetIndex) {
            onReorder(boardId, sourceIndex, targetIndex);
          }
        }
      } catch (error) {
        console.error('Error handling card drop:', error);
      }
    }
  };

  return (
    <div 
      ref={cardRef}
      draggable={!isMobile && (!!onDragStart || (isTableau && canReorder))}
      onDragStart={!isMobile ? handleDragStart : undefined}
      onDragOver={!isMobile && isTableau && canReorder ? handleCardDragOver : undefined}
      onDrop={!isMobile && isTableau && canReorder ? handleCardDrop : undefined}
      onTouchStart={isMobile ? (onTap ? handleTap : handleTouchStart) : undefined}
      onTouchMove={isMobile && !onTap ? handleTouchMove : undefined}
      onTouchEnd={isMobile && !onTap ? handleTouchEnd : undefined}
      onClick={!isMobile && onTap ? () => onTap(card) : undefined}
      className={`
        flex-shrink-0 bg-cover bg-center rounded-lg shadow-lg relative
        origin-bottom transition-all duration-300 ease-out
        ${isTableau 
          ? `w-24 h-36 ${canReorder ? (isMobile ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing') : ''}`
          : `w-32 h-44 ${isMobile ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'} ${!isMobile ? 'hover:z-20 hover:scale-105 hover:-translate-y-2' : ''}`
        }
        ${isDragging ? 'opacity-50' : ''}
        ${isSelected ? 'ring-4 ring-gold shadow-gold-glow transform scale-105 -translate-y-2 z-20' : ''}
      `}
      style={{ 
        backgroundImage: `url(${particleImageMap[card.id]})`,
        ...style 
      }}
      title={card.name}
      data-drop-zone={isTableau && canReorder ? "true" : undefined}
      data-board-id={isTableau && canReorder ? boardId : undefined}
      data-card-index={isTableau && canReorder ? index : undefined}
    />
  );
};

const MagicDrawer: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void;
  userCharacters: Character[]; // Characters belonging to the logged-in user
  campaignCharacters: Character[]; // All characters in the campaign
  isOwner: boolean; // GM status
  onCardSelect?: (card: any) => void;
  selectedCard?: any;
}> = ({ isOpen, onClose, userCharacters, campaignCharacters, isOwner, onCardSelect, selectedCard }) => {
  
  // Filter States
  const [filterType, setFilterType] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  
  // View States
  const [isMasterView, setIsMasterView] = useState(false);
  const [selectedDeckId, setSelectedDeckId] = useState<string>('all-mine');

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  const handleDragStart = (e: React.DragEvent, card: any) => {
    e.dataTransfer.setData('application/json', JSON.stringify(card));
  };
  
  const categoryNameMapping: { [key: string]: string } = {
    funcoes: 'Função',
    objetos: 'Objeto',
    caracteristicas: 'Característica',
    complementos: 'Complemento'
  };
  
  // Determine which cards to show based on view mode and selected deck
  const particleSource = useMemo(() => {
    const allCards = Object.values(magicCardsData).flat();

    if (isOwner && isMasterView) {
      return allCards; // GM Master View: All cards
    }
    
    let targetCharacter;
    if (isOwner) { // GM is viewing a specific character's deck
      targetCharacter = campaignCharacters.find(c => c.id === selectedDeckId);
    } else { // Player is viewing their own decks
      if (selectedDeckId === 'all-mine') {
        const allUserCardIds = new Set(userCharacters.flatMap(c => c.selectedCards));
        return allCards.filter(card => allUserCardIds.has(card.id));
      }
      targetCharacter = userCharacters.find(c => c.id === selectedDeckId);
    }

    if (targetCharacter) {
      const charCardIds = new Set(targetCharacter.selectedCards);
      return allCards.filter(card => charCardIds.has(card.id));
    }

    return []; // Default to empty if no selection matches
  }, [isOwner, isMasterView, selectedDeckId, userCharacters, campaignCharacters]);

  const filteredParticles = useMemo(() => {
    return particleSource.filter(card => {
      const typeMatch = filterType ? card.category === filterType : true;
      const searchMatch = searchTerm ? card.name.toLowerCase().includes(searchTerm.toLowerCase()) : true;
      return typeMatch && searchMatch;
    });
  }, [particleSource, filterType, searchTerm]);

  const categories = Object.keys(magicCardsData);

  // When the drawer opens or owner status changes, reset view
  useEffect(() => {
    if (isOpen) {
      if (isOwner) {
        // Only set if the selected ID is not a valid character ID or is different from the first one
        if (!campaignCharacters.find(c => c.id === selectedDeckId)) {
          setSelectedDeckId(campaignCharacters[0]?.id || '');
        }
      } else {
        setSelectedDeckId('all-mine');
      }
      setIsMasterView(false);
    }
  }, [isOpen, isOwner, campaignCharacters, selectedDeckId]);


  return (
    <div 
      className={`fixed bottom-0 left-0 right-0 z-[60] text-white
                  transform transition-transform duration-500 ease-in-out
                  ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
    >
      <div className="flex max-h-[50vh] flex-col overflow-hidden rounded-t-lg border-t-2 border-gold/50 bg-[#110E1B] pt-3 drawer-bottom-safe lg:max-h-none">
        {/* Drawer Header */}
        <div className="flex justify-between items-center mb-2 px-4">
          <div className="flex items-center gap-4 flex-wrap">
            <h3 className="text-xl font-bold text-gold playfair-display">Partículas</h3>
            
            {/* Mobile instruction */}
            {isMobile && selectedCard && (
              <div className="text-sm text-blue-300 bg-blue-900/30 px-3 py-1 rounded-full">
                Toque no tabuleiro para colocar
              </div>
            )}
            
            {/* Deck Selector */}
            <div className="relative">
              <select 
                value={selectedDeckId}
                onChange={(e) => setSelectedDeckId(e.target.value)}
                disabled={isMasterView}
                className="appearance-none bg-[#100C19] border border-white/10 rounded-full py-1.5 pl-4 pr-8 text-sm
                           focus:outline-none focus:ring-2 focus:ring-gold/50 disabled:opacity-50"
              >
                {isOwner ? (
                  campaignCharacters.map(char => <option key={char.id} value={char.id}>{char.nome}</option>)
                ) : (
                  <>
                    <option value="all-mine">Todas as minhas</option>
                    {userCharacters.map(char => <option key={char.id} value={char.id}>{char.nome}</option>)}
                  </>
                )}
              </select>
              <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
            </div>

            {/* Master View Toggle */}
            {isOwner && (
              <button 
                onClick={() => setIsMasterView(!isMasterView)}
                className={`flex items-center gap-2 px-3 py-1 text-xs rounded-full transition-colors
                           ${isMasterView ? 'bg-gold text-deep-purple font-semibold' : 'bg-white/10 hover:bg-white/20'}`}
              >
                <FiStar size={12} /> Visão do Mestre
              </button>
            )}
          </div>
          <button onClick={onClose} className="p-2 text-3xl hover:text-gold">&times;</button>
        </div>

        {/* Card Hand */}
        <div className="space-y-2 flex-1 overflow-hidden flex flex-col">
          {isMobile && (
            <div className="text-center text-sm text-gray-400 px-4 flex-shrink-0">
              Toque nas partículas para selecioná-las
            </div>
          )}
          <div className={`flex gap-4 overflow-x-auto p-4 items-center flex-1 ${isMobile ? 'min-h-[8rem]' : 'min-h-[14rem]'}`}>
            {filteredParticles.length > 0 ? (
              filteredParticles.map((card) => (
                <ParticleCard 
                  key={card.id} 
                  card={card} 
                  onDragStart={!isMobile ? handleDragStart : undefined}
                  onTap={isMobile ? onCardSelect : undefined}
                  isSelected={selectedCard?.id === card.id}
                />
              ))
            ) : (
              <div className="flex items-center justify-center w-full">
                <p className="text-gray-400">Nenhuma partícula para exibir.</p>
              </div>
            )}
          </div>
        </div>
        
        {/* Filters */}
        <div className="flex justify-start items-center gap-2 mt-2 px-4 flex-shrink-0">
          <FiFilter className="text-gray-400"/>
          <button 
             onClick={() => setFilterType(null)} 
             className={`px-3 py-1 text-xs rounded-full transition-colors ${!filterType ? 'bg-gold text-deep-purple font-semibold' : 'bg-white/10 hover:bg-white/20'}`}
           >
            Todas
          </button>
          {categories.map(category => (
            <button 
              key={category} 
              onClick={() => setFilterType(categoryNameMapping[category])}
              className={`px-3 py-1 text-xs rounded-full capitalize transition-colors ${filterType === categoryNameMapping[category] ? 'bg-gold text-deep-purple font-semibold' : 'bg-white/10 hover:bg-white/20'}`}
            >
              {category.replace('caracteristicas', 'caracts.')}
            </button>
          ))}
          <div className="relative ml-auto">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#100C19] border border-white/10 rounded-full py-1.5 pl-10 pr-4 text-sm w-36
                         focus:outline-none focus:ring-2 focus:ring-gold/50"
            />
          </div>
        </div>
      </div>

    </div>
  );
};

const MagicCardBoard: React.FC<{
  boardId: string;
  cards: any[];
  title: string;
  onRemoveCard: (boardId: string, cardIndex: number) => void;
  onDropCard: (boardId: string, card: any) => void;
  onReorderCard?: (boardId: string, fromIndex: number, toIndex: number) => void;
  canRemove: boolean;
  canDrop: boolean;
  canReorder?: boolean;
  selectedCard?: any;
  onTapBoard?: (boardId: string) => void;
}> = ({ boardId, cards, title, onRemoveCard, onDropCard, onReorderCard, canRemove, canDrop, canReorder = false, selectedCard, onTapBoard }) => {
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  const handleTouchDrop = (e: any) => {
    if (!canDrop) return;
    if (e.card && e.boardId === boardId) {
      onDropCard(boardId, e.card);
    }
  };

  useEffect(() => {
    const boardElement = document.querySelector(`[data-board-id="${boardId}"]`);
    if (boardElement) {
      boardElement.addEventListener('touchDrop', handleTouchDrop);
      return () => boardElement.removeEventListener('touchDrop', handleTouchDrop);
    }
  }, [boardId, canDrop, onDropCard]);

  const handleTapBoard = () => {
    if (isMobile && selectedCard && canDrop && onTapBoard) {
      onTapBoard(boardId);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (canDrop || canReorder) {
      e.preventDefault();
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    
    try {
      const dragData = JSON.parse(e.dataTransfer.getData('application/json'));
      
      if (dragData.isReorder && dragData.sourceBoardId === boardId && onReorderCard) {
        // This is a reorder operation within the same board
        // Calculate the drop position based on the mouse position
        const boardElement = e.currentTarget as HTMLElement;
        const cardElements = Array.from(boardElement.querySelectorAll('[data-card-index]'));
        
        let targetIndex = cards.length; // Default to end of list
        
        // Find the closest card element to determine drop position
        const mouseX = e.clientX;
        const mouseY = e.clientY;
        
        for (let i = 0; i < cardElements.length; i++) {
          const cardElement = cardElements[i] as HTMLElement;
          const rect = cardElement.getBoundingClientRect();
          const cardCenterX = rect.left + rect.width / 2;
          const cardCenterY = rect.top + rect.height / 2;
          
          // Check if mouse is to the left of card center (for horizontal layout)
          // or above card center (for vertical layout)
          if (mouseX < cardCenterX || mouseY < cardCenterY) {
            targetIndex = parseInt(cardElement.getAttribute('data-card-index') || '0');
            break;
          }
        }
        
        // Perform the reorder if it's a valid move
        const sourceIndex = dragData.sourceIndex;
        if (sourceIndex !== targetIndex && sourceIndex !== targetIndex - 1) {
          onReorderCard(boardId, sourceIndex, targetIndex);
        }
        
      } else if (!dragData.isReorder && canDrop) {
        // This is a regular card placement from the drawer
        onDropCard(boardId, dragData);
      }
    } catch (error) {
      console.error('Error parsing drag data:', error);
    }
  };

  return (
    <div 
      className={`bg-black/20 rounded-lg p-4 transition-all duration-200 ${canDrop ? 'touch-drag-zone' : ''} ${
        isMobile && selectedCard && canDrop ? 'cursor-pointer ring-2 ring-blue-400/50' : ''
      }`}
      data-drop-zone="true"
      data-board-id={boardId}
      onClick={handleTapBoard}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
    <h4 className="font-bold text-gold mb-3">{title}</h4>
    <div className="min-h-[10rem] border-2 border-dashed border-gray-600 rounded-lg p-2 flex flex-wrap gap-3 items-center justify-center">
      {cards.map((card, index) => (
         <div key={`${card.id}-${index}`} className="relative">
           <ParticleCard 
             card={card} 
             isTableau={true} 
             index={index}
             boardId={boardId}
             onReorder={onReorderCard}
             canReorder={canReorder}
           />
           {canRemove && (
            <button
              onClick={() => onRemoveCard(boardId, index)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full h-5 w-5 flex items-center justify-center text-xs z-10 hover:scale-110 transition-transform"
            >
              <FiX />
            </button>
           )}
         </div>
      ))}
      {cards.length === 0 && (
        <p className="text-gray-500 text-sm self-center mx-auto">
          {isMobile && selectedCard && canDrop ? 'Toque aqui para colocar a partícula' : 'Arraste as partículas aqui'}
        </p>
      )}
    </div>
  </div>
  );
};

export default function NewCampaign() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMagicDrawerOpen, setMagicDrawerOpen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Scroll to bottom on initial load
  useEffect(() => {
    if (chatEndRef.current && messages.length > 0) {
      chatEndRef.current.scrollIntoView({ behavior: 'instant' });
    }
  }, []);

  // New states for character and card management
  const [campaignCharacters, setCampaignCharacters] = useState<Character[]>([]);
  const [playerBoards, setPlayerBoards] = useState<{[key: string]: any[]}>({});
  const [userCharacters, setUserCharacters] = useState<Character[]>([]); // For the magic drawer
  const [allUserCharacters, setAllUserCharacters] = useState<Character[]>([]); // All user's characters (for modal)

  // New state for collapsible chat
  const [isChatVisible, setIsChatVisible] = useState(true);
  
  // Mobile card selection state
  const [selectedCard, setSelectedCard] = useState<any>(null);
  const [isMobile, setIsMobile] = useState(false);

  // Check if it's mobile on mount and set chat visibility accordingly
  useEffect(() => {
    const checkMobile = () => {
      const isMobileCheck = window.innerWidth < 1024; // lg breakpoint
      setIsMobile(isMobileCheck);
      if (isMobileCheck) {
        setIsChatVisible(false); // Start collapsed on mobile
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Magic card boards state
  // Add character modal states
  const [showAddCharacterModal, setShowAddCharacterModal] = useState(false);
  const [newCharacterName, setNewCharacterName] = useState('');

  useEffect(() => {
    if (!campaignId || !user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);

    // Listener for campaign data
    const unsubscribeCampaign = campaignService.onCampaignChange(campaignId, (campaignData: Campaign | null) => {
      if (!campaignData) {
        setError("Campanha não encontrada.");
        setCampaign(null);
        setLoading(false);
        return;
      }
      setCampaign(campaignData);
      
      // Load GM board from campaign data with real-time sync
      setPlayerBoards(prevBoards => ({
        ...prevBoards,
        'gm': campaignData.gmCards || []
      }));
    });

    // Listener for characters
    const unsubscribeCharacters = characterService.onCampaignCharactersChange(campaignId, (allChars: Character[]) => {
      setCampaignCharacters(allChars);
      const userChars = allChars.filter(c => c.userId === user.id);
      setUserCharacters(userChars);
      
      // Load active cards for all characters with real-time sync
      setPlayerBoards(prevBoards => {
        const newBoards = {...prevBoards};
        allChars.forEach(char => {
          if (char.id) {
            // Load the character's active cards from the character data
            newBoards[char.id] = char.activeCards || [];
          }
        });
        return newBoards;
      });
    });

    // Load ALL user characters (not just campaign ones) for the modal
    const loadAllUserCharacters = async () => {
      try {
        const allChars = await characterService.getByUserId(user.id);
        setAllUserCharacters(allChars);
      } catch (error) {
        console.error('Error loading all user characters:', error);
      }
    };

    loadAllUserCharacters();

    // Set up listener for all user characters to keep them updated
    const unsubscribeAllUserChars = characterService.onUserCharactersChange(user.id, (allChars: Character[]) => {
      setAllUserCharacters(allChars);
    });

    // Listener for chat messages
    const isGM = campaign?.gmId === user.id;
    const unsubscribeChat = chatService.onChatMessages(campaignId, user.id, isGM, (newMessages: ChatMessage[]) => {
      setMessages(newMessages);
    });

    setLoading(false);

    // Cleanup function
    return () => {
      unsubscribeCampaign();
      unsubscribeCharacters();
      unsubscribeAllUserChars();
      unsubscribeChat();
    };
  }, [campaignId, user?.id, campaign?.gmId]); // campaign.gmId is needed for the chat listener

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-scroll to bottom on page load
  useEffect(() => {
    if (messages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !campaignId) return;

    await chatService.sendMessage(campaignId, {
      userId: user.id,
      userName: user.displayName || 'Anônimo',
      message: newMessage,
      type: 'message'
    });
    setNewMessage('');
  };

  const handleRemoveCard = async (boardId: string, cardIndex: number) => {
    const board = playerBoards[boardId];
    if (!board) return;

    const newCards = [...board];
    newCards.splice(cardIndex, 1);

    const newBoards = { ...playerBoards, [boardId]: newCards };
    setPlayerBoards(newBoards);

    // Persist change to Firestore
    if (boardId === 'gm' && campaign?.id) {
        await campaignService.update(campaign.id, { gmCards: newCards });
    } else {
        await characterService.update(boardId, { activeCards: newCards });
    }
  };

  const handleDropCard = async (boardId: string, card: any) => {
    const board = playerBoards[boardId] || [];
    const newCards = [...board, card];
    const newBoards = { ...playerBoards, [boardId]: newCards };
    setPlayerBoards(newBoards);

    // Clear selected card on mobile after placing
    if (isMobile) {
      setSelectedCard(null);
    }

    // Persist change to Firestore
    if (boardId === 'gm' && campaign?.id) {
        await campaignService.update(campaign.id, { gmCards: newCards });
    } else {
        await characterService.update(boardId, { activeCards: newCards });
    }
  };

  const handleReorderCard = async (boardId: string, fromIndex: number, toIndex: number) => {
    const board = playerBoards[boardId] || [];
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= board.length || toIndex >= board.length) {
      return;
    }
    
    const newCards = [...board];
    const [movedCard] = newCards.splice(fromIndex, 1);
    newCards.splice(toIndex, 0, movedCard);
    
    const newBoards = { ...playerBoards, [boardId]: newCards };
    setPlayerBoards(newBoards);

    // Persist change to Firestore
    if (boardId === 'gm' && campaign?.id) {
        await campaignService.update(campaign.id, { gmCards: newCards });
    } else {
        await characterService.update(boardId, { activeCards: newCards });
    }
  };

  // Handle mobile tap-to-place interaction
  const handleCardSelect = (card: any) => {
    setSelectedCard(selectedCard?.id === card.id ? null : card);
  };

  const handleBoardTap = (boardId: string) => {
    if (selectedCard) {
      handleDropCard(boardId, selectedCard);
    }
  };

  // Get characters available to add to campaign
  const getAvailableCharacters = () => {
    if (!user?.id) return [];
    
    // Get current NPCs in this campaign
    const currentNpcIds = campaign?.npcIds || [];
    
    return allUserCharacters.filter(char => 
      !char.campaignId && // Not in any campaign
      !currentNpcIds.includes(char.id!) // Not an NPC in this campaign
    );
  };

  // Add existing character to campaign
  const addCharacterToCampaign = async (characterId: string) => {
    if (!characterId || !campaignId) return;
    
    try {
      await characterService.update(characterId, { campaignId });
      
      // Refresh campaign characters
      const characters = await characterService.getByCampaignId(campaignId);
      setCampaignCharacters(characters);
      
      // Refresh user characters
      const userChars = await characterService.getByUserId(user!.id);
      setAllUserCharacters(userChars);
      
      setShowAddCharacterModal(false);
    } catch (error) {
      console.error('Error adding character to campaign:', error);
    }
  };

  // Create new character and add to campaign
  const createAndAddCharacter = async () => {
    if (!newCharacterName.trim()) return;
    
    try {
      // Navigate to character creation with campaign info
      navigate(`/characters/new?name=${encodeURIComponent(newCharacterName)}&campaignId=${campaignId}&returnTo=campaign`);
    } catch (error) {
      console.error('Error creating character:', error);
    }
  };

  // Remove character from campaign
  const handleRemoveCharacter = async (characterId: string) => {
    try {
      await characterService.update(characterId, { campaignId: '' });
      
      // Refresh campaign characters
      const characters = await characterService.getByCampaignId(campaignId!);
      setCampaignCharacters(characters);
      
      // Refresh user characters
      const userChars = await characterService.getByUserId(user!.id);
      setAllUserCharacters(userChars);
    } catch (error) {
      console.error('Error removing character from campaign:', error);
    }
  };

  if (loading) return <div className="min-h-screen bg-[#0D0B14] text-center p-24">Carregando campanha...</div>;
  if (error) return <div className="min-h-screen bg-[#0D0B14] text-center p-24 text-red-400">{error}</div>;
  if (!campaign) return <div className="min-h-screen bg-[#0D0B14] text-center p-24">Campanha não encontrada.</div>;

  const isOwner = user?.id === campaign.gmId;

  return (
    <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans">
      {/* Prevent zoom on mobile - Note: This should ideally be in the document head */}
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      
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
      <nav className="fixed left-0 top-0 z-50 w-full border-b border-lilac/20 bg-[#0D0B14] shadow-2xl">
        <div className="nav-safe mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
            <Link
              to="/dashboard"
              className="flex-shrink-0 rounded-full border border-lilac/30 bg-[#1A1625] p-2 text-soft-white transition-colors hover:border-gold hover:text-gold"
              title="Voltar ao Dashboard"
            >
              <FiChevronLeft size={20} />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="playfair-display truncate text-lg font-bold text-soft-white sm:text-xl">
                  {campaign.name}
                </h1>
                <span
                  className={`inter shrink-0 rounded-lg border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    isOwner
                      ? 'border-gold/40 bg-[#1A1625] text-gold'
                      : 'border-lilac/40 bg-[#1A1625] text-lilac'
                  }`}
                >
                  {isOwner ? 'Mestre' : 'Jogador'}
                </span>
              </div>
              <p className="inter hidden truncate text-xs text-gray-400 sm:block sm:text-sm">
                {campaign.description}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 sm:gap-2 lg:gap-3">
            <button
              type="button"
              onClick={() => setIsChatVisible(!isChatVisible)}
              className="inter inline-flex items-center gap-1 rounded-lg border border-lilac/30 bg-[#1A1625] px-2 py-2 text-sm font-semibold text-soft-white transition-colors hover:border-gold hover:text-gold sm:gap-2 sm:px-3 lg:px-4"
            >
              <FiMessageSquare size={16} />
              <span className="hidden sm:inline">Chat</span>
            </button>
            <button
              type="button"
              onClick={() => setMagicDrawerOpen(!isMagicDrawerOpen)}
              className="inter inline-flex items-center gap-1 rounded-lg border border-lilac/30 bg-[#1A1625] px-2 py-2 text-sm font-semibold text-soft-white transition-colors hover:border-gold hover:text-gold sm:gap-2 sm:px-3 lg:px-4"
            >
              <FiBookOpen size={16} />
              <span className="hidden sm:inline">Partículas</span>
            </button>
            {isOwner ? (
              <Link
                to={`/campaigns/${campaignId}/manage`}
                className="inter inline-flex items-center gap-1 rounded-lg bg-lilac px-2 py-2 text-sm font-semibold text-deep-purple transition-colors hover:bg-gold sm:gap-2 sm:px-3 lg:px-4"
              >
                <FiSettings size={16} />
                <span className="hidden lg:inline">Gerenciar</span>
              </Link>
            ) : null}
          </div>
        </div>
      </nav>

      <main className={`content-safe transition-all duration-500 ${isMagicDrawerOpen ? (isMobile ? 'pb-[25rem] min-h-screen' : 'pb-[20rem] min-h-screen') : 'pb-4 h-screen'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
            <div className={`grid gap-4 lg:gap-6 h-full ${isChatVisible ? 'grid-cols-1 lg:grid-cols-4' : 'grid-cols-1'}`}>
                {/* Main Content - Player Stats & Boards */}
                <div className={`h-full flex flex-col gap-4 lg:gap-6 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-700 scrollbar-track-transparent max-h-[calc(100vh-8rem)] ${
                  isChatVisible ? 'lg:col-span-3' : 'lg:col-span-4'
                }`}>
                    <PlayerStatsList characters={campaignCharacters} isOwner={isOwner} onAddCharacter={() => setShowAddCharacterModal(true)} onRemoveCharacter={handleRemoveCharacter} user={user} />
                    
                    {/* Magic Card Boards Section */}
                    <div className="bg-[#1A1625] rounded-lg p-4">
                      <h3 className="text-lg font-bold text-gold mb-4">Tabuleiros de Partículas</h3>
                      <div className="space-y-4">
                        {/* 1. Master's Tabuleiro - Always visible to all users */}
                        {campaign?.gmId && (
                          <MagicCardBoard 
                            boardId="gm"
                            cards={playerBoards['gm'] || []}
                            title="Tabuleiro do Mestre"
                            onRemoveCard={handleRemoveCard}
                            onDropCard={handleDropCard}
                            onReorderCard={handleReorderCard}
                            canRemove={isOwner}
                            canDrop={isOwner}
                            canReorder={isOwner}
                            selectedCard={selectedCard}
                            onTapBoard={handleBoardTap}
                          />
                        )}
                        
                        {/* 2. Current user's Tabuleiro - Only their own character boards */}
                        {userCharacters.map(char => (
                          <MagicCardBoard 
                            key={`user-${char.id}`}
                            boardId={char.id!}
                            cards={playerBoards[char.id!] || []}
                            title={`Tabuleiro de ${char.nome}`}
                            onRemoveCard={handleRemoveCard}
                            onDropCard={handleDropCard}
                            onReorderCard={handleReorderCard}
                            canRemove={true}
                            canDrop={true}
                            canReorder={true}
                            selectedCard={selectedCard}
                            onTapBoard={handleBoardTap}
                          />
                        ))}
                        
                        {/* 3. Other players' Tabuleiros - All other characters in campaign */}
                        {campaignCharacters
                          .filter(char => char.userId !== user?.id)
                          .map(char => (
                            <MagicCardBoard 
                              key={`other-${char.id}`}
                              boardId={char.id!}
                              cards={playerBoards[char.id!] || []}
                              title={`Tabuleiro de ${char.nome}`}
                              onRemoveCard={handleRemoveCard}
                              onDropCard={handleDropCard}
                              onReorderCard={handleReorderCard}
                              canRemove={isOwner}
                              canDrop={false}
                              canReorder={isOwner}
                              selectedCard={selectedCard}
                              onTapBoard={handleBoardTap}
                            />
                          ))}
                      </div>
                    </div>
                </div>

                {/* Right Sidebar - Chat */}
                {isChatVisible && (
                  <div className="lg:col-span-1 h-full flex flex-col bg-[#1A1625] rounded-lg max-h-[calc(100vh-8rem)] lg:max-h-[calc(100vh-8rem)] max-h-[50vh]">
                      <div className="flex-1 p-3 lg:p-4 overflow-y-auto space-y-3 lg:space-y-4">
                          {messages.map(msg => {
                              const isCurrentUser = msg.userId === user?.id;
                              return (
                                <div key={msg.id} className={`flex flex-col ${isCurrentUser ? 'items-end' : 'items-start'}`}>
                                  {!isCurrentUser && <p className="text-sm text-gray-400 ml-2 mb-1">{msg.userName}</p>}
                                  {msg.type === 'dice' || msg.type === 'private-dice' ? (
                                    <div className="w-full">
                                      {msg.diceResult && (
                                        <div className="bg-black/40 rounded-lg p-3 border border-gold/30">
                                          <div className="text-yellow-400 font-bold text-xs mb-1">
                                            {msg.userName === 'Mestre' || msg.userName.includes('Mestre') ? 'MJ' : 
                                             campaignCharacters.find(char => char.userId === msg.userId)?.nome || msg.userName}
                                          </div>
                                          <div className="text-gold font-bold text-lg">
                                            🎲 {msg.diceResult.dice1} + {msg.diceResult.dice2} + {msg.diceResult.bonus} = {msg.diceResult.total}
                                          </div>
                                          <div className="text-xs text-gray-400 mt-1">{msg.diceResult.attribute}</div>
                                          {msg.isPrivate && (
                                            <div className="text-xs text-purple-400 mt-1">🔒 Rolagem privada</div>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <div className={`max-w-xs rounded-lg px-3 py-2 text-sm lg:max-w-sm lg:text-base ${isCurrentUser ? 'rounded-br-none bg-lilac text-deep-purple' : 'rounded-bl-none border border-lilac/15 bg-[#1A1625] text-gray-200'}`}>
                                        <p>{msg.message}</p>
                                    </div>
                                  )}
                                  <span className={`text-xs text-gray-500 mt-1 ${isCurrentUser ? 'mr-2' : 'ml-2'}`}>
                                    {new Date(msg.timestamp?.toDate()).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                              );
                          })}
                          <div ref={chatEndRef} />
                      </div>
                      <form onSubmit={handleSendMessage} className="p-3 lg:p-4 border-t border-white/10">
                          <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Digite sua mensagem..."
                                className="inter w-full rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 py-2 text-sm text-soft-white placeholder-gray-500 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold lg:px-4 lg:text-base"
                              />
                              <button type="submit" className="rounded-lg bg-lilac p-2 font-semibold text-deep-purple transition-colors hover:bg-gold lg:p-3">
                                  <FiSend size={16} />
                              </button>
                          </div>
                      </form>
                  </div>
                )}
            </div>
        </div>
      </main>
      
      <MagicDrawer 
        isOpen={isMagicDrawerOpen} 
        onClose={() => {
          setMagicDrawerOpen(false);
          setSelectedCard(null); // Clear selection when closing drawer
        }}
        userCharacters={userCharacters}
        campaignCharacters={campaignCharacters}
        isOwner={isOwner}
        onCardSelect={handleCardSelect}
        selectedCard={selectedCard}
      />

      {/* Add Character Modal */}
      {showAddCharacterModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 modal-safe">
          <div className="bg-[#1A1625] rounded-xl p-6 w-full max-w-md shadow-lg border border-white/10 mx-4">
            <h3 className="text-xl font-bold text-gold mb-4">Adicionar Personagem à Campanha</h3>
            
            {getAvailableCharacters().length > 0 ? (
              <div className="space-y-3 mb-6">
                <p className="text-gray-200 text-sm">Escolha um personagem para adicionar a esta campanha:</p>
                {getAvailableCharacters().map((character) => (
                  <button
                    key={character.id}
                    onClick={() => addCharacterToCampaign(character.id!)}
                    className="w-full rounded-lg border border-lilac/15 bg-[#1A1625] p-3 text-left transition hover:border-gold"
                  >
                    <div className="font-bold text-gold">{character.nome}</div>
                    <div className="text-sm text-gray-400">Nível {character.nivel} • {character.anoEscolar}º Ano</div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-gray-200 mb-4">Você não tem personagens disponíveis para adicionar.</p>
                <p className="text-sm text-gray-400 mb-4">Crie um novo personagem primeiro:</p>
                <div className="space-y-3">
                  <input
                    type="text"
                    value={newCharacterName}
                    onChange={(e) => setNewCharacterName(e.target.value)}
                    placeholder="Nome do personagem"
                    className="inter w-full rounded-lg border border-lilac/30 bg-[#0D0B14] p-3 text-soft-white focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                  />
                  <button
                    onClick={createAndAddCharacter}
                    disabled={!newCharacterName.trim()}
                    className="inter w-full rounded-lg bg-lilac px-4 py-2 font-semibold text-deep-purple transition-colors hover:bg-gold disabled:cursor-not-allowed disabled:bg-[#1A1625] disabled:text-gray-500"
                  >
                    Criar Personagem
                  </button>
                </div>
              </div>
            )}
            
            <div className="flex justify-end">
              <button
                onClick={() => {
                  setShowAddCharacterModal(false);
                  setNewCharacterName('');
                }}
                className="px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 