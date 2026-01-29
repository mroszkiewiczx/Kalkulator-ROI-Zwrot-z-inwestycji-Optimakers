import React from 'react';
import { BuyingCommitteeMember, TrafficLightStatus } from '../types';
import { SelectField } from './SelectField';

interface CommitteeSectionProps {
  members: BuyingCommitteeMember[];
  onChange: (members: BuyingCommitteeMember[]) => void;
}

export const CommitteeSection: React.FC<CommitteeSectionProps> = ({ members, onChange }) => {
  const addMember = () => {
    const newMember: BuyingCommitteeMember = {
      id: Math.random().toString(36).substr(2, 9),
      firstName: '',
      lastName: '',
      role: '',
      attitude: 'neutral',
    };
    onChange([...members, newMember]);
  };

  const updateMember = (id: string, field: keyof BuyingCommitteeMember, value: any) => {
    const updated = members.map(m => m.id === id ? { ...m, [field]: value } : m);
    onChange(updated);
  };

  const removeMember = (id: string) => {
    onChange(members.filter(m => m.id !== id));
  };

  const statusOptions: {label: string, value: TrafficLightStatus}[] = [
    { label: 'Pozytywny', value: 'positive' },
    { label: 'Neutralny', value: 'neutral' },
    { label: 'Sceptyk', value: 'negative' },
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <i className="fa-solid fa-people-group text-optimakers-blue"></i>
          Komitet Zakupowy
        </h3>
        <button 
          onClick={addMember}
          className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-medium transition-colors"
        >
          <i className="fa-solid fa-plus mr-1"></i> Dodaj Osobę
        </button>
      </div>

      <div className="space-y-3">
        {members.map((member) => (
          <div key={member.id} className="grid grid-cols-12 gap-2 items-start bg-slate-50 p-3 rounded-lg border border-slate-100">
            <div className="col-span-3">
              <input 
                type="text" 
                placeholder="Imię"
                value={member.firstName}
                onChange={(e) => updateMember(member.id, 'firstName', e.target.value)}
                className="w-full text-sm px-2 py-1.5 rounded border border-slate-200 focus:border-optimakers-blue outline-none"
              />
            </div>
            <div className="col-span-3">
              <input 
                type="text" 
                placeholder="Nazwisko"
                value={member.lastName}
                onChange={(e) => updateMember(member.id, 'lastName', e.target.value)}
                className="w-full text-sm px-2 py-1.5 rounded border border-slate-200 focus:border-optimakers-blue outline-none"
              />
            </div>
            <div className="col-span-3">
              <input 
                type="text" 
                placeholder="Stanowisko"
                value={member.role}
                onChange={(e) => updateMember(member.id, 'role', e.target.value)}
                className="w-full text-sm px-2 py-1.5 rounded border border-slate-200 focus:border-optimakers-blue outline-none"
              />
            </div>
            <div className="col-span-2">
              <SelectField 
                value={member.attitude} 
                onChange={(val) => updateMember(member.id, 'attitude', val)}
                options={statusOptions}
              />
            </div>
            <div className="col-span-1 flex justify-center pt-1">
               <button onClick={() => removeMember(member.id)} className="text-slate-400 hover:text-rose-500 transition-colors">
                 <i className="fa-solid fa-trash-can"></i>
               </button>
            </div>
          </div>
        ))}
        {members.length === 0 && (
          <p className="text-center text-sm text-slate-400 italic py-4">Brak osób w komitecie. Dodaj decydentów.</p>
        )}
      </div>
    </div>
  );
};