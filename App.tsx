
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { DEFAULT_STATE, CURRENCY_FORMAT } from './constants';
import { CalculatorState, LicenseType, LeaseType } from './types';
import { calculateROI } from './utils/calculations';
import { InputField } from './components/InputField';
import { ResultsCard } from './components/ResultsCard';
import { LeadModal } from './components/LeadModal';
import { ContactModal } from './components/ContactModal';
import { CaseStudySection } from './components/CaseStudySection';

const LOGO_URL = "https://i.ibb.co/GQDZmGGD/logo.webp";

declare global {
  interface Window {
    IS_SNAPSHOT?: boolean;
    SNAPSHOT_DATA?: CalculatorState;
  }
}

const App: React.FC = () => {
  const [state, setState] = useState<CalculatorState>(DEFAULT_STATE);
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isSnapshot, setIsSnapshot] = useState(false);
  const [isSaveAsModalOpen, setIsSaveAsModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Inicjalizacja danymi z wstrzykniętego snapshotu (jeśli istnieją)
    if (window.SNAPSHOT_DATA) {
      setState(window.SNAPSHOT_DATA);
    }
    
    // Blokada edycji tylko w specyficznych przypadkach (domyślnie false dla kopii zapasowej)
    if (window.IS_SNAPSHOT) {
      setIsSnapshot(true);
    }
  }, []);

  const results = useMemo(() => calculateROI(state), [state]);

  const investmentSum = state.licenseCost + state.implementationCost;
  
  const totalProjectValue = state.licenseType === 'perpetual' 
    ? state.licenseCost + state.implementationCost
    : (state.licenseCost * state.licenseYears) + state.implementationCost;
  
  const roiMonths = useMemo(() => {
    const monthlyPain = results.timeWasteMonthly;
    if (monthlyPain <= 0) return 0;
    const months = (investmentSum / monthlyPain);
    return months > 100 ? '>100' : months.toFixed(1);
  }, [results.timeWasteMonthly, investmentSum]);

  const updateState = (key: keyof CalculatorState, value: any) => {
    if (isSnapshot) return;
    setState(prev => ({ ...prev, [key]: value }));
  };

  const handleConsultationRequest = () => {
    window.open('https://meetings-eu1.hubspot.com/meetings/mateusz-roszkiewicz1', '_blank');
  };

  const handleExportPDF = () => {
    setIsSaveAsModalOpen(false);
    window.print();
  };

  const handleExportHTML = () => {
    // 1. Zamykamy modale przed przechwyceniem DOM
    setIsSaveAsModalOpen(false);
    
    // Pozwalamy na krótką przerwę, aby React zamknął modal w DOM
    setTimeout(() => {
      // 2. Przygotowujemy skrypt inicjalizujący stan
      const snapshotScript = `
        <script>
          // Ten plik jest w pełni funkcjonalnym klonem aplikacji
          window.SNAPSHOT_DATA = ${JSON.stringify(state)};
          window.IS_SNAPSHOT = false; // Pozwalamy na edycję w kopii zapasowej
        </script>
      `;

      // 3. Pobieramy bazowy HTML dokumentu
      let htmlContent = document.documentElement.outerHTML;

      // 4. Konwersja ścieżek relatywnych na absolutne (naprawa zasobów)
      const origin = window.location.origin;
      htmlContent = htmlContent.replace(/src="\//g, `src="${origin}/`);
      htmlContent = htmlContent.replace(/href="\//g, `href="${origin}/`);

      // 5. Wstrzyknięcie skryptu danych do sekcji head
      if (htmlContent.includes('</head>')) {
          htmlContent = htmlContent.replace('</head>', `${snapshotScript}</head>`);
      } else {
          htmlContent = htmlContent.replace('<body', `${snapshotScript}<body`);
      }

      // 6. Generowanie pliku do pobrania
      const fullHtml = `<!DOCTYPE html>\n${htmlContent}`;
      const blob = new Blob([fullHtml], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Optimakers_ROI_Backup_${new Date().toISOString().split('T')[0]}.html`;
      link.click();
      URL.revokeObjectURL(url);
    }, 100);
  };

  const handleExportXLS = () => {
    const rows = [
      ['Kategoria', 'Parametr', 'Wartość'],
      ['ROI', 'Czas Zwrotu (M-ce)', roiMonths],
      ['ROI', 'Miesięczna Strata', results.timeWasteMonthly],
      ['ROI', 'Roczny Potencjał', results.totalPotentialSavingsYearly],
      ['Inwestycja', 'Suma Inwestycji', investmentSum]
    ];
    const xlsContent = rows.map(e => e.join("\t")).join("\n");
    const blob = new Blob([xlsContent], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Optimakers_Export.xls`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const initialPaymentOptions = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

  return (
    <div className="min-h-screen bg-optimakers-light flex flex-col font-sans text-slate-900 pb-20 selection:bg-optimakers-blue/10">
      <header className="bg-optimakers-navy text-white shadow-lg sticky top-0 z-50 print:relative border-b border-optimakers-blue/20">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center max-w-7xl">
          <div className="flex items-center gap-3">
             <img src={LOGO_URL} alt="Optimakers" className="h-6 w-auto object-contain" />
             <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase">ROI Engine v7.6 Interactive</span>
          </div>
          {!isSnapshot && (
            <div className="flex items-center gap-6 no-print">
              <button onClick={() => setIsSaveAsModalOpen(true)} className="text-optimakers-accent hover:text-white text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 group">
                <i className="fa-solid fa-cloud-arrow-down group-hover:-translate-y-0.5 transition-transform"></i> Eksport / Backup
              </button>
              <button onClick={() => setState(DEFAULT_STATE)} className="text-slate-400 hover:text-white text-[10px] font-black uppercase tracking-widest transition-colors flex items-center gap-2">
                <i className="fa-solid fa-rotate-left"></i> Reset
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl">
        {/* Hero Section */}
        <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 mb-16 px-4 animate-in fade-in slide-in-from-top-4 duration-700">
           <div className="shrink-0">
              <img src={LOGO_URL} alt="Optimakers Logo" className="h-16 lg:h-24 w-auto object-contain drop-shadow-sm" />
           </div>
           <div className="text-center lg:text-left max-w-3xl">
              <h2 className="text-3xl lg:text-5xl font-black text-slate-900 tracking-tighter leading-tight mb-2 uppercase">
                {isSnapshot ? "Archiwalny Raport ROI" : "Ile kosztuje Cię brak systemu?"} <br/>
                <span className="text-optimakers-blue">Analiza realnego potencjału produkcji.</span>
              </h2>
           </div>
        </div>

        {/* Sekcja: Marnotrawstwo Czasu i Wynik Globalny */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8 items-stretch">
          <div className="lg:col-span-7">
            <div className="bg-rose-50 rounded-[2rem] shadow-xl border-2 border-rose-100 relative h-full flex flex-col overflow-hidden transition-all hover:shadow-2xl">
              <div className="bg-rose-100/50 px-8 py-5 border-b-2 border-rose-100 flex justify-between items-center shrink-0">
                <h2 className="font-black text-rose-900 flex items-center gap-3 text-lg uppercase tracking-widest">
                  <i className="fa-solid fa-clock-rotate-left text-rose-600 text-xl"></i>
                  Marnotrawstwo Czasu
                </h2>
                <span className="text-[10px] font-black text-white bg-rose-600 px-3 py-1 rounded-full uppercase tracking-tighter">Strata Operacyjna</span>
              </div>
              
              <div className="p-8 flex-grow">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-0">
                  <InputField label="Łączna liczba pracowników" value={state.employeeCount} onChange={(v) => updateState('employeeCount', v)} min={1} max={500} icon="fa-users" readOnly={isSnapshot} />
                  <InputField label="Średnia Stawka (h) brutto:" value={state.hourlyRate} onChange={(v) => updateState('hourlyRate', v)} step={1} isCurrency icon="fa-money-bill" readOnly={isSnapshot} />
                  <div className="md:col-span-2">
                    <InputField label="Strata (min/dzień) na osobę:" value={state.minutesWastedPerDay} onChange={(v) => updateState('minutesWastedPerDay', v)} min={0} max={480} unit="min" icon="fa-hourglass-half" readOnly={isSnapshot} />
                  </div>
                  <div className="md:col-span-2 mb-6">
                    <div className="bg-optimakers-navy border-4 border-slate-800 rounded-3xl py-5 px-8 font-black text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-2xl relative overflow-hidden transition-transform hover:scale-[1.01]">
                      <div className="flex items-center gap-4 relative z-10">
                        <div className="w-12 h-12 rounded-2xl bg-rose-500 flex items-center justify-center shadow-lg"><i className="fa-solid fa-stopwatch text-white text-xl"></i></div>
                        <div>
                          <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-1">Dzienna Strata Robocza</p>
                          <span className="text-2xl font-black">{results.totalHoursWastedDaily.toFixed(2)} h / dzień</span>
                        </div>
                      </div>
                      <div className="text-2xl text-rose-400 font-black uppercase tracking-tight relative z-10">{CURRENCY_FORMAT.format(results.timeWasteDaily)} <span className="text-xs opacity-60">/ DZ.</span></div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <ResultsCard title="Miesięcznie" value={CURRENCY_FORMAT.format(results.timeWasteMonthly)} trend="negative" />
                  <ResultsCard title="Kwartalnie" value={CURRENCY_FORMAT.format(results.timeWasteQuarterly)} trend="negative" />
                  <ResultsCard title="Rocznie" value={CURRENCY_FORMAT.format(results.timeWasteYearly)} trend="negative" />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-gradient-to-br from-optimakers-navy via-slate-900 to-optimakers-navy text-white rounded-[2.5rem] shadow-2xl p-8 h-full flex flex-col border-4 border-optimakers-blue/20">
               <div className="shrink-0">
                  <h2 className="text-xl font-black mb-6 flex items-center gap-4 border-b-2 border-white/10 pb-4 uppercase tracking-widest">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-xl border border-white/20"><i className="fa-solid fa-chart-pie text-optimakers-accent text-xl"></i></div>
                    Podsumowanie Roczne
                  </h2>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-white/5 pb-3">
                      <span className="text-slate-400 font-black uppercase tracking-wider text-[10px]">Strata robocizny</span>
                      <span className="font-mono font-black text-rose-400 text-lg">+ {CURRENCY_FORMAT.format(results.timeWasteYearly)}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-white/5 pb-3">
                      <span className="text-slate-400 font-black uppercase tracking-wider text-[10px]">Optymalizacja Magazynu</span>
                      <span className="font-mono font-black text-emerald-400 text-lg">+ {CURRENCY_FORMAT.format(results.inventorySavings)}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-white/5 pb-3">
                      <span className="text-slate-400 font-black uppercase tracking-wider text-[10px]">Zwrot utraconego zysku</span>
                      <span className="font-mono font-black text-emerald-400 text-lg">+ {CURRENCY_FORMAT.format(results.turnoverSavings)}</span>
                    </div>
                  </div>
               </div>
               
               <div className="mt-auto pt-8">
                 <div className="bg-white/5 rounded-3xl p-6 border-2 border-white/10 text-center shadow-2xl no-print">
                    <p className="text-[10px] font-black text-optimakers-accent uppercase tracking-widest mb-3">Łączny Zysk z Inwestycji</p>
                    <p className="text-4xl font-black text-white tracking-tighter mb-4">{CURRENCY_FORMAT.format(results.totalPotentialSavingsYearly)}</p>
                    <button onClick={handleConsultationRequest} className="block w-full bg-optimakers-blue hover:bg-blue-600 text-white font-black py-4 px-4 rounded-xl transition-all uppercase tracking-widest text-xs shadow-lg shadow-blue-500/20 active:scale-95">
                       Konsultacja z doradcą
                    </button>
                 </div>
                 {(isSnapshot || window.matchMedia('print').matches) && (
                   <div className="border-t border-white/20 pt-4 text-center">
                      <p className="text-[10px] font-black uppercase mb-1">Potencjał Oszczędności</p>
                      <p className="text-3xl font-black">{CURRENCY_FORMAT.format(results.totalPotentialSavingsYearly)}</p>
                   </div>
                 )}
               </div>
            </div>
          </div>
        </div>

        {/* Sekcja: Magazyn i Inwestycja */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8 items-stretch">
          <div className="lg:col-span-7">
            <div className="bg-emerald-50/40 rounded-[2rem] shadow-xl border-2 border-emerald-100 relative h-full flex flex-col">
              <div className="bg-emerald-100/30 px-8 py-5 border-b-2 border-emerald-100 flex items-center justify-between shrink-0">
                <h2 className="font-black text-emerald-900 flex items-center gap-3 text-lg uppercase tracking-widest">
                  <i className="fa-solid fa-boxes-packing text-emerald-600 text-xl"></i>
                  Magazyn i Efektywność
                </h2>
              </div>
              <div className="p-8 flex-grow flex flex-col justify-between gap-8">
                 <div className="space-y-6">
                   <div className="grid grid-cols-1 md:grid-cols-12 gap-x-8 items-start">
                      <div className="md:col-span-8"><InputField label="Wartość Magazynu" value={state.inventoryValue} onChange={(v) => updateState('inventoryValue', v)} isCurrency icon="fa-warehouse" readOnly={isSnapshot} /></div>
                      <div className="md:col-span-4"><InputField label="Optymalizacja (%)" value={state.inventoryOptimizationPercent} onChange={(v) => updateState('inventoryOptimizationPercent', v)} min={0} max={50} unit="%" icon="fa-bullseye" readOnly={isSnapshot} /></div>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-12 gap-x-8 items-start border-t border-emerald-200/50 pt-6">
                      <div className="md:col-span-8"><InputField label="Roczne Obroty" value={state.annualTurnover} onChange={(v) => updateState('annualTurnover', v)} isCurrency icon="fa-chart-line" readOnly={isSnapshot} /></div>
                      <div className="md:col-span-4"><InputField label="Wzrost Produkcji (%)" value={state.turnoverRecoveryPercent} onChange={(v) => updateState('turnoverRecoveryPercent', v)} min={0} max={30} unit="%" icon="fa-arrow-up-right-dots" readOnly={isSnapshot} /></div>
                   </div>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-emerald-600 p-6 rounded-3xl text-center shadow-xl border-b-4 border-emerald-800 transition-transform hover:-translate-y-1">
                      <p className="text-[11px] font-black text-white uppercase tracking-widest mb-1">Uwolniony Kapitał</p>
                      <p className="text-3xl font-black text-white tracking-tight">{CURRENCY_FORMAT.format(results.inventorySavings)}</p>
                    </div>
                    <div className="bg-emerald-600 p-6 rounded-3xl text-center shadow-xl border-b-4 border-emerald-800 transition-transform hover:-translate-y-1">
                      <p className="text-[11px] font-black text-white uppercase tracking-widest mb-1">Utracony Zysk</p>
                      <p className="text-3xl font-black text-white tracking-tight">{CURRENCY_FORMAT.format(results.turnoverSavings)}</p>
                    </div>
                 </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-amber-50 rounded-[2.5rem] shadow-2xl p-8 flex flex-col border-4 border-amber-100 h-full">
               <div className="shrink-0">
                  <h2 className="text-xl font-black mb-6 flex items-center gap-4 border-b-2 border-amber-200/50 pb-4 text-slate-900 uppercase tracking-widest">
                    <div className="w-12 h-12 rounded-2xl bg-amber-200/50 flex items-center justify-center backdrop-blur-xl border border-amber-300/50"><i className="fa-solid fa-hand-holding-dollar text-amber-600 text-xl"></i></div>
                    Analiza Inwestycji
                  </h2>
                  <div className="space-y-6">
                    <InputField label={state.licenseType === 'subscription' ? 'Inwestycja - Subskrypcja (rok)' : 'Inwestycja - Licencja (razem)'} value={state.licenseCost} onChange={(v) => updateState('licenseCost', v)} isCurrency readOnly={isSnapshot} />
                    <InputField label="Koszt wdrożenia (PLN)" value={state.implementationCost} onChange={(v) => updateState('implementationCost', v)} isCurrency readOnly={isSnapshot} />
                    <div className="flex justify-between items-center border-t border-amber-200/50 pt-4 px-1">
                      <span className="text-slate-600 font-black text-[11px] uppercase tracking-widest">Inwestycja Razem</span>
                      <span className="font-mono font-black text-slate-900 text-xl">{CURRENCY_FORMAT.format(investmentSum)}</span>
                    </div>
                  </div>
               </div>
               
               <div className="mt-auto pt-6">
                 <div className="bg-amber-200 rounded-3xl p-6 border-2 border-amber-300 shadow-xl flex flex-row items-center justify-between gap-6 transition-all hover:shadow-2xl">
                    <div className="text-left shrink-0">
                      <p className="text-[10px] font-black text-amber-800 uppercase tracking-widest mb-1 leading-none">Czas zwrotu (ROI)</p>
                      <p className="text-5xl font-black text-slate-900 tracking-tighter leading-none">{roiMonths} <span className="text-base text-amber-800 font-bold uppercase">M-cy</span></p>
                    </div>
                    <div className="h-14 w-px bg-amber-300/60 hidden sm:block"></div>
                    <div className="text-right">
                      <p className="text-[10px] text-rose-600 uppercase tracking-widest font-black mb-1 leading-none">Miesięczna strata:</p>
                      <div className="flex items-center justify-end gap-1 leading-none">
                        <span className="text-xl animate-pulse shrink-0">🔥</span>
                        <span className="text-lg font-black text-rose-700 tracking-tighter shrink-0">{CURRENCY_FORMAT.format(results.timeWasteMonthly)}</span>
                      </div>
                    </div>
                 </div>
               </div>
            </div>
          </div>
        </div>

        {/* Sekcja: Grenke i Case Study */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch mb-12">
          <div className="bg-blue-50/50 rounded-[2rem] shadow-xl border-2 border-blue-100 relative h-full flex flex-col">
            <div className="bg-blue-100/30 px-8 py-5 border-b-2 border-blue-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
              <h2 className="font-black text-blue-900 flex items-center gap-3 text-lg uppercase tracking-widest">
                <i className="fa-solid fa-file-invoice-dollar text-optimakers-blue text-xl"></i>
                Finansowanie: Grenke Leasing
              </h2>
              {!isSnapshot && (
                <div className="bg-white/80 p-1 rounded-2xl flex border-2 border-blue-200 shadow-sm no-print">
                   <button onClick={() => updateState('licenseType', 'subscription')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${state.licenseType === 'subscription' ? 'bg-optimakers-blue text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>Subskrypcja</button>
                   <button onClick={() => updateState('licenseType', 'perpetual')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${state.licenseType === 'perpetual' ? 'bg-optimakers-blue text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>Licencja</button>
                </div>
              )}
            </div>
            <div className="p-8 space-y-6 flex-grow flex flex-col">
              <div className="bg-white/70 border border-blue-200 rounded-2xl p-6 text-[11px] text-slate-700 shadow-sm shrink-0 leading-relaxed">
                <p className="font-black text-slate-900 uppercase tracking-widest mb-4 border-b border-blue-100 pb-2">Finansowanie oprogramowania – Grenke Leasing</p>
                <div className="space-y-4 text-slate-800">
                  <p>Oferowane oprogramowanie może być finansowane w modelu leasingu operacyjnego we współpracy z <strong>Grenke Leasing</strong>.</p>
                  <div className="space-y-3 font-medium">
                    <p>Dla leasingu do 50 000 zł nie jest wymagane składanie oświadczeń finansowych ze strony klienta.</p>
                    <p>W przypadku leasingu oprogramowania do 200 000 zł decyzja podejmowana jest na podstawie Oświadczenia klienta. Dzięki czemu nie jest wymagane przedstawianie dokumentów księgowych ze strony klienta.</p>
                    <p>Proces decyzyjny w Grenke Leasing jest szybki i sprawny — decyzja leasingowa zapada zazwyczaj w ciągu 15 minut, maksymalnie do 24 godzin, co pozwala na sprawne rozpoczęcie wdrożenia.</p>
                  </div>
                  <p className="font-black text-optimakers-blue border-t border-blue-100 pt-3">
                    Z tego względu zdecydowaliśmy się na współpracę z Grenke Leasing jako preferowanym partnerem finansowym.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 shrink-0">
                  <InputField label="Okres finansowania (m-ce)" value={state.leasingMonths} onChange={(v) => updateState('leasingMonths', v)} min={18} max={48} step={6} unit="m-cy" icon="fa-clock" readOnly={isSnapshot} />
                  {!isSnapshot && (
                    <div className="md:col-span-1 mb-4 no-print">
                      <div className="flex justify-between items-center mb-2"><label className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Wpłata początkowa</label><span className="text-[11px] font-black text-optimakers-blue">{state.initialPaymentPercent}%</span></div>
                      <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                        {initialPaymentOptions.slice(0, 6).map(opt => (<button key={opt} onClick={() => updateState('initialPaymentPercent', opt)} className={`flex-grow py-1.5 px-0.5 rounded-lg text-[10px] font-black ${state.initialPaymentPercent === opt ? 'bg-optimakers-blue text-white shadow-sm' : 'bg-white text-slate-500'}`}>{opt}%</button>))}
                      </div>
                    </div>
                  )}
                  <InputField label={state.licenseType === 'perpetual' ? "Koszt licencji" : "Liczba lat subskrypcji"} value={state.licenseType === 'perpetual' ? state.licenseCost : state.licenseYears} onChange={(v) => updateState(state.licenseType === 'perpetual' ? 'licenseCost' : 'licenseYears', v)} isCurrency={state.licenseType === 'perpetual'} unit={state.licenseType === 'perpetual' ? undefined : "lat"} icon={state.licenseType === 'perpetual' ? "fa-server" : "fa-calendar"} readOnly={isSnapshot} />
                  <InputField label="Koszt wdrożenia / usług" value={state.implementationCost} onChange={(v) => updateState('implementationCost', v)} step={5000} isCurrency icon="fa-screwdriver-wrench" readOnly={isSnapshot} />
              </div>

              <div className="bg-optimakers-navy border-4 border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 shrink-0 mt-auto transition-transform hover:scale-[1.01]">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-4 border-b border-white/10">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-optimakers-blue rounded-2xl flex items-center justify-center shadow-lg"><i className="fa-solid fa-calculator text-white text-xl"></i></div>
                    <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rata miesięczna netto</p><p className="text-3xl font-black text-white">{CURRENCY_FORMAT.format(results.monthlyLeaseInstallment)}</p></div>
                  </div>
                  <div className="text-right"><p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Wartość projektu</p><p className="text-xl font-black text-optimakers-accent">{CURRENCY_FORMAT.format(totalProjectValue)}</p></div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-[11px] font-black uppercase tracking-wider">
                  <div className="bg-white/5 p-3 rounded-xl border border-white/10 text-center"><p className="text-slate-500 mb-1">Opłata wstępna</p><p className="text-white">{CURRENCY_FORMAT.format(results.initialPaymentValue)}</p></div>
                  <div className="bg-white/5 p-3 rounded-xl border border-white/10 text-center"><p className="text-slate-500 mb-1">Prowizja</p><p className="text-white">{CURRENCY_FORMAT.format(results.processingFee)}</p></div>
                  <div className="bg-white/5 p-3 rounded-xl border border-white/10 text-center"><p className="text-slate-500 mb-1">Wykup</p><p className="text-emerald-400">{CURRENCY_FORMAT.format(results.repurchaseValue)}</p></div>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-1 h-full"><CaseStudySection /></div>
        </div>

        {/* Sekcja: Diagnoza (Przeniesiona na dół) */}
        <div className="mb-12 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300 no-print">
           <div className="bg-white rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-100 overflow-hidden flex flex-col md:flex-row items-center p-2">
              <div className="w-full md:w-1/3 bg-[#F8FAFC] flex flex-col items-center justify-center p-8 md:p-12 rounded-[32px]">
                 <div className="relative group mb-4">
                    <div className="absolute inset-0 bg-blue-500/5 rounded-full blur-3xl group-hover:bg-blue-500/10 transition-colors"></div>
                    <img 
                      src="https://i.ibb.co/cKWqpNPv/czyste-foto.png" 
                      alt="Optimakers – doradca" 
                      className="relative h-64 md:h-72 w-auto object-contain rounded-2xl drop-shadow-2xl transform transition-transform duration-500 group-hover:scale-105"
                    />
                 </div>
                 <div className="text-center">
                    <p className="text-[#0066FF] font-black uppercase tracking-[0.15em] text-[13px] mb-1">
                      ZAPRASZAM NA KONSULTACJĘ
                    </p>
                    <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest opacity-70">
                      Mateusz Roszkiewicz • Doradca Biznesowy
                    </p>
                 </div>
              </div>
              <div className="flex-grow p-10 lg:p-16 text-center md:text-left">
                 <h3 className="text-3xl lg:text-4xl font-black text-slate-900 mb-6 uppercase tracking-tighter leading-tight">
                    TEN WYNIK NIE JEST OFERTĄ. <span className="text-[#0066FF]">TO DIAGNOZA.</span>
                 </h3>
                 <p className="text-lg lg:text-xl text-slate-600 font-medium leading-relaxed mb-10 max-w-2xl">
                    Pokazuje, gdzie dziś tracisz czas, pieniądze i kontrolę. 
                    Jeśli chcesz — pomożemy Ci spokojnie przejść przez możliwe scenariusze usprawnień.
                 </p>
                 <button 
                  onClick={handleConsultationRequest}
                  className="bg-[#0066FF] hover:bg-[#0052cc] text-white font-black py-5 px-10 rounded-2xl shadow-[0_10px_25px_rgba(0,102,255,0.3)] transition-all hover:-translate-y-1 active:scale-95 uppercase tracking-widest flex items-center justify-center gap-5 mx-auto md:mx-0 group min-w-[300px]"
                 >
                    <span className="text-base">UMÓW SPOTKANIE ONLINE</span>
                    <i className="fa-solid fa-calendar-check text-2xl group-hover:rotate-12 transition-transform"></i>
                 </button>
              </div>
           </div>
        </div>
      </main>

      {isLeadModalOpen && <LeadModal isOpen={isLeadModalOpen} onClose={() => setIsLeadModalOpen(false)} onSuccess={() => setIsLeadModalOpen(false)} calculationData={{ employeeCount: state.employeeCount, yearlyWaste: results.timeWasteYearly, totalPotential: results.totalPotentialSavingsYearly }} />}
      {isContactModalOpen && <ContactModal isOpen={isContactModalOpen} onClose={() => setIsContactModalOpen(false)} />}
      
      <footer className="mt-20 py-10 text-center border-t border-slate-200 bg-white">
        <img src={LOGO_URL} alt="Optimakers" className="h-8 w-auto object-contain mx-auto mb-3" />
        <p className="font-black text-slate-400 text-[9px] uppercase tracking-widest">&copy; 2026 Optimakers MES/WMS/APS. Professional Data-Driven Analysis & Recovery.</p>
      </footer>

      {/* Eksport Danych Modal */}
      {isSaveAsModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-3xl overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="bg-slate-50 px-10 py-8 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Eksport Raportu</h3>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mt-1">Kompletna paczka danych i aplikacji</p>
              </div>
              <button onClick={() => setIsSaveAsModalOpen(false)} className="text-slate-300 hover:text-slate-600 transition-colors">
                <i className="fa-solid fa-xmark text-3xl"></i>
              </button>
            </div>
            <div className="p-10 grid grid-cols-1 md:grid-cols-3 gap-8">
              <button onClick={handleExportHTML} className="flex flex-col items-center gap-6 p-8 bg-blue-50 hover:bg-optimakers-blue hover:text-white text-optimakers-blue rounded-[2.5rem] transition-all border-2 border-blue-100 group shadow-lg">
                <div className="w-20 h-20 rounded-3xl bg-white flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform"><i className="fa-solid fa-laptop-code text-4xl"></i></div>
                <div className="text-center"><span className="block text-[11px] font-black uppercase tracking-widest mb-1">Eksport HTML (W pełni funkcjonalny)</span></div>
              </button>
              <button onClick={handleExportPDF} className="flex flex-col items-center gap-6 p-8 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-600 rounded-[2.5rem] transition-all border-2 border-rose-100 group shadow-lg">
                <div className="w-20 h-20 rounded-3xl bg-white flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform"><i className="fa-solid fa-file-pdf text-4xl"></i></div>
                <div className="text-center"><span className="block text-[11px] font-black uppercase tracking-widest mb-1">Raport PDF</span></div>
              </button>
              <button onClick={handleExportXLS} className="flex flex-col items-center gap-6 p-8 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-600 rounded-[2.5rem] transition-all border-2 border-emerald-100 group shadow-lg">
                <div className="w-20 h-20 rounded-3xl bg-white flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform"><i className="fa-solid fa-file-excel text-4xl"></i></div>
                <div className="text-center"><span className="block text-[11px] font-black uppercase tracking-widest mb-1">Dane XLS</span></div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
