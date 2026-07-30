import { useMemo, useState } from 'react';
import { FiPlusCircle, FiSearch } from 'react-icons/fi';
import type { Campaign } from '../../types';
import CampaignCard from './CampaignCard';
import {
  campaignInputClass,
  campaignLabelClass,
  campaignPrimaryBtnClass,
  campaignSelectClass,
} from '../campaign';

type CampaignGridProps = {
  campaigns: Campaign[];
  loading: boolean;
  userId: string;
  campaignLimit: number;
  onOpenCampaignModal: () => void;
};

type RoleFilter = 'all' | 'gm' | 'player';
type StatusFilter = 'all' | Campaign['status'];

export default function CampaignGrid({
  campaigns,
  loading,
  userId,
  campaignLimit,
  onOpenCampaignModal,
}: CampaignGridProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const ownedCount = campaigns.filter((c) => c.gmId === userId).length;
  const playingCount = campaigns.filter((c) => c.gmId !== userId).length;
  const atLimit = ownedCount >= campaignLimit;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return campaigns.filter((c) => {
      const matchSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q);
      const isGM = c.gmId === userId;
      const matchRole =
        roleFilter === 'all' ||
        (roleFilter === 'gm' && isGM) ||
        (roleFilter === 'player' && !isGM);
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchSearch && matchRole && matchStatus;
    });
  }, [campaigns, search, roleFilter, statusFilter, userId]);

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="playfair-display text-2xl font-bold text-gold">Minhas Campanhas</h2>
          <p className="inter mt-1 text-sm text-gray-300">
            {ownedCount}/{campaignLimit} como mestre · {playingCount} como jogador
          </p>
        </div>
        <button type="button" onClick={onOpenCampaignModal} className={campaignPrimaryBtnClass}>
          <FiPlusCircle size={18} aria-hidden />
          Nova Campanha
        </button>
      </div>

      <div className="rounded-xl border border-lilac/20 bg-[#110E1B] p-4 shadow-xl sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="md:col-span-1">
            <label htmlFor="campaign-search" className={campaignLabelClass}>
              Buscar
            </label>
            <div className="relative">
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lilac" />
              <input
                id="campaign-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nome ou descrição..."
                className={`${campaignInputClass} pl-10`}
              />
            </div>
          </div>
          <div>
            <label htmlFor="campaign-role" className={campaignLabelClass}>
              Papel
            </label>
            <select
              id="campaign-role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as RoleFilter)}
              className={campaignSelectClass}
            >
              <option value="all">Todos</option>
              <option value="gm">Mestre</option>
              <option value="player">Jogador</option>
            </select>
          </div>
          <div>
            <label htmlFor="campaign-status" className={campaignLabelClass}>
              Status
            </label>
            <select
              id="campaign-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className={campaignSelectClass}
            >
              <option value="all">Todos</option>
              <option value="planning">Planejando</option>
              <option value="active">Ativa</option>
              <option value="paused">Pausada</option>
              <option value="completed">Concluída</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-xl border border-lilac/20 bg-[#110E1B] shadow-xl"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} userId={userId} />
          ))}

          {!filtered.length ? (
            <div className="col-span-full rounded-xl border border-lilac/20 bg-[#110E1B] p-8 text-center shadow-xl">
              <p className="inter text-gray-400">Nenhuma campanha com esses filtros.</p>
            </div>
          ) : null}

          <button
            type="button"
            onClick={onOpenCampaignModal}
            className="inter flex min-h-[12rem] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-lilac/30 bg-[#110E1B] p-5 text-gray-300 shadow-xl transition-colors hover:border-gold hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <FiPlusCircle size={36} aria-hidden />
            <span className="font-semibold">Nova Campanha</span>
            {atLimit ? (
              <span className="text-xs text-lilac">
                Cota cheia · ainda pode entrar por link
              </span>
            ) : null}
          </button>
        </div>
      )}
    </section>
  );
}
