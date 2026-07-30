import OverviewDashboard from './OverviewDashboard';
import { useAdminDataContext } from './AdminDataContext';

export default function AdminOverviewPage() {
  const { userStats, loading } = useAdminDataContext();
  return <OverviewDashboard users={userStats} loading={loading} />;
}
