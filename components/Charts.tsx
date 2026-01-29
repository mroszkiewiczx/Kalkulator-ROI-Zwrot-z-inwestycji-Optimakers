import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { CalculationResult } from '../types';

interface ChartsProps {
  results: CalculationResult;
}

export const Charts: React.FC<ChartsProps> = ({ results }) => {
  const data = [
    {
      name: 'Obecna Sytuacja (Bez Systemu)',
      koszt: results.totalPainYearly,
      color: '#e11d48', // Red
    },
    {
      name: 'Z Optimakers (Inwestycja)',
      koszt: results.optimakersCostYearly,
      color: '#2563eb', // Blue
    },
    {
      name: 'Zysk Netto (Oszczędność)',
      koszt: results.netSavingsYearly,
      color: '#059669', // Green
    },
  ];

  return (
    <div className="h-80 w-full mt-6">
      <h3 className="text-lg font-bold text-slate-800 mb-4 text-center">Roczna Analiza Finansowa (PLN)</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis 
            dataKey="name" 
            tick={{fontSize: 12, fill: '#64748b'}} 
            axisLine={false} 
            tickLine={false} 
          />
          <YAxis 
            tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} 
            tick={{fontSize: 12, fill: '#64748b'}}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            cursor={{fill: '#f1f5f9'}}
            formatter={(value: number) => [`${value.toLocaleString('pl-PL', { maximumFractionDigits: 0 })} PLN`, 'Wartość']}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Bar dataKey="koszt" radius={[4, 4, 0, 0]} barSize={60}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};