import React from 'react';

const Characters: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-serif font-bold text-etmos-gold mb-6">
        Meus Personagens
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Aqui será adicionada a lista de personagens */}
        <div className="bg-etmos-purple bg-opacity-50 p-6 rounded-lg">
          <p className="text-center text-gray-400">
            Nenhum personagem encontrado
          </p>
        </div>
      </div>
    </div>
  );
};

export default Characters; 