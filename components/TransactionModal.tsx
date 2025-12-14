import React, { useState } from 'react';
import { BloodType, TransactionType } from '../types';
import { X, Save } from 'lucide-react';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { type: TransactionType; bloodType: BloodType; quantity: number; notes: string; recipientOrDonor: string }) => void;
}

const bloodTypes: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const TransactionModal: React.FC<TransactionModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [type, setType] = useState<TransactionType>(TransactionType.IN);
  const [bloodType, setBloodType] = useState<BloodType>('O+');
  const [quantity, setQuantity] = useState<number>(450);
  const [recipientOrDonor, setRecipientOrDonor] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ type, bloodType, quantity, notes, recipientOrDonor });
    // Reset form
    setQuantity(450);
    setRecipientOrDonor('');
    setNotes('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800">Nova Transação</h2>
          <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Transaction Type Toggle */}
          <div className="flex p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setType(TransactionType.IN)}
              className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${
                type === TransactionType.IN 
                  ? 'bg-white text-emerald-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Entrada (Doação)
            </button>
            <button
              type="button"
              onClick={() => setType(TransactionType.OUT)}
              className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${
                type === TransactionType.OUT
                  ? 'bg-white text-red-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Saída (Uso)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Tipo Sanguíneo</label>
              <select 
                value={bloodType}
                onChange={(e) => setBloodType(e.target.value as BloodType)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
              >
                {bloodTypes.map(bt => <option key={bt} value={bt}>{bt}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Quantidade (ml)</label>
              <input 
                type="number" 
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
              {type === TransactionType.IN ? 'Doador' : 'Paciente / Destino'}
            </label>
            <input 
              type="text" 
              required
              value={recipientOrDonor}
              onChange={(e) => setRecipientOrDonor(e.target.value)}
              placeholder={type === TransactionType.IN ? 'Nome do doador' : 'Hospital ou Paciente'}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Observações</label>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all h-20 resize-none"
              placeholder="Notas adicionais..."
            />
          </div>

          <button 
            type="submit"
            className={`w-full py-3 rounded-xl font-bold text-white shadow-lg shadow-red-200 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 ${
              type === TransactionType.IN ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600'
            }`}
          >
            <Save className="w-5 h-5" />
            Confirmar {type === TransactionType.IN ? 'Entrada' : 'Saída'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;