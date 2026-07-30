import { useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AdminDataProvider, useAdminDataContext } from '../components/admin/AdminDataContext';
import AdminLayout from '../components/admin/AdminLayout';

const TITLE_BY_PATH: Record<string, string> = {
  '/admin/overview': 'Visão Geral',
  '/admin/users': 'Gestão de Usuários',
  '/admin/whitelist': 'Whitelist',
  '/admin/system': 'Limites do Sistema',
  '/admin/create-admin': 'Criar Administrador',
};

function AdminShellInner() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { error } = useAdminDataContext();

  const adminUser = user as {
    id: string;
    email?: string;
    displayName?: string;
    isAdmin?: boolean;
  } | null;

  useEffect(() => {
    if (!adminUser?.isAdmin) {
      navigate('/login', { replace: true });
    }
  }, [adminUser, navigate]);

  const handleLogout = async () => {
    if (!confirm('Tem certeza que deseja sair do painel administrativo?')) return;
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (err) {
      console.error(err);
    }
  };

  if (!adminUser?.isAdmin) return null;

  const title = TITLE_BY_PATH[location.pathname] || 'Painel Administrativo';

  return (
    <AdminLayout
      sectionTitle={title}
      adminName={adminUser.displayName || 'Administrator'}
      adminEmail={adminUser.email}
      onLogout={handleLogout}
    >
      {error ? (
        <div className="inter mb-6 rounded-lg border border-red-500/40 bg-[#1A1625] p-4 text-red-300">
          {error}
        </div>
      ) : null}
      <Outlet />
    </AdminLayout>
  );
}

export default function NewAdminDashboard() {
  const { user } = useAuth();
  const isAdmin = Boolean((user as { isAdmin?: boolean } | null)?.isAdmin);

  return (
    <AdminDataProvider enabled={isAdmin}>
      <AdminShellInner />
    </AdminDataProvider>
  );
}
