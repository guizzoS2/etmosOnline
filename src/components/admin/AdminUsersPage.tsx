import UsersManagement from './UsersManagement';
import { useAdminDataContext } from './AdminDataContext';

export default function AdminUsersPage() {
  const { userStats, loading, refresh } = useAdminDataContext();
  return <UsersManagement users={userStats} loading={loading} onRefresh={refresh} />;
}
