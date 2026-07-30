type BarItem = {
  label: string;
  value: number;
};

type MetricBarChartProps = {
  title: string;
  items: BarItem[];
};

export default function MetricBarChart({ title, items }: MetricBarChartProps) {
  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <div className="rounded-xl border border-lilac/20 bg-[#110E1B] p-5 shadow-xl">
      <h3 className="playfair-display mb-4 text-lg font-bold text-gold">{title}</h3>
      <div className="space-y-3">
        {items.map((item) => {
          const widthPct = Math.max(Math.round((item.value / max) * 100), item.value > 0 ? 4 : 0);
          return (
            <div key={item.label}>
              <div className="inter mb-1 flex items-center justify-between text-xs">
                <span className="text-soft-white">{item.label}</span>
                <span className="font-semibold text-lilac">{item.value}</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#1A1625]">
                <svg
                  viewBox="0 0 100 8"
                  className="h-3 w-full"
                  preserveAspectRatio="none"
                  aria-hidden
                >
                  <rect x="0" y="0" width={widthPct} height="8" className="fill-lilac" rx="4" />
                </svg>
              </div>
            </div>
          );
        })}
        {items.length === 0 ? (
          <p className="inter text-sm text-gray-400">Sem dados para exibir.</p>
        ) : null}
      </div>
    </div>
  );
}
