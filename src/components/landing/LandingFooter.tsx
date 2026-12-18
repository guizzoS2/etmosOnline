import { Link } from 'react-router-dom';

export default function LandingFooter() {
  return (
    <footer className="border-t-2 border-gold/20 bg-[#0D0B14] px-4 py-10">
      <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link to="/" className="playfair-display text-xl font-bold text-soft-white">
            Etmos Online
          </Link>
          <p className="inter mt-3 text-sm leading-relaxed text-gray-400">
            Etmos Online é conteúdo de fã não oficial, sem vínculo com a editora. Etmos é um
            produto da editora Balde Galáctico e de seus criadores.
          </p>
        </div>

        <div>
          <h3 className="playfair-display mb-3 text-base font-bold text-gold">Produto</h3>
          <ul className="inter space-y-2 text-sm text-gray-300">
            <li>
              <a href="#features" className="transition-colors hover:text-lilac">
                Recursos
              </a>
            </li>
            <li>
              <a href="#tools" className="transition-colors hover:text-lilac">
                Ferramentas
              </a>
            </li>
            <li>
              <a href="#demo" className="transition-colors hover:text-lilac">
                Sobre
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="playfair-display mb-3 text-base font-bold text-gold">Conta</h3>
          <ul className="inter space-y-2 text-sm text-gray-300">
            <li>
              <Link to="/login" className="transition-colors hover:text-lilac">
                Entrar
              </Link>
            </li>
            <li>
              <Link to="/register" className="transition-colors hover:text-lilac">
                Criar Conta
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="playfair-display mb-3 text-base font-bold text-gold">Links</h3>
          <ul className="inter space-y-2 text-sm text-gray-300">
            <li>
              <a
                href="https://baldegalactico.com.br/jogo/etmos/"
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-lilac"
              >
                Balde Galáctico
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="inter mx-auto mt-8 max-w-7xl border-t border-lilac/30 pt-5 text-sm text-gray-500">
        <p>EtmosOnline is unofficial Fan Content. &copy; {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
