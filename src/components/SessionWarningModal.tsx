import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FiClock, FiX } from 'react-icons/fi';

const SessionWarningModal: React.FC = () => {
  const { showWarning, timeUntilLogout, extendSession, dismissWarning } = useAuth();

  if (!showWarning || !timeUntilLogout) return null;

  const minutes = Math.floor(timeUntilLogout / 60000);
  const seconds = Math.floor((timeUntilLogout % 60000) / 1000);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100]">
      <div className="bg-[#1A1625] rounded-xl p-6 w-full max-w-md shadow-lg border-2 border-orange-500/50 mx-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center">
            <FiClock className="text-orange-500" size={20} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-orange-500">Sessão Expirando</h3>
            <p className="text-sm text-gray-400">Sua sessão será encerrada em breve</p>
          </div>
          <button
            onClick={dismissWarning}
            className="ml-auto p-1 text-gray-400 hover:text-white rounded-full hover:bg-white/10"
          >
            <FiX size={20} />
          </button>
        </div>
        
        <div className="text-center mb-6">
          <div className="text-3xl font-bold text-orange-500 mb-2">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </div>
          <p className="text-gray-300">
            Sua sessão será encerrada por inatividade em{' '}
            <span className="font-semibold text-orange-400">
              {minutes > 0 ? `${minutes} minuto${minutes !== 1 ? 's' : ''}` : `${seconds} segundo${seconds !== 1 ? 's' : ''}`}
            </span>
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={dismissWarning}
            className="flex-1 px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition font-medium"
          >
            Fechar Aviso
          </button>
          <button
            onClick={extendSession}
            className="flex-1 px-4 py-2 rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition font-medium"
          >
            Estender Sessão
          </button>
        </div>

        <div className="mt-4 text-xs text-gray-500 text-center">
          <p>Clique em "Estender Sessão" para continuar trabalhando</p>
          <p>ou "Fechar Aviso" para manter o timer ativo</p>
        </div>
      </div>
    </div>
  );
};

export default SessionWarningModal; 