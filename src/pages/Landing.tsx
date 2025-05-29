import React from 'react';
import { Link } from 'react-router-dom';
import chibamba from '../assets/chibamba.png';
import { FeaturesAccordion } from './LandingFeatures';
import { useAuth } from '../contexts/AuthContext';
import { FiUser } from 'react-icons/fi';

const featureIcons = [
  '📋', // Gestão de Campanhas
  '🧙‍♂️', // Criação de Personagens
  '✨', // Cartas de Magia
  '🎲', // Sistema de Dados
  '💬', // Chat ao Vivo
  '🧪', // Testes de Dificuldade
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-etmos-dark via-etmos-purple to-black text-white font-sans">
      {/* Header */}
      <header className="fixed w-full z-20 top-0 left-0 bg-etmos-dark/70 backdrop-blur border-b border-etmos-gold/30 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-3">
          <div className="flex items-center gap-8">
            <div className="text-2xl font-serif font-bold text-etmos-gold tracking-wide">Etmos RPG</div>
            {user && (
              <>
                <span className="text-etmos-gold font-semibold text-lg border-b-2 border-etmos-gold">Home</span>
                <Link to="/dashboard" className="text-etmos-gold font-semibold hover:underline text-lg">Dash</Link>
              </>
            )}
          </div>
          <nav className="flex gap-4 items-center">
            {!user ? (
              <>
                <Link to="/login" className="px-4 py-2 rounded-full border border-etmos-gold text-etmos-gold hover:bg-etmos-gold hover:text-etmos-dark transition font-semibold">Login</Link>
                <Link to="/register" className="px-4 py-2 rounded-full bg-etmos-gold text-etmos-dark font-semibold hover:bg-opacity-80 transition">Signup</Link>
              </>
            ) : (
              <Link to="/profile" className="ml-4 flex items-center justify-center w-10 h-10 rounded-full bg-etmos-gold text-etmos-dark font-bold text-xl shadow hover:bg-opacity-90 transition">
                <FiUser size={28} />
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center min-h-[80vh] pt-24 pb-12">
        <img src={chibamba} alt="Chibamba" className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none" />
        <div className="relative z-10 text-center max-w-2xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-extrabold font-serif text-etmos-gold drop-shadow-lg mb-4">Descubra Etmos RPG</h1>
          <p className="text-lg md:text-xl text-gray-200 mb-8">Organize campanhas, crie personagens e jogue com seus amigos em uma plataforma mágica.</p>
          {!user ? (
            <Link to="/register" className="inline-block px-8 py-3 rounded-full bg-etmos-gold text-etmos-dark font-bold text-lg shadow-lg hover:bg-opacity-90 transition">Comece Agora</Link>
          ) : (
            <Link to="/dashboard" className="inline-block px-8 py-3 rounded-full bg-etmos-gold text-etmos-dark font-bold text-lg shadow-lg hover:bg-opacity-90 transition">Ir para Dashboard</Link>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-etmos-dark/80">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <FeatureCard icon={featureIcons[0]} title="Gestão de Campanhas" desc="Organize campanhas épicas, convide jogadores e gerencie sessões" />
          <FeatureCard icon={featureIcons[1]} title="Criação de Personagens" desc="Crie personagens com histórias, poderes e habilidades místicas" />
          <FeatureCard icon={featureIcons[2]} title="Cartas de Magia" desc="Gerêncie suas párticulas mágicas com animações e efeitos visuais" />
          <FeatureCard icon={featureIcons[3]} title="Sistema de Dados" desc="Sistema interativo de dados modular" />
          <FeatureCard icon={featureIcons[4]} title="Chat ao Vivo" desc="Comunicação em tempo real durante as sessões" />
          <FeatureCard icon={featureIcons[5]} title="Testes de Dificuldade" desc="Sistema dinâmico de testes baseado nos atributos e poderes dos personagens" />
        </div>
      </section>

      {/* About/Video */}
      <section className="py-20 bg-gradient-to-br from-etmos-purple/80 to-etmos-dark/90">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1">
            <h2 className="text-3xl font-serif text-etmos-gold mb-4">O que é Etmos RPG?</h2>
            <p className="text-gray-200 mb-6">Etmos é um sistema Nacional de RPG que une misticismo, aventura e brasilidade. Experimente uma plataforma digital feita para mestres e jogadores explorarem juntos um universo de possibilidades.</p>
          </div>
          <div className="flex-1 flex justify-center">
            <div className="rounded-2xl overflow-hidden shadow-lg border-2 border-etmos-gold w-full max-w-md">
              <iframe
                width="100%"
                height="315"
                src="https://www.youtube.com/embed/3V5FPzABo4Y"
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-64"
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Demo */}
      <section className="py-16 bg-etmos-dark/90">
        <h3 className="text-2xl font-bold text-center mb-8 text-etmos-gold font-serif">Funcionalidades em Ação</h3>
        <FeaturesAccordion />
      </section>

      {/* Footer */}
      <footer className="py-8 bg-etmos-purple/90 text-center text-etmos-gold border-t border-etmos-gold/30">
        <p>Etmos RPG &copy; 2023</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div className="relative bg-etmos-purple/90 border-2 border-etmos-gold rounded-2xl p-8 shadow-xl hover:scale-[1.03] hover:shadow-2xl transition-transform flex flex-col items-center text-center group overflow-hidden">
      <div className="w-16 h-16 mb-4 rounded-full bg-etmos-dark flex items-center justify-center text-3xl group-hover:scale-110 transition-transform border-2 border-etmos-gold shadow-lg">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-etmos-gold mb-2 font-serif drop-shadow-lg">{title}</h3>
      <p className="text-gray-100/90 font-medium drop-shadow-sm">{desc}</p>
      <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-etmos-gold/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
} 