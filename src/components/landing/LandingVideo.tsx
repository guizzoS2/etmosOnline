export default function LandingVideo() {
  return (
    <section id="demo" className="border-b border-lilac/20 bg-[#0D0B14] px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:items-end">
          <div>
            <h2 className="playfair-display text-3xl font-bold text-gold md:text-4xl">
              O que é Etmos RPG?
            </h2>
          </div>
          <p className="inter text-base text-gray-300 sm:text-lg">
            Assista ao vídeo e mergulhe no universo de Etmos, um sistema de RPG brasileiro que une
            misticismo e aventura.
          </p>
        </div>

        <div className="mx-auto aspect-video w-full max-w-3xl overflow-hidden rounded-xl border-2 border-lilac/30 bg-[#1A1625]">
          <iframe
            src="https://www.youtube.com/embed/3V5FPzABo4Y"
            title="O que é Etmos RPG?"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </section>
  );
}
