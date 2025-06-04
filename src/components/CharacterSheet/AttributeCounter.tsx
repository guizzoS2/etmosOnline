interface AttributeCounterProps {
  value: number;
  max?: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export default function AttributeCounter({ 
  value, 
  max = 6, 
  onChange, 
  disabled = false 
}: AttributeCounterProps) {
  return (
    <div className="flex gap-2 md:gap-1 justify-center">
      {[...Array(max)].map((_, i) => (
        <button
          key={i}
          onClick={() => !disabled && onChange(i + 1 === value ? i : i + 1)}
          disabled={disabled}
          className={`w-8 h-8 md:w-6 md:h-6 border-2 border-etmos-gold rounded ${
            i < value ? 'bg-etmos-gold' : 'bg-transparent'
          } ${
            disabled 
              ? 'opacity-50 cursor-not-allowed' 
              : 'hover:bg-etmos-gold/50 cursor-pointer'
          } transition touch-manipulation`}
        />
      ))}
    </div>
  );
} 