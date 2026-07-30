import { FiCamera, FiUser } from 'react-icons/fi';
import { migrateAvatarPath } from '../../utils/avatarUtils';
import {
  profileCardClass,
  profileLabelClass,
  profileNestedClass,
} from './profileClasses';

type Quota = {
  label: string;
  current: number;
  limit: number;
};

type ProfileHeaderCardProps = {
  displayName: string;
  email: string;
  photoURL?: string;
  roleLabel: string;
  quotas: Quota[];
  onChangeAvatar: () => void;
};

export default function ProfileHeaderCard({
  displayName,
  email,
  photoURL,
  roleLabel,
  quotas,
  onChangeAvatar,
}: ProfileHeaderCardProps) {
  const avatarSrc = migrateAvatarPath(photoURL);

  return (
    <section className={profileCardClass}>
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-6">
        <div className="relative shrink-0">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt=""
              className="h-24 w-24 rounded-full border-2 border-gold/40 object-cover"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-gold/40 bg-[#1A1625]">
              <FiUser className="text-lilac" size={40} />
            </div>
          )}
          <button
            type="button"
            onClick={onChangeAvatar}
            className="absolute -bottom-1 -right-1 rounded-full border border-gold/30 bg-lilac p-2 text-deep-purple transition-colors hover:bg-gold"
            title="Alterar avatar"
            aria-label="Alterar avatar"
          >
            <FiCamera size={16} />
          </button>
        </div>

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="inter text-xs font-semibold uppercase tracking-wider text-lilac">
            Conta
          </p>
          <h1 className="playfair-display mt-1 truncate text-3xl font-bold text-gold sm:text-4xl">
            {displayName || 'Usuário'}
          </h1>
          <p className="inter mt-1 truncate text-sm text-gray-400">{email}</p>
          <span className="inter mt-3 inline-flex rounded-lg border border-lilac/30 bg-[#1A1625] px-2.5 py-1 text-xs font-semibold text-lilac">
            {roleLabel}
          </span>
        </div>
      </div>

      {quotas.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {quotas.map((q) => {
            const pct =
              q.limit > 0 ? Math.min(100, Math.round((q.current / q.limit) * 100)) : 0;
            return (
              <div key={q.label} className={profileNestedClass}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className={`${profileLabelClass} mb-0`}>{q.label}</span>
                  <span className="inter text-sm font-semibold tabular-nums text-soft-white">
                    {q.current}/{q.limit}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full border border-lilac/20 bg-[#0D0B14]">
                  <svg
                    className="h-full w-full"
                    viewBox="0 0 100 8"
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    <rect x="0" y="0" width={pct} height="8" className="fill-lilac" />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
