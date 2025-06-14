import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FiPlayCircle, FiUsers, FiEdit, FiShield } from 'react-icons/fi';
import chibamba from '../assets/chibamba.png';

// const FeaturePill: React.FC<{ icon: React.ReactNode; text: string }> = ({ icon, text }) => (
//     <div className="flex items-center gap-3 px-4 py-2 bg-[#1A1625]/80 border border-white/10 rounded-full">
//         <span className="text-lilac">{icon}</span>
//         <span className="text-sm font-medium">{text}</span>
//     </div>
// );

export default function NewLanding() {
    const { user } = useAuth();

    return (
        <div className="min-h-screen bg-[#0D0B14] text-gray-200 inter">
            <nav className="fixed w-full z-50 top-0 left-0 bg-[#0D0B14]/80 backdrop-blur-lg border-b border-white/10">
                <div className="max-w-7xl mx-auto nav-safe flex justify-between items-center">
                    <div className="flex-shrink-0">
                        <Link to="/" className="text-xl font-bold text-white playfair-display">
                            Etmos RPG
                        </Link>
                    </div>
                    <div className="flex items-center space-x-4">
                        {user ? (
                            <Link to="/dashboard" className="px-4 py-2 rounded-md bg-lilac text-white text-sm font-bold hover:bg-[#7B58BC] transition-colors">
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link to="/login" className="text-gray-300 hover:text-white transition-colors text-sm font-medium">
                                    Entrar
                                </Link>
                                <Link to="/register" className="px-4 py-2 rounded-md bg-lilac text-white text-sm font-bold hover:bg-[#7B58BC] transition-colors">
                                    Criar Conta
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            <main className="overflow-hidden">
                {/* Hero Section */}
                <section className="relative min-h-screen flex items-center justify-center text-center px-4 pt-navbar-safe">
                    <div 
                        className="absolute inset-0 bg-cover bg-center opacity-10"
                        style={{ backgroundImage: `url(${chibamba})` }}
                    ></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0D0B14] via-transparent to-[#0D0B14]/50"></div>
                    <div className="relative z-10 py-16">
                        <h1 className="text-5xl md:text-7xl font-bold text-white playfair-display">
                            Bem-vindo a <span className="text-gold">Etmos</span>
                        </h1>
                        <p className="mt-4 text-lg md:text-xl max-w-2xl mx-auto text-gray-300">
                            Sua plataforma definitiva para organizar e jogar RPG de mesa com um toque de magia.
                        </p>
                        <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
                            {user ? (
                                <Link to="/dashboard" className="px-8 py-3 rounded-md bg-lilac text-white font-bold hover:bg-[#7B58BC] transition-colors">
                                    Acessar Dashboard
                                 </Link>
                            ) : (
                                <Link to="/register" className="px-8 py-3 rounded-md bg-lilac text-white font-bold hover:bg-[#7B58BC] transition-colors">
                                    Criar Conta
                                </Link>
                            )}
                            <Link to="https://baldegalactico.com.br/jogo/etmos/" className="px-8 py-3 rounded-md bg-white/10 text-white font-bold hover:bg-white/20 transition-colors">
                                Saber Mais
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section id="features" className="py-20 sm:py-28 px-4 bg-[#110E1B]">
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center">
                            <h2 className="text-3xl md:text-4xl font-bold playfair-display text-gold">Tudo que você precisa para sua aventura</h2>
                            <p className="mt-3 text-lg text-gray-400 max-w-3xl mx-auto">
                                Ferramentas intuitivas para Mestres e Jogadores, focadas na imersão e na narrativa.
                            </p>
                        </div>
                        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            <FeatureCard 
                                icon={<FiUsers size={24} />}
                                title="Gerencie Campanhas"
                                description="Convide jogadores, organize sessões e acompanhe o progresso da sua história."
                            />
                            <FeatureCard 
                                icon={<FiEdit size={24} />}
                                title="Crie Personagens"
                                description="Desenvolva personagens complexos com fichas detalhadas e personalizáveis."
                            />
                            <FeatureCard 
                                icon={<FiShield size={24} />}
                                title="Sistema de Magia"
                                description="Utilize um sistema de cartas de magia visual e interativo para batalhas épicas."
                            />
                            <FeatureCard 
                                icon={<FiPlayCircle size={24} />}
                                title="Jogue em Tempo Real"
                                description="Use nosso chat integrado e rolador de dados para sessões online fluidas."
                            />
                        </div>
                    </div>
                </section>
                
                {/* Video Section */}
                <section className="py-20 sm:py-28 px-4">
                    <div className="max-w-4xl mx-auto text-center">
                        <h2 className="text-3xl md:text-4xl font-bold playfair-display text-gold">O que é Etmos RPG?</h2>
                        <p className="mt-3 text-lg text-gray-400 max-w-3xl mx-auto">
                            Assista ao vídeo e mergulhe no universo de Etmos, um sistema de RPG brasileiro que une misticismo e aventura.
                        </p>
                        <div className="mt-10 mx-auto max-w-4xl w-full aspect-video rounded-xl overflow-hidden shadow-2xl border-2 border-lilac/30">
                            <iframe
                                src="https://www.youtube.com/embed/3V5FPzABo4Y"
                                title="O que é Etmos RPG?"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                className="w-full h-full"
                            ></iframe>
                        </div>
                    </div>
                </section>

            </main>

            {/* Footer */}
            <footer className="py-8 bg-[#110E1B] border-t border-white/10 text-center text-gray-400">
            <p>
                Etmos é um produto da editora Balde Galáctico e seus respectivos criadores. Todos os direitos reservados.<br />
                EtmosOnline is unofficial Fan Content. &copy; {new Date().getFullYear()}
            </p>

            </footer>
        </div>
    );
}

const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
    <div className="bg-[#1A1625] p-6 rounded-lg border border-white/10 transform hover:-translate-y-2 transition-transform duration-300">
        <div className="p-3 inline-block bg-lilac/10 text-lilac rounded-md mb-4">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-white mb-2 playfair-display">{title}</h3>
        <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
    </div>
); 