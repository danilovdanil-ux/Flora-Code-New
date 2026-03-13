
import React from 'react';
import { Image as ImageIcon, X } from 'lucide-react';

interface BouquetVisualizerProps {
  imageUrl?: string;
  altText: string;
  message?: string;
  onClose?: () => void;
}

export const BouquetVisualizer: React.FC<BouquetVisualizerProps> = ({ imageUrl, altText, message, onClose }) => {
  if (!imageUrl) return null;

  return (
    <div className="relative group">
      <div className="bg-white p-4 pb-10 rounded-lg shadow-2xl transform rotate-1 transition-transform hover:rotate-0 border border-gray-100 relative">
        {onClose && (
          <button 
            onClick={onClose}
            className="absolute -top-3 -right-3 bg-flora-dark text-white p-1 rounded-full shadow-md z-10 hover:bg-red-500 transition-colors"
          >
            <X size={16} />
          </button>
        )}
        <div className="aspect-square w-full bg-gray-50 rounded overflow-hidden relative mb-4">
          <img 
            src={imageUrl} 
            alt={altText} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 ring-1 ring-inset ring-black/5 rounded"></div>
        </div>
        <div className="text-center px-2">
            {message && (
              <p className="font-serif text-flora-dark text-lg italic mb-2 leading-tight">
                "{message}"
              </p>
            )}
            <div className="w-12 h-0.5 bg-flora-accent/30 mx-auto mb-2"></div>
            <p className="text-[10px] text-flora-accent tracking-widest uppercase font-bold opacity-60">"Говорящий букет"</p>
        </div>
      </div>
      
      {/* Decorative elements behind */}
      <div className="absolute top-0 right-0 -z-10 w-full h-full bg-flora-dark/5 rounded-lg transform rotate-3 scale-95 translate-y-2"></div>
    </div>
  );
};
