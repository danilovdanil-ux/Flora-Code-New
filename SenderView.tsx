
import React, { useState, useRef, useEffect } from 'react';
import { translateTextToBouquet, generateBouquetImage } from '../services/geminiService';
import { Bouquet, MessageMode, AssemblyStyle, TranslationMode, Region, Language } from '../types';
import { Skull, Leaf, Loader2, Sparkles, Briefcase, RefreshCcw, Layers, ArrowDown, ChevronRight, Type, ChevronDown, Check, Globe, Languages, Binary, AlertCircle } from 'lucide-react';

interface SenderViewProps {
  onBouquetCreated: (bouquet: Bouquet) => void;
}

export const SenderView: React.FC<SenderViewProps> = ({ onBouquetCreated }) => {
  const [inputText, setInputText] = useState('');
  const [mode, setMode] = useState<MessageMode>(MessageMode.REGULAR);
  const [assembly, setAssembly] = useState<AssemblyStyle>(AssemblyStyle.SPIRAL_CW);
  const [transMode, setTransMode] = useState<TranslationMode>(TranslationMode.METAPHORS);
  const [region, setRegion] = useState<Region>(Region.RUSSIA);
  const [language, setLanguage] = useState<Language>(Language.RUSSIAN);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const dropdownRefs = {
    mode: useRef<HTMLDivElement>(null),
    assembly: useRef<HTMLDivElement>(null),
    trans: useRef<HTMLDivElement>(null),
    region: useRef<HTMLDivElement>(null),
    lang: useRef<HTMLDivElement>(null),
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      let isOutside = true;
      Object.values(dropdownRefs).forEach(ref => {
        if (ref.current && ref.current.contains(event.target as Node)) isOutside = false;
      });
      if (isOutside) setActiveDropdown(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      setLoadingStage('Семантический разбор...');
      const bouquet = await translateTextToBouquet(inputText, mode, assembly, transMode, region, language);
      setLoadingStage('Синтез композиции...');
      const imageUrl = await generateBouquetImage(bouquet);
      onBouquetCreated({ ...bouquet, imageUrl });
    } catch (e: any) {
      console.error(e);
      if (e?.status === 429) {
        setError('Превышена квота API. Пожалуйста, подождите минуту или проверьте настройки ключа.');
      } else {
        setError('Произошла ошибка при генерации. Попробуйте еще раз.');
      }
    } finally {
      setIsLoading(false);
      setLoadingStage('');
    }
  };

  const itemsMap = {
    mode: [
      { id: MessageMode.REGULAR, label: 'Обычный', icon: Leaf, color: 'text-flora-green' },
      { id: MessageMode.POISON, label: 'Ядовитый', icon: Skull, color: 'text-red-600' },
      { id: MessageMode.CORPORATE, label: 'Корпоративный', icon: Briefcase, color: 'text-flora-dark' },
    ],
    assembly: [
      { id: AssemblyStyle.SPIRAL_CW, label: 'Спираль CW', icon: RefreshCcw },
      { id: AssemblyStyle.SPIRAL_TIGHT, label: 'Плотная', icon: Layers },
      { id: AssemblyStyle.CASCADE_LTR, label: 'Каскад', icon: ChevronRight },
      { id: AssemblyStyle.VERTICAL, label: 'Вертикаль', icon: ArrowDown },
    ],
    trans: [
      { id: TranslationMode.LETTERS, label: 'Буквы', icon: Type },
      { id: TranslationMode.SYLLABLES, label: 'Слоги', icon: Binary },
      { id: TranslationMode.WORDS, label: 'Слова', icon: Check },
      { id: TranslationMode.METAPHORS, label: 'Метафоры', icon: Sparkles },
    ],
    region: [
      { id: Region.RUSSIA, label: 'Россия', icon: Globe },
      { id: Region.FRANCE, label: 'Франция', icon: Globe },
      { id: Region.JAPAN, label: 'Япония', icon: Globe },
      { id: Region.UAE, label: 'ОАЭ', icon: Globe },
      { id: Region.USA, label: 'США', icon: Globe },
    ],
    lang: [
      { id: Language.RUSSIAN, label: 'Русский', icon: Languages },
      { id: Language.ENGLISH, label: 'English', icon: Languages },
      { id: Language.FRENCH, label: 'Français', icon: Languages },
      { id: Language.JAPANESE, label: '日本語', icon: Languages },
      { id: Language.ARABIC, label: 'العربية', icon: Languages },
    ]
  };

  const Dropdown = ({ label, currentId, items, onSelect, dropdownId, refObj }: any) => {
    const currentItem = items.find((i: any) => i.id === currentId);
    const isOpen = activeDropdown === dropdownId;
    return (
      <div className="relative flex-1" ref={refObj}>
        <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest px-1 mb-1 block">{label}</span>
        <button
          onClick={() => setActiveDropdown(isOpen ? null : dropdownId)}
          className={`w-full flex items-center justify-between bg-white p-3 rounded-2xl border border-gray-100 shadow-sm text-[9px] font-bold uppercase transition-all ${isOpen ? 'ring-2 ring-flora-accent/20' : ''}`}
        >
          <div className="flex items-center gap-1.5 truncate">
            {currentItem?.icon && <currentItem.icon size={12} className={currentItem.color || "text-gray-500"} />}
            <span className="truncate">{currentItem?.label}</span>
          </div>
          <ChevronDown size={10} className={`transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 z-[100] overflow-hidden animate-slide-up">
            <div className="max-h-48 overflow-y-auto mobile-scroll">
              {items.map((item: any) => (
                <button
                  key={item.id}
                  onClick={() => { onSelect(item.id); setActiveDropdown(null); }}
                  className={`w-full flex items-center justify-between p-3.5 text-[9px] font-bold uppercase hover:bg-gray-50 transition-colors ${currentId === item.id ? 'bg-gray-50 text-flora-dark' : 'text-gray-400'}`}
                >
                  <div className="flex items-center gap-2">
                    {item.icon && <item.icon size={12} className={item.color || "text-gray-400"} />}
                    <span>{item.label}</span>
                  </div>
                  {currentId === item.id && <Check size={10} className="text-flora-accent" />}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="px-5 py-6">
      <div className="mb-6">
        <h2 className="text-2xl font-serif text-flora-dark mb-1">FloraCode 2.1</h2>
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Мультирегиональный кодер</p>
      </div>

      <div className="bg-gray-50 p-5 rounded-[2.5rem] border border-gray-100 shadow-inner mb-6">
        <textarea
          className="w-full bg-transparent border-none focus:ring-0 outline-none resize-none h-28 text-lg font-serif placeholder:text-gray-300 mb-4"
          placeholder="Введите послание..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
        />
        <div className="space-y-4">
          <div className="flex gap-2">
            <Dropdown label="Стиль" currentId={transMode} items={itemsMap.trans} onSelect={setTransMode} dropdownId="trans" refObj={dropdownRefs.trans} />
            <Dropdown label="Тональность" currentId={mode} items={itemsMap.mode} onSelect={setMode} dropdownId="mode" refObj={dropdownRefs.mode} />
          </div>
          <div className="flex gap-2">
            <Dropdown label="Техника" currentId={assembly} items={itemsMap.assembly} onSelect={setAssembly} dropdownId="assembly" refObj={dropdownRefs.assembly} />
            <Dropdown label="Регион" currentId={region} items={itemsMap.region} onSelect={setRegion} dropdownId="region" refObj={dropdownRefs.region} />
          </div>
          <div className="flex gap-2">
            <Dropdown label="Язык" currentId={language} items={itemsMap.lang} onSelect={setLanguage} dropdownId="lang" refObj={dropdownRefs.lang} />
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 animate-slide-up">
          <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
          <p className="text-[11px] font-bold text-red-600 leading-tight uppercase tracking-tight">{error}</p>
        </div>
      )}

      <button
        onClick={handleTranslate}
        disabled={isLoading || !inputText.trim()}
        className="w-full bg-flora-dark text-white py-5 rounded-[2rem] font-bold shadow-xl active:scale-95 disabled:opacity-20 flex items-center justify-center gap-3 transition-all"
      >
        {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
        {isLoading ? loadingStage : 'Сгенерировать FloraCode'}
      </button>
    </div>
  );
};
