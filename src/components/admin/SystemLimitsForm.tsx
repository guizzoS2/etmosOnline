import { useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { FiSave } from 'react-icons/fi';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { useAdminDataContext } from './AdminDataContext';
import { AdminActionButton } from './ui';

const inputClass =
  'inter w-full rounded-lg border border-lilac/30 bg-[#0D0B14] px-4 py-2.5 text-soft-white focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold';

export default function SystemLimitsForm() {
  const { user } = useAuth();
  const { systemLimits, setSystemLimits } = useAdminDataContext();
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess(false);
      await setDoc(doc(db, 'systemConfig', 'limits'), {
        ...systemLimits,
        updatedAt: new Date(),
        updatedBy: user?.id,
      });
      setSuccess(true);
      window.setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError('Erro ao salvar configurações.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto max-w-xl rounded-xl border border-lilac/20 bg-[#110E1B] p-6 shadow-xl">
      <h2 className="playfair-display mb-6 text-xl font-bold text-gold">Configurações do Sistema</h2>

      <div className="space-y-4">
        <div>
          <label className="inter mb-2 block text-sm font-semibold text-lilac">
            Limite Padrão de Personagens
          </label>
          <input
            type="number"
            value={systemLimits.defaultCharacterLimit}
            onChange={(e) =>
              setSystemLimits({
                ...systemLimits,
                defaultCharacterLimit: parseInt(e.target.value, 10) || 0,
              })
            }
            className={inputClass}
            min={0}
            max={20}
          />
        </div>

        <div>
          <label className="inter mb-2 block text-sm font-semibold text-lilac">
            Limite Padrão de Campanhas
          </label>
          <input
            type="number"
            value={systemLimits.defaultCampaignLimit}
            onChange={(e) =>
              setSystemLimits({
                ...systemLimits,
                defaultCampaignLimit: parseInt(e.target.value, 10) || 0,
              })
            }
            className={inputClass}
            min={0}
            max={10}
          />
        </div>

        {success ? (
          <p className="inter rounded-lg border border-gold/30 bg-[#1A1625] px-3 py-2 text-sm text-gold">
            Configurações salvas com sucesso.
          </p>
        ) : null}
        {error ? <p className="inter text-sm text-red-300">{error}</p> : null}

        <AdminActionButton
          variant="primary"
          onClick={handleSave}
          disabled={saving}
          icon={<FiSave size={16} />}
          className="w-full py-3"
        >
          {saving ? 'Salvando...' : 'Salvar Configurações'}
        </AdminActionButton>
      </div>
    </section>
  );
}
