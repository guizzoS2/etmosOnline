import {
  sheetLabelClass,
  sheetTextareaClass,
} from './sheetClasses';

type SheetTextAreaProps = {
  label: string;
  value: string;
  onUpdate: (value: string) => void;
  onBlur?: () => void;
  rows?: number;
  readOnly?: boolean;
};

export default function SheetTextArea({
  label,
  value,
  onUpdate,
  onBlur,
  rows = 3,
  readOnly = false,
}: SheetTextAreaProps) {
  return (
    <div>
      <label className={`${sheetLabelClass} mb-2 block`}>{label}</label>
      <textarea
        value={value}
        onChange={(e) => onUpdate(e.target.value)}
        onBlur={onBlur}
        rows={rows}
        readOnly={readOnly}
        className={`${sheetTextareaClass} ${readOnly ? 'cursor-default opacity-90' : ''}`}
      />
    </div>
  );
}
