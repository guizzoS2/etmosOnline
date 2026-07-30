import SheetTextArea from './SheetTextArea';
import { sheetTitleClass } from './sheetClasses';

type InventoryPanelProps = {
  inventario: string;
  isOwner: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
};

export default function InventoryPanel({
  inventario,
  isOwner,
  onChange,
  onBlur,
}: InventoryPanelProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className={sheetTitleClass}>Inventário</h2>
        <p className="inter mt-1 mb-4 text-sm text-gray-400">
          Equipamento e itens carregados
        </p>
      </div>
      <SheetTextArea
        label="Itens"
        value={inventario}
        onUpdate={onChange}
        onBlur={onBlur}
        rows={8}
        readOnly={!isOwner}
      />
    </div>
  );
}
