type AdminHeaderProps = {
  title: string;
};

export default function AdminHeader({ title }: AdminHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-lilac/20 bg-[#110E1B]/80 px-6 py-4 shadow-md">
      <div>
        <p className="inter text-xs font-semibold uppercase tracking-wider text-lilac">
          Painel administrativo
        </p>
        <h1 className="playfair-display mt-0.5 text-xl font-bold text-soft-white sm:text-2xl">
          {title}
        </h1>
      </div>
    </header>
  );
}
