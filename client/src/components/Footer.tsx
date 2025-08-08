import React from 'react';
import { ExternalLink } from 'lucide-react';

const Footer: React.FC = () => {
  const handleVMEventosClick = () => {
    window.open('https://vmeventos.site', '_blank');
  };

  return (
    <footer className="bg-gray-900/80 backdrop-blur-md border-t border-gray-600/50 py-6 mt-8 shadow-lg">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex flex-col items-center space-y-3 text-center">
          {/* Link principal VM Eventos */}
          <button
            onClick={handleVMEventosClick}
            className="flex items-center space-x-2 text-blue-400 hover:text-blue-300 transition-all duration-200 group bg-blue-500/10 hover:bg-blue-500/20 px-4 py-2 rounded-lg border border-blue-500/30 hover:border-blue-400/50"
            data-testid="link-vmeventos"
          >
            <span className="text-base font-semibold">🌟 vmeventos.site</span>
            <ExternalLink className="h-4 w-4 group-hover:scale-110 transition-transform duration-200" />
          </button>
          
          {/* Créditos de desenvolvimento */}
          <div className="bg-gray-800/60 px-3 py-2 rounded-md border border-gray-700/40">
            <p className="text-sm text-gray-300">
              Sistema desenvolvido por <span className="text-green-400 font-semibold">ArckaneCodex®</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;