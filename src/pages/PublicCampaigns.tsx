import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers } from 'react-icons/fi';
import Header from '../components/Header';
import { useAuth } from '../contexts/AuthContext';
import {
  campaignService,
  campaignRequestService,
} from '../services/firestore';
import type { Campaign } from '../types';
import {
  campaignCardClass,
  campaignLabelClass,
  campaignPrimaryBtnClass,
  campaignSecondaryBtnClass,
  campaignTextareaClass,
  STATUS_BADGE_CLASS,
  STATUS_LABEL,
} from '../components/campaign';

export default function PublicCampaigns() {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Campaign | null>(null);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    const unsub = campaignService.onPublicCampaigns((list) => {
      setCampaigns(list);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleRequest = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !selected?.id) return;
    setSubmitting(true);
    setError('');
    setFeedback('');
    try {
      await campaignRequestService.submitRequest({
        campaignId: selected.id,
        applicantId: user.id,
        message,
        campaignName: selected.name,
        applicantName: user.displayName,
      });
      setFeedback('Solicitação enviada ao mestre!');
      setMessage('');
      setSelected(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao solicitar ingresso.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="inter min-h-[100dvh] bg-[#0D0B14] text-soft-white">
      <Header />
      <main className="content-safe mx-auto max-w-7xl space-y-6 px-4 pb-12 sm:px-6 lg:px-8">
        <header>
          <p className="inter text-xs font-semibold uppercase tracking-wider text-lilac">
            Mural
          </p>
          <h1 className="playfair-display mt-1 text-3xl font-bold text-soft-white sm:text-4xl">
            Campanhas <span className="text-gold">Públicas</span>
          </h1>
          <p className="inter mt-2 max-w-2xl text-sm text-gray-300">
            Mesas abertas a solicitações. O mestre aprova ou recusa cada pedido.
          </p>
        </header>

        {feedback ? (
          <p className="inter rounded-xl border border-green-500/40 bg-[#110E1B] px-4 py-3 text-sm text-green-300">
            {feedback}
          </p>
        ) : null}
        {error && !selected ? (
          <p className="inter rounded-xl border border-red-500/40 bg-[#110E1B] px-4 py-3 text-sm text-red-300">
            {error}
          </p>
        ) : null}

        {loading ? (
          <p className="inter text-center text-gray-400">Carregando mural...</p>
        ) : campaigns.length === 0 ? (
          <div className="rounded-xl border border-lilac/20 bg-[#110E1B] p-10 text-center shadow-xl">
            <p className="inter text-gray-400">Nenhuma campanha pública no momento.</p>
            <Link to="/dashboard" className={`${campaignSecondaryBtnClass} mt-4`}>
              Voltar ao Dashboard
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {campaigns.map((campaign) => {
              const max = campaign.maxPlayers ?? 4;
              const current =
                campaign.currentPlayersCount ?? campaign.playerIds?.length ?? 0;
              const full = current >= max;
              const isMine =
                user &&
                (campaign.gmId === user.id || campaign.playerIds?.includes(user.id));

              return (
                <article key={campaign.id} className={`${campaignCardClass} flex flex-col`}>
                  <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                    <h2 className="playfair-display text-xl font-bold text-gold">
                      {campaign.name}
                    </h2>
                    <span
                      className={`rounded-lg border px-2 py-0.5 text-xs font-semibold ${
                        STATUS_BADGE_CLASS[campaign.status] || STATUS_BADGE_CLASS.planning
                      }`}
                    >
                      {STATUS_LABEL[campaign.status] || campaign.status}
                    </span>
                  </div>
                  <p className="inter mb-3 line-clamp-3 flex-1 text-sm text-gray-300">
                    {campaign.description}
                  </p>
                  {campaign.requirements ? (
                    <p className="inter mb-3 text-xs text-lilac">
                      Requisitos: {campaign.requirements}
                    </p>
                  ) : null}
                  <div className="mb-4 flex items-center gap-2 text-sm text-gray-400">
                    <FiUsers />
                    <span className="tabular-nums">
                      {current}/{max} vagas
                    </span>
                  </div>
                  {isMine ? (
                    <Link
                      to={`/campaigns/${campaign.id}`}
                      className={campaignSecondaryBtnClass}
                    >
                      Abrir mesa
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={full}
                      onClick={() => {
                        setSelected(campaign);
                        setError('');
                        setFeedback('');
                      }}
                      className={campaignPrimaryBtnClass}
                    >
                      {full ? 'Lotada' : 'Solicitar ingresso'}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>

      {selected ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B14]/90 p-4"
          onClick={() => setSelected(null)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl border border-gold/20 bg-[#110E1B] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="playfair-display text-xl font-bold text-gold">
              Solicitar ingresso
            </h3>
            <p className="inter mt-1 text-sm text-gray-300">{selected.name}</p>
            <form onSubmit={handleRequest} className="mt-4 space-y-4">
              <div>
                <label htmlFor="join-msg" className={campaignLabelClass}>
                  Mensagem para o mestre
                </label>
                <textarea
                  id="join-msg"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  className={campaignTextareaClass}
                  placeholder="Conte quem você é e por que quer jogar..."
                />
              </div>
              {error ? (
                <p className="inter text-sm text-red-300">{error}</p>
              ) : null}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className={campaignSecondaryBtnClass}
                  disabled={submitting}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={campaignPrimaryBtnClass}
                  disabled={submitting}
                >
                  {submitting ? 'Enviando...' : 'Enviar solicitação'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
