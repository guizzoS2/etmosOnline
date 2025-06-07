import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { characterService, campaignService } from '../services/firestore';
import type { Character, Campaign } from '../types';
import { FiPlus, FiArrowRight, FiPlusCircle, FiUsers, FiLogIn, FiSun, FiMoon } from 'react-icons/fi';

const CampaignCard: React.FC<{ campaign: Campaign }> = ({ campaign }) => {
  const navigate = useNavigate();

  // Function to handle click, navigates to the new campaign page
  const handleCampaignClick = () => {
    if (campaign.id) {
      navigate(`/new-campaigns/${campaign.id}`);
    }
  };

  const statusColors = {
    active: 'bg-green-500',
    planning: 'bg-yellow-500',
    completed: 'bg-gray-500',
  };

  const statusTranslations = {
    active: 'Ativa',
    planning: 'Planejando',
    completed: 'Concluída'
  }

  // Making the entire card clickable
  return (
    <div 
      onClick={handleCampaignClick}
      className="bg-[#1A1625] rounded-lg p-5 flex flex-col justify-between h-48 cursor-pointer
                 border-2 border-transparent hover:border-gold transition-all duration-300 transform hover:scale-105"
    >
      <div>
        <h3 className="text-lg font-bold text-gold playfair-display">{campaign.name}</h3>
        <p className="text-sm text-gray-400 mt-1 line-clamp-3">{campaign.description}</p>
      </div>
      <div className="flex justify-between items-center mt-4">
        <span className={`px-2 py-1 text-xs font-semibold rounded-full text-white ${statusColors[campaign.status]}`}>
          {statusTranslations[campaign.status]}
        </span>
        <div className="flex items-center text-gray-400">
          <FiUsers className="mr-1" />
          <span>{campaign.playerIds.length}</span>
        </div>
      </div>
    </div>
  );
};

const MyCharactersSection = ({ characters, loading }: { characters: Character[], loading: boolean }) => (
  <section className="mt-8">
    <h2 className="text-2xl font-bold text-gold playfair-display mb-4">Meus Personagens</h2>
    <div className="bg-[#1A1625] rounded-lg p-5">
      {loading ? (
        <p className="text-gray-400">Carregando personagens...</p>
      ) : characters.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/10">
                <th className="p-3 text-sm font-semibold uppercase text-gray-400">Nome</th>
                <th className="p-3 text-sm font-semibold uppercase text-gray-400">Nível</th>
                <th className="p-3 text-sm font-semibold uppercase text-gray-400">Ano Escolar</th>
              </tr>
            </thead>
            <tbody>
              {characters.map((character) => (
                <CharacterRow key={character.id} character={character} />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-gray-400">Nenhum personagem encontrado.</p>
      )}
    </div>
  </section>
);

const CharacterRow: React.FC<{ character: Character }> = ({ character }) => {
  const navigate = useNavigate();
  const handleRowClick = () => {
    if (character.id) {
      navigate(`/new-characters/${character.id}`);
    }
  };

  return (
    <tr onClick={handleRowClick} className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer">
      <td className="p-3 font-medium text-white">{character.nome}</td>
      <td className="p-3 text-gray-300">{character.nivel}</td>
      <td className="p-3 text-gray-300">{character.anoEscolar}º</td>
    </tr>
  );
}

export default function NewDashboard() {
  const { user, logout } = useAuth();
  const displayName = user?.displayName?.split(' ')[0] || 'Alex';
  const navigate = useNavigate();

  // State
  const [joinLink, setJoinLink] = useState('');
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loadingCharacters, setLoadingCharacters] = useState(true);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loadingCampaigns, setLoadingCampaigns] = useState(true);

  // Fetching data from Firebase
  useEffect(() => {
    if (!user) return;

    // Load characters
    const unsubscribeChars = characterService.onUserCharactersChange(user.id, (userCharacters) => {
      setCharacters(userCharacters);
      setLoadingCharacters(false);
    });

    // Load campaigns
    const unsubscribeCamps = campaignService.onUserCampaignsChange(user.id, (userCampaigns) => {
      // Add a placeholder image if one isn't provided in the data
      const campaignsWithImages = userCampaigns.map(c => ({
        ...c,
        imgUrl: (c as any).imgUrl || `https://source.unsplash.com/random/400x300?fantasy,${c.id}`
      }));
      setCampaigns(campaignsWithImages);
      setLoadingCampaigns(false);
    });

    return () => {
      unsubscribeChars();
      unsubscribeCamps();
    };
  }, [user]);

  const schoolYearMap: { [key: number]: string } = {
    1: '1º Ano',
    2: '2º Ano',
    3: '3º Ano',
    4: 'Formando',
    5: 'Formado'
  };

  const statusMap: { [key: string]: string } = {
    'planning': 'Planejando',
    'active': 'Ativa',
    'completed': 'Concluída',
    'paused': 'Pausada'
  };

  const handleCharacterRowClick = (charId: string) => {
    navigate(`/new-characters/${charId}`); 
  };

  return (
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
                <Link to="/home" className="text-gray-300 hover:text-white transition-colors text-sm font-medium">Home</Link>
                <Link to="/new-dashboard" className="text-white text-sm font-medium">Dashboard</Link>
              </div>
              {user && <img 
                src={user.photoURL || `https://i.pravatar.cc/150?u=${user.id}`} 
                alt="User Avatar"
                className="w-8 h-8 rounded-full"
              />}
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
                   <div className="bg-[#1A1625] rounded-lg p-5 h-48 border-2 border-dashed border-gray-600 flex items-center justify-center text-gray-400 hover:border-gold hover:text-gold transition-colors cursor-pointer">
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
          <MyCharactersSection characters={characters} loading={loadingCharacters} />
        </div>
      </main>
    </div>
  );
} 