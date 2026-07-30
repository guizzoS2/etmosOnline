type UserHeroHeaderProps = {
  displayName: string;
};

export default function UserHeroHeader({ displayName }: UserHeroHeaderProps) {
  return (
    <section>
      <p className="inter text-xs font-semibold uppercase tracking-wider text-lilac">Sua mesa</p>
      <h1 className="playfair-display mt-2 text-4xl font-bold text-soft-white sm:text-5xl">
        Bem-vindo, <span className="text-gold">{displayName}</span>!
      </h1>
      <p className="inter mt-3 max-w-xl text-base text-gray-300 sm:text-lg">
        Há segredos no interstício. Há sussurros nos espaços. Há magia no meio.
      </p>
    </section>
  );
}
