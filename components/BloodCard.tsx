import React from 'react';
import { BloodType, SAFETY_THRESHOLD, CRITICAL_THRESHOLD } from '../types';
import { Droplet, AlertTriangle } from 'lucide-react';

interface BloodCardProps {
  type: string;
  quantity: number;
}

const BloodCard: React.FC<BloodCardProps> = ({ type, quantity }) => {
  const isCritical = quantity < CRITICAL_THRESHOLD;
  const isLow = quantity < SAFETY_THRESHOLD;
  
  let statusColor = 'bg-emerald-100 text-emerald-800 border-emerald-200';
  let progressColor = 'bg-emerald-500';
  let iconColor = 'text-emerald-500';

  if (isCritical) {
    statusColor = 'bg-red-100 text-red-800 border-red-200 animate-pulse';
    progressColor = 'bg-red-600';
    iconColor = 'text-red-600';
  } else if (isLow) {
    statusColor = 'bg-amber-100 text-amber-800 border-amber-200';
    progressColor = 'bg-amber-500';
    iconColor = 'text-amber-500';
  }

  // Max capacity for visualization reference (e.g. 20 liters)
  const maxCapacity = 20000;
  const percentage = Math.min((quantity / maxCapacity) * 100, 100);

  return (
    <div className={`relative p-5 rounded-xl border-2 ${isCritical ? 'border-red-400 shadow-red-100 shadow-lg' : 'border-white shadow-sm'} bg-white transition-all duration-200 hover:shadow-md`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold bg-slate-100 text-slate-700`}>
            {type}
          </div>
          <div>
            <h3 className="text-sm font-medium text-slate-500">Volume Atual</h3>
            <p className="text-2xl font-bold text-slate-800">{quantity.toLocaleString()} ml</p>
          </div>
        </div>
        <div className={`p-2 rounded-full ${isCritical || isLow ? 'bg-opacity-20' : ''} ${isCritical ? 'bg-red-500' : isLow ? 'bg-amber-500' : 'bg-emerald-500'}`}>
          <Droplet className={`w-5 h-5 ${iconColor}`} fill="currentColor" />
        </div>
      </div>

      <div className="w-full bg-slate-100 rounded-full h-2.5 mb-2 overflow-hidden">
        <div 
          className={`h-2.5 rounded-full ${progressColor} transition-all duration-500 ease-in-out`} 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      
      <div className="flex justify-between items-center text-xs font-medium">
        <span className="text-slate-400">0 ml</span>
        {isCritical ? (
          <span className="text-red-600 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> CRÍTICO
          </span>
        ) : isLow ? (
          <span className="text-amber-600">BAIXO</span>
        ) : (
          <span className="text-emerald-600">ESTÁVEL</span>
        )}
      </div>
    </div>
  );
};

export default BloodCard;