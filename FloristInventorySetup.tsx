
import React, { useState } from 'react';
import { Store, ArrowRight, Loader2, Sparkles } from 'lucide-react';

interface FloristInventorySetupProps {
  onComplete: (inventory: string) => void;
  onBack: () => void;
}

export const FloristInventorySetup: React.FC<FloristInventorySetupProps> = ({ onComplete, onBack }) => {
  const [text, setText] = useState('');
  const [isSettingUp, setIsSettingUp] = useState(false);

  const handleSubmit = () => {
    setIsSettingUp(true);
    setTimeout(() => {
      onComplete(text);
      setIsSettingUp(false);
    }, 1000);
  };

  return (
    <div className="px-8 py-12 h-full flex flex-col justify-center animate-slide-up">
      <div className="mb-10">
        <button onClick={onBack} className="text-flora-accent text-[10px] font-black uppercase tracking-widest mb-4">← Назад</button>
        <div className="flex items-center gap-3 mb-2">
          <Store size={24} className="text-flora-green" />
          <h2 className="text-2xl font-serif text-flora-dark font-bold">Ваш ассортимент</h2>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed">Укажите, какие цветы и зелень сейчас в наличии. FloraCode адаптирует будущие заказы под ваш склад.</p>
      </div>

      <div className="bg-gray-50 p-6 rounded-[2.5rem] border border-gray-100 shadow-inner mb-8">
        <textarea
          autoFocus
          className="w-full bg-transparent border-none focus:ring-0 outline-none resize-none h-48 text-sm font-medium placeholder:text-gray-300"
          placeholder="Напр: белые розы 20шт, лаванда, гиперикум зеленый, эвкалипт..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={isSettingUp || !text.trim()}
        className="w-full bg-flora-green text-white py-5 rounded-[2rem] font-bold text-base shadow-xl active:scale-95 transition-all disabled:opacity-20 flex items-center justify-center gap-3"
      >
        {isSettingUp ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
        Открыть панель заказов
      </button>
      
      <p className="text-center mt-6 text-[8px] text-gray-400 uppercase font-black tracking-widest">
        Ассортимент можно будет изменить в любой момент
      </p>
    </div>
  );
};
