
import React, { useState } from 'react';
import { CURRENCY_FORMAT } from '../constants';

interface InputFieldProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  icon?: string;
  helperText?: string;
  isCurrency?: boolean;
  tooltipContent?: string;
  tooltipIcon?: string;
  readOnly?: boolean;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  value,
  onChange,
  unit,
  min = 0,
  max,
  step = 1,
  icon,
  helperText,
  isCurrency = false,
  tooltipContent,
  tooltipIcon = 'fa-info',
  readOnly = false
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="mb-4 w-full">
      <div className="flex justify-between items-center mb-2 min-h-[1.5rem]">
        <div className="flex items-center gap-1 flex-wrap">
          <label className="text-[11px] font-black text-slate-900 uppercase tracking-wider leading-tight">
            {label}
          </label>
          {tooltipContent && !readOnly && (
            <div className="relative inline-block no-print">
              <button 
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                type="button"
                className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[9px] text-slate-600 hover:bg-optimakers-blue hover:text-white transition-colors cursor-help"
              >
                <i className={`fa-solid ${tooltipIcon}`}></i>
              </button>
              {showTooltip && (
                <div className="absolute z-[9999] bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-900 text-white text-[11px] font-bold rounded-xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 leading-relaxed normal-case">
                  {tooltipContent}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-slate-900"></div>
                </div>
              )}
            </div>
          )}
        </div>
        {isCurrency && (
           <span className="text-[9px] font-black text-white bg-optimakers-navy px-1.5 py-0.5 rounded shrink-0">PLN</span>
        )}
      </div>
      
      {readOnly ? (
        <div className="w-full pl-4 pr-4 py-3 bg-slate-50/50 border-2 border-transparent rounded-xl text-slate-900 text-lg font-black flex items-center gap-3">
          {icon && <i className={`fa-solid ${icon} text-slate-400`}></i>}
          <span>
            {isCurrency ? value.toLocaleString('pl-PL') : value} {unit && !isCurrency ? unit : ''}
          </span>
        </div>
      ) : (
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            {icon && <i className={`fa-solid ${icon} text-slate-400 text-base group-focus-within:text-optimakers-blue transition-colors`}></i>}
          </div>
          <input
            type="number"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
            className="w-full pl-12 pr-10 py-3 bg-white border-2 border-slate-100 rounded-xl focus:ring-4 focus:ring-optimakers-blue/10 focus:border-optimakers-blue transition-all text-slate-900 text-lg font-black shadow-sm outline-none"
          />
          {unit && !isCurrency && (
            <span className="absolute right-4 top-3.5 text-slate-400 text-[11px] font-black pointer-events-none uppercase">
              {unit}
            </span>
          )}
        </div>
      )}
      
      {helperText && !readOnly && (
        <p className="text-[10px] text-slate-500 mt-2 px-1 leading-tight italic font-bold">{helperText}</p>
      )}
    </div>
  );
};
