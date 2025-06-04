import { Link } from 'react-router-dom';
import { FiAward, FiLock, FiUsers, FiExternalLink } from 'react-icons/fi';
import type { Campaign } from '../../types';

interface CampaignCardProps {
  campaign: Campaign;
  isOwner: boolean;
}

export default function CampaignCard({ campaign, isOwner }: CampaignCardProps) {
  const statusDisplay = campaign.status === 'active' ? 'Ativa' : campaign.status === 'planning' ? 'Planejando' : 'Concluída';
  const statusColor = campaign.status === 'active' ? 'bg-green-400' : campaign.status === 'planning' ? 'bg-yellow-400' : 'bg-gray-400';

  return (
    <div className="relative bg-etmos-purple/90 rounded-xl p-6 shadow-xl border-2 border-etmos-gold hover:scale-[1.02] transition-transform">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xl font-bold text-etmos-gold font-serif">{campaign.name}</h3>
        <span title={isOwner ? 'Você é o mestre' : 'Você é jogador'} className="text-2xl">
          {isOwner ? <FiAward className="text-etmos-gold" /> : <FiLock className="text-gray-300" />}
        </span>
      </div>
      <p className="text-gray-200 mb-4">{campaign.description}</p>
      <div className="flex items-center gap-6 text-sm text-gray-300 mb-3">
        <span className="flex items-center gap-1"><FiUsers /> {campaign.playerIds.length} jogadores</span>
        <span className="flex items-center gap-1">
          <span className={`w-2 h-2 rounded-full ${statusColor}`}></span>
          {statusDisplay}
        </span>
      </div>
      <Link 
        to={`/campaigns/${campaign.id}`} 
        className="absolute bottom-4 right-4 text-etmos-gold hover:text-yellow-300 transition" 
        title="Abrir campanha"
      >
        <FiExternalLink size={22} />
      </Link>
    </div>
  );
} 