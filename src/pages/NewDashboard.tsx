import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { characterService, campaignService, userLimitsService } from '../services/firestore';
import type { Character, Campaign } from '../types';
import { FiArrowRight, FiPlusCircle, FiUsers, FiTrash2, FiChevronLeft, FiChevronRight, FiUser } from 'react-icons/fi';
import Modal from '../components/Modal';
import { migrateAvatarPath } from '../utils/avatarUtils';

const CampaignCard: React.FC<{ campaign: Campaign; userId: string }> = ({ campaign, userId }) => {
  const navigate = useNavigate();

  // Function to handle click, navigates to the new campaign page
  const handleCampaignClick = () => {
    if (campaign.id) {
      navigate(`/campaigns/${campaign.id}`);
    }
  };

  // Determine user role in campaign
  const isGM = campaign.gmId === userId;
  const roleLabel = isGM ? 'Mestre' : 'Jogador';

  const statusColors: { [key: string]: string } = {
    active: 'bg-green-500',
    planning: 'bg-yellow-500',
    completed: 'bg-gray-500',
  };

  const statusTranslations: { [key: string]: string } = {
    active: 'Ativa',
    planning: 'Planejando',
    completed: 'Concluída'
  }

  // Making the entire card clickable
  return (
    <div 
      onClick={handleCampaignClick}
      className="bg-[#1A1625] rounded-lg p-5 flex flex-col justify-between h-48 cursor-pointer
                 border-2 border-transparent hover:border-gold transition-all duration-300 relative"
    >
      {/* Role Tag */}
      <div className={`absolute top-3 right-3 px-2 py-1 text-xs font-semibold rounded-full text-white ${
        isGM ? 'bg-gold/90' : 'bg-[#8A63D2]/90'
      }`}>
        {roleLabel}
      </div>

      <div>
        <h3 className="text-lg font-bold text-gold playfair-display pr-20">{campaign.name}</h3>
        <p className="text-sm text-gray-400 mt-1 line-clamp-3">{campaign.description}</p>
      </div>
      <div className="flex justify-between items-center mt-4">
        <span className={`px-2 py-1 text-xs font-semibold rounded-full text-white ${statusColors[campaign.status] || 'bg-gray-500'}`}>
          {statusTranslations[campaign.status] || 'Desconhecido'}
        </span>
        <div className="flex items-center text-gray-400">
          <FiUsers className="mr-1" />
          <span>{campaign.playerIds.length}</span>
        </div>
      </div>
    </div>
  );
};

const CharacterRow = ({ character, onDelete }: { character: Character, onDelete: (character: Character) => void }) => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleCharacterNavigation = () => {
          navigate(`/characters/${character.id}`);
  };

  return (
    <tr 
      key={character.id} 
      className={`border-b border-gray-700 ${
        isMobile 
          ? 'cursor-pointer active:bg-[#231F32]' 
          : 'hover:bg-[#231F32] group'
      } transition-colors`}
      onClick={isMobile ? handleCharacterNavigation : undefined}
    >
      <td 
        className={`p-4 font-semibold ${!isMobile ? 'cursor-pointer' : ''}`}
        onClick={!isMobile ? () => navigate(`/characters/${character.id}`) : undefined}
      >
        {character.nome}
      </td>
      <td className="p-4 text-gray-400 hidden md:table-cell">
        {character.nivel}
      </td>
      <td className="p-4 text-gray-400 hidden md:table-cell">
        {character.anoEscolar === 1 ? '1º Ano' : 
         character.anoEscolar === 2 ? '2º Ano' : 
         character.anoEscolar === 3 ? '3º Ano' : 
         character.anoEscolar === 4 ? 'Graduação' : 
         character.anoEscolar === 5 ? 'Graduado' : `${character.anoEscolar}º Ano`}
      </td>
      <td className="p-4 text-gray-400 text-sm hidden md:table-cell">
        {character.createdAt.toDate().toLocaleDateString('pt-BR')}
      </td>
      <td className="p-4 w-16">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(character);
          }}
          className={`p-2 text-red-400 transition rounded-lg ${
            isMobile 
              ? 'opacity-100 active:bg-red-500/20 active:text-red-300' 
              : 'opacity-0 group-hover:opacity-100 hover:text-red-300 hover:bg-red-500/20'
          }`}
          title="Deletar personagem"
        >
          <FiTrash2 size={16} />
        </button>
      </td>
    </tr>
  );
};

const MyCharactersSection = ({ characters, loading, onCreate, onDelete, userLimits }: { characters: Character[], loading: boolean, onCreate: () => void, onDelete: (character: Character) => void, userLimits: {characterLimit: number, campaignLimit: number} }) => {
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (loading) {
    return (
      <section className="mt-12">
        <div>
          <h2 className="text-2xl font-bold text-gold playfair-display">Meus Personagens</h2>
          <p className="text-sm text-gray-400 mt-1">Carregando personagens...</p>
        </div>
      </section>
    )
  }

  return (
    <section className="mt-12">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gold playfair-display">Meus Personagens</h2>
        <p className="text-sm text-gray-400 mt-1">
          {characters.length}/{userLimits.characterLimit} personagens criados
        </p>
      </div>
      <div className="bg-[#1A1625] rounded-lg overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5">
            <tr>
              <th className="p-4 font-semibold">Nome</th>
              <th className="p-4 font-semibold hidden md:table-cell">Nível</th>
              <th className="p-4 font-semibold hidden md:table-cell">Ano</th>
              <th className="p-4 font-semibold hidden md:table-cell">Criação</th>
              <th className="p-4 w-16"></th>
            </tr>
          </thead>
          <tbody>
            {characters.map(character => (
              <CharacterRow key={character.id} character={character} onDelete={onDelete} />
            ))}
             {/* Add new character row */}
              <tr className="border-b border-gray-700">
                  <td colSpan={5} className="p-0">
                      <button 
                        onClick={() => {
                          if (characters.length >= userLimits.characterLimit) {
                            alert(`Você atingiu o limite máximo de ${userLimits.characterLimit} personagens.`);
                            return;
                          }
                          onCreate();
                        }}
                        className={`w-full flex items-center justify-center gap-2 p-4 transition-colors ${
                          characters.length >= userLimits.characterLimit
                            ? 'text-gray-600 cursor-not-allowed'
                            : isMobile 
                              ? 'text-gray-400 active:text-gold active:bg-[#231F32]'
                              : 'text-gray-400 hover:text-gold hover:bg-[#231F32]'
                        }`}
                        disabled={characters.length >= userLimits.characterLimit}
                      >
                          <FiPlusCircle />
                          <span>
                            {characters.length >= userLimits.characterLimit
                              ? 'Limite de Personagens Atingido'
                              : 'Criar Novo Personagem'
                            }
                          </span>
                      </button>
                  </td>
              </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function NewDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const displayName = user?.displayName?.split(' ')[0] || 'Alex';

  // State
  const [joinLink, setJoinLink] = useState('');
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loadingCharacters, setLoadingCharacters] = useState(true);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loadingCampaigns, setLoadingCampaigns] = useState(true);
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [isCharacterModalOpen, setIsCharacterModalOpen] = useState(false);
  const [newCampaignName, setNewCampaignName] = useState('');
  const [newCampaignDesc, setNewCampaignDesc] = useState('');
  const [newCharacterName, setNewCharacterName] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [characterToDelete, setCharacterToDelete] = useState<Character | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // User limits state
  const [userLimits, setUserLimits] = useState<{characterLimit: number, campaignLimit: number}>({
    characterLimit: 5,
    campaignLimit: 3
  });
  
  // Mobile campaign navigation state
  const [currentCampaignIndex, setCurrentCampaignIndex] = useState(0);

  // Fetching data from Firebase
  useEffect(() => {
    if (!user) return;

    const fetchCampaigns = async () => {
      setLoadingCampaigns(true);
      const gmCampaigns = await campaignService.getByGmId(user.id);
      const playerCampaigns = await campaignService.getByPlayerId(user.id);
      

      
      // Combine and remove duplicates
      const allCampaigns = [...gmCampaigns, ...playerCampaigns];
      const uniqueCampaigns = allCampaigns.filter(
        (campaign, index, self) => index === self.findIndex((c) => c.id === campaign.id)
      );
      

      
      setCampaigns(uniqueCampaigns);
      setLoadingCampaigns(false);
    };

    const fetchCharacters = async () => {
      setLoadingCharacters(true);
      const userCharacters = await characterService.getByUserId(user.id);
      setCharacters(userCharacters);
      setLoadingCharacters(false);
    };

    const fetchUserLimits = async () => {
      const limits = await userLimitsService.getUserLimits(user.id);
      setUserLimits(limits);
    };

    fetchCampaigns();
    fetchCharacters();
    fetchUserLimits();
  }, [user]);

  const handleCreateCharacter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newCharacterName) return;

    // Check character limit
    if (characters.length >= userLimits.characterLimit) {
      alert(`Você atingiu o limite máximo de ${userLimits.characterLimit} personagens.`);
      return;
    }

    try {
      const newCharacterId = await characterService.createDefault(user.id, newCharacterName);
      setIsCharacterModalOpen(false);
      setNewCharacterName('');
              navigate(`/characters/${newCharacterId}`);
    } catch (error) {
      console.error("Failed to create character:", error);
      alert("Ocorreu um erro ao criar o personagem.");
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newCampaignName) return;

    // Check campaign limit (only count campaigns created by user)
    const ownedCampaigns = campaigns.filter(campaign => campaign.gmId === user.id);
    if (ownedCampaigns.length >= userLimits.campaignLimit) {
      alert(`Você atingiu o limite máximo de ${userLimits.campaignLimit} campanhas criadas.`);
      return;
    }

    try {
      const newCampaign: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt'> = {
        name: newCampaignName,
        description: newCampaignDesc || "Uma nova aventura começa...",
        gmId: user.id,
        playerIds: [],
        status: 'planning',
        magicCardBoards: { [user.id]: [] },
      };
      const newCampaignId = await campaignService.create(newCampaign);
      setIsCampaignModalOpen(false);
      setNewCampaignName('');
      setNewCampaignDesc('');
              navigate(`/campaigns/${newCampaignId}/manage`);
    } catch (error) {
      console.error("Failed to create campaign:", error);
      alert("Ocorreu um erro ao criar a campanha.");
    }
  };

  const handleDeleteCharacter = async () => {
    if (!characterToDelete) return;

    try {
      setIsDeleting(true);
      await characterService.delete(characterToDelete.id!);
      
      // Update local state to remove the deleted character
      setCharacters(prev => prev.filter(char => char.id !== characterToDelete.id));
      
      // Close modal and reset state
      setIsDeleteModalOpen(false);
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
    setIsDeleteModalOpen(true);
  };

  const handleJoinCampaign = async () => {
    if (!joinLink.trim() || !user) return;

    try {
      // Extract campaign ID from the link
      // Expected format: http://localhost:5175/campaigns/CAMPAIGN_ID
      const campaignIdMatch = joinLink.match(/\/campaigns\/([^\/\?]+)/);
      if (!campaignIdMatch) {
        alert('Link de campanha inválido. Verifique se copiou o link completo.');
        return;
      }

      const campaignId = campaignIdMatch[1];

      // Get the campaign to check if it exists and user isn't already in it
      const campaign = await campaignService.getById(campaignId);
      if (!campaign) {
        alert('Campanha não encontrada. Verifique se o link está correto.');
        return;
      }

      // Check if user is already in the campaign
      if (campaign.playerIds.includes(user.id) || campaign.gmId === user.id) {
        alert('Você já faz parte desta campanha.');
        return;
      }

      // Add user to the campaign
      const updatedPlayerIds = [...campaign.playerIds, user.id];
      await campaignService.update(campaignId, { playerIds: updatedPlayerIds });

      // Refresh campaigns list
      const gmCampaigns = await campaignService.getByGmId(user.id);
      const playerCampaigns = await campaignService.getByPlayerId(user.id);
      

      
      const allCampaigns = [...gmCampaigns, ...playerCampaigns];
      const uniqueCampaigns = allCampaigns.filter(
        (campaign, index, self) => index === self.findIndex((c) => c.id === campaign.id)
      );
      setCampaigns(uniqueCampaigns);

      // Clear the input and show success
      setJoinLink('');
      alert('Você entrou na campanha com sucesso!');

      // Navigate to the campaign
      navigate(`/campaigns/${campaignId}`);
    } catch (error) {
      console.error('Error joining campaign:', error);
      alert('Erro ao entrar na campanha. Tente novamente.');
    }
  };

  return (
    <>
      <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans">
        {/* Navbar */}
        <nav className="fixed w-full z-50 top-0 left-0 bg-[#0D0B14]/80 backdrop-blur-lg border-b border-white/10">
          <div className="max-w-7xl mx-auto nav-safe flex justify-between items-center">
            {/* Left side */}
            <div className="flex-shrink-0">
              <Link to="/dashboard" className="text-xl font-bold text-white">
                Etmos RPG
              </Link>
            </div>

            {/* Right side */}
            <div className="flex items-center space-x-6">
              <div className="hidden md:flex items-center space-x-6">
                <Link to="/" className="text-gray-300 hover:text-white transition-colors text-sm font-medium">Home</Link>
                <Link to="/dashboard" className="text-white text-sm font-medium">Dashboard</Link>
              </div>
              {user && (
                <Link to="/profile">
                  {migrateAvatarPath(user.photoURL) ? (
                    <img 
                      src={migrateAvatarPath(user.photoURL)} 
                      alt="User Avatar"
                      className="w-8 h-8 rounded-full cursor-pointer"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#8A63D2] flex items-center justify-center cursor-pointer hover:bg-[#7B58BC] transition-colors">
                      <FiUser className="text-white" size={16} />
                    </div>
                  )}
                </Link>
              )}
            </div>
          </div>
        </nav>
        
        <main className="content-safe pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Welcome Section */}
            <section className="mb-12 md:mb-16">
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-gold mb-2">Bem-vindo, {displayName}!</h1>
              <p className="text-base md:text-lg text-gray-400 mb-6 max-w-2xl">
                Há segredos no interstício. Há sussurros nos espaços. Há magia no meio.
              </p>
              <div className="max-w-md flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Cole o link da campanha"
                  className="w-full px-4 py-2 rounded-md bg-[#231F32] text-white placeholder-gray-400 border border-transparent focus:outline-none focus:ring-2 focus:ring-[#8A63D2] transition-all"
                  value={joinLink}
                  onChange={e => setJoinLink(e.target.value)}
                />
                <button 
                  onClick={handleJoinCampaign}
                  className="px-5 py-2 rounded-md bg-[#8A63D2] text-white font-semibold hover:bg-[#6a4ca6] transition-colors flex items-center gap-2 flex-shrink-0"
                >
                  Entrar <FiArrowRight />
                </button>
              </div>
            </section>

            {/* My Campaigns Section */}
            <section className="mt-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gold playfair-display">Minhas Campanhas</h2>
                  <p className="text-sm text-gray-400 mt-1">
                  {campaigns.filter(c => c.gmId === user?.id).length}/{userLimits.campaignLimit} campanhas • {campaigns.filter(c => c.gmId === user?.id).length} criadas • {campaigns.filter(c => c.gmId !== user?.id).length} participando
                  </p>
                </div>
                
                {/* Mobile Navigation - Only visible on mobile */}
                <div className="flex md:hidden items-center gap-2">
                  {campaigns.length > 0 && (
                    <>
                      <button
                        onClick={() => setCurrentCampaignIndex(Math.max(0, currentCampaignIndex - 1))}
                        disabled={currentCampaignIndex === 0}
                        className={`p-2 rounded-full ${currentCampaignIndex === 0 ? 'text-gray-600 cursor-not-allowed' : 'text-gold hover:bg-gold/20'}`}
                      >
                        <FiChevronLeft size={20} />
                      </button>
                      <span className="text-sm text-gray-400 min-w-[60px] text-center">
                        {currentCampaignIndex + 1} / {campaigns.length + 1}
                      </span>
                      <button
                        onClick={() => setCurrentCampaignIndex(Math.min(campaigns.length, currentCampaignIndex + 1))}
                        disabled={currentCampaignIndex >= campaigns.length}
                        className={`p-2 rounded-full ${currentCampaignIndex >= campaigns.length ? 'text-gray-600 cursor-not-allowed' : 'text-gold hover:bg-gold/20'}`}
                      >
                        <FiChevronRight size={20} />
                      </button>
                    </>
                  )}
                </div>

                {/* Desktop Button - Hidden on mobile */}

              </div>
              
              {loadingCampaigns ? (
                <p className="text-gray-400">Carregando campanhas...</p>
              ) : campaigns.length === 0 ? (
                <>
                  {/* Mobile View - Show Create Card */}
                  <div className="block md:hidden">
                    <div 
                      onClick={() => {
                        const ownedCampaigns = campaigns.filter(campaign => campaign.gmId === user?.id);
                        if (ownedCampaigns.length >= userLimits.campaignLimit) {
                          alert(`Você atingiu o limite máximo de ${userLimits.campaignLimit} campanhas criadas.`);
                          return;
                        }
                        setIsCampaignModalOpen(true);
                      }}
                      className={`bg-[#1A1625] rounded-lg p-5 h-48 border-2 border-dashed flex items-center justify-center transition-colors cursor-pointer ${
                        campaigns.filter(campaign => campaign.gmId === user?.id).length >= userLimits.campaignLimit
                          ? 'border-gray-700 text-gray-600 cursor-not-allowed'
                          : 'border-gray-600 text-gray-400 hover:border-gold hover:text-gold'
                      }`}
                    >
                      <div className="text-center">
                        <FiPlusCircle className="mx-auto text-4xl"/>
                        <p className="mt-2 font-semibold">
                          {campaigns.filter(campaign => campaign.gmId === user?.id).length >= userLimits.campaignLimit
                            ? 'Limite Atingido'
                            : 'Criar Nova Campanha'
                          }
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Desktop View - Show Create Card */}
                  <div className="hidden md:block">
                    <div className="w-80">
                      <div 
                        onClick={() => {
                          if (campaigns.length >= userLimits.campaignLimit) {
                            alert(`Você atingiu o limite máximo de ${userLimits.campaignLimit} campanhas.`);
                            return;
                          }
                          setIsCampaignModalOpen(true);
                        }}
                        className={`bg-[#1A1625] rounded-lg p-5 h-48 border-2 border-dashed flex items-center justify-center transition-colors cursor-pointer ${
                          campaigns.length >= userLimits.campaignLimit
                            ? 'border-gray-700 text-gray-600 cursor-not-allowed'
                            : 'border-gray-600 text-gray-400 hover:border-gold hover:text-gold'
                        }`}
                      >
                        <div className="text-center">
                          <FiPlusCircle className="mx-auto text-4xl"/>
                          <p className="mt-2 font-semibold">
                            {campaigns.length >= userLimits.campaignLimit
                              ? 'Limite Atingido'
                              : 'Criar Nova Campanha'
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Mobile Single Campaign View */}
                  <div className="block md:hidden">
                    {currentCampaignIndex < campaigns.length ? (
                      <CampaignCard campaign={campaigns[currentCampaignIndex]} userId={user?.id || ''} />
                    ) : (
                      <div 
                        onClick={() => {
                          if (campaigns.length >= userLimits.campaignLimit) {
                            alert(`Você atingiu o limite máximo de ${userLimits.campaignLimit} campanhas.`);
                            return;
                          }
                          setIsCampaignModalOpen(true);
                        }}
                        className={`bg-[#1A1625] rounded-lg p-5 h-48 border-2 border-dashed flex items-center justify-center transition-colors cursor-pointer ${
                          campaigns.length >= userLimits.campaignLimit
                            ? 'border-gray-700 text-gray-600 cursor-not-allowed'
                            : 'border-gray-600 text-gray-400 hover:border-gold hover:text-gold'
                        }`}
                      >
                        <div className="text-center">
                          <FiPlusCircle className="mx-auto text-4xl"/>
                          <p className="mt-2 font-semibold">
                            {campaigns.length >= userLimits.campaignLimit
                              ? 'Limite Atingido'
                              : 'Criar Nova Campanha'
                            }
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Desktop Horizontal Scroll */}
                  <div className="hidden md:block overflow-x-auto">
                    <div className="flex gap-6 pb-4" style={{ minWidth: 'fit-content' }}>
                      {campaigns.map((campaign) => (
                        <div key={campaign.id} className="flex-shrink-0 w-80">
                          <CampaignCard campaign={campaign} userId={user?.id || ''} />
                        </div>
                      ))}
                      {/* Add new campaign card */}
                      <div className="flex-shrink-0 w-80">
                        <div 
                          onClick={() => {
                            if (campaigns.length >= userLimits.campaignLimit) {
                              alert(`Você atingiu o limite máximo de ${userLimits.campaignLimit} campanhas.`);
                              return;
                            }
                            setIsCampaignModalOpen(true);
                          }}
                          className={`bg-[#1A1625] rounded-lg p-5 h-48 border-2 border-dashed flex items-center justify-center transition-colors cursor-pointer ${
                            campaigns.length >= userLimits.campaignLimit
                              ? 'border-gray-700 text-gray-600 cursor-not-allowed'
                              : 'border-gray-600 text-gray-400 hover:border-gold hover:text-gold'
                          }`}
                        >
                          <div className="text-center">
                            <FiPlusCircle className="mx-auto text-4xl"/>
                            <p className="mt-2 font-semibold">
                              {campaigns.length >= userLimits.campaignLimit
                                ? 'Limite Atingido'
                                : 'Criar Nova Campanha'
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </section>

            {/* My Characters Section */}
            <MyCharactersSection characters={characters} loading={loadingCharacters} onCreate={() => setIsCharacterModalOpen(true)} onDelete={openDeleteModal} userLimits={userLimits} />
          </div>
        </main>
      </div>

      {/* Create Campaign Modal */}
      <Modal
        isOpen={isCampaignModalOpen}
        onClose={() => setIsCampaignModalOpen(false)}
        title="Criar Nova Campanha"
      >
        <form onSubmit={handleCreateCampaign} className="space-y-4">
          <div>
            <label htmlFor="campaignName" className="block text-sm font-medium text-gray-300 mb-2">Nome da Campanha</label>
            <input
              id="campaignName"
              type="text"
              value={newCampaignName}
              onChange={(e) => setNewCampaignName(e.target.value)}
              className="w-full p-3 rounded-md bg-[#231F32] text-gray-200 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#8A63D2]"
              placeholder="As Crônicas de Etmos"
              required
            />
          </div>
          <div>
            <label htmlFor="campaignDesc" className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
            <textarea
              id="campaignDesc"
              value={newCampaignDesc}
              onChange={(e) => setNewCampaignDesc(e.target.value)}
              rows={3}
              className="w-full p-3 rounded-md bg-[#231F32] text-gray-200 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#8A63D2]"
              placeholder="Uma breve sinopse da sua aventura..."
            />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={() => setIsCampaignModalOpen(false)} className="px-4 py-2 rounded-md bg-white/10 text-white font-bold hover:bg-white/20">
              Cancelar
            </button>
            <button type="submit" className="px-4 py-2 rounded-md bg-lilac text-white font-bold hover:bg-[#7B58BC]">
              Criar Campanha
            </button>
          </div>
        </form>
      </Modal>

      {/* Create Character Modal */}
      <Modal
        isOpen={isCharacterModalOpen}
        onClose={() => setIsCharacterModalOpen(false)}
        title="Criar Novo Personagem"
      >
        <form onSubmit={handleCreateCharacter} className="space-y-4">
          <div>
            <label htmlFor="characterName" className="block text-sm font-medium text-gray-300 mb-2">Nome do Personagem</label>
            <input
              id="characterName"
              type="text"
              value={newCharacterName}
              onChange={(e) => setNewCharacterName(e.target.value)}
              className="w-full p-3 rounded-md bg-[#231F32] text-gray-200 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#8A63D2]"
              placeholder="Kal-El"
              required
            />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={() => setIsCharacterModalOpen(false)} className="px-4 py-2 rounded-md bg-white/10 text-white font-bold hover:bg-white/20">
              Cancelar
            </button>
            <button type="submit" className="px-4 py-2 rounded-md bg-lilac text-white font-bold hover:bg-[#7B58BC]">
              Criar Personagem
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Character Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirmar Exclusão"
      >
        <div className="space-y-4">
          <p className="text-gray-300">
            Tem certeza que deseja deletar o personagem <strong className="text-gold">{characterToDelete?.nome}</strong>? 
            Esta ação não pode ser desfeita.
          </p>
          <div className="flex justify-end gap-4 pt-4">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 rounded-md bg-white/10 text-white font-bold hover:bg-white/20"
              disabled={isDeleting}
            >
              Cancelar
            </button>
            <button
              onClick={handleDeleteCharacter}
              className={`px-4 py-2 rounded-md font-bold transition ${
                isDeleting 
                  ? 'bg-gray-600 cursor-not-allowed' 
                  : 'bg-red-600 text-white hover:bg-red-700'
              }`}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deletando...' : 'Deletar'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
} 