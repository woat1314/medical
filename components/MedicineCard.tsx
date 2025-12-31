import React from 'react';
import { Medicine, UnitType } from '../types';
import { AlertTriangle, Clock, RefreshCw } from 'lucide-react';

interface MedicineCardProps {
  medicine: Medicine;
  onRefill: (id: string) => void;
}

const MedicineCard: React.FC<MedicineCardProps> = ({ medicine, onRefill }) => {
  const dailyConsumption = medicine.dosagePerDay;
  const daysRemaining = Math.floor(medicine.totalStock / dailyConsumption);
  const isLowStock = daysRemaining <= medicine.thresholdDays;
  const progressPercentage = Math.min(100, (daysRemaining / 30) * 100); // Normalize to 30 days view

  return (
    <div className={`relative bg-white rounded-2xl p-5 shadow-sm border transition-all duration-300 hover:shadow-md ${
      isLowStock ? 'border-amber-200 ring-1 ring-amber-100' : 'border-slate-100'
    }`}>
      {isLowStock && (
        <div className="absolute top-4 right-4 flex items-center space-x-1 text-amber-600 bg-amber-50 px-2 py-1 rounded-full text-xs font-bold animate-pulse">
          <AlertTriangle className="w-3 h-3" />
          <span>需补货</span>
        </div>
      )}

      <div className="flex items-start space-x-4">
        <div className="w-16 h-16 bg-slate-50 rounded-xl overflow-hidden flex-shrink-0">
          <img src={medicine.imageUrl} alt={medicine.name} className="w-full h-full object-cover mix-blend-multiply" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-slate-800 leading-tight mb-1">{medicine.name}</h3>
          <p className="text-xs text-slate-500 mb-3">{medicine.chemicalName}</p>
          
          <div className="flex items-center space-x-4 text-xs font-medium text-slate-600">
             <div className="flex items-center space-x-1 bg-slate-100 px-2 py-1 rounded-md">
                <Clock className="w-3 h-3 text-slate-400" />
                <span>{medicine.dosagePerDay} {medicine.unit}/日</span>
             </div>
             <div className="flex items-center space-x-1">
               <span className="text-slate-400">有效期至:</span>
               <span>{medicine.expiryDate}</span>
             </div>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex justify-between items-end mb-2">
          <div>
            <span className={`text-2xl font-bold ${isLowStock ? 'text-amber-600' : 'text-teal-600'}`}>
              {daysRemaining}
            </span>
            <span className="text-xs text-slate-500 ml-1">天可用</span>
          </div>
          <div className="text-right">
             <span className="text-sm font-semibold text-slate-700">{medicine.totalStock}</span>
             <span className="text-xs text-slate-400 ml-1">{medicine.unit}剩余</span>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-500 ${
              isLowStock ? 'bg-amber-500' : 'bg-teal-500'
            }`}
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center">
         <p className="text-[10px] text-slate-400">
            自动续订: <span className="text-teal-600 font-medium">开启</span> (低于{medicine.thresholdDays}天)
         </p>
         <button 
           onClick={() => onRefill(medicine.id)}
           className="text-xs font-medium text-teal-600 hover:text-teal-700 flex items-center space-x-1 hover:bg-teal-50 px-2 py-1 rounded-md transition-colors"
         >
           <RefreshCw className="w-3 h-3" />
           <span>立即补充</span>
         </button>
      </div>
    </div>
  );
};

export default MedicineCard;
