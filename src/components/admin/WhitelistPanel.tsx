import { collection, doc, setDoc, updateDoc } from 'firebase/firestore';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { FiPlus, FiTrash2, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { useAdminDataContext } from './AdminDataContext';
import type { AdminWhitelistEntry } from './types';
import {
  AdminActionButton,
  AdminBadge,
  AdminSearchInput,
  AdminTable,
  type AdminTableColumn,
} from './ui';

const PAGE_SIZE_OPTIONS = [5, 10, 20];

export default function WhitelistPanel() {
  const { user } = useAuth();
  const { whitelist, setWhitelist, setError, loading: dataLoading } = useAdminDataContext();
  const [email, setEmail] = useState('');
  const [localError, setLocalError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, pageSize]);

  const filtered = useMemo(() => {
    return whitelist.filter((entry) => {
      const matchesSearch =
        !debouncedSearch || entry.email.toLowerCase().includes(debouncedSearch);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' ? entry.isActive : !entry.isActive);
      return matchesSearch && matchesStatus;
    });
  }, [whitelist, debouncedSearch, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) return;

    if (whitelist.some((entry) => entry.email.toLowerCase() === trimmed)) {
      setLocalError('Este email já está na whitelist.');
      return;
    }

    setActionLoading(true);
    setLocalError('');
    try {
      const newEntry = {
        email: trimmed,
        addedBy: user?.id || '',
        addedAt: new Date(),
        isActive: true,
      };
      const docRef = doc(collection(db, 'whitelist'));
      await setDoc(docRef, newEntry);
      setWhitelist((prev) => [...prev, { id: docRef.id, ...newEntry }]);
      setEmail('');
    } catch {
      setLocalError('Erro ao adicionar email à whitelist.');
    } finally {
      setActionLoading(false);
    }
  };

  const onToggle = async (id: string, currentStatus: boolean) => {
    setActionLoading(true);
    try {
      await updateDoc(doc(db, 'whitelist', id), { isActive: !currentStatus });
      setWhitelist((prev) =>
        prev.map((entry) =>
          entry.id === id ? { ...entry, isActive: !currentStatus } : entry
        )
      );
    } catch {
      setError('Erro ao alterar status do email');
    } finally {
      setActionLoading(false);
    }
  };

  const onRemove = async (id: string) => {
    if (!confirm('Tem certeza que deseja remover este email da whitelist?')) return;
    setActionLoading(true);
    try {
      await updateDoc(doc(db, 'whitelist', id), { isActive: false });
      setWhitelist((prev) => prev.filter((entry) => entry.id !== id));
    } catch {
      setError('Erro ao remover email da whitelist');
    } finally {
      setActionLoading(false);
    }
  };

  const columns: AdminTableColumn<AdminWhitelistEntry>[] = [
    {
      key: 'email',
      header: 'Email',
      render: (entry) => <span className="font-medium text-soft-white">{entry.email}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (entry) => (
        <AdminBadge variant={entry.isActive ? 'active' : 'inactive'}>
          {entry.isActive ? 'Ativo' : 'Inativo'}
        </AdminBadge>
      ),
    },
    {
      key: 'addedAt',
      header: 'Adicionado em',
      render: (entry) => (
        <span className="text-sm text-gray-300">
          {new Date(entry.addedAt).toLocaleDateString('pt-BR')}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Ações',
      render: (entry) => (
        <div className="flex flex-wrap items-center gap-2">
          <AdminActionButton
            variant="ghost"
            disabled={actionLoading}
            onClick={() => onToggle(entry.id, entry.isActive)}
            icon={entry.isActive ? <FiToggleRight size={14} /> : <FiToggleLeft size={14} />}
          >
            {entry.isActive ? 'Desativar' : 'Ativar'}
          </AdminActionButton>
          <AdminActionButton
            variant="danger"
            disabled={actionLoading}
            onClick={() => onRemove(entry.id)}
            icon={<FiTrash2 size={14} />}
          >
            Remover
          </AdminActionButton>
        </div>
      ),
    },
  ];

  return (
    <section className="rounded-xl border border-lilac/20 bg-[#110E1B] p-6 shadow-xl">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="playfair-display text-2xl font-bold text-gold">Gerenciar Whitelist</h2>
          <p className="inter text-sm text-gray-300">
            Busca, filtros e paginação · ações na própria linha
          </p>
        </div>
        <p className="inter text-xs text-lilac">{filtered.length} resultado(s)</p>
      </div>

      <form onSubmit={handleSubmit} className="mb-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email para adicionar à whitelist..."
            className="inter flex-1 rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 py-2.5 text-sm text-soft-white placeholder-gray-500 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
            disabled={actionLoading}
          />
          <AdminActionButton
            type="submit"
            variant="primary"
            disabled={actionLoading || !email.trim()}
            icon={<FiPlus size={16} />}
          >
            Adicionar
          </AdminActionButton>
        </div>
        {localError ? <p className="inter mt-2 text-sm text-red-300">{localError}</p> : null}
      </form>

      <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
        <AdminSearchInput
          onDebouncedChange={setDebouncedSearch}
          placeholder="Buscar por email..."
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
      </div>

      <AdminTable
        columns={columns}
        rows={pageItems}
        rowKey={(entry) => entry.id}
        loading={dataLoading}
        emptyMessage="Nenhum email encontrado"
        minWidthClass="min-w-[640px]"
        page={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    </section>
  );
}
