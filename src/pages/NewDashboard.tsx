import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { characterService, campaignService } from '../services/firestore';
import type { Character, Campaign } from '../types';
import { FiArrowRight, FiPlusCircle, FiUsers, FiPlus, FiTrash2 } from 'react-icons/fi';
import Modal from '../components/Modal';

const CampaignCard: React.FC<{ campaign: Campaign }> = ({ campaign }) => {
  const navigate = useNavigate();

  // Function to handle click, navigates to the new campaign page
  const handleCampaignClick = () => {
    if (campaign.id) {
      navigate(`/new-campaigns/${campaign.id}`);
    }
  };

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
                 border-2 border-transparent hover:border-gold transition-all duration-300"
    >
      <div>
        <h3 className="text-lg font-bold text-gold playfair-display">{campaign.name}</h3>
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

  const formatDate = (timestamp: any) => {
    if (!timestamp || !timestamp.seconds) return 'N/A';
    const date = new Date(timestamp.seconds * 1000);
    return date.toLocaleDateString('pt-BR');
  };

  return (
    <tr 
      key={character.id} 
      className="border-b border-gray-700 hover:bg-[#231F32] transition-colors group"
    >
      <td 
        className="p-4 font-semibold cursor-pointer"
        onClick={() => navigate(`/new-characters/${character.id}`)}
      >
        {character.nome}
      </td>
      <td 
        className="p-4 text-gray-400 cursor-pointer"
        onClick={() => navigate(`/new-characters/${character.id}`)}
      >
        {character.anoEscolar}
      </td>
      <td 
        className="p-4 text-center cursor-pointer"
        onClick={() => navigate(`/new-characters/${character.id}`)}
      >
        {character.nivel}
      </td>
      <td 
        className="p-4 text-gray-400 cursor-pointer"
        onClick={() => navigate(`/new-characters/${character.id}`)}
      >
        {formatDate(character.createdAt)}
      </td>
      <td className="p-4">
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(character);
            }}
            className="p-2 text-red-400 hover:text-red-300 transition opacity-0 group-hover:opacity-100 rounded-lg hover:bg-red-500/20"
            title="Deletar personagem"
          >
            <FiTrash2 size={16} />
          </button>
          <div 
            className="cursor-pointer p-2"
            onClick={() => navigate(`/new-characters/${character.id}`)}
          >
            <FiArrowRight className="text-gray-400" />
          </div>
        </div>
      </td>
    </tr>
  );
};

const MyCharactersSection = ({ characters, loading, onCreate, onDelete }: { characters: Character[], loading: boolean, onCreate: () => void, onDelete: (character: Character) => void }) => {
  if (loading) {
    return (
      <section className="mt-12">
        <h2 className="text-2xl font-bold text-gold playfair-display mb-4">Meus Personagens</h2>
        <p className="text-gray-400">Carregando personagens...</p>
      </section>
    )
  }

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold text-gold playfair-display mb-4">Meus Personagens</h2>
      <div className="bg-[#1A1625] rounded-lg overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5">
            <tr>
              <th className="p-4 font-semibold">Nome</th>
              <th className="p-4 font-semibold">Ano</th>
              <th className="p-4 font-semibold text-center">Nível</th>
              <th className="p-4 font-semibold">Criação</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {characters.map(character => (
              <CharacterRow key={character.id} character={character} onDelete={onDelete} />
            ))}
             {/* Add new character row */}
              <tr className="border-b border-gray-700">
                  <td colSpan={5} className="p-0">
                      <button onClick={onCreate} className="w-full flex items-center justify-center gap-2 p-4 text-gray-400 hover:text-gold hover:bg-[#231F32] transition-colors">
                          <FiPlusCircle />
                          <span>Criar Novo Personagem</span>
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

    fetchCampaigns();
    fetchCharacters();
  }, [user]);

  const handleCreateCharacter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newCharacterName) return;

    try {
      const newCharacterId = await characterService.createDefault(user.id, newCharacterName);
      setIsCharacterModalOpen(false);
      setNewCharacterName('');
      navigate(`/new-characters/${newCharacterId}`);
    } catch (error) {
      console.error("Failed to create character:", error);
      alert("Ocorreu um erro ao criar o personagem.");
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newCampaignName) return;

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
      navigate(`/new-campaigns/${newCampaignId}/manage`);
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

  return (
    <>
      <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans">
        {/* Navbar */}
        <nav className="fixed w-full z-50 top-0 left-0 bg-[#0D0B14]/80 backdrop-blur-lg border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              {/* Left side */}
              <div className="flex-shrink-0">
                <Link to="/new-dashboard" className="text-xl font-bold text-white">
                  Etmos RPG
                </Link>
              </div>

              {/* Right side */}
              <div className="flex items-center space-x-6">
                <div className="hidden md:flex items-center space-x-6">
                  <Link to="/" className="text-gray-300 hover:text-white transition-colors text-sm font-medium">Home</Link>
                  <Link to="/new-dashboard" className="text-white text-sm font-medium">Dashboard</Link>
                </div>
                {user && (
                  <Link to="/profile">
                    <img 
                      src={user.photoURL || `https://i.pravatar.cc/150?u=${user.id}`} 
                      alt="User Avatar"
                      className="w-8 h-8 rounded-full cursor-pointer"
                    />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </nav>
        
        <main className="pt-24 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Welcome Section */}
            <section className="mb-12 md:mb-16">
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-gold mb-2">Bem-vindo, {displayName}!</h1>
              <p className="text-base md:text-lg text-gray-400 mb-6 max-w-2xl">
                Existem segredos no intermédio. Existem sussurros nos espaços. Existe magia no meio.
              </p>
              <div className="max-w-md flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Cole o link da campanha"
                  className="w-full px-4 py-2 rounded-md bg-[#231F32] text-white placeholder-gray-400 border border-transparent focus:outline-none focus:ring-2 focus:ring-[#8A63D2] transition-all"
                  value={joinLink}
                  onChange={e => setJoinLink(e.target.value)}
                />
                <button className="px-5 py-2 rounded-md bg-[#8A63D2] text-white font-semibold hover:bg-[#6a4ca6] transition-colors flex items-center gap-2 flex-shrink-0">
                  Entrar <FiArrowRight />
                </button>
              </div>
            </section>

            {/* My Campaigns Section */}
            <section className="mt-8">
              <h2 className="text-2xl font-bold text-gold playfair-display mb-4">Minhas Campanhas</h2>
              {loadingCampaigns ? (
                <p className="text-gray-400">Carregando campanhas...</p>
              ) : (
                <div className="flex gap-6 pb-4 -mx-4 px-4 overflow-x-auto scrollbar-thin scrollbar-thumb-purple-700 scrollbar-track-transparent">
                  {campaigns.length > 0 ? (
                    campaigns.map(campaign => (
                      <div key={campaign.id} className="flex-shrink-0 w-80">
                        <CampaignCard campaign={campaign} />
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-400">Nenhuma campanha encontrada.</p>
                  )}
                  {/* Add new campaign card */}
                  <div className="flex-shrink-0 w-80">
                     <div 
                        onClick={() => setIsCampaignModalOpen(true)}
                        className="bg-[#1A1625] rounded-lg p-5 h-48 border-2 border-dashed border-gray-600 flex items-center justify-center text-gray-400 hover:border-gold hover:text-gold transition-colors cursor-pointer"
                      >
                        <div className="text-center">
                          <FiPlusCircle className="mx-auto text-4xl"/>
                          <p className="mt-2 font-semibold">Criar Nova Campanha</p>
                        </div>
                     </div>
                  </div>
                </div>
              )}
            </section>

            {/* My Characters Section */}
            <MyCharactersSection characters={characters} loading={loadingCharacters} onCreate={() => setIsCharacterModalOpen(true)} onDelete={openDeleteModal} />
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