import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-serif font-bold text-etmos-gold">
            Bem-vindo, {user?.displayName}!
          </h1>
          <p className="mt-1 text-gray-400">
            Aqui está um resumo da sua jornada no Etmos
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* Campanhas */}
          <div className="bg-etmos-purple bg-opacity-50 rounded-lg p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-etmos-gold bg-opacity-20 flex items-center justify-center">
                  <span className="text-etmos-gold text-xl">📚</span>
                </div>
              </div>
              <div className="ml-5">
                <h3 className="text-lg font-medium text-gray-300">Campanhas</h3>
                <p className="mt-1 text-2xl font-semibold text-etmos-gold">0</p>
              </div>
            </div>
            <div className="mt-4">
              <Link
                to="/campaigns"
                className="text-sm font-medium text-etmos-gold hover:text-opacity-80"
              >
                Ver todas →
              </Link>
            </div>
          </div>

          {/* Personagens */}
          <div className="bg-etmos-purple bg-opacity-50 rounded-lg p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-etmos-gold bg-opacity-20 flex items-center justify-center">
                  <span className="text-etmos-gold text-xl">👤</span>
                </div>
              </div>
              <div className="ml-5">
                <h3 className="text-lg font-medium text-gray-300">Personagens</h3>
                <p className="mt-1 text-2xl font-semibold text-etmos-gold">0</p>
              </div>
            </div>
            <div className="mt-4">
              <Link
                to="/characters"
                className="text-sm font-medium text-etmos-gold hover:text-opacity-80"
              >
                Ver todos →
              </Link>
            </div>
          </div>

          {/* Sessões */}
          <div className="bg-etmos-purple bg-opacity-50 rounded-lg p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-etmos-gold bg-opacity-20 flex items-center justify-center">
                  <span className="text-etmos-gold text-xl">🎲</span>
                </div>
              </div>
              <div className="ml-5">
                <h3 className="text-lg font-medium text-gray-300">Sessões</h3>
                <p className="mt-1 text-2xl font-semibold text-etmos-gold">0</p>
              </div>
            </div>
            <div className="mt-4">
              <Link
                to="/sessions"
                className="text-sm font-medium text-etmos-gold hover:text-opacity-80"
              >
                Ver todas →
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-lg font-medium text-gray-300">Ações Rápidas</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {user?.role === 'master' && (
              <>
                <button className="btn-primary w-full">
                  Criar Nova Campanha
                </button>
                <button className="btn-primary w-full">
                  Agendar Sessão
                </button>
              </>
            )}
            <button className="btn-primary w-full">
              Criar Novo Personagem
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mt-8">
          <h2 className="text-lg font-medium text-gray-300">Atividade Recente</h2>
          <div className="mt-4 bg-etmos-purple bg-opacity-50 rounded-lg p-6">
            <p className="text-gray-400 text-center">
              Nenhuma atividade recente para mostrar
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
} 