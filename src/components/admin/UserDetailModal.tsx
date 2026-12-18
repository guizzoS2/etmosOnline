import { useState } from 'react';
import type { AdminUserStats, ConfirmActionKind } from './types';
import ConfirmActionModal from './ConfirmActionModal';
import {
  purgeUserContent,
  resetUserPassword,
  setUserActive,
} from '../../services/firestore/adminService';
import { AdminActionButton, AdminBadge } from './ui';

type UserDetailModalProps = {
  user: AdminUserStats;
  onClose: () => void;
  onUpdated: () => void;
};

function formatDate(value: Date | null): string {
  if (!value) return '—';
  return value.toLocaleString('pt-BR');
}

export default function UserDetailModal({ user, onClose, onUpdated }: UserDetailModalProps) {
  const [confirmKind, setConfirmKind] = useState<ConfirmActionKind | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const confirmCopy: Record<
    ConfirmActionKind,
    { title: string; description: string; confirmLabel: string; tone: 'danger' | 'warning' }
  > = {
    'reset-password': {
      title: 'Resetar senha?',
      description: `Um email de recuperação será enviado para ${user.email}. Confirme para continuar.`,
      confirmLabel: 'Enviar reset',
      tone: 'warning',
    },
    deactivate: {
      title: 'Desativar usuário?',
      description: `${user.displayName} (${user.email}) perderá acesso à plataforma até reativação manual. Confirme para desativar.`,
      confirmLabel: 'Desativar',
      tone: 'danger',
    },
    reactivate: {
      title: 'Reativar usuário?',
      description: `${user.displayName} (${user.email}) volta a ter acesso à plataforma.`,
      confirmLabel: 'Reativar',
      tone: 'warning',
    },
    'purge-content': {
      title: 'Apagar personagens e campanhas?',
      description:
        'Esta ação remove permanentemente personagens e campanhas em que o usuário é Mestre. Não pode ser desfeita.',
      confirmLabel: 'Apagar conteúdo',
      tone: 'danger',
    },
  };

  const runAction = async () => {
    if (!confirmKind) return;
    setLoading(true);
    setError('');
    setFeedback('');
    try {
      if (confirmKind === 'reset-password') {
        await resetUserPassword(user.email);
        setFeedback('Email de reset de senha enviado.');
      } else if (confirmKind === 'deactivate' || confirmKind === 'reactivate') {
        const isActive = confirmKind === 'reactivate';
        await setUserActive(user.id, isActive);
        setFeedback(isActive ? 'Usuário reativado.' : 'Usuário desativado.');
        onUpdated();
      } else {
        const result = await purgeUserContent(user.id);
        setFeedback(
          `Removidos ${result.characters} personagem(ns) e ${result.campaigns} campanha(s).`
        );
        onUpdated();
      }
      setConfirmKind(null);
    } catch (err) {
      console.error(err);
      setError('Falha ao executar a ação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B14]/90 p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-detail-title"
          className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-lilac/20 bg-[#110E1B] p-6 shadow-2xl"
        >
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h3 id="user-detail-title" className="playfair-display text-2xl font-bold text-gold">
                {user.displayName}
              </h3>
              <p className="inter text-sm text-gray-300">{user.email}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <AdminBadge variant={user.role === 'admin' ? 'admin' : 'user'}>
                  {user.role === 'admin' ? 'Admin' : 'User'}
                </AdminBadge>
                <AdminBadge variant={user.isActive ? 'active' : 'inactive'}>
                  {user.isActive ? 'Ativo' : 'Inativo'}
                </AdminBadge>
              </div>
            </div>
            <AdminActionButton variant="ghost" onClick={onClose}>
              Fechar
            </AdminActionButton>
          </div>

          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Meta label="Criado em" value={formatDate(user.createdAt)} />
            <Meta label="Último login (aprox.)" value={formatDate(user.lastLoginAt)} />
            <Meta label="Última campanha" value={formatDate(user.lastCampaignAt)} />
            <Meta label="Nome da última campanha" value={user.lastCampaignName || '—'} />
            <Meta label="Último personagem" value={formatDate(user.lastCharacterAt)} />
            <Meta label="Nome do último personagem" value={user.lastCharacterName || '—'} />
            <Meta
              label="Uso personagens"
              value={`${user.characterCount}/${user.characterLimit}`}
            />
            <Meta
              label="Uso campanhas"
              value={`${user.campaignCount}/${user.campaignLimit}`}
            />
          </div>

          {feedback ? (
            <p className="inter mb-4 rounded-lg border border-gold/30 bg-[#1A1625] px-3 py-2 text-sm text-gold">
              {feedback}
            </p>
          ) : null}
          {error ? (
            <p className="inter mb-4 rounded-lg border border-red-500/40 bg-[#1A1625] px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <AdminActionButton variant="primary" onClick={() => setConfirmKind('reset-password')}>
              Resetar Senha
            </AdminActionButton>
            <AdminActionButton
              variant="secondary"
              onClick={() => setConfirmKind(user.isActive ? 'deactivate' : 'reactivate')}
            >
              {user.isActive ? 'Desativar Usuário' : 'Reativar Usuário'}
            </AdminActionButton>
            <AdminActionButton variant="danger" onClick={() => setConfirmKind('purge-content')}>
              Apagar Personagens e Campanhas
            </AdminActionButton>
          </div>
        </div>
      </div>

      {confirmKind ? (
        <ConfirmActionModal
          open
          title={confirmCopy[confirmKind].title}
          description={confirmCopy[confirmKind].description}
          confirmLabel={confirmCopy[confirmKind].confirmLabel}
          tone={confirmCopy[confirmKind].tone}
          loading={loading}
          onConfirm={runAction}
          onCancel={() => setConfirmKind(null)}
        />
      ) : null}
    </>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-lilac/20 bg-[#1A1625] px-3 py-2 shadow-md">
      <p className="inter text-[11px] uppercase tracking-wide text-lilac">{label}</p>
      <p className="inter mt-1 text-sm font-medium text-soft-white">{value}</p>
    </div>
  );
}
