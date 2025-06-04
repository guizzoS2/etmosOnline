interface CheckboxCounterProps {
  value: number;
  max?: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export default function CheckboxCounter({ 
  value, 
  max = 5, 
  onChange, 
  disabled = false 
}: CheckboxCounterProps) {
  return (
    <div className="flex gap-1">
      {[...Array(max)].map((_, i) => (
        <button
          key={i}
          onClick={() => !disabled && onChange(i + 1 === value ? i : i + 1)}
          disabled={disabled}
          className={`w-6 h-6 border-2 border-etmos-gold rounded ${
            i < value ? 'bg-etmos-gold' : 'bg-transparent'
          } ${
            disabled 
              ? 'opacity-50 cursor-not-allowed' 
              : 'hover:bg-etmos-gold/50 cursor-pointer'
          } transition`}
        />
      ))}
    </div>
  );
} 