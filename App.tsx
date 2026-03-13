
import React, { useState, useEffect } from 'react';
import { AppMode, Bouquet } from './types';
import { EntryView } from './components/EntryView';
import { FloristInventorySetup } from './components/FloristInventorySetup';
import { SenderView } from './components/SenderView';
import { FloristView } from './components/FloristView';
import { ReceiverView } from './components/ReceiverView';
import { DictionaryView } from './components/DictionaryView';
import { Flower, PenTool, Smartphone, QrCode, BookOpen, Battery, Wifi, Signal, Home } from 'lucide-react';

const STORAGE_KEY = 'floracode_app_state';

// Fixed: Moved Container component outside of App and made children optional to satisfy TypeScript prop requirements
// Main Container with Mobile Frame simulation for desktop
const Container = ({ children }: { children?: React.ReactNode }) => (
  <div className="relative w-full h-full md:max-w-[430px] md:h-[90vh] md:max-h-[932px] bg-white md:rounded-[3rem] shadow-[0_0_80px_rgba(0,0,0,0.6)] md:border-[12px] md:border-flora-dark flex flex-col overflow-hidden animate-fade-in">
    {children}
    {/* Home Indicator Simulation */}
    <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-gray-200 rounded-full z-[60] opacity-50"></div>
  </div>
);

export default function App() {
  // Load initial state from LocalStorage
  const [mode, setMode] = useState<AppMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved).mode as AppMode) : AppMode.ENTRY;
  });
  
  const [showInventorySetup, setShowInventorySetup] = useState(false);
  
  const [globalInventory, setGlobalInventory] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved).inventory || '') : '';
  });

  const [currentBouquet, setCurrentBouquet] = useState<Bouquet | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved).bouquet || null) : null;
  });

  const [currentTime, setCurrentTime] = useState(new Date());

  // Save state on changes
  useEffect(() => {
    const stateToSave = {
      mode,
      inventory: globalInventory,
      bouquet: currentBouquet
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
  }, [mode, globalInventory, currentBouquet]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleBouquetCreated = (bouquet: Bouquet) => {
    setCurrentBouquet(bouquet);
    setMode(AppMode.FLORIST);
  };

  const handleInventoryComplete = (inv: string) => {
    setGlobalInventory(inv);
    setShowInventorySetup(false);
    setMode(AppMode.FLORIST);
  };

  const NavButton = ({ targetMode, icon: Icon, label }: { targetMode: AppMode, icon: any, label: string }) => (
    <button
      onClick={() => setMode(targetMode)}
      className={`flex flex-col items-center justify-center gap-1 transition-all duration-300 relative group py-2 ${
        mode === targetMode 
          ? 'text-flora-green scale-110' 
          : 'text-gray-400 hover:text-gray-600'
      }`}
    >
      <div className={`p-2 rounded-2xl transition-colors ${mode === targetMode ? 'bg-flora-green/10' : ''}`}>
        <Icon size={24} strokeWidth={mode === targetMode ? 2.5 : 2} />
      </div>
      <span className={`text-[10px] font-bold tracking-tight ${mode === targetMode ? 'opacity-100' : 'opacity-70'}`}>
        {label}
      </span>
      {mode === targetMode && (
        <div className="absolute -top-1 w-1 h-1 bg-flora-green rounded-full shadow-[0_0_80px_rgba(45,74,62,0.8)]" />
      )}
    </button>
  );

  const timeString = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (mode === AppMode.ENTRY) {
    return (
      <Container>
         {showInventorySetup ? (
           <FloristInventorySetup 
             onComplete={handleInventoryComplete} 
             onBack={() => setShowInventorySetup(false)} 
           />
         ) : (
           <EntryView 
             onSelectRole={(role) => {
               if (role === 'SENDER') setMode(AppMode.SENDER);
               else setShowInventorySetup(true);
             }} 
           />
         )}
      </Container>
    );
  }

  return (
    <Container>
      {/* Mobile Status Bar */}
      <header className="bg-white/90 backdrop-blur-md px-6 pt-10 pb-2 flex items-center justify-between z-50 sticky top-0 shrink-0">
        <div className="text-sm font-black text-flora-dark">{timeString}</div>
        
        {/* Dynamic Island Simulation */}
        <div className="hidden sm:block absolute left-1/2 -translate-x-1/2 top-4 w-28 h-7 bg-flora-dark rounded-full flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full absolute right-4 animate-pulse"></div>
        </div>

        <div className="flex items-center gap-1.5 text-flora-dark opacity-80">
          <Signal size={14} />
          <Wifi size={14} />
          <Battery size={16} />
        </div>
      </header>

      {/* Brand Mini Header */}
      <div className="px-6 py-2 border-b border-gray-100 flex items-center justify-between shrink-0 glass z-40">
         <div className="flex items-center gap-3">
           <div className="w-8 h-8 bg-flora-dark rounded-xl flex items-center justify-center text-white shadow-lg">
             <Flower size={18} />
           </div>
           <div>
             <h1 className="font-serif text-lg font-bold text-flora-dark leading-tight italic">FloraCode</h1>
             <p className="text-[8px] text-flora-accent tracking-widest uppercase font-black opacity-80">Floriography OS 2.1</p>
           </div>
         </div>
         <button 
           onClick={() => setMode(AppMode.ENTRY)}
           className="p-2 text-gray-300 hover:text-flora-dark transition-all active:scale-90"
           title="На главную"
         >
           <Home size={20} />
         </button>
      </div>

      {/* Main App Content - Scrollable */}
      <main className="flex-1 overflow-y-auto mobile-scroll pb-32">
        <div className="page-transition">
          {mode === AppMode.SENDER && (
            <SenderView onBouquetCreated={handleBouquetCreated} />
          )}

          {mode === AppMode.FLORIST && (
            currentBouquet ? (
              <FloristView 
                bouquet={currentBouquet} 
                initialInventory={globalInventory}
                onInventoryChange={setGlobalInventory}
              />
            ) : (
               <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400 px-10 text-center">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
                    <QrCode size={32} className="opacity-30" />
                  </div>
                  <h3 className="text-flora-dark font-black uppercase text-[10px] tracking-widest mb-2">Очередь пуста</h3>
                  <p className="text-xs text-gray-400">Заказы от отправителей появятся здесь автоматически.</p>
                  <div className="mt-8 flex flex-col gap-3 w-full">
                    <button 
                      onClick={() => setMode(AppMode.SENDER)} 
                      className="w-full bg-flora-green text-white px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all"
                    >
                      Создать послание
                    </button>
                    <button 
                      onClick={() => setMode(AppMode.ENTRY)} 
                      className="w-full text-gray-400 text-[10px] font-bold uppercase tracking-widest py-2"
                    >
                      Сменить роль
                    </button>
                  </div>
               </div>
            )
          )}

          {mode === AppMode.RECEIVER && (
            currentBouquet ? (
              <ReceiverView 
                bouquet={currentBouquet} 
                onReply={() => {
                  setMode(AppMode.SENDER);
                  setCurrentBouquet(null);
                }} 
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400 px-10 text-center">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
                    <Smartphone size={32} className="opacity-30" />
                  </div>
                  <h3 className="text-flora-dark font-black uppercase text-[10px] tracking-widest mb-2">Сканер не активен</h3>
                  <p className="text-xs text-gray-400">Чтобы прочитать послание, отсканируйте код на букете.</p>
               </div>
            )
          )}

          {mode === AppMode.DICTIONARY && (
            <DictionaryView />
          )}
        </div>
      </main>

      {/* Bottom Tab Bar */}
      <nav className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-gray-100 flex justify-around items-center px-4 pb-10 pt-3 z-50 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
        <NavButton targetMode={AppMode.SENDER} icon={PenTool} label="Писать" />
        <NavButton targetMode={AppMode.FLORIST} icon={Flower} label="Сборка" />
        <NavButton targetMode={AppMode.RECEIVER} icon={Smartphone} label="Сканер" />
        <NavButton targetMode={AppMode.DICTIONARY} icon={BookOpen} label="Устав" />
      </nav>
    </Container>
  );
}
