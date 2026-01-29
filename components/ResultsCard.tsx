
import React from 'react';

interface ResultsCardProps {
  title: string;
  value: string;
  subtitle?: string;
  trend?: 'positive' | 'negative' | 'neutral';
  icon?: string;
  large?: boolean;
  tooltip?: string;
}

export const ResultsCard: React.FC<ResultsCardProps> = ({ 
  title, 
  value, 
  subtitle, 
  trend = 'neutral',
  icon,
  large = false,
  tooltip
}) => {
  const getTrendColor = () => {
    switch (trend) {
      case 'positive': return 'text-emerald-600';
      case 'negative': return 'text-rose-600';
      default: return 'text-slate-900';
    }
  };

  const getBgColor = () => {
    switch (trend) {
      case 'positive': return 'bg-emerald-50 border-emerald-200';
      case 'negative': return 'bg-rose-50 border-rose-200';
      default: return 'bg-white border-slate-200';
    }
  };

  return (
    <div 
      className={`relative group rounded-[2rem] border-2 p-6 shadow-sm transition-all duration-300 hover:shadow-xl hover:scale-[1.03] active:scale-[0.98] animate-in fade-in zoom-in-95 slide-in-from-bottom-2 ${getBgColor()} ${large ? 'col-span-full md:col-span-2' : ''}`}
      style={{ animationFillMode: 'backwards' }}
      title={tooltip}
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-widest leading-none">{title}</h3>
        {icon && <i className={`fa-solid ${icon} ${getTrendColor()} text-xl group-hover:rotate-12 transition-transform`}></i>}
      </div>
      
      <div className={`font-black tracking-tighter transition-colors ${large ? 'text-4xl' : 'text-2xl'}`}>
        <span className={getTrendColor()}>{value}</span>
      </div>
      
      {subtitle && (
        <div className="mt-3 text-xs font-black text-slate-900">
          {subtitle}
        </div>
      )}

      {tooltip && (
        <div className="absolute z-[9999] invisible group-hover:visible bg-slate-900 text-white text-[11px] p-3 rounded-xl shadow-2xl -top-16 left-0 w-64 pointer-events-none transition-opacity opacity-0 group-hover:opacity-100 normal-case">
          {tooltip}
          <div className="absolute w-3 h-3 bg-slate-900 rotate-45 -bottom-1.5 left-6"></div>
        </div>
      )}
    </div>
  );
};
