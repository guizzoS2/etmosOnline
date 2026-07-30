import { useEffect, useMemo, useState } from 'react';
import type { AdminUserStats } from './types';
import UserDetailModal from './UserDetailModal';
import { AdminBadge, AdminSearchInput, AdminTable, type AdminTableColumn } from './ui';

type UsersManagementProps = {
  users: AdminUserStats[];
  loading: boolean;
  onRefresh: () => void;
};

const PAGE_SIZE_OPTIONS = [5, 10, 20];

export default function UsersManagement({ users, loading, onRefresh }: UsersManagementProps) {
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'admin'>('all');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminUserStats | null>(null);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, roleFilter, pageSize]);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        !debouncedSearch ||
        u.displayName.toLowerCase().includes(debouncedSearch) ||
        u.email.toLowerCase().includes(debouncedSearch);
      const matchesStatus =
        statusFilter === 'all' || (statusFilter === 'active' ? u.isActive : !u.isActive);
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [users, debouncedSearch, statusFilter, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const columns: AdminTableColumn<AdminUserStats>[] = [
    {
      key: 'user',
      header: 'Usuário',
      render: (u) => (
        <div>
          <div className="font-medium text-soft-white">{u.displayName}</div>
          <div className="text-xs text-gray-400">{u.email}</div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Papel',
      render: (u) => (
        <AdminBadge variant={u.role === 'admin' ? 'admin' : 'user'}>
          {u.role === 'admin' ? 'Admin' : 'User'}
        </AdminBadge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (u) => (
        <AdminBadge variant={u.isActive ? 'active' : 'inactive'}>
          {u.isActive ? 'Ativo' : 'Inativo'}
        </AdminBadge>
      ),
    },
    {
      key: 'chars',
      header: 'Chars',
      render: (u) => (
        <span className="text-sm text-soft-white">
          {u.characterCount}/{u.characterLimit}
        </span>
      ),
    },
    {
      key: 'camps',
      header: 'Camps',
      render: (u) => (
        <span className="text-sm text-soft-white">
          {u.campaignCount}/{u.campaignLimit}
        </span>
      ),
    },
  ];

  return (
    <section className="rounded-xl border border-lilac/20 bg-[#110E1B] p-6 shadow-xl">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="playfair-display text-2xl font-bold text-gold">Gestão de Usuários</h2>
          <p className="inter text-sm text-gray-300">
            Busca, filtros e paginação · clique na linha para detalhes
          </p>
        </div>
        <p className="inter text-xs text-lilac">{filtered.length} resultado(s)</p>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-4">
        <AdminSearchInput
          onDebouncedChange={setDebouncedSearch}
          placeholder="Buscar por nome ou email..."
          className="md:col-span-2"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
          className="inter rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 py-2.5 text-sm text-soft-white focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
        >
          <option value="all">Status: Todos</option>
          <option value="active">Ativo</option>
          <option value="inactive">Inativo</option>
        </select>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as 'all' | 'user' | 'admin')}
          className="inter rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 py-2.5 text-sm text-soft-white focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
        >
          <option value="all">Papel: Todos</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <AdminTable
        columns={columns}
        rows={pageItems}
        rowKey={(u) => u.id}
        loading={loading}
        emptyMessage="Nenhum usuário encontrado"
        onRowClick={setSelected}
        page={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />

      {selected ? (
        <UserDetailModal
          user={selected}
          onClose={() => setSelected(null)}
          onUpdated={() => {
            onRefresh();
            setSelected(null);
          }}
        />
      ) : null}
    </section>
  );
}
