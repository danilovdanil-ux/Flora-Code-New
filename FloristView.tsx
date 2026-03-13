
import React, { useState, useEffect } from 'react';
import { Bouquet, BouquetComponent, AssemblyStyle, MessageMode } from '../types';
import { FlowerCard } from './FlowerCard';
import { BouquetVisualizer } from './BouquetVisualizer';
import { generateBouquetImage, softenBouquet, adaptBouquetToInventory } from '../services/geminiService';
import { ClipboardList, Eye, RefreshCw, Loader2, Cloud, Undo2, Move, Briefcase, Skull, Layers, Sparkles, Store, ChevronDown, ChevronUp, QrCode, CreditCard, CheckCircle2, X, AlertCircle } from 'lucide-react';
import QRCode from 'react-qr-code';

interface FloristViewProps {
  bouquet: Bouquet;
  initialInventory: string;
  onInventoryChange?: (newInv: string) => void;
}

const assemblyNames: Record<AssemblyStyle, { label: string, icon: any }> = {
  [AssemblyStyle.SPIRAL_CW]: { label: 'Спираль: По часовой', icon: RefreshCw },
  [AssemblyStyle.SPIRAL_CCW]: { label: 'Спираль: Против часовой', icon: RefreshCw },
  [AssemblyStyle.SPIRAL_TIGHT]: { label: 'Спираль: Плотная', icon: Layers },
  [AssemblyStyle.SPIRAL_LOOSE]: { label: 'Спираль: Свободная', icon: Layers },
  [AssemblyStyle.CASCADE_LTR]: { label: 'Каскад: Слева направо', icon: Move },
  [AssemblyStyle.CASCADE_RTL]: { label: 'Каскад: Справа налево', icon: Move },
  [AssemblyStyle.VERTICAL]: { label: 'Вертикальная колонна', icon: Move },
};

export const FloristView: React.FC<FloristViewProps> = ({ bouquet: initialBouquet, initialInventory, onInventoryChange }) => {
  const [bouquet, setBouquet] = useState<Bouquet>(initialBouquet);
  const [originalBouquet, setOriginalBouquet] = useState<Bouquet | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isSoftenning, setIsSoftenning] = useState(false);
  const [isAdapting, setIsAdapting] = useState(false);
  const [inventory, setInventory] = useState(initialInventory);
  const [showInventory, setShowInventory] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  // Payment Flow State
  const [showPayment, setShowPayment] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success'>('idle');
  const [showFinalQR, setShowFinalQR] = useState(false);

  useEffect(() => {
    onInventoryChange?.(inventory);
  }, [inventory]);

  const handleError = (e: any) => {
    console.error(e);
    const msg = e?.message?.toLowerCase() || "";
    if (e?.status === 429 || msg.includes("429") || msg.includes("quota")) {
      setError('Квота API исчерпана. Пожалуйста, подождите немного.');
    } else {
      setError('Ошибка при обработке запроса.');
    }
    setTimeout(() => setError(null), 5000);
  };

  const handleSoften = async () => {
    setIsSoftenning(true);
    setError(null);
    try {
      if (!originalBouquet) setOriginalBouquet(JSON.parse(JSON.stringify(bouquet)));
      const softened = await softenBouquet(bouquet);
      setBouquet(softened);
      setHasUnsavedChanges(true);
    } catch (e) { handleError(e); } finally { setIsSoftenning(false); }
  };

  const handleAdapt = async () => {
    if (!inventory.trim()) return;
    setIsAdapting(true);
    setError(null);
    try {
      if (!originalBouquet) setOriginalBouquet(JSON.parse(JSON.stringify(bouquet)));
      const adapted = await adaptBouquetToInventory(bouquet, inventory);
      setBouquet(adapted);
      setShowInventory(false);
      setHasUnsavedChanges(true);
    } catch (e) { handleError(e); } finally { setIsAdapting(false); }
  };

  const handleRevert = () => {
    if (originalBouquet) {
      setBouquet(originalBouquet);
      setOriginalBouquet(null);
      setHasUnsavedChanges(true);
    }
  };

  const updateBouquetComponent = (idx: number, newComp: BouquetComponent) => {
    const comps = [...bouquet.components];
    comps[idx] = newComp;
    setBouquet({...bouquet, components: comps});
    setHasUnsavedChanges(true);
  };

  const handlePayment = () => {
    setPaymentStatus('processing');
    setTimeout(() => {
      setPaymentStatus('success');
      setTimeout(() => {
        setShowPayment(false);
        setShowFinalQR(true);
      }, 1500);
    }, 2000);
  };

  return (
    <div className="px-5 py-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-flora-accent">
           <ClipboardList size={20} />
           <h2 className="text-xl font-serif text-flora-dark">Заказ #{bouquet.id.slice(-4)}</h2>
        </div>
        <div className="flex gap-2">
          {bouquet.messageMode === MessageMode.CORPORATE && <Briefcase size={16} className="text-gray-400" />}
          {bouquet.messageMode === MessageMode.POISON && <Skull size={16} className="text-red-400" />}
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 animate-slide-up">
          <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
          <p className="text-[11px] font-bold text-red-600 leading-tight uppercase tracking-tight">{error}</p>
        </div>
      )}

      {/* Inventory Panel */}
      <div className="mb-6">
        <button 
          onClick={() => setShowInventory(!showInventory)}
          className="w-full flex items-center justify-between bg-white border border-gray-100 p-4 rounded-2xl shadow-sm hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-2 text-flora-green">
            <Store size={18} />
            <span className="text-xs font-bold uppercase tracking-wider">Склад магазина</span>
          </div>
          {showInventory ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        
        {showInventory && (
          <div className="mt-2 p-4 bg-white border border-gray-100 rounded-2xl shadow-inner animate-slide-up">
            <textarea 
              className="w-full bg-gray-50 border-none rounded-xl p-3 text-xs focus:ring-flora-accent min-h-[80px]"
              placeholder="Введите доступные цветы и травы (через запятую)..."
              value={inventory}
              onChange={(e) => setInventory(e.target.value)}
            />
            <button 
              onClick={handleAdapt}
              disabled={isAdapting || !inventory.trim()}
              className="w-full mt-3 bg-flora-green text-white py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-30"
            >
              {isAdapting ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              Адаптировать под наличие
            </button>
          </div>
        )}
      </div>

      {/* Assembly & Mode Markers */}
      <div className="grid grid-cols-2 gap-2 mb-6">
        <div className="bg-flora-dark text-white p-3 rounded-2xl flex items-center gap-2">
          <Move size={14} className="opacity-50" />
          <div className="flex flex-col">
            <span className="text-[7px] font-black uppercase tracking-widest opacity-50">Техника</span>
            <span className="text-[10px] font-bold truncate">{assemblyNames[bouquet.assemblyStyle]?.label}</span>
          </div>
        </div>
        <div className="bg-flora-accent text-white p-3 rounded-2xl flex items-center gap-2">
          <Sparkles size={14} className="opacity-50" />
          <div className="flex flex-col">
            <span className="text-[7px] font-black uppercase tracking-widest opacity-50">Режим</span>
            <span className="text-[10px] font-bold">{bouquet.messageMode}</span>
          </div>
        </div>
      </div>

      <div className="space-y-4 mb-10">
        <div className="bg-flora-light p-4 rounded-3xl border border-flora-green/5">
           <span className="text-[10px] font-black uppercase text-flora-green/40 tracking-widest mb-1 block">Смысловой подстрочник</span>
           <p className="text-xs text-flora-green italic leading-relaxed">"{bouquet.explanation}"</p>
        </div>

        <div className="space-y-2">
           <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest px-2 block">Логемы и буквы</span>
           {bouquet.components.map((comp, idx) => (
             <FlowerCard 
                key={idx} 
                component={comp} 
                isEditable={true}
                onUpdate={(newComp) => updateBouquetComponent(idx, newComp)}
             />
           ))}
        </div>

        <div className="bg-white p-4 rounded-3xl border border-gray-100">
           <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-2 block">Пунктуация (Травы)</span>
           <div className="flex flex-wrap gap-2">
             {bouquet.punctuation.map((p, i) => (
               <span key={i} className="px-3 py-1 bg-gray-50 text-gray-600 rounded-full text-[10px] font-bold border border-gray-100">
                 {p}
               </span>
             ))}
           </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sticky bottom-6 z-40">
        <div className="flex gap-2">
          {!originalBouquet ? (
            <button 
              onClick={handleSoften} 
              disabled={isSoftenning}
              className="flex-1 bg-sky-50 text-sky-600 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-sky-100 flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              {isSoftenning ? <Loader2 size={14} className="animate-spin" /> : <Cloud size={14} />}
              Сгладить края
            </button>
          ) : (
            <button 
              onClick={handleRevert} 
              className="flex-1 bg-orange-50 text-orange-600 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-orange-100 flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              <Undo2 size={14} />
              Вернуть оригинал
            </button>
          )}
        </div>
        
        <div className="flex gap-2 relative">
          <button 
            onClick={async () => {
              setIsRegenerating(true);
              setError(null);
              try {
                const url = await generateBouquetImage(bouquet);
                if (url) { 
                  setBouquet({...bouquet, imageUrl: url}); 
                  setShowPreview(true); 
                  setHasUnsavedChanges(false);
                }
              } catch (e) { handleError(e); } finally { setIsRegenerating(false); }
            }}
            disabled={isRegenerating}
            className={`flex-1 bg-white text-flora-dark border-2 py-4 rounded-3xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 shadow-lg ${hasUnsavedChanges ? 'border-flora-accent animate-pulse' : 'border-flora-dark'}`}
          >
            {isRegenerating ? <Loader2 size={18} className="animate-spin" /> : <Eye size={18} />}
            Предпросмотр
          </button>

          <button 
            onClick={() => setShowPayment(true)}
            className="flex-1 bg-flora-dark text-white py-4 rounded-3xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all shadow-xl"
          >
            <QrCode size={18} />
            Оплатить & QR
          </button>
        </div>
        
        {hasUnsavedChanges && !isRegenerating && (
          <p className="text-[8px] text-center text-flora-accent font-black uppercase tracking-[0.2em] animate-fade-in">
            Состав изменен. Обновите предпросмотр.
          </p>
        )}
      </div>

      {/* Payment Modal Overlay */}
      {showPayment && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center p-4 animate-fade-in">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] overflow-hidden shadow-2xl animate-slide-up">
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-2xl font-serif font-bold text-gray-800">Оплата заказа</h3>
                  <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest font-bold">FloraCode 2.0 POS</p>
                </div>
                <button onClick={() => setShowPayment(false)} className="p-2 hover:bg-gray-100 rounded-full">
                  <X size={20} className="text-gray-400" />
                </button>
              </div>

              <div className="bg-gray-50 rounded-3xl p-6 mb-8 border border-gray-100">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-gray-500 text-sm">Стоимость букета</span>
                  <span className="text-xl font-serif font-bold text-flora-dark">{bouquet.totalPriceEstimate} ₽</span>
                </div>
                <div className="space-y-2">
                   <div className="flex justify-between text-[10px] text-gray-400 font-bold uppercase">
                     <span>Сборка</span>
                     <span>Включено</span>
                   </div>
                   <div className="flex justify-between text-[10px] text-gray-400 font-bold uppercase">
                     <span>QR-шифрование</span>
                     <span>L2 Security</span>
                   </div>
                </div>
              </div>

              {paymentStatus === 'idle' ? (
                <div className="space-y-4">
                  <div className="bg-flora-dark/5 p-4 rounded-2xl flex items-center gap-4 border border-flora-dark/10">
                    <div className="bg-white p-2 rounded-lg shadow-sm">
                      <CreditCard size={20} className="text-flora-dark" />
                    </div>
                    <div className="flex-1">
                      <span className="text-xs font-bold text-gray-700 block">Банковская карта</span>
                      <span className="text-[10px] text-gray-400">**** 4432</span>
                    </div>
                  </div>
                  <button 
                    onClick={handlePayment}
                    className="w-full bg-flora-dark text-white py-5 rounded-2xl font-bold shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    Подтвердить и оплатить
                  </button>
                </div>
              ) : paymentStatus === 'processing' ? (
                <div className="py-12 flex flex-col items-center">
                  <Loader2 className="animate-spin text-flora-accent mb-4" size={48} />
                  <p className="text-gray-600 font-medium">Процессинг платежа...</p>
                </div>
              ) : (
                <div className="py-12 flex flex-col items-center animate-scale-in">
                  <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle2 size={32} />
                  </div>
                  <p className="text-gray-800 font-bold text-lg">Успешно оплачено!</p>
                  <p className="text-gray-400 text-sm mt-1">Генерация QR-кода...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Final QR & Tech Card Overlay */}
      {showFinalQR && (
        <div className="fixed inset-0 z-[250] bg-flora-dark flex flex-col items-center justify-center p-8 animate-fade-in">
          <div className="bg-white p-8 rounded-[3rem] shadow-2xl text-center w-full max-w-sm flex flex-col items-center animate-scale-in">
            <div className="mb-6">
               <h3 className="text-2xl font-serif font-bold text-gray-800 italic">Технологическая карта</h3>
               <p className="text-[10px] text-flora-accent font-black uppercase tracking-widest mt-1">ID: {bouquet.id.slice(0, 8)}</p>
            </div>

            <div className="bg-gray-50 p-6 rounded-3xl mb-8 shadow-inner border border-gray-100">
               <QRCode 
                 value={JSON.stringify({ id: bouquet.id, mode: bouquet.messageMode })} 
                 size={200}
                 style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                 viewBox={`0 0 256 256`}
               />
            </div>

            <div className="text-left w-full space-y-2 mb-8 px-2">
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest border-b border-gray-100 pb-1">Краткий состав</p>
              {bouquet.components.map((c, i) => (
                <div key={i} className="flex justify-between text-[11px] font-medium text-gray-600">
                  <span>{c.flowerType} ({c.color})</span>
                  <span>x{c.quantity}</span>
                </div>
              ))}
            </div>

            <button 
              onClick={() => setShowFinalQR(false)}
              className="w-full bg-flora-dark text-white py-4 rounded-2xl font-bold shadow-lg"
            >
              Закрыть
            </button>
            <p className="text-[9px] text-gray-400 mt-4 uppercase font-bold tracking-tighter">Распечатайте и прикрепите к букету</p>
          </div>
        </div>
      )}

      {showPreview && bouquet.imageUrl && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-lg flex items-center justify-center p-6" onClick={() => setShowPreview(false)}>
           <div className="w-full max-w-sm" onClick={e => e.stopPropagation()}>
              <BouquetVisualizer imageUrl={bouquet.imageUrl} altText="Result" message={bouquet.originalMessage} onClose={() => setShowPreview(false)} />
           </div>
        </div>
      )}
    </div>
  );
};
