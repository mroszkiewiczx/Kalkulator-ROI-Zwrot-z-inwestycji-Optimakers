import React, { useState } from 'react';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const emailSubject = encodeURIComponent("Optymalizacja Produkcji z Optimakers - Kalkulator ROI");
  const emailBody = encodeURIComponent(`Dzień Dobry,

Proszę o kontakt w temacie optymalizacji produkcji.  

{Tutaj wpisz swoje Imię i Nazwisko}
{Nazwa Firmy}
{Numer Telefonu}
{Adres strony www - pozwól nam przygotować się do rozmowy :-)}
{Jakie rzeczy chciałbyś zmienić w swojej firmie}
{Ilość Pracowników, Pracujących na produkcji}
{Ilość Pracowników ogólnie w Firmie}
{Aktualne oprogramowanie jakiego używasz do pracy - Jeżeli nie ma napisz brak}
{Oriętacyjny czas w jakim chcesz wdrożyć narzedzia które pomogą w Twojej Firmie}`);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const createMailto = (email: string) => `mailto:${email}?subject=${emailSubject}&body=${emailBody}`;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center px-4 py-6 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-xl overflow-hidden border-4 border-optimakers-blue/20">
        <div className="bg-optimakers-navy px-8 py-6 flex justify-between items-center text-white">
          <h3 className="text-xl font-black uppercase tracking-widest">Dane Kontaktowe</h3>
          <button onClick={onClose} className="hover:rotate-90 transition-transform duration-300">
            <i className="fa-solid fa-xmark text-2xl"></i>
          </button>
        </div>

        <div className="p-8 space-y-8">
          <div className="space-y-4">
            <h4 className="text-xs font-black text-slate-950 uppercase tracking-widest flex items-center gap-2">
              <i className="fa-solid fa-envelope text-optimakers-blue"></i> Kontakt Email
            </h4>
            <div className="grid gap-3">
              {[
                'mateusz.roszkiewicz@optimakers.pl',
                'karol.checinski@optimakers.pl'
              ].map((email) => (
                <div key={email} className="group flex items-center gap-2">
                  <a 
                    href={createMailto(email)} 
                    className="flex-grow flex items-center justify-between p-4 bg-slate-100 hover:bg-optimakers-blue/5 rounded-2xl border-2 border-slate-200 hover:border-optimakers-blue transition-all"
                  >
                    <span className="font-black text-slate-950">{email}</span>
                    <i className="fa-solid fa-paper-plane text-slate-600 group-hover:text-optimakers-blue transition-colors"></i>
                  </a>
                  <button 
                    onClick={() => handleCopy(email, email)}
                    className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center transition-all ${copiedId === email ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-slate-300 text-slate-600 hover:border-optimakers-blue hover:text-optimakers-blue'}`}
                    title="Kopiuj do schowka"
                  >
                    <i className={`fa-solid ${copiedId === email ? 'fa-check' : 'fa-copy'}`}></i>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-black text-slate-950 uppercase tracking-widest flex items-center gap-2">
              <i className="fa-solid fa-phone text-optimakers-blue"></i> Kontakt Telefoniczny
            </h4>
            <div className="p-4 bg-slate-100 rounded-2xl border-2 border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-800 uppercase">Mateusz Roszkiewicz</p>
                <p className="text-lg font-black text-slate-950">+48 535 455 855</p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleCopy('+48535455855', 'phone')}
                  className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-all ${copiedId === 'phone' ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-slate-300 text-slate-600 hover:border-optimakers-blue hover:text-optimakers-blue'}`}
                >
                  <i className={`fa-solid ${copiedId === 'phone' ? 'fa-check' : 'fa-copy'}`}></i>
                </button>
                <a href="tel:+48535455855" className="w-12 h-12 bg-optimakers-blue text-white rounded-xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-lg shadow-blue-500/30">
                  <i className="fa-solid fa-phone"></i>
                </a>
              </div>
            </div>
          </div>
          
          <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest text-center border-t-2 border-slate-100 pt-6">
            Optimakers.pl - Napędzamy polską produkcję
          </p>
        </div>
      </div>
    </div>
  );
};