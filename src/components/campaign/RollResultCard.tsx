type RollResultCardProps = {
  /** Who rolled: character, NPC or creature. */
  name: string;
  attribute: string;
  dice1: number;
  dice2: number;
  bonus: number;
  total: number;
  /** Who sees it, from the reader's side ("Só o Mestre vê"). Lilac when private. */
  visibilityLabel?: string | null;
  isPrivate?: boolean;
};

/** One roll: who, what, the total large and the dice behind it. Used in the chat and the composer. */
export default function RollResultCard({
  name,
  attribute,
  dice1,
  dice2,
  bonus,
  total,
  visibilityLabel,
  isPrivate = false,
}: RollResultCardProps) {
  const bonusText = bonus >= 0 ? `+ ${bonus}` : `− ${Math.abs(bonus)}`;
  return (
    <div
      className={`w-full rounded-lg border p-3 ${
        isPrivate ? 'border-lilac/40 bg-lilac/5' : 'border-gold/30 bg-black/40'
      }`}
    >
      <p className="inter text-sm text-soft-white">
        <span className="font-semibold">{name}</span>
        <span className="text-gray-400"> · {attribute}</span>
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="playfair-display text-3xl font-bold tabular-nums text-gold">{total}</span>
        <span className="inter text-sm tabular-nums text-gray-300">
          {dice1} + {dice2} {bonusText}
        </span>
        {visibilityLabel ? (
          <span
            className={`inter ml-auto rounded-full border px-2 py-0.5 text-xs font-semibold ${
              isPrivate ? 'border-lilac/40 text-lilac' : 'border-white/15 text-gray-300'
            }`}
          >
            {visibilityLabel}
          </span>
        ) : null}
      </div>
    </div>
  );
}
