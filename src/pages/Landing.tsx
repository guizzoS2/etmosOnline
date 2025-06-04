import React from 'react';
import { Link } from 'react-router-dom';
import chibamba from '../assets/chibamba.png';
import { FeaturesAccordion } from './LandingFeatures';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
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
      <Header />
      
      {/* Hero */}
      <section className="relative pt-24 md:pt-32 pb-16 md:pb-20 px-4 md:px-6">
        <img src={chibamba} alt="Chibamba" className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none" />
        <div className="relative z-10 text-center max-w-2xl mx-auto">
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold font-cinzel text-etmos-gold drop-shadow-lg mb-4">Descubra Etmos RPG</h1>
          <p className="text-base md:text-lg lg:text-xl text-gray-200 mb-6 md:mb-8 px-4">Organize campanhas, crie personagens e jogue com seus amigos em uma plataforma mágica.</p>
          {!user ? (
            <Link to="/register" className="inline-block px-6 md:px-8 py-3 rounded-full bg-etmos-gold text-etmos-dark font-bold text-base md:text-lg shadow-lg hover:bg-opacity-90 transition">Comece Agora</Link>
          ) : (
            <Link to="/dashboard" className="inline-block px-6 md:px-8 py-3 rounded-full bg-etmos-gold text-etmos-dark font-bold text-base md:text-lg shadow-lg hover:bg-opacity-90 transition">Ir para Dashboard</Link>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-12 md:py-16 px-4 md:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          <FeatureCard icon={featureIcons[0]} title="Gestão de Campanhas" desc="Organize campanhas épicas, convide jogadores e gerencie sessões" />
          <FeatureCard icon={featureIcons[1]} title="Criação de Personagens" desc="Crie personagens com histórias, poderes e habilidades místicas" />
          <FeatureCard icon={featureIcons[2]} title="Cartas de Magia" desc="Gerêncie suas párticulas mágicas com animações e efeitos visuais" />
          <FeatureCard icon={featureIcons[3]} title="Sistema de Dados" desc="Sistema interativo de dados modular" />
          <FeatureCard icon={featureIcons[4]} title="Chat ao Vivo" desc="Comunicação em tempo real durante as sessões" />
          <FeatureCard icon={featureIcons[5]} title="Testes de Dificuldade" desc="Sistema dinâmico de testes baseado nos atributos e poderes dos personagens" />
        </div>
      </section>

      {/* About/Video */}
      <section className="py-12 md:py-16 px-4 md:px-6">
        <div className="max-w-5xl mx-auto flex flex-col lg:flex-row items-center gap-8 md:gap-12">
          <div className="flex-1 text-center lg:text-left">
            <h2 className="text-2xl md:text-3xl font-cinzel text-etmos-gold mb-4">O que é Etmos RPG?</h2>
            <p className="text-gray-200 mb-6 text-sm md:text-base">Etmos é um sistema Nacional de RPG que une misticismo, aventura e brasilidade. Experimente uma plataforma digital feita para mestres e jogadores explorarem juntos um universo de possibilidades.</p>
          </div>
          <div className="flex-1 flex justify-center w-full">
            <div className="rounded-2xl overflow-hidden shadow-lg border-2 border-etmos-gold w-full max-w-md">
              <iframe
                width="100%"
                height="240"
                src="https://www.youtube.com/embed/3V5FPzABo4Y"
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-48 md:h-64"
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Demo */}
      <section className="py-12 md:py-16 bg-etmos-dark/90 px-4 md:px-6">
        <h3 className="text-xl md:text-2xl font-bold text-center mb-6 md:mb-8 text-etmos-gold font-cinzel">Funcionalidades em Ação</h3>
        <FeaturesAccordion />
      </section>

      {/* Footer */}
      <footer className="py-6 md:py-8 bg-etmos-purple/90 text-center text-etmos-gold border-t border-etmos-gold/30 px-4">
        <p className="text-sm md:text-base">Etmos RPG &copy; 2023</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div className="relative bg-etmos-purple/90 border-2 border-etmos-gold rounded-2xl p-6 md:p-8 shadow-xl hover:scale-[1.03] hover:shadow-2xl transition-transform flex flex-col items-center text-center group overflow-hidden">
      <div className="w-12 h-12 md:w-16 md:h-16 mb-3 md:mb-4 rounded-full bg-etmos-dark flex items-center justify-center text-2xl md:text-3xl group-hover:scale-110 transition-transform border-2 border-etmos-gold shadow-lg">
        {icon}
      </div>
      <h3 className="text-lg md:text-xl font-bold text-etmos-gold mb-2 font-cinzel drop-shadow-lg">{title}</h3>
      <p className="text-sm md:text-base text-gray-100/90 font-medium drop-shadow-sm leading-relaxed">{desc}</p>
      <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-etmos-gold/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
} 