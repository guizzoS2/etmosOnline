import { useEffect, useRef, useState } from 'react';
import { FiSearch } from 'react-icons/fi';

type AdminSearchInputProps = {
  onDebouncedChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
  className?: string;
  defaultValue?: string;
};

export default function AdminSearchInput({
  onDebouncedChange,
  placeholder = 'Buscar...',
  debounceMs = 300,
  className = '',
  defaultValue = '',
}: AdminSearchInputProps) {
  const [local, setLocal] = useState(defaultValue);
  const cbRef = useRef(onDebouncedChange);
  cbRef.current = onDebouncedChange;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      cbRef.current(local.trim().toLowerCase());
    }, debounceMs);
    return () => window.clearTimeout(timer);
  }, [local, debounceMs]);

  return (
    <div className={`relative ${className}`}>
      <FiSearch
        size={16}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lilac"
        aria-hidden
      />
      <input
        type="search"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder={placeholder}
        className="inter w-full rounded-lg border border-lilac/30 bg-[#0D0B14] py-2.5 pl-10 pr-3 text-sm text-soft-white placeholder-gray-500 transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
      />
    </div>
  );
}
