import React, { useState, useMemo, useEffect } from 'react';

const PRODUCT_CATEGORIES = [
  {"nazwa":"Automat do kawy","amortyzacja":0.14,"okres":36},
  {"nazwa":"Chłodnia","amortyzacja":0.1,"okres":48},
  {"nazwa":"Czytnik, kolektor danych","amortyzacja":0.2,"okres":24},
  {"nazwa":"Dron","amortyzacja":0.14,"okres":48},
  {"nazwa":"Drukarka IT","amortyzacja":0.3,"okres":18},
  {"nazwa":"Hala namiotowa","amortyzacja":0.1,"okres":48},
  {"nazwa":"Hulajnoga elektryczna","amortyzacja":0.18,"okres":30},
  {"nazwa":"Instalacja monitorująca","amortyzacja":0.1,"okres":48},
  {"nazwa":"Klimatyzacja","amortyzacja":0.1,"okres":48},
  {"nazwa":"Kopiarka","amortyzacja":0.3,"okres":18},
  {"nazwa":"Laptop","amortyzacja":0.3,"okres":18},
  {"nazwa":"Meble, regały","amortyzacja":0.2,"okres":24},
  {"nazwa":"Monitor","amortyzacja":0.3,"okres":18},
  {"nazwa":"Oprogramowanie","amortyzacja":0.3,"okres":18},
  {"nazwa":"Panele fotowoltaiczne","amortyzacja":0.1,"okres":48},
  {"nazwa":"Pompy ciepła","amortyzacja":0.1,"okres":48},
  {"nazwa":"Rower elektryczny","amortyzacja":0.18,"okres":30},
  {"nazwa":"Smartphone","amortyzacja":0.2,"okres":24},
  {"nazwa":"Sprzęt gastronomiczny","amortyzacja":0.14,"okres":36},
  {"nazwa":"Sprzęt komputerowy","amortyzacja":0.3,"okres":18},
  {"nazwa":"Sprzęt medyczny","amortyzacja":0.2,"okres":24},
  {"nazwa":"Tablet","amortyzacja":0.3,"okres":18},
  {"nazwa":"Zestaw telewizyjny","amortyzacja":0.1,"okres":48}
];

interface ProductItem {
  id: string;
  category: string;
  name: string;
  price: number;
  quantity: number;
  amortizationRate: number;
}

interface GrenkeLeasingProps {
  initialLicenseCost: number;
  initialImplementationCost: number;
  licenseYears: number;
  onConsultation: () => void;
  onContact: () => void;
}

export const GrenkeLeasing: React.FC<GrenkeLeasingProps> = ({ 
  initialLicenseCost, 
  initialImplementationCost, 
  licenseYears,
  onConsultation, 
  onContact 
}) => {
  const [items, setItems] = useState<ProductItem[]>([]);
  const [newCategory, setNewCategory] = useState(PRODUCT_CATEGORIES[13].nazwa);
  const [newName, setNewName] = useState('System Optimakers');
  const [newPrice, setNewPrice] = useState(initialLicenseCost * licenseYears + initialImplementationCost);
  const [newQty, setNewQty] = useState(1);
  const [contractType, setContractType] = useState<'flexrent' | 'tradycyjny'>('tradycyjny');
  const [initialPercent, setInitialPercent] = useState(0);
  const [months, setMonths] = useState(48);
  const [paymentFrequency, setPaymentFrequency] = useState<'monthly' | 'quarterly'>('monthly');

  const initialPaymentValues = [0, 5, 10, 15, 20, 25, 30];
  const monthValues = [18, 24, 30, 36, 48];

  useEffect(() => {
    if (items.length === 0) {
      const softwareCategory = PRODUCT_CATEGORIES.find(c => c.nazwa === "Oprogramowanie")!;
      const softwareItem: ProductItem = {
        id: 'initial-software',
        category: softwareCategory.nazwa,
        name: 'Wdrożenie Optimakers (Licencja + Usługi)',
        price: initialLicenseCost * licenseYears + initialImplementationCost,
        quantity: 1,
        amortizationRate: softwareCategory.amortyzacja
      };
      setItems([softwareItem]);
    }
  }, []);

  const handleAddItem = () => {
    const categoryData = PRODUCT_CATEGORIES.find(c => c.nazwa === newCategory);
    if (!categoryData) return;
    const newItem: ProductItem = {
      id: Math.random().toString(36).substr(2, 9),
      category: newCategory,
      name: newName,
      price: newPrice,
      quantity: newQty,
      amortizationRate: categoryData.amortyzacja
    };
    setItems([...items, newItem]);
    setNewName('');
    setNewPrice(0);
    setNewQty(1);
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  const totalNetValue = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const results = useMemo(() => {
    const value = totalNetValue;
    if (value === 0) return { monthlyPayment: 0, quarterlyPayment: 0, repurchase: 0, initialPayment: 0, processingFee: 0 };
    const financedAmount = value * (1 - initialPercent / 100);
    const initialPayment = value * initialPercent / 100;
    const annualRates = {
      flexrent: { 18: 0.145, 24: 0.134, 30: 0.138, 36: 0.140, 48: 0.142 },
      tradycyjny: { 18: 0.165, 24: 0.150, 30: 0.142, 36: 0.138, 48: 0.135 }
    };
    const annualRate = annualRates[contractType][months as keyof typeof annualRates['flexrent']] || 0.14;
    const monthlyRate = annualRate / 12;
    const avgAmortization = items.length > 0 
      ? items.reduce((sum, item) => sum + (item.amortizationRate * (item.price * item.quantity)), 0) / value
      : 0.3;
    let repurchase = 0.01;
    if (contractType === 'tradycyjny') {
      const yearsOfDepreciation = months / 12;
      const depreciatedValue = value * (1 - avgAmortization * yearsOfDepreciation);
      repurchase = Math.max(depreciatedValue * 0.25, value * 0.01);
    }
    const factor = Math.pow(1 + monthlyRate, months);
    const monthlyPayment = (financedAmount - repurchase / factor) * monthlyRate / (1 - 1 / factor);
    const quarterlyPayment = monthlyPayment * 2.96;
    const processingFee = contractType === 'tradycyjny' ? 300 : 0;
    return {
      monthlyPayment: Math.round(monthlyPayment),
      quarterlyPayment: Math.round(quarterlyPayment),
      repurchase: contractType === 'tradycyjny' ? Math.round(repurchase) : 0.01,
      initialPayment: Math.round(initialPayment),
      processingFee: processingFee
    };
  }, [totalNetValue, initialPercent, months, contractType, items]);

  const displayPayment = paymentFrequency === 'monthly' ? results.monthlyPayment : results.quarterlyPayment;

  return (
    <div className="bg-[#FAF9F5] rounded-[2rem] shadow-xl border-2 border-slate-200 overflow-hidden font-sans text-[#000000]">
      <div className="bg-[#FFFFFF] px-8 py-10 lg:px-12 border-b border-[#ECECED]">
        <h2 className="text-[28px] lg:text-[36px] font-light text-[#000000] mb-5 leading-tight">
          Finansowanie: Leasing
        </h2>
        <p className="text-[14px] text-[#74726B] font-normal leading-relaxed max-w-2xl">
          Usługa Finansowania Oprogramowania świadczona jest przez Grenke Leasing z siedzibą przy ulicy Baraniaka w Poznaniu.
        </p>
      </div>

      <div className="p-8 lg:p-12">
        <div className="mb-12 bg-white p-8 border border-[#ECECED]">
          <h3 className="text-sm font-black uppercase tracking-widest text-[#74726B] mb-6">Dodaj przedmioty do leasingu</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase font-bold text-[#979696]">Kategoria</label>
              <select value={newCategory} onChange={e => setNewCategory(e.target.value)} className="border-b border-[#74726B] py-2 bg-transparent outline-none text-sm">
                {PRODUCT_CATEGORIES.map(c => <option key={c.nazwa} value={c.nazwa}>{c.nazwa}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase font-bold text-[#979696]">Nazwa produktu</label>
              <input type="text" value={newName} onChange={e => setNewName(e.target.value)} className="border-b border-[#74726B] py-2 bg-transparent outline-none text-sm" placeholder="np. Moduł MES"/>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase font-bold text-[#979696]">Cena netto</label>
              <div className="flex items-center gap-1 border-b border-[#74726B]">
                <input type="number" value={newPrice} onChange={e => setNewPrice(parseFloat(e.target.value) || 0)} className="w-full py-2 bg-transparent outline-none text-sm"/>
                <span className="text-[10px] font-bold">zł</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase font-bold text-[#979696]">Ilość</label>
              <div className="flex items-center gap-1 border-b border-[#74726B]">
                <input type="number" value={newQty} onChange={e => setNewQty(parseInt(e.target.value) || 1)} className="w-full py-2 bg-transparent outline-none text-sm"/>
                <span className="text-[10px] font-bold">szt.</span>
              </div>
            </div>
            <div className="flex items-end">
              <button onClick={handleAddItem} className="w-full bg-[#000000] text-white py-3 px-4 text-xs font-bold uppercase tracking-widest hover:bg-[#222] transition-colors">
                Dodaj przedmiot +
              </button>
            </div>
          </div>
        </div>

        {items.length > 0 && (
          <div className="mb-12 overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#ECECED] text-[#979696] font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-4 px-2">Nr</th>
                  <th className="py-4 px-2">Kategoria</th>
                  <th className="py-4 px-2">Nazwa</th>
                  <th className="py-4 px-2">Cena jedn.</th>
                  <th className="py-4 px-2">Ilość</th>
                  <th className="py-4 px-2">Wartość</th>
                  <th className="py-4 px-2 text-center">Akcja</th>
                </tr>
              </thead>
              <tbody className="text-[#000000]">
                {items.map((item, idx) => (
                  <tr key={item.id} className="border-b border-[#ECECED] hover:bg-white/50 transition-colors">
                    <td className="py-4 px-2 font-bold">{idx + 1}</td>
                    <td className="py-4 px-2">{item.category}</td>
                    <td className="py-4 px-2">{item.name}</td>
                    <td className="py-4 px-2">{item.price.toLocaleString('pl-PL')} zł</td>
                    <td className="py-4 px-2">{item.quantity}</td>
                    <td className="py-4 px-2 font-bold">{(item.price * item.quantity).toLocaleString('pl-PL')} zł</td>
                    <td className="py-4 px-2 text-center">
                      <button onClick={() => handleRemoveItem(item.id)} className="text-[#74726B] hover:text-red-500 transition-colors">
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="bg-[#FBB900] p-4 mt-4 flex justify-between items-center">
              <span className="font-bold uppercase text-[12px] tracking-widest">Razem netto:</span>
              <span className="text-xl font-bold">{totalNetValue.toLocaleString('pl-PL')} zł</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 border-t border-[#ECECED] pt-12">
          <div className="space-y-12">
            <div className="space-y-6">
              <h3 className="text-sm font-normal text-[#74726B] uppercase tracking-widest">Rodzaj umowy</h3>
              <div className="flex gap-4">
                <button onClick={() => setContractType('flexrent')} className={`flex-1 py-4 px-6 text-[14px] font-normal transition-all border-2 ${contractType === 'flexrent' ? 'bg-[#FBB900] border-[#FBB900] text-[#000000]' : 'bg-transparent border-[#74726B] text-[#74726B]'}`}>Najem Flexrent</button>
                <button onClick={() => setContractType('tradycyjny')} className={`flex-1 py-4 px-6 text-[14px] font-normal transition-all border-2 ${contractType === 'tradycyjny' ? 'bg-[#FBB900] border-[#FBB900] text-[#000000]' : 'bg-transparent border-[#74726B] text-[#74726B]'}`}>Leasing Tradycyjny</button>
              </div>
            </div>
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-normal text-[#74726B] uppercase tracking-widest">Opłata początkowa</h3>
                <span className="text-lg font-bold text-[#000000]">{initialPercent}%</span>
              </div>
              <div className="relative pt-4 pb-2">
                <div className="absolute top-[13px] left-0 w-full h-[1px] bg-[#ECECED]"></div>
                <div className="relative flex justify-between">
                  {initialPaymentValues.map(val => (
                    <div key={val} className="flex flex-col items-center gap-4">
                      <div onClick={() => { if (contractType === 'flexrent' && val > 20) return; setInitialPercent(val); }} className={`w-[14px] h-[14px] rounded-full border-2 transition-all cursor-pointer z-10 ${initialPercent === val ? 'bg-[#FBB900] border-[#FBB900] scale-125' : (contractType === 'flexrent' && val > 20 ? 'bg-[#ECECED] border-transparent cursor-not-allowed' : 'bg-white border-[#74726B]')}`}></div>
                      <span className={`text-[10px] font-normal ${contractType === 'flexrent' && val > 20 ? 'text-[#ECECED]' : 'text-[#979696]'}`}>{val}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-normal text-[#74726B] uppercase tracking-widest">Okres w miesiącach</h3>
                <span className="text-lg font-bold text-[#000000]">{months} m-cy</span>
              </div>
              <div className="relative pt-4 pb-2">
                <div className="absolute top-[13px] left-0 w-full h-[1px] bg-[#ECECED]"></div>
                <div className="relative flex justify-between">
                  {monthValues.map(val => (
                    <div key={val} className="flex flex-col items-center gap-4">
                      <div onClick={() => setMonths(val)} className={`w-[14px] h-[14px] rounded-full border-2 transition-all cursor-pointer z-10 ${months === val ? 'bg-[#FBB900] border-[#FBB900] scale-125' : 'bg-white border-[#74726B]'}`}></div>
                      <span className="text-[12px] text-[#979696] font-normal">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col">
            <div className="bg-[#FBB900] p-8 lg:p-10 border-2 border-dashed border-[#000000] relative">
              <div className="absolute -inset-2 border-2 border-dashed border-[#FBB900] pointer-events-none"></div>
              <div className="space-y-8">
                <h3 className="text-[16px] font-bold text-[#000000] uppercase tracking-widest border-b border-[#000000]/10 pb-4">Kalkulacja opłat</h3>
                <div className="flex flex-col gap-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="radio" name="freq" checked={paymentFrequency === 'quarterly'} onChange={() => setPaymentFrequency('quarterly')} className="w-5 h-5 accent-[#000000]"/>
                    <span className="text-sm font-bold text-[#000000] uppercase tracking-wider">Rata Kwartalna</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="radio" name="freq" checked={paymentFrequency === 'monthly'} onChange={() => setPaymentFrequency('monthly')} className="w-5 h-5 accent-[#000000]"/>
                    <span className="text-sm font-bold text-[#000000] uppercase tracking-wider">Rata Miesięczna</span>
                  </label>
                </div>
                <div className="space-y-4 pt-4">
                  <div className="flex justify-between items-center text-sm font-normal text-[#000000]"><span>Opłata za opracowanie</span><span className="font-bold">{results.processingFee.toLocaleString('pl-PL')} zł</span></div>
                  <div className="flex justify-between items-center text-sm font-normal text-[#000000]"><span>Opłata początkowa</span><span className="font-bold">{results.initialPayment.toLocaleString('pl-PL')} zł</span></div>
                  {contractType === 'tradycyjny' && (<div className="flex justify-between items-center text-sm font-normal text-[#000000]"><span>Wartość końcowa</span><span className="font-bold">{results.repurchase.toLocaleString('pl-PL')} zł</span></div>)}
                </div>
                <div className="pt-8 border-t-2 border-[#000000]/10">
                  <div className="flex justify-between items-end">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2"><span className="text-sm font-bold text-[#000000] uppercase tracking-widest">Razem netto</span></div>
                      <span className="text-[10px] text-[#000000]/60 uppercase font-bold">Do powyższych kwot doliczyć VAT</span>
                    </div>
                    <div className="text-right"><span className="text-[36px] font-bold text-[#000000] leading-none">{displayPayment.toLocaleString('pl-PL')} zł</span></div>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-12 space-y-4">
              <button onClick={onConsultation} className="w-full bg-[#000000] text-[#FFFFFF] py-5 px-8 flex items-center justify-between group hover:opacity-90 transition-all uppercase tracking-[0.2em] text-[12px] font-bold">
                <span>Porozmawiaj z Ekspertem Optimakers</span><span> > </span>
              </button>
              <button onClick={onContact} className="w-full bg-transparent border-2 border-[#74726B] text-[#74726B] py-5 px-8 flex items-center justify-between group hover:border-[#000000] hover:text-[#000000] transition-all uppercase tracking-[0.2em] text-[12px] font-bold">
                <span>Skontaktuj się z przedstawicielem Optimakers</span><span> > </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};