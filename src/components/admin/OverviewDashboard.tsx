import { FiMap, FiUser, FiUsers } from 'react-icons/fi';
import StatCard from './StatCard';
import MetricBarChart from './MetricBarChart';
import type { AdminUserStats } from './types';

type OverviewDashboardProps = {
  users: AdminUserStats[];
  loading: boolean;
};

export default function OverviewDashboard({ users, loading }: OverviewDashboardProps) {
  const activeUsers = users.filter((u) => u.isActive).length;
  const inactiveUsers = users.length - activeUsers;
  const totalCharacters = users.reduce((sum, u) => sum + u.characterCount, 0);
  const totalCampaigns = users.reduce((sum, u) => sum + u.campaignCount, 0);
  const admins = users.filter((u) => u.role === 'admin').length;

  const topByCharacters = [...users]
    .sort((a, b) => b.characterCount - a.characterCount)
    .slice(0, 5)
    .map((u) => ({
      label: u.displayName || u.email,
      value: u.characterCount,
    }));

  const topByCampaigns = [...users]
    .sort((a, b) => b.campaignCount - a.campaignCount)
    .slice(0, 5)
    .map((u) => ({
      label: u.displayName || u.email,
      value: u.campaignCount,
    }));

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-xl border border-lilac/20 bg-[#110E1B] shadow-xl"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="h-64 animate-pulse rounded-xl border border-lilac/20 bg-[#110E1B] shadow-xl" />
          <div className="h-64 animate-pulse rounded-xl border border-lilac/20 bg-[#110E1B] shadow-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section>
        <h2 className="playfair-display mb-5 text-2xl font-bold text-gold">Visão Geral</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={<FiUsers size={22} />}
            title="Usuários"
            value={users.length}
            description={`${activeUsers} ativos · ${inactiveUsers} inativos`}
          />
          <StatCard
            icon={<FiUser size={22} />}
            title="Personagens"
            value={totalCharacters}
            description="Total criado na plataforma"
          />
          <StatCard
            icon={<FiMap size={22} />}
            title="Campanhas"
            value={totalCampaigns}
            description="Campanhas com Mestre registrado"
          />
          <StatCard
            icon={<FiUsers size={22} />}
            title="Admins"
            value={admins}
            description="Contas com papel administrativo"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <MetricBarChart title="Top personagens por usuário" items={topByCharacters} />
        <MetricBarChart title="Top campanhas por mestre" items={topByCampaigns} />
      </section>
    </div>
  );
}
