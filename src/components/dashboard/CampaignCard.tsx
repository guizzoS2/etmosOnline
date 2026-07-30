import { useNavigate } from 'react-router-dom';
import { FiUsers } from 'react-icons/fi';
import type { Campaign } from '../../types';
import {
  STATUS_BADGE_CLASS,
  STATUS_LABEL,
  campaignCardClass,
} from '../campaign';

type CampaignCardProps = {
  campaign: Campaign;
  userId: string;
};

export default function CampaignCard({ campaign, userId }: CampaignCardProps) {
  const navigate = useNavigate();
  const isGM = campaign.gmId === userId;

  return (
    <button
      type="button"
      onClick={() => campaign.id && navigate(`/campaigns/${campaign.id}`)}
      className={`${campaignCardClass} inter group flex h-full min-h-[12rem] w-full flex-col justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold`}
    >
      {campaign.imgUrl ? (
        <div className="mb-3 -mx-5 -mt-5 overflow-hidden rounded-t-xl border-b border-lilac/15">
          <img
            src={campaign.imgUrl}
            alt=""
            className="h-24 w-full object-cover"
          />
        </div>
      ) : null}

      <div>
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <h3 className="playfair-display pr-2 text-lg font-bold text-gold transition-colors group-hover:text-soft-white">
            {campaign.name}
          </h3>
          <span
            className={`shrink-0 rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${
              isGM
                ? 'border-gold/40 bg-[#1A1625] text-gold'
                : 'border-lilac/40 bg-[#1A1625] text-lilac'
            }`}
          >
            {isGM ? 'Mestre' : 'Jogador'}
          </span>
        </div>
        <p className="line-clamp-3 text-sm text-gray-300">{campaign.description}</p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span
          className={`rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${
            STATUS_BADGE_CLASS[campaign.status] || STATUS_BADGE_CLASS.completed
          }`}
        >
          {STATUS_LABEL[campaign.status] || 'Desconhecido'}
        </span>
        <span className="inline-flex items-center gap-1.5 text-sm text-gray-400">
          <FiUsers size={14} aria-hidden />
          {campaign.playerIds.length}
        </span>
      </div>
    </button>
  );
}
