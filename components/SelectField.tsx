import React from 'react';
import { TrafficLightStatus } from '../types';

interface SelectFieldProps {
  label?: string;
  value: TrafficLightStatus;
  onChange: (val: TrafficLightStatus) => void;
  options: { label: string; value: TrafficLightStatus }[];
}

export const SelectField: React.FC<SelectFieldProps> = ({ label, value, onChange, options }) => {
  
  const getColorClass = (status: TrafficLightStatus) => {
    switch(status) {
      case 'positive': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'negative': return 'bg-rose-100 text-rose-800 border-rose-300';
      case 'neutral': return 'bg-amber-100 text-amber-800 border-amber-300';
      default: return 'bg-white text-slate-800 border-slate-300';
    }
  };

  return (
    <div className="mb-2 w-full">
      {label && <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{label}</label>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as TrafficLightStatus)}
        className={`w-full px-3 py-2 rounded-lg border-2 text-sm font-bold transition-colors cursor-pointer outline-none focus:ring-2 focus:ring-offset-1 ${getColorClass(value)}`}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};