import Modal from '../../Modal';
import { campaignSecondaryBtnClass } from '../campaignClasses';

type DeleteCampaignModalProps = {
  isOpen: boolean;
  campaignName: string;
  onClose: () => void;
  onConfirm: () => void;
};

export default function DeleteCampaignModal({
  isOpen,
  campaignName,
  onClose,
  onConfirm,
}: DeleteCampaignModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Deletar Campanha?">
      <div className="space-y-4">
        <p className="inter text-gray-300">
          Você tem certeza que quer deletar a campanha{' '}
          <strong className="font-bold">{campaignName}</strong>? Esta ação é irreversível.
        </p>
        <div className="flex justify-end gap-4 pt-4">
          <button type="button" onClick={onClose} className={campaignSecondaryBtnClass}>
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inter inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700"
          >
            Sim, Deletar
          </button>
        </div>
      </div>
    </Modal>
  );
}
