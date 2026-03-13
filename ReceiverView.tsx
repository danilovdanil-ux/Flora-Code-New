
import React, { useState, useEffect } from 'react';
import { Bouquet } from '../types';
import { FlowerCard } from './FlowerCard';
import { BouquetVisualizer } from './BouquetVisualizer';
import { Scan, Sparkles, MessageSquareHeart, Share2 } from 'lucide-react';

interface ReceiverViewProps {
  bouquet: Bouquet;
  onReply: () => void;
}

export const ReceiverView: React.FC<ReceiverViewProps> = ({ bouquet, onReply }) => {
  const [step, setStep] = useState<'scan' | 'analyzing' | 'revealing' | 'done'>('scan');
  
  useEffect(() => {
    if (step === 'analyzing') {
      const timer = setTimeout(() => setStep('revealing'), 2000);
      return () => clearTimeout(timer);
    }
    if (step === 'revealing') {
       const timer = setTimeout(() => setStep('done'), 1500);
       return () => clearTimeout(timer);
    }
  }, [step]);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Послание FloraCode',
          text: `Мне прислали зашифрованный букет: "${bouquet.originalMessage}"`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      alert('Ссылка на расшифровку скопирована в буфер обмена!');
      navigator.clipboard.writeText(window.location.href);
    }
  };

  if (step === 'scan') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6 animate-fade-in">
        <div 
          className="w-56 h-56 rounded-[3rem] border-4 border-dashed border-flora-dark/20 flex items-center justify-center mb-8 cursor-pointer hover:bg-flora-light transition-all group relative"
          onClick={() => setStep('analyzing')}
        >
          <div className="absolute inset-4 border-2 border-flora-accent/30 rounded-[2rem] animate-pulse-slow"></div>
          <Scan size={64} className="text-flora-green group-hover:scale-110 transition-transform duration-500" />
        </div>
        <h2 className="text-3xl font-serif text-flora-dark mb-3 italic">Расшифровать букет</h2>
        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest max-w-[240px] leading-relaxed">Наведите камеру на QR-код или нажмите на иконку выше</p>
      </div>
    );
  }

  if (step === 'analyzing') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
         <div className="relative">
            <div className="absolute inset-0 bg-flora-accent/20 rounded-full animate-ping"></div>
            <Sparkles size={64} className="text-flora-accent animate-pulse relative z-10" />
         </div>
         <h2 className="text-2xl font-serif text-flora-dark mt-8 mb-2 italic">Анализ состава...</h2>
         <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Считывание семантики: {bouquet.components[0]?.flowerType || 'Цветы'}...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8 animate-fade-in pb-32">
      <div className="text-center mb-10">
        <span className="inline-block px-4 py-1.5 bg-flora-dark text-white rounded-full text-[9px] font-black tracking-[0.2em] uppercase mb-6 shadow-lg">
          FloraCode: Decoded
        </span>
        <h1 className="text-4xl font-serif text-flora-dark italic leading-tight px-4">
          «{bouquet.originalMessage}»
        </h1>
        <div className="w-16 h-1 bg-flora-accent mx-auto mt-6 rounded-full opacity-30"></div>
      </div>

      {/* Visual Reward */}
      {bouquet.imageUrl && (
        <div className="mb-10 flex justify-center animate-scale-in">
           <div className="w-full max-w-[300px]">
             <BouquetVisualizer 
                imageUrl={bouquet.imageUrl} 
                altText="Ваш букет" 
                message={bouquet.originalMessage} 
             />
           </div>
        </div>
      )}

      <div className="bg-white/80 backdrop-blur-md rounded-[2.5rem] p-6 shadow-xl border border-gray-100 mb-8">
        <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-6 border-b border-gray-50 pb-3 flex items-center justify-between">
          Анатомия смысла
          <button onClick={handleShare} className="text-flora-accent hover:text-flora-dark transition-colors">
            <Share2 size={16} />
          </button>
        </h3>
        
        <div className="space-y-4">
          {bouquet.components.map((comp, idx) => (
            <div key={idx} className="animate-slide-up" style={{ animationDelay: `${idx * 150}ms` }}>
               <FlowerCard component={comp} revealMeaning={true} />
            </div>
          ))}
        </div>
        
        {bouquet.greenery.length > 0 && (
          <div className="mt-8 pt-5 border-t border-gray-50">
             <p className="text-[11px] text-gray-400 leading-relaxed font-medium">
               <span className="font-black text-flora-green uppercase tracking-widest mr-2">Контекст:</span>
               {bouquet.greenery.join(', ')}
             </p>
          </div>
        )}

        <div className="mt-6 bg-flora-light/50 p-5 rounded-3xl border border-flora-green/5">
           <p className="text-xs text-flora-green/70 italic leading-relaxed text-center">
             "{bouquet.explanation}"
           </p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <button 
          onClick={onReply}
          className="w-full flex items-center justify-center gap-3 bg-flora-dark text-white py-5 rounded-[2rem] font-bold shadow-xl hover:shadow-2xl active:scale-95 transition-all"
        >
          <MessageSquareHeart size={20} />
          Отправить ответ
        </button>
        <button 
          onClick={handleShare}
          className="w-full flex items-center justify-center gap-2 text-gray-400 text-[10px] font-black uppercase tracking-widest py-2"
        >
          <Share2 size={14} />
          Поделиться результатом
        </button>
      </div>
    </div>
  );
};
