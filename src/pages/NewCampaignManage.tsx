import { useParams, Link } from 'react-router-dom';

export default function NewCampaignManage() {
  const { campaignId } = useParams<{ campaignId: string }>();

  return (
    <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link to={`/new-campaigns/${campaignId}`} className="text-gold hover:underline">
            &larr; Voltar para a Campanha
          </Link>
        </div>

        <h1 className="text-4xl font-bold text-white playfair-display mb-2">Gerenciar Campanha</h1>
        <p className="text-gray-400 mb-8">Esta é a área de gerenciamento da campanha. Funcionalidades futuras incluirão a gestão de jogadores, NPCs, e configurações da campanha.</p>

        <div className="bg-[#1A1625] rounded-lg p-6">
          <h2 className="text-2xl font-bold text-gold playfair-display mb-4">Em Breve</h2>
          <p className="text-gray-300">
            Ainda estamos trabalhando nesta seção. Fique de olho para futuras atualizações!
          </p>
        </div>
      </div>
    </div>
  );
} 