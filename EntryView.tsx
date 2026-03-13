
import React from 'react';
import { Heart, Store, ChevronRight, ShieldCheck, Sparkles, Globe } from 'lucide-react';

interface EntryViewProps {
  onSelectRole: (role: 'SENDER' | 'FLORIST_SETUP') => void;
}

export const EntryView: React.FC<EntryViewProps> = ({ onSelectRole }) => {
  return (
    <div className="h-full flex flex-col animate-fade-in overflow-hidden">
      {/* Decorative Background Element */}
      <div className="absolute -top-24 -left-24 w-64 h-64 bg-flora-accent/5 rounded-full blur-3xl pointer-events-none"></div>
      
      <div className="flex-1 px-8 py-12 flex flex-col justify-center relative z-10">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-flora-dark rounded-[2.2rem] flex items-center justify-center text-white shadow-2xl mx-auto mb-8 transform -rotate-6 transition-transform hover:rotate-0 duration-500">
            <Heart size={40} fill="currentColor" className="text-flora-accent" />
          </div>
          <h1 className="text-4xl font-serif text-flora-dark font-bold mb-3 italic tracking-tight">FloraCode</h1>
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="h-px w-8 bg-flora-accent/30"></div>
            <p className="text-[10px] text-flora-accent font-black uppercase tracking-[0.3em]">Floriography OS 2.1</p>
            <div className="h-px w-8 bg-flora-accent/30"></div>
          </div>
          <p className="text-xs text-gray-400 font-medium italic">Технический стандарт шифрования чувств</p>
        </div>

        <div className="space-y-4">
          <button 
            onClick={() => onSelectRole('SENDER')}
            className="w-full group bg-white border border-gray-100 p-6 rounded-[2.5rem] flex items-center justify-between shadow-sm hover:shadow-xl hover:border-flora-accent/20 active:scale-[0.98] transition-all duration-300"
          >
            <div className="text-left">
              <span className="text-[10px] font-black text-flora-accent uppercase tracking-widest mb-1 block">Private Access</span>
              <span className="text-xl font-serif font-bold text-flora-dark">Создать послание</span>
            </div>
            <div className="w-12 h-12 bg-flora-dark text-white rounded-full flex items-center justify-center group-hover:bg-flora-accent transition-colors">
              <ChevronRight size={24} />
            </div>
          </button>

          <button 
            onClick={() => onSelectRole('FLORIST_SETUP')}
            className="w-full group bg-flora-dark/5 border border-transparent p-6 rounded-[2.5rem] flex items-center justify-between hover:bg-flora-dark/10 active:scale-[0.98] transition-all duration-300"
          >
            <div className="text-left">
              <span className="text-[10px] font-black text-flora-green uppercase tracking-widest mb-1 block">Professional Node</span>
              <span className="text-xl font-serif font-bold text-flora-dark">Вход для флориста</span>
            </div>
            <div className="w-12 h-12 bg-flora-green/20 text-flora-green rounded-full flex items-center justify-center group-hover:bg-flora-green group-hover:text-white transition-all">
              <Store size={22} />
            </div>
          </button>
        </div>

        <div className="mt-12 grid grid-cols-3 gap-4">
          <div className="flex flex-col items-center text-center">
            <ShieldCheck size={16} className="text-flora-accent/40 mb-2" />
            <span className="text-[8px] font-black uppercase text-gray-400 tracking-tighter">L2 Security</span>
          </div>
          <div className="flex flex-col items-center text-center">
            <Sparkles size={16} className="text-flora-accent/40 mb-2" />
            <span className="text-[8px] font-black uppercase text-gray-400 tracking-tighter">AI Synthesis</span>
          </div>
          <div className="flex flex-col items-center text-center">
            <Globe size={16} className="text-flora-accent/40 mb-2" />
            <span className="text-[8px] font-black uppercase text-gray-400 tracking-tighter">Global Hub</span>
          </div>
        </div>
      </div>

      <div className="px-8 pb-8 text-center">
        <p className="text-[9px] text-gray-300 font-bold uppercase tracking-widest leading-relaxed">
          The art of silence through colors.<br/>Designed for discrete communication.
        </p>
      </div>
    </div>
  );
};
