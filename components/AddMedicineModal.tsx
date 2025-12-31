import React, { useState, useRef } from 'react';
import { Medicine, UnitType } from '../types';
import { Camera, Upload, X, Loader2, Sparkles } from 'lucide-react';
import { analyzeMedicineImage } from '../services/geminiService';

interface AddMedicineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (medicine: Medicine) => void;
}

const AddMedicineModal: React.FC<AddMedicineModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [formData, setFormData] = useState<Partial<Medicine>>({
    name: '',
    totalStock: 30,
    unit: UnitType.TABLET,
    dosagePerDay: 1,
    thresholdDays: 7,
    expiryDate: '2025-01-01'
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIsAnalyzing(true);
      try {
        const file = e.target.files[0];
        const result = await analyzeMedicineImage(file);
        
        setFormData(prev => ({
          ...prev,
          name: result.name || prev.name,
          totalStock: result.totalStock || prev.totalStock,
          unit: (result.unit as UnitType) || prev.unit,
          expiryDate: result.expiryDate || prev.expiryDate,
          dosagePerDay: result.dosagePerDay || prev.dosagePerDay,
          imageUrl: URL.createObjectURL(file)
        }));
      } catch (error) {
        alert("识别失败，请手动输入");
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    const newMedicine: Medicine = {
      id: Date.now().toString(),
      name: formData.name,
      totalStock: formData.totalStock || 0,
      unit: formData.unit || UnitType.TABLET,
      dosagePerDay: formData.dosagePerDay || 1,
      expiryDate: formData.expiryDate || new Date().toISOString().split('T')[0],
      thresholdDays: formData.thresholdDays || 7,
      isPrescription: false, // Default
      chemicalName: '',
      imageUrl: formData.imageUrl || `https://picsum.photos/200/200?random=${Date.now()}`
    };

    onAdd(newMedicine);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-fade-in-up">
        <div className="bg-teal-600 p-4 flex justify-between items-center text-white">
          <h2 className="text-lg font-bold flex items-center">
            <Sparkles className="w-5 h-5 mr-2" />
            添加药品
          </h2>
          <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6">
          {/* AI Scan Section */}
          <div className="mb-6 bg-teal-50 border border-teal-100 rounded-xl p-4 text-center">
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleFileChange}
            />
            {isAnalyzing ? (
              <div className="flex flex-col items-center py-2 text-teal-700">
                <Loader2 className="w-8 h-8 animate-spin mb-2" />
                <span className="text-sm font-medium">Gemini 正在识别药盒...</span>
              </div>
            ) : (
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3 bg-white border border-teal-200 text-teal-700 rounded-lg shadow-sm hover:shadow-md hover:border-teal-300 transition-all flex flex-col items-center justify-center group"
              >
                <Camera className="w-6 h-6 mb-1 text-teal-500 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium">拍照/上传药盒 (AI 自动录入)</span>
              </button>
            )}
            <p className="text-[10px] text-teal-600/70 mt-2">支持识别：药名、规格、效期 (Demo Mode)</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">药品名称</label>
              <input 
                type="text" 
                required
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="例如: 诺氟沙星胶囊"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">当前库存</label>
                <input 
                  type="number" 
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  value={formData.totalStock}
                  onChange={e => setFormData({...formData, totalStock: Number(e.target.value)})}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">单位</label>
                <select 
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  value={formData.unit}
                  onChange={e => setFormData({...formData, unit: e.target.value as UnitType})}
                >
                  {Object.values(UnitType).map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">每日剂量</label>
                <input 
                  type="number" 
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  value={formData.dosagePerDay}
                  onChange={e => setFormData({...formData, dosagePerDay: Number(e.target.value)})}
                />
              </div>
               <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">有效期</label>
                <input 
                  type="date" 
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  value={formData.expiryDate}
                  onChange={e => setFormData({...formData, expiryDate: e.target.value})}
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-lg shadow-teal-500/30 transition-all mt-4"
            >
              确认添加
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddMedicineModal;
