import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { characterService, campaignService, type Character, type Campaign } from '../services/firestore';
import { Timestamp } from 'firebase/firestore';
import { FiAward, FiUsers, FiExternalLink, FiChevronRight, FiPlus, FiUser, FiLink, FiLock, FiTrash2, FiEdit3, FiBookOpen, FiStar } from 'react-icons/fi';

// TODO: Replace with Firebase data
// Dummy data for demonstration - COMMENTED OUT FOR FIREBASE INTEGRATION
/*
const campaigns = [
  {
    id: '1',
    name: 'Ausentes',
    players: 4,
    status: 'Ativa',
    isOwner: true,
    description: 'Alunos começaram a desaparecer da escola, e você precisa descobrir o que está acontecendo.',
  },
  {
    id: '2',
    name: 'Acampamento de Verão do Professor Silvanus',
    players: 6,
    status: 'Planejando',
    isOwner: false,
    description: 'One-Shot de 3 horas, com 6 jogadores.',
  },
];

const characters = [
  {
    id: '1',
    name: 'Virgil, Filho de Fênix',
    class: 'Primeiranista',
    level: 1,
    campaign: 'Ausentes',
    icon: <FiUser />,
  },
  {
    id: '2',
    name: 'Liv, a Popular',
    class: 'Primeiranista',
    level: 1,
    campaign: 'Ausentes',
    icon: <FiUser />,
  },
];
*/

// Temporary empty arrays until Firebase integration
const campaigns: any[] = [];

export default function Dashboard() {
  const { user } = useAuth();
  const displayName = user?.displayName || 'Orador Arcano';
  const navigate = useNavigate();

  // Modal state
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [showCharacterModal, setShowCharacterModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [characterToDelete, setCharacterToDelete] = useState<Character | null>(null);
  const [campaignName, setCampaignName] = useState('');
  const [campaignDesc, setCampaignDesc] = useState('');
  const [characterName, setCharacterName] = useState('');
  const [joinLink, setJoinLink] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  // Characters state
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loadingCharacters, setLoadingCharacters] = useState(true);

  // Campaigns state
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loadingCampaigns, setLoadingCampaigns] = useState(true);

  // Load user's characters
  useEffect(() => {
    if (!user) return;

    const loadCharacters = async () => {
      try {
        setLoadingCharacters(true);
        const userCharacters = await characterService.getByUserId(user.id);
        setCharacters(userCharacters);
      } catch (error) {
        console.error('Error loading characters:', error);
      } finally {
        setLoadingCharacters(false);
      }
    };

    loadCharacters();

    // Set up real-time listener for characters
    const unsubscribe = characterService.onUserCharactersChange(user.id, (userCharacters) => {
      setCharacters(userCharacters);
      setLoadingCharacters(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Load user's campaigns
  useEffect(() => {
    if (!user) return;

    const loadCampaigns = async () => {
      try {
        setLoadingCampaigns(true);
        
        // Get campaigns where user is GM - simplified query
        const gmCampaigns = await campaignService.getByGmId(user.id);
        
        // Get campaigns where user is player - simplified query  
        const playerCampaigns = await campaignService.getByPlayerId(user.id);
        
        // Combine and deduplicate
        const allCampaigns = [...gmCampaigns];
        playerCampaigns.forEach(campaign => {
          if (!allCampaigns.find(c => c.id === campaign.id)) {
            allCampaigns.push(campaign);
          }
        });

        // Sort by updatedAt on client side to avoid index requirement
        allCampaigns.sort((a, b) => {
          const aTime = a.updatedAt?.toMillis() || 0;
          const bTime = b.updatedAt?.toMillis() || 0;
          return bTime - aTime;
        });
        
        setCampaigns(allCampaigns);
      } catch (error) {
        console.error('Error loading campaigns:', error);
        // Set empty array on error to show "no campaigns" message
        setCampaigns([]);
      } finally {
        setLoadingCampaigns(false);
      }
    };

    loadCampaigns();

    // Set up real-time listener for campaigns
    const unsubscribe = campaignService.onUserCampaignsChange(user.id, (userCampaigns) => {
      setCampaigns(userCampaigns);
      setLoadingCampaigns(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Handlers
  const handleCreateCampaign = async () => {
    if (!user || !campaignName.trim()) {
      alert('Por favor, insira um nome para a campanha');
      return;
    }

    try {
      setIsCreating(true);
      
      const campaignData = {
        name: campaignName.trim(),
        description: campaignDesc.trim(),
        gmId: user.id,
        playerIds: [],
        status: 'planning' as const
      };

      const newId = await campaignService.create(campaignData);
      
      // Close modal and reset form
      setShowCampaignModal(false);
      setCampaignName('');
      setCampaignDesc('');
      
      // Navigate to the campaign page
      navigate(`/campaigns/${newId}`);
    } catch (error) {
      console.error('Error creating campaign:', error);
      alert('Erro ao criar campanha. Tente novamente.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleCreateCharacter = async () => {
    if (!user || !characterName.trim()) {
      alert('Por favor, insira um nome para o personagem');
      return;
    }

    try {
      setIsCreating(true);
      
      // Create character data
      const characterData = {
        userId: user.id,
        nome: characterName.trim(),
        anoEscolar: 1,
        idade: 16,
        nivel: 1,
        dadosEmpenho: 3,
        atributos: {
          alma: 3,
          corpo: 2,
          mente: 4
        },
        fadiga: { current: 0, max: 5 },
        ferimentos: { current: 0, max: 3 },
        marcosCrescimento: {
          fisico: [false, false, false, false, false],
          mental: [false, false, false, false, false],
          emocional: [false, false, false, false, false]
        },
        conceito: {
          basicos: '',
          aparencia: '',
          valores: '',
          futuro: ''
        },
        habilidades: {
          origens: '',
          praticas: '',
          teoricas: '',
          inventario: ''
        },
        selectedCards: [],
        activeCards: []
      };

      // Create the character in Firestore
      const newId = await characterService.create(characterData);
      
      // Close modal and reset form
      setShowCharacterModal(false);
      setCharacterName('');
      
      // Navigate to the character sheet
      navigate(`/characters/${newId}`);
    } catch (error) {
      console.error('Error creating character:', error);
      alert('Erro ao criar personagem. Tente novamente.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinCampaign = async () => {
    if (!user || !joinLink.trim()) {
      alert('Por favor, insira um link de campanha válido');
      return;
    }

    try {
      setIsJoining(true);
      
      // Extract campaign ID from URL
      let campaignId = '';
      
      // Handle different URL formats
      if (joinLink.includes('/campaigns/')) {
        // Extract ID from full URL like "http://localhost:5174/campaigns/abc123"
        campaignId = joinLink.split('/campaigns/')[1];
      } else {
        // Assume it's just the campaign ID
        campaignId = joinLink.trim();
      }

      // Remove any trailing slash or query params
      campaignId = campaignId.split('/')[0].split('?')[0];

      if (!campaignId) {
        alert('Link de campanha inválido. Verifique se o link está correto.');
        return;
      }

      console.log('🔗 Attempting to join campaign:', campaignId);

      // Check if campaign exists
      const campaign = await campaignService.getById(campaignId);
      
      if (!campaign) {
        alert('Campanha não encontrada. Verifique se o link está correto.');
        return;
      }

      // Check if user is already in the campaign
      if (campaign.gmId === user.id) {
        alert('Você já é o mestre desta campanha!');
        navigate(`/campaigns/${campaignId}`);
        return;
      }

      if (campaign.playerIds.includes(user.id)) {
        alert('Você já está participando desta campanha!');
        navigate(`/campaigns/${campaignId}`);
        return;
      }

      // Add user to campaign
      await campaignService.update(campaignId, {
        playerIds: [...campaign.playerIds, user.id]
      });
      
      // Clear the input and provide success feedback
      setJoinLink('');
      alert(`Você entrou na campanha "${campaign.name}" com sucesso!`);
      
      // Navigate to the campaign page
      navigate(`/campaigns/${campaignId}`);
      
    } catch (error) {
      console.error('Error joining campaign:', error);
      alert('Erro ao entrar na campanha. Tente novamente.');
    } finally {
      setIsJoining(false);
    }
  };

  // Handle character deletion
  const handleDeleteCharacter = async () => {
    if (!characterToDelete) return;

    try {
      setIsDeleting(true);
      await characterService.delete(characterToDelete.id!);
      
      // Close modal and reset state
      setShowDeleteModal(false);
      setCharacterToDelete(null);
    } catch (error) {
      console.error('Error deleting character:', error);
      alert('Erro ao deletar personagem. Tente novamente.');
    } finally {
      setIsDeleting(false);
    }
  };

  const openDeleteModal = (character: Character) => {
    setCharacterToDelete(character);
    setShowDeleteModal(true);
  };

  return (
    <div className="min-h-screen grimoire-bg relative overflow-hidden" style={{fontFamily: 'Cormorant Garamond, serif'}}>
      {/* Mystical Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Floating magical glyphs */}
        <div className="absolute top-1/4 left-1/4 text-6xl animate-pulse animate-float" style={{color: '#D4AF37', opacity: 0.15}}>✦</div>
        <div className="absolute top-1/3 right-1/4 text-4xl animate-pulse animate-float" style={{color: '#D4AF37', opacity: 0.2, animationDelay: '1s'}}>◈</div>
        <div className="absolute bottom-1/4 left-1/3 text-5xl animate-pulse animate-float" style={{color: '#D4AF37', opacity: 0.12, animationDelay: '2s'}}>⟐</div>
        <div className="absolute bottom-1/3 right-1/3 text-3xl animate-pulse animate-float" style={{color: '#D4AF37', opacity: 0.18, animationDelay: '3s'}}>◊</div>
        <div className="absolute top-10 left-10 text-4xl animate-shimmer" style={{color: '#D4AF37', opacity: 0.1}}>⚸</div>
        <div className="absolute bottom-10 right-10 text-5xl animate-shimmer" style={{color: '#D4AF37', opacity: 0.15, animationDelay: '1.5s'}}>⟡</div>
        
        {/* Arcane circles */}
        <div className="absolute top-10 right-10 w-32 h-32 border-2 border-yellow-600 rounded-full opacity-10 animate-arcane-spin"></div>
        <div className="absolute bottom-20 left-10 w-24 h-24 border border-yellow-600 rounded-full opacity-8 animate-arcane-spin" style={{animationDirection: 'reverse', animationDuration: '45s'}}></div>
        
        {/* Floating smoke/motes */}
        <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-yellow-600 rounded-full opacity-20 animate-smoke"></div>
        <div className="absolute top-3/4 left-1/4 w-1 h-1 bg-yellow-600 rounded-full opacity-25 animate-smoke" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-1/4 right-1/3 w-1.5 h-1.5 bg-yellow-600 rounded-full opacity-15 animate-smoke" style={{animationDelay: '4s'}}></div>
      </div>

      {/* Header - Book Spine */}
      <header className="relative z-20 book-spine">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-8 py-6">
          {/* Embossed Logo */}
          <div className="flex items-center gap-8">
            <div className="mystical-glow ink-texture" 
                 style={{
                   fontFamily: 'Cinzel Decorative, serif', 
                   fontSize: '2rem',
                   fontWeight: 700,
                   color: '#D4AF37',
                   letterSpacing: '2px'
                 }}>
              ⟐ ETMOS RPG ⟐
            </div>
            
            {/* Leather bookmarks navigation */}
            <div className="flex gap-1">
              <Link 
                to="/" 
                className="leather-bookmark px-4 py-3 text-yellow-200 hover:text-amber-900 font-semibold"
              >
                🏰 Home
              </Link>
              <div className="leather-bookmark active px-4 py-3 font-bold">
                📜 Grimório
              </div>
            </div>
          </div>

          {/* Wax-sealed user crest */}
          <Link 
            to="/profile" 
            className="wax-seal w-14 h-14 rounded-full flex items-center justify-center hover:scale-110 transition-all duration-300"
          >
            <FiUser size={24} style={{color: '#3B1A4A'}} className="font-bold" />
          </Link>
        </div>
      </header>

      {/* Main Spellbook Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-8 py-8">
        {/* Welcome Banner Scroll */}
        <div className="text-center mb-10 relative">
          <div className="aged-scroll inline-block px-12 py-8 relative">
            <h1 className="mystical-glow ink-texture mb-3" 
                style={{
                  fontFamily: 'Cinzel Decorative, serif',
                  fontSize: '2.5rem',
                  fontWeight: 700,
                  color: '#3B1A4A'
                }}>
              Bem-vindo, {displayName}!
            </h1>
            <p className="text-lg" style={{color: '#8B4513', fontWeight: 500}}>
              Suas jornadas arcanas em Etmos aguardam nas páginas seguintes
            </p>
          </div>
        </div>

        {/* Incantation Input Scroll */}
        <div className="mb-10 flex justify-center">
          <div className="aged-scroll p-6 max-w-3xl w-full">
            <div className="flex items-center gap-4">
              <FiLink size={24} style={{color: '#8B4513'}} />
              <input
                type="text"
                placeholder="Inscreva aqui o código arcano da campanha..."
                className="arcane-input flex-1 px-4 py-3 font-medium"
                value={joinLink}
                onChange={e => setJoinLink(e.target.value)}
              />
              <button
                className={`rune-button px-6 py-3 font-bold transition-all ${
                  isJoining ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                onClick={handleJoinCampaign}
                disabled={isJoining}
              >
                {isJoining ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-current inline-block mr-2"></div>
                    Conjurando...
                  </>
                ) : (
                  '✨ Invocar'
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Two-Page Spellbook Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Page - Campanhas */}
          <div className="relative">
            <div className="parchment-texture rounded-lg border-4 p-8 min-h-[700px] relative transform rotate-1 shadow-2xl" style={{borderColor: '#D4AF37'}}>
              {/* Page binding holes */}
              <div className="absolute left-2 top-12 w-3 h-3 bg-gray-600 rounded-full opacity-40"></div>
              <div className="absolute left-2 top-24 w-3 h-3 bg-gray-600 rounded-full opacity-40"></div>
              <div className="absolute left-2 top-36 w-3 h-3 bg-gray-600 rounded-full opacity-40"></div>
              
              {/* Page header */}
              <div className="flex justify-between items-center mb-8">
                <h2 className="mystical-glow ink-texture flex items-center gap-3" 
                    style={{
                      fontFamily: 'Cinzel Decorative, serif',
                      fontSize: '2rem',
                      fontWeight: 700,
                      color: '#3B1A4A'
                    }}>
                  📜 Minhas Campanhas
                </h2>
                <button
                  className="rune-button px-4 py-3 animate-pulse-glow hover:animate-none"
                  onClick={() => setShowCampaignModal(true)}
                >
                  ✨ Nova Campanha
                </button>
              </div>

              {/* Campaign scrolls */}
              <div className="space-y-6">
                {loadingCampaigns ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 mx-auto mb-4" style={{borderColor: '#3B1A4A'}}></div>
                    <p style={{color: '#8B4513', fontSize: '1.1rem'}}>Revelando campanhas antigas...</p>
                  </div>
                ) : campaigns.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4" style={{color: '#D4AF37', opacity: 0.4}}>📜</div>
                    <p style={{color: '#8B4513', fontSize: '1.2rem', fontWeight: 600}}>Nenhuma saga encontrada</p>
                    <p style={{color: '#A0522D', fontSize: '1rem'}}>Inicie uma nova jornada épica</p>
                  </div>
                ) : (
                  campaigns.map((c) => {
                    const isOwner = c.gmId === user?.id;
                    const statusDisplay = c.status === 'active' ? 'Ativa' : c.status === 'planning' ? 'Planejando' : 'Concluída';
                    const statusColor = c.status === 'active' ? '#2D5016' : c.status === 'planning' ? '#8B4513' : '#654321';
                    
                    return (
                      <div key={c.id} className="aged-scroll p-6 hover:scale-[1.02] transition-transform group">
                        <div className="flex items-start justify-between mb-4">
                          <h3 className="mystical-glow flex items-center gap-2" 
                              style={{
                                fontFamily: 'Cinzel Decorative, serif',
                                fontSize: '1.3rem',
                                fontWeight: 600,
                                color: '#3B1A4A'
                              }}>
                            {isOwner ? 
                              <span style={{color: '#D4AF37'}} title="Mestre da Saga">🏆</span> : 
                              <span style={{color: '#8B4513'}} title="Aventureiro">⚔️</span>
                            }
                            {c.name}
                          </h3>
                          <Link 
                            to={`/campaigns/${c.id}`} 
                            className="transition-all transform hover:scale-125 group-hover:animate-pulse"
                            style={{color: '#8B4513'}}
                            title="Abrir Grimório"
                          >
                            <FiExternalLink size={20} />
                          </Link>
                        </div>
                        
                        <p className="mb-4 leading-relaxed" style={{color: '#654321', fontSize: '1rem'}}>
                          {c.description}
                        </p>
                        
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-1" style={{color: '#8B4513'}}>
                            <FiUsers /> {c.playerIds.length + 1} almas
                          </span>
                          <span className="font-bold flex items-center gap-1" style={{color: statusColor}}>
                            <span className="w-2 h-2 rounded-full" style={{backgroundColor: statusColor}}></span>
                            {statusDisplay}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right Page - Characters */}
          <div className="relative">
            <div className="parchment-texture rounded-lg border-4 p-8 min-h-[700px] relative transform -rotate-1 shadow-2xl" style={{borderColor: '#D4AF37'}}>
              {/* Page binding holes */}
              <div className="absolute right-2 top-12 w-3 h-3 bg-gray-600 rounded-full opacity-40"></div>
              <div className="absolute right-2 top-24 w-3 h-3 bg-gray-600 rounded-full opacity-40"></div>
              <div className="absolute right-2 top-36 w-3 h-3 bg-gray-600 rounded-full opacity-40"></div>
              
              {/* Page header */}
              <div className="flex justify-between items-center mb-8">
                <h2 className="mystical-glow ink-texture flex items-center gap-3" 
                    style={{
                      fontFamily: 'Cinzel Decorative, serif',
                      fontSize: '2rem',
                      fontWeight: 700,
                      color: '#3B1A4A'
                    }}>
                  ⭐ Meus Heróis
                </h2>
                <button
                  className="rune-button px-4 py-3 animate-pulse-glow hover:animate-none"
                  onClick={() => setShowCharacterModal(true)}
                >
                  ✨ Novo Herói
                </button>
              </div>

              {/* Character cards */}
              <div className="space-y-4">
                {loadingCharacters ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 mx-auto mb-4" style={{borderColor: '#3B1A4A'}}></div>
                    <p style={{color: '#8B4513', fontSize: '1.1rem'}}>Invocando heróis...</p>
                  </div>
                ) : characters.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4" style={{color: '#D4AF37', opacity: 0.4}}>⚔️</div>
                    <p style={{color: '#8B4513', fontSize: '1.2rem', fontWeight: 600}}>Nenhum herói encontrado</p>
                    <p style={{color: '#A0522D', fontSize: '1rem'}}>Crie seu primeiro aventureiro</p>
                  </div>
                ) : (
                  characters.map((char) => (
                    <div 
                      key={char.id} 
                      className="aged-scroll p-4 hover:scale-[1.02] transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="wax-seal w-12 h-12 flex items-center justify-center">
                            <FiUser size={20} style={{color: '#3B1A4A'}} />
                          </div>
                          <div>
                            <h3 className="mystical-glow" 
                                style={{
                                  fontFamily: 'Cinzel Decorative, serif',
                                  fontSize: '1.2rem',
                                  fontWeight: 600,
                                  color: '#3B1A4A'
                                }}>
                              {char.nome}
                            </h3>
                            <p style={{color: '#8B4513', fontSize: '0.9rem'}}>
                              {char.idade} Anos • Nível {char.nivel} ✨
                            </p>
                          </div>
                        </div>
                        
                        {/* Action buttons */}
                        <div className="flex gap-2 opacity-60 group-hover:opacity-100 transition">
                          <Link 
                            to={`/characters/${char.id}`}
                            className="transition-all transform hover:scale-125"
                            style={{color: '#8B4513'}}
                            title="Editar Herói"
                          >
                            <FiEdit3 size={18} />
                          </Link>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              openDeleteModal(char);
                            }}
                            className="transition-all transform hover:scale-125"
                            style={{color: '#8B0000'}}
                            title="Banir das Terras"
                          >
                            🔥
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Campaign Modal */}
      {showCampaignModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="aged-scroll p-8 w-full max-w-md relative">
            <h3 className="mystical-glow ink-texture text-center mb-6" 
                style={{
                  fontFamily: 'Cinzel Decorative, serif',
                  fontSize: '1.8rem',
                  fontWeight: 700,
                  color: '#3B1A4A'
                }}>
              ✦ Nova Saga Épica ✦
            </h3>
            
            <input
              type="text"
              placeholder="Nome da saga..."
              className="arcane-input w-full mb-4 px-4 py-3"
              value={campaignName}
              onChange={e => setCampaignName(e.target.value)}
            />
            
            <textarea
              placeholder="Crônicas e descrição da jornada..."
              className="arcane-input w-full mb-6 px-4 py-3 h-24 resize-none"
              value={campaignDesc}
              onChange={e => setCampaignDesc(e.target.value)}
            />
            
            <div className="flex justify-end gap-3">
              <button 
                className="px-6 py-2 rounded-lg transition"
                style={{backgroundColor: '#654321', color: '#f4f1e8'}}
                onClick={() => setShowCampaignModal(false)}
                disabled={isCreating}
              >
                Cancelar
              </button>
              <button 
                className={`rune-button px-6 py-2 ${isCreating ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={handleCreateCampaign}
                disabled={isCreating || !campaignName.trim()}
              >
                {isCreating ? 'Conjurando...' : '✨ Criar Saga'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Character Modal */}
      {showCharacterModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="aged-scroll p-8 w-full max-w-md relative">
            <h3 className="mystical-glow ink-texture text-center mb-6" 
                style={{
                  fontFamily: 'Cinzel Decorative, serif',
                  fontSize: '1.8rem',
                  fontWeight: 700,
                  color: '#3B1A4A'
                }}>
              ⟐ Invocar Novo Herói ⟐
            </h3>
            
            <input
              type="text"
              placeholder="Nome do herói..."
              className="arcane-input w-full mb-6 px-4 py-3"
              value={characterName}
              onChange={e => setCharacterName(e.target.value)}
              disabled={isCreating}
            />
            
            <div className="flex justify-end gap-3">
              <button 
                className="px-6 py-2 rounded-lg transition"
                style={{backgroundColor: '#654321', color: '#f4f1e8'}}
                onClick={() => setShowCharacterModal(false)}
                disabled={isCreating}
              >
                Cancelar
              </button>
              <button 
                className={`rune-button px-6 py-2 ${isCreating ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={handleCreateCharacter}
                disabled={isCreating || !characterName.trim()}
              >
                {isCreating ? 'Invocando...' : '✨ Criar Herói'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Character Confirmation Modal */}
      {showDeleteModal && characterToDelete && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="aged-scroll p-8 w-full max-w-md relative" style={{borderColor: '#8B0000'}}>
            <h3 className="text-center mb-6" 
                style={{
                  fontFamily: 'Cinzel Decorative, serif',
                  fontSize: '1.8rem',
                  fontWeight: 700,
                  color: '#8B0000',
                  textShadow: '0 0 10px rgba(139, 0, 0, 0.6)'
                }}>
              ⚠ Banimento Eterno ⚠
            </h3>
            
            <p className="text-center mb-6 leading-relaxed" style={{color: '#654321', fontSize: '1.1rem'}}>
              Deseja banir <strong style={{color: '#8B0000'}}>{characterToDelete.nome}</strong> das terras de Etmos? 
              Esta magia sombria não pode ser desfeita.
            </p>
            
            <div className="flex justify-end gap-3">
              <button 
                className="px-6 py-2 rounded-lg transition"
                style={{backgroundColor: '#654321', color: '#f4f1e8'}}
                onClick={() => {
                  setShowDeleteModal(false);
                  setCharacterToDelete(null);
                }}
                disabled={isDeleting}
              >
                Cancelar
              </button>
              <button 
                className={`px-6 py-2 rounded-lg font-bold transition-all ${
                  isDeleting ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
                }`}
                style={{
                  backgroundColor: '#8B0000', 
                  color: '#f4f1e8',
                  boxShadow: isDeleting ? 'none' : '0 4px 15px rgba(139, 0, 0, 0.4)'
                }}
                onClick={handleDeleteCharacter}
                disabled={isDeleting}
              >
                {isDeleting ? 'Banindo...' : '🔥 Banir Herói'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 