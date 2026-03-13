
import React, { useState } from 'react';
import { Hash, Sprout, Skull, Briefcase, User, Type as FontIcon, Moon, Circle, Sun, Disc, Star, ListOrdered, Calculator, Book, MoveUp, MoveDown, Scaling, ShieldCheck } from 'lucide-react';

export const DictionaryView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'phonetics' | 'semantics' | 'grammar' | 'logic' | 'social'>('phonetics');

  const tabs = [
    { id: 'phonetics', label: 'Фонетика', icon: FontIcon },
    { id: 'semantics', label: 'Смыслы', icon: Sprout },
    { id: 'grammar', label: 'Время', icon: Hash },
    { id: 'logic', label: 'Логика', icon: ShieldCheck },
    { id: 'social', label: 'Регистр', icon: User },
  ];

  return (
    <div className="px-5 py-6 h-full flex flex-col">
      <div className="mb-6 shrink-0">
        <h2 className="text-2xl font-serif text-flora-dark mb-1">FloraCode 2.1</h2>
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Технический стандарт (PDF Final)</p>
      </div>

      <div className="flex overflow-x-auto space-x-2 pb-4 mb-4 scrollbar-hide shrink-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl whitespace-nowrap transition-all text-[10px] font-black uppercase tracking-tighter ${
              activeTab === tab.id ? 'bg-flora-dark text-white shadow-lg' : 'bg-gray-100 text-gray-400'
            }`}
          >
            <tab.icon size={14} /> {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto mobile-scroll pb-10">
        <div className="bg-gray-50 rounded-[2.5rem] p-5 border border-gray-100 min-h-full shadow-inner">
          
          {activeTab === 'phonetics' && (
            <div className="space-y-6">
              <div>
                <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest block mb-3 px-1">1.1 Согласные (Форма)</span>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { l: 'М, П, Б', f: 'Сферы', d: 'Роза, Пион, Гвоздика', icon: '●' },
                    { l: 'Л, Н, Р', f: 'Линии', d: 'Вероника, Гладиолус, Лаванда', icon: '┃' },
                    { l: 'С, Т, К', f: 'Лучи', d: 'Гербера, Лилия, Хризантема', icon: '✱' },
                    { l: 'Г, Х, Ш', f: 'Метелки', d: 'Гипсофила, Злаки, Амми', icon: '☁' },
                  ].map((item, i) => (
                    <div key={i} className="bg-white p-3 rounded-2xl border border-gray-100 flex items-center gap-3">
                       <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-flora-dark font-black">{item.icon}</div>
                       <div>
                         <span className="text-xs font-black block">{item.l}</span>
                         <span className="text-[9px] text-gray-400 uppercase font-bold">{item.f}: {item.d}</span>
                       </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest block mb-3 px-1">1.2 Гласные (Стебель)</span>
                <div className="space-y-2">
                  <div className="bg-white p-3 rounded-2xl border border-gray-100 flex justify-between items-center">
                    <span className="text-xs font-bold">Без листьев (Nudus)</span>
                    <span className="text-xs font-black text-flora-accent">[А] / [О]</span>
                  </div>
                  <div className="bg-white p-3 rounded-2xl border border-gray-100 flex justify-between items-center">
                    <span className="text-xs font-bold">С листьями</span>
                    <span className="text-xs font-black text-flora-accent">[Е] / [И]</span>
                  </div>
                  <div className="bg-white p-3 rounded-2xl border border-gray-100 flex justify-between items-center">
                    <span className="text-xs font-bold">Изогнутый стебель</span>
                    <span className="text-xs font-black text-flora-accent">[У] / [Ю]</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'semantics' && (
            <div className="space-y-6">
              <div>
                <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest block mb-3 px-1">2.1 Цветовые корни</span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { c: 'Белый', m: 'Факт, Истина', hex: '#ffffff' },
                    { c: 'Красный', m: 'Воля, Акцент', hex: '#9b2226' },
                    { c: 'Желтый', m: 'Рацио, Расчет', hex: '#e9c46a' },
                    { c: 'Синий', m: 'Дистанция', hex: '#2563eb' },
                    { c: 'Черный', m: 'Тень, Умысел', hex: '#1a1a1a' },
                    { c: 'Розовый', m: 'Контакт, Просьба', hex: '#f472b6' },
                  ].map((item, i) => (
                    <div key={i} className="bg-white p-3 rounded-2xl border border-gray-100">
                       <div className="w-full h-1 rounded-full mb-2" style={{backgroundColor: item.hex}}></div>
                       <span className="text-[10px] font-black uppercase block">{item.c}</span>
                       <span className="text-[9px] text-gray-400">{item.m}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest block mb-3 px-1">2.3 Словарь Логем</span>
                <div className="space-y-2">
                   {[
                     { t: 'Предательство', d: '1 Черный + 1 Желтый бутон' },
                     { t: 'Финансовый долг', d: 'Желтый стебель + Красный элемент' },
                     { t: 'Разоблаченная ложь', d: 'Белый inverted + Желтый стебель' },
                     { t: 'Токсичная связь', d: 'Розовый бутон + Синий роспуск' },
                   ].map((l, i) => (
                     <div key={i} className="bg-white p-3 rounded-2xl border border-gray-100">
                        <span className="text-xs font-bold text-gray-800 block">{l.t}</span>
                        <span className="text-[9px] text-gray-400 italic">{l.d}</span>
                     </div>
                   ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'grammar' && (
            <div className="space-y-4">
              <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest block mb-3 px-1">3.1 Время (Бутон)</span>
              {[
                { s: 'Закрытый', t: 'Будущее / Намерение' },
                { s: 'Раскрытый', t: 'Прошедшее / Факт' },
                { s: 'Засохший', t: 'Завершение / Необратимость' },
              ].map((item, i) => (
                <div key={i} className="bg-white p-4 rounded-3xl border border-gray-100 flex justify-between items-center">
                   <span className="text-xs font-bold">{item.s}</span>
                   <span className="text-[10px] text-flora-green font-black uppercase">{item.t}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'logic' && (
             <div className="space-y-4">
               <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest block mb-3 px-1">3.2 Операторы и Лица</span>
               <div className="grid grid-cols-1 gap-2">
                 {[
                   { l: '[ И ]', d: 'Стебли связаны вместе' },
                   { l: '[ НО ]', d: 'Стебли под углом (контрапункт)' },
                   { l: '[ НЕ ]', d: 'Цветок перевернут вниз' },
                   { l: 'Я (Автор)', d: 'Центральный, крупный, "лицом" от получателя' },
                   { l: 'ТЫ (Адресат)', d: 'Акцентный на переднем плане, "лицом" на получателя' },
                 ].map((op, i) => (
                   <div key={i} className="bg-white p-3 rounded-2xl border border-gray-100 flex items-center gap-3">
                      <div className="w-10 text-xs font-black text-flora-accent">{op.l}</div>
                      <span className="text-[10px] text-gray-500 italic">{op.d}</span>
                   </div>
                 ))}
               </div>
             </div>
          )}

          {activeTab === 'social' && (
            <div className="space-y-4">
              <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest block mb-3 px-1">Глава 5. Дистанция</span>
              {[
                { r: 'RAW (Грубый)', d: 'Корни, шипы, земля. Прямая агрессия.' },
                { r: 'CASUAL (Норма)', d: 'Классическая чистка. Этикет.' },
                { r: 'HIGH (Протокол)', d: 'Nudus (без коры), полировка. Дистанция.' },
              ].map((reg, i) => (
                <div key={i} className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm">
                   <span className="text-xs font-black text-flora-dark block mb-1 uppercase tracking-tighter">{reg.r}</span>
                   <p className="text-[10px] text-gray-400 leading-tight">{reg.d}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
