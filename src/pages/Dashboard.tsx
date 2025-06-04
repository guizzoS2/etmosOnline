import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { characterService, campaignService } from '../services/firestore';
import type { Character, Campaign } from '../types';

import { FiAward, FiUsers, FiExternalLink, FiChevronRight, FiPlus, FiUser, FiLink, FiLock, FiTrash2 } from 'react-icons/fi';
import Header from '../components/Header';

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



export default function Dashboard() {
  const { user } = useAuth();
  const displayName = user?.displayName || 'Orador';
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
        fadiga: { current: 0, max: 5, modifier: 0 },
        ferimentos: { current: 0, max: 3, modifier: 0 },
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
      await campaignService.addPlayer(campaignId, user.id);
      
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
    <div className="min-h-screen bg-gradient-to-br from-etmos-dark via-etmos-purple to-black text-white font-sans">
      <Header />
      
      {/* Main Content */}
      <div className="pt-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
          {/* Welcome */}
          <div className="text-center mb-6 md:mb-8">
            <h1 className="text-2xl md:text-4xl font-bold text-etmos-gold mb-2 font-cinzel">
              Bem vindo, {displayName}!
            </h1>
            <p className="text-base md:text-lg text-gray-200">Suas aventuras em Etmos o esperam</p>
          </div>

          {/* Join Campaign */}
          <div className="mb-6 md:mb-8">
            <div className="bg-etmos-purple/80 rounded-2xl p-4 md:p-6 flex flex-col md:flex-row items-center gap-4 shadow-lg border border-etmos-gold/40">
              <FiLink size={24} className="text-etmos-gold flex-shrink-0" />
              <input
                type="text"
                placeholder="Cole o link da campanha para entrar"
                className="flex-1 px-4 py-3 md:py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold text-base md:text-sm"
                value={joinLink}
                onChange={e => setJoinLink(e.target.value)}
              />
              <button
                className={`px-6 py-3 md:py-2 rounded-lg font-bold transition flex items-center justify-center gap-2 w-full md:w-auto min-h-[2.5rem] ${
                  isJoining 
                    ? 'bg-gray-500 text-gray-300 cursor-not-allowed' 
                    : 'bg-etmos-gold text-etmos-dark hover:bg-opacity-90'
                }`}
                onClick={handleJoinCampaign}
                disabled={isJoining}
              >
                {isJoining ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-gray-300"></div>
                    Entrando...
                  </>
                ) : (
                  'Entrar'
                )}
              </button>
            </div>
          </div>

          {/* Campaigns Section */}
          <section className="mb-6 md:mb-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 md:mb-6 gap-4">
              <h2 className="text-xl md:text-2xl font-bold text-etmos-gold flex items-center gap-2 font-cinzel">
                <FiAward /> Minhas Campanhas
              </h2>
              <button
                className="w-full md:w-auto px-5 py-3 md:py-2 rounded-lg border-2 border-etmos-gold text-etmos-gold font-bold bg-etmos-dark hover:bg-etmos-gold hover:text-etmos-dark transition flex items-center justify-center gap-2 min-h-[2.5rem]"
                onClick={() => setShowCampaignModal(true)}
              >
                <FiPlus /> Nova Campanha
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {loadingCampaigns ? (
                <div className="col-span-full text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-etmos-gold mx-auto mb-4"></div>
                  <p className="text-gray-400">Carregando campanhas...</p>
                </div>
              ) : campaigns.length === 0 ? (
                <div className="col-span-full text-center py-8">
                  <p className="text-gray-400">Nenhuma campanha encontrada</p>
                  <p className="text-sm text-gray-500 mt-2">Crie uma nova campanha ou entre em uma existente</p>
                </div>
              ) : (
                campaigns.map((c) => {
                  const isOwner = c.gmId === user?.id;
                  const statusDisplay = c.status === 'active' ? 'Ativa' : c.status === 'planning' ? 'Planejando' : 'Concluída';
                  const statusColor = c.status === 'active' ? 'bg-green-400' : c.status === 'planning' ? 'bg-yellow-400' : 'bg-gray-400';
                  
                  return (
                    <Link 
                      key={c.id}
                      to={`/campaigns/${c.id}`}
                      className="block relative bg-etmos-purple/90 rounded-xl p-6 shadow-xl border-2 border-etmos-gold hover:scale-[1.02] transition-transform cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xl font-bold text-etmos-gold font-serif">{c.name}</h3>
                        <span title={isOwner ? 'Você é o mestre' : 'Você é jogador'} className="text-2xl">
                          {isOwner ? <FiAward className="text-etmos-gold" /> : <FiLock className="text-gray-300" />}
                        </span>
                      </div>
                      <p className="text-gray-200 mb-4">{c.description}</p>
                      <div className="flex items-center gap-6 text-sm text-gray-300 mb-3">
                        <span className="flex items-center gap-1"><FiUsers /> {c.playerIds.length} jogadores</span>
                        <span className="flex items-center gap-1">
                          <span className={`w-2 h-2 rounded-full ${statusColor}`}></span>
                          {statusDisplay}
                        </span>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </section>

          {/* Characters Section */}
          <section className="mb-8">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
              <h2 className="text-2xl font-bold text-etmos-gold flex items-center gap-2 font-cinzel">
                <FiUser /> Meus Personagens
              </h2>
              <button
                className="w-full md:w-auto px-5 py-3 md:py-2 rounded-lg border-2 border-etmos-gold text-etmos-gold font-bold bg-etmos-dark hover:bg-etmos-gold hover:text-etmos-dark transition flex items-center justify-center gap-2 min-h-[2.5rem]"
                onClick={() => setShowCharacterModal(true)}
              >
                <FiPlus /> Novo Personagem
              </button>
            </div>
            
            {loadingCharacters ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-etmos-gold mx-auto mb-4"></div>
                <p className="text-gray-400">Carregando personagens...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {characters.map((char) => (
                  <div 
                    key={char.id} 
                    className="relative bg-etmos-purple/90 rounded-xl p-6 shadow-xl border-2 border-etmos-gold hover:scale-[1.02] transition-transform group"
                  >
                    {/* Clickable overlay for navigation */}
                    <Link 
                      to={`/characters/${char.id}`}
                      className="absolute inset-0 z-0"
                      aria-label={`Editar personagem ${char.nome}`}
                    />
                    
                    {/* Content with higher z-index */}
                    <div className="relative z-10 pointer-events-none">
                      <div className="flex items-center gap-3 mb-2">
                        <FiUser className="text-2xl text-etmos-gold" />
                        <span className="text-lg font-bold text-etmos-gold font-serif">{char.nome}</span>
                      </div>
                      <div className="text-gray-200 text-sm">
                        {char.anoEscolar === 1 ? '1º Ano' : 
                         char.anoEscolar === 2 ? '2º Ano' : 
                         char.anoEscolar === 3 ? '3º Ano' : 
                         char.anoEscolar === 4 ? 'Graduação' : 
                         char.anoEscolar === 5 ? 'Graduado' : `${char.anoEscolar}º Ano`} • Nível {char.nivel} • {char.idade} anos
                      </div>
                      <div className="text-gray-400 text-xs">
                        Criado em: {char.createdAt.toDate().toLocaleDateString('pt-BR')}
                      </div>
                    </div>
                    
                    {/* Action button with proper event handling */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        openDeleteModal(char);
                      }}
                      className="absolute top-4 right-4 z-20 pointer-events-auto text-red-400 hover:text-red-300 transition opacity-60 group-hover:opacity-100 p-2 rounded-lg hover:bg-red-500/20"
                      title="Deletar personagem"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Campaign Modal */}
      {showCampaignModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-etmos-dark rounded-xl p-8 w-full max-w-md shadow-lg border-2 border-etmos-gold">
            <h3 className="text-xl font-bold text-etmos-gold mb-4">Nova Campanha</h3>
            <input
              type="text"
              placeholder="Nome da campanha"
              className="w-full mb-3 px-4 py-2 rounded-lg bg-etmos-purple text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold"
              value={campaignName}
              onChange={e => setCampaignName(e.target.value)}
            />
            <textarea
              placeholder="Descrição"
              className="w-full mb-3 px-4 py-2 rounded-lg bg-etmos-purple text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold"
              value={campaignDesc}
              onChange={e => setCampaignDesc(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <button 
                className="px-4 py-2 rounded bg-gray-600 text-white hover:bg-gray-700 transition" 
                onClick={() => setShowCampaignModal(false)}
                disabled={isCreating}
              >
                Cancelar
              </button>
              <button 
                className={`px-4 py-2 rounded font-bold transition ${
                  isCreating 
                    ? 'bg-gray-600 cursor-not-allowed' 
                    : 'bg-etmos-gold text-etmos-dark hover:bg-opacity-90'
                }`}
                onClick={handleCreateCampaign}
                disabled={isCreating || !campaignName.trim()}
              >
                {isCreating ? 'Criando...' : 'Criar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Character Modal */}
      {showCharacterModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-etmos-dark rounded-xl p-8 w-full max-w-md shadow-lg border-2 border-etmos-gold">
            <h3 className="text-xl font-bold text-etmos-gold mb-4">Novo Personagem</h3>
            <input
              type="text"
              placeholder="Nome do personagem"
              className="w-full mb-3 px-4 py-2 rounded-lg bg-etmos-purple text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold"
              value={characterName}
              onChange={e => setCharacterName(e.target.value)}
              disabled={isCreating}
            />
            <div className="flex justify-end gap-2">
              <button 
                className="px-4 py-2 rounded bg-gray-600 text-white hover:bg-gray-700 transition" 
                onClick={() => setShowCharacterModal(false)}
                disabled={isCreating}
              >
                Cancelar
              </button>
              <button 
                className={`px-4 py-2 rounded font-bold transition ${
                  isCreating 
                    ? 'bg-gray-600 cursor-not-allowed' 
                    : 'bg-etmos-gold text-etmos-dark hover:bg-opacity-90'
                }`}
                onClick={handleCreateCharacter}
                disabled={isCreating || !characterName.trim()}
              >
                {isCreating ? 'Criando...' : 'Criar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Character Confirmation Modal */}
      {showDeleteModal && characterToDelete && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-etmos-dark rounded-xl p-8 w-full max-w-md shadow-lg border-2 border-red-500">
            <h3 className="text-xl font-bold text-red-400 mb-4">Confirmar Exclusão</h3>
            <p className="text-gray-200 mb-6">
              Tem certeza que deseja deletar o personagem <strong className="text-etmos-gold">{characterToDelete.nome}</strong>? 
              Esta ação não pode ser desfeita.
            </p>
            <div className="flex justify-end gap-2">
              <button 
                className="px-4 py-2 rounded bg-gray-600 text-white hover:bg-gray-700 transition" 
                onClick={() => {
                  setShowDeleteModal(false);
                  setCharacterToDelete(null);
                }}
                disabled={isDeleting}
              >
                Cancelar
              </button>
              <button 
                className={`px-4 py-2 rounded font-bold transition ${
                  isDeleting 
                    ? 'bg-gray-600 cursor-not-allowed' 
                    : 'bg-red-600 text-white hover:bg-red-700'
                }`}
                onClick={handleDeleteCharacter}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deletando...' : 'Deletar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 