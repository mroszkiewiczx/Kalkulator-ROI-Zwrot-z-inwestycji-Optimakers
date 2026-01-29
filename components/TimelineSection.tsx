import React from 'react';
import { TimelineStep, ProjectStatus } from '../types';

interface TimelineSectionProps {
  steps: TimelineStep[];
  onChange: (steps: TimelineStep[]) => void;
}

export const TimelineSection: React.FC<TimelineSectionProps> = ({ steps, onChange }) => {
  
  const updateStep = (id: string, field: keyof TimelineStep, value: any) => {
    const updated = steps.map(s => s.id === id ? { ...s, [field]: value } : s);
    onChange(updated);
  };

  const getStatusColor = (status: ProjectStatus) => {
    switch(status) {
      case 'done': return 'bg-emerald-500 text-white border-emerald-600';
      case 'in_progress': return 'bg-optimakers-blue text-white border-blue-600';
      case 'pending': return 'bg-slate-200 text-slate-400 border-slate-300';
      default: return 'bg-slate-200';
    }
  };

  const getStatusIcon = (status: ProjectStatus) => {
    switch(status) {
      case 'done': return 'fa-check';
      case 'in_progress': return 'fa-spinner fa-spin';
      case 'pending': return 'fa-clock';
      default: return 'fa-circle';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-6 h-full">
       <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-6">
          <i className="fa-solid fa-calendar-check text-optimakers-blue"></i>
          Harmonogram Wdrożenia
        </h3>
      
      <div className="relative">
        {/* Connector Line */}
        <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-slate-200"></div>

        <div className="space-y-6">
          {steps.map((step) => (
            <div key={step.id} className="relative flex items-center gap-4">
              {/* Icon Circle */}
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center border-2 z-10 shrink-0 cursor-pointer transition-all ${getStatusColor(step.status)}`}
                onClick={() => {
                   const nextStatus: Record<ProjectStatus, ProjectStatus> = {
                     'pending': 'in_progress',
                     'in_progress': 'done',
                     'done': 'pending'
                   };
                   updateStep(step.id, 'status', nextStatus[step.status]);
                }}
              >
                <i className={`fa-solid ${getStatusIcon(step.status)} text-xs`}></i>
              </div>

              {/* Content */}
              <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="flex items-center font-medium text-slate-700 text-sm">
                  {step.name}
                </div>
                <div>
                  <input 
                    type="date" 
                    value={step.date}
                    onChange={(e) => updateStep(step.id, 'date', e.target.value)}
                    className="w-full text-xs px-2 py-1.5 rounded border border-slate-200 focus:border-optimakers-blue outline-none bg-white"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};