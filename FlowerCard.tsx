
import React, { useState } from 'react';
import { BouquetComponent, BudState } from '../types';
import { getFlowerSubstitutes } from '../services/geminiService';
import { RefreshCw, Loader2, Circle, Disc, Sun, Moon, X, Check, AlertCircle, Palette } from 'lucide-react';

interface FlowerCardProps {
  component: BouquetComponent;
  revealMeaning?: boolean;
  isEditable?: boolean;
  onUpdate?: (newComponent: BouquetComponent) => void;
}

const roleTranslations: Record<string, string> = {
  'Topic': 'Тема', 'Negation': 'Нет', 'Action': 'Акт', 'Question': '?', 'Hyperbole': '!', 'Finality': 'Точка'
};

const BudIcon = ({ state }: { state: BudState }) => {
  switch (state) {
    case BudState.CLOSED: return <span title="Будущее/Тайна"><Moon size={14} className="text-blue-300" /></span>;
    case BudState.HALF: return <span title="Настоящее/Процесс"><Circle size={14} className="text-yellow-300" /></span>;
    case BudState.FULL: return <span title="Прошлое/Интенсивность"><Sun size={14} className="text-orange-400" /></span>;
    case BudState.DRIED: return <span title="Память/Финал"><Disc size={14} className="text-amber-800" /></span>;
    default: return null;
  }
};

const FLORA_COLORS = [
  { name: 'Белый', hex: '#ffffff', class: 'bg-white border-gray-200' },
  { name: 'Красный', hex: '#9b2226', class: 'bg-flora-red' },
  { name: 'Желтый', hex: '#e9c46a', class: 'bg-flora-yellow' },
  { name: 'Синий', hex: '#2563eb', class: 'bg-blue-600' },
  { name: 'Черный', hex: '#1a1a1a', class: 'bg-black' },
  { name: 'Розовый', hex: '#f472b6', class: 'bg-pink-300' },
  { name: 'Фиолетовый', hex: '#9333ea', class: 'bg-purple-600' },
];

export const FlowerCard: React.FC<FlowerCardProps> = ({ component, revealMeaning = true, isEditable = false, onUpdate }) => {
  const [showSubModal, setShowSubModal] = useState(false);
  const [showColorModal, setShowColorModal] = useState(false);
  const [loadingSub, setLoadingSub] = useState(false);
  const [substitutes, setSubstitutes] = useState<BouquetComponent[]>([]);
  const [subError, setSubError] = useState<string | null>(null);

  const colorMap: Record<string, string> = {
    'Красный': 'bg-flora-red', 
    'Желтый': 'bg-flora-yellow', 
    'Белый': 'bg-white border-gray-200',
    'Розовый': 'bg-pink-300', 
    'Фиолетовый': 'bg-purple-600', 
    'Синий': 'bg-blue-600', 
    'Черный': 'bg-black'
  };

  const handleOpenSubstitution = async () => {
    setShowSubModal(true);
    setLoadingSub(true);
    setSubError(null);
    try {
      const subs = await getFlowerSubstitutes(component);
      setSubstitutes(subs);
    } catch (e: any) {
      const msg = e?.message?.toLowerCase() || "";
      if (e?.status === 429 || msg.includes("429")) {
        setSubError('Лимит квоты API исчерпан. Попробуйте позже.');
      } else {
        setSubError('Ошибка при поиске подходящих замен.');
      }
    } finally {
      setLoadingSub(false);
    }
  };

  const selectSubstitute = (sub: BouquetComponent) => {
    if (onUpdate) {
      onUpdate({
        ...sub,
        role: component.role,
        quantity: component.quantity,
        budState: component.budState,
        letter: component.letter
      });
    }
    setShowSubModal(false);
  };

  const selectColor = (colorName: string) => {
    if (onUpdate) {
      onUpdate({
        ...component,
        color: colorName
      });
    }
    setShowColorModal(false);
  };

  return (
    <div className="bg-white rounded-[2rem] p-5 shadow-sm border border-gray-100 mb-3 transition-all hover:shadow-md">
      <div className="flex items-center gap-4">
        <div className={`w-16 h-16 rounded-full ${colorMap[component.color] || 'bg-gray-200'} flex items-center justify-center text-white font-black text-2xl shadow-inner relative shrink-0`}>
          {component.quantity}
          <div className="absolute -bottom-1 -right-1 bg-white p-1.5 rounded-full shadow-sm border border-gray-100">
            <BudIcon state={component.budState} />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-serif font-bold text-gray-800 text-lg truncate">
              {component.letter && <span className="text-flora-accent mr-1.5">[{component.letter}]</span>}
              {component.flowerType}
            </h4>
            <span className="text-[8px] px-2.5 py-1 bg-gray-100 text-gray-500 rounded-full font-black uppercase tracking-[0.15em] shrink-0">
              {roleTranslations[component.role] || component.role}
            </span>
          </div>
          {revealMeaning && (
            <p className="text-xs text-flora-green font-medium mt-1 leading-snug italic opacity-80">
              «{component.meaning}»
            </p>
          )}
        </div>
      </div>

      {isEditable && (
        <div className="mt-4 flex gap-2">
          <button 
            onClick={handleOpenSubstitution}
            className="flex-1 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-[10px] font-black text-gray-400 uppercase tracking-widest hover:bg-flora-dark hover:text-white hover:border-flora-dark transition-all flex items-center justify-center gap-2 group active:scale-95"
          >
            <RefreshCw size={14} className="group-hover:rotate-180 transition-transform duration-500" />
            Заменить вид
          </button>
          <button 
            onClick={() => setShowColorModal(true)}
            className="flex-1 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-[10px] font-black text-gray-400 uppercase tracking-widest hover:bg-flora-dark hover:text-white hover:border-flora-dark transition-all flex items-center justify-center gap-2 group active:scale-95"
          >
            <Palette size={14} />
            Сменить цвет
          </button>
        </div>
      )}

      {/* Substitution Modal */}
      {showSubModal && (
        <div className="fixed inset-0 z-[300] bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-fade-in">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] overflow-hidden shadow-2xl animate-slide-up flex flex-col max-h-[80vh]">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center shrink-0">
              <div>
                <h3 className="text-xl font-serif font-bold text-gray-800">Альтернативы</h3>
                <p className="text-[9px] text-gray-400 uppercase font-black tracking-widest mt-0.5">Для: {component.flowerType}</p>
              </div>
              <button 
                onClick={() => setShowSubModal(false)}
                className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={20} className="text-gray-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 mobile-scroll">
              {loadingSub ? (
                <div className="py-20 flex flex-col items-center justify-center gap-4">
                  <Loader2 className="animate-spin text-flora-accent" size={40} />
                  <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]">Поиск по каталогу...</p>
                </div>
              ) : subError ? (
                <div className="py-12 flex flex-col items-center text-center">
                  <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
                    <AlertCircle size={24} />
                  </div>
                  <p className="text-xs font-bold text-red-600 uppercase tracking-tight max-w-[200px]">{subError}</p>
                  <button 
                    onClick={handleOpenSubstitution}
                    className="mt-6 text-[10px] font-black text-flora-accent uppercase tracking-widest underline"
                  >
                    Повторить попытку
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {substitutes.map((sub, i) => (
                    <button 
                      key={i} 
                      onClick={() => selectSubstitute(sub)}
                      className="w-full flex items-center gap-4 p-4 rounded-[1.5rem] bg-gray-50 hover:bg-flora-light hover:ring-2 hover:ring-flora-green/20 transition-all text-left group"
                    >
                      <div className={`w-10 h-10 rounded-full ${colorMap[sub.color] || 'bg-gray-200'} shadow-sm shrink-0 flex items-center justify-center text-white`}>
                        <Check size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-bold text-gray-800 block truncate">{sub.flowerType}</span>
                        <span className="text-[10px] text-gray-400 italic block truncate">{sub.meaning}</span>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-gray-300 group-hover:text-flora-green transition-colors">
                        <Check size={16} />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Color Selection Modal */}
      {showColorModal && (
        <div className="fixed inset-0 z-[300] bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-fade-in">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] overflow-hidden shadow-2xl animate-slide-up flex flex-col">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center shrink-0">
              <div>
                <h3 className="text-xl font-serif font-bold text-gray-800">Палитра FloraCode</h3>
                <p className="text-[9px] text-gray-400 uppercase font-black tracking-widest mt-0.5">Выберите семантический оттенок</p>
              </div>
              <button 
                onClick={() => setShowColorModal(false)}
                className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={20} className="text-gray-400" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-2 gap-3">
              {FLORA_COLORS.map((color, i) => (
                <button 
                  key={i}
                  onClick={() => selectColor(color.name)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-3xl border transition-all ${component.color === color.name ? 'bg-flora-light border-flora-green' : 'bg-gray-50 border-transparent hover:bg-gray-100'}`}
                >
                  <div className={`w-10 h-10 rounded-full ${color.class} shadow-inner flex items-center justify-center text-white`}>
                    {component.color === color.name && <Check size={16} />}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-600">{color.name}</span>
                </button>
              ))}
            </div>
            
            <div className="p-6 bg-gray-50/50 border-t border-gray-50 shrink-0">
               <p className="text-[8px] text-center text-gray-400 font-bold uppercase tracking-widest leading-relaxed">
                 Изменение цвета меняет семантику сообщения<br/>согласно Техническому Стандарту 2.1
               </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
