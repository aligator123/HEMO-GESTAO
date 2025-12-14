import React, { useState } from 'react';
import { X, Copy, Loader2, Megaphone, Check } from 'lucide-react';

interface DonationDraftModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  draft: string;
}

const DonationDraftModal: React.FC<DonationDraftModalProps> = ({ isOpen, onClose, isLoading, draft }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(draft);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-indigo-50">
          <h2 className="text-lg font-bold text-indigo-900 flex items-center gap-2">
            <Megaphone className="w-5 h-5" />
            Campanha de Doação
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-indigo-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-indigo-500" />
          </button>
        </div>
        
        <div className="p-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              <div className="relative">
                <div className="w-12 h-12 rounded-full border-4 border-indigo-100 border-t-indigo-500 animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Megaphone className="w-4 h-4 text-indigo-500" />
                </div>
              </div>
              <p className="text-slate-500 font-medium text-sm animate-pulse">Criando mensagem com IA...</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rascunho Sugerido (SMS/Email)</label>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-slate-700 font-medium leading-relaxed whitespace-pre-wrap">
                  {draft}
                </div>
              </div>
              
              <div className="flex gap-3">
                <button 
                  onClick={handleCopy}
                  className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
                    copied 
                      ? 'bg-emerald-500 text-white shadow-emerald-200' 
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200'
                  }`}
                >
                  {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  {copied ? 'Copiado!' : 'Copiar Texto'}
                </button>
                <button 
                  onClick={onClose}
                  className="px-6 py-3 rounded-xl font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  Fechar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DonationDraftModal;