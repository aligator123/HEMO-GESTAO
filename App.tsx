import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, ReferenceLine
} from 'recharts';
import { 
  LayoutDashboard, History, PlusCircle, Activity, Droplet, 
  Search, Filter, ChevronDown, ArrowUpRight, ArrowDownLeft, FileText,
  AlertCircle, Megaphone
} from 'lucide-react';
import { 
  InventoryState, INITIAL_INVENTORY, Transaction, TransactionType, 
  BloodType, SAFETY_THRESHOLD, CRITICAL_THRESHOLD, AppNotification 
} from './types';
import BloodCard from './components/BloodCard';
import TransactionModal from './components/TransactionModal';
import AIChat from './components/AIChat';
import DonationDraftModal from './components/DonationDraftModal';
import NotificationToast from './components/NotificationToast';
import { analyzeInventory, generateDonationDraft } from './services/geminiService';
import ReactMarkdown from 'react-markdown';

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>('dashboard');
  const [inventory, setInventory] = useState<InventoryState>(INITIAL_INVENTORY);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Notification State
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Donation Draft State
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const [donationDraft, setDonationDraft] = useState('');
  const [isDrafting, setIsDrafting] = useState(false);

  // Initialize some mock transactions
  useEffect(() => {
    const mockTransactions: Transaction[] = [
      { id: '1', type: TransactionType.IN, bloodType: 'A+', quantity: 450, date: new Date(Date.now() - 86400000).toISOString(), recipientOrDonor: 'João Silva', notes: 'Campanha de Verão' },
      { id: '2', type: TransactionType.OUT, bloodType: 'O-', quantity: 300, date: new Date(Date.now() - 43200000).toISOString(), recipientOrDonor: 'Hospital Santa Cruz', notes: 'Emergência UTI' },
      { id: '3', type: TransactionType.IN, bloodType: 'B+', quantity: 450, date: new Date().toISOString(), recipientOrDonor: 'Maria Santos', notes: 'Voluntário espontâneo' },
    ];
    setTransactions(mockTransactions);
  }, []);

  const addNotification = (type: 'success' | 'warning' | 'critical', title: string, message: string) => {
    const id = crypto.randomUUID();
    setNotifications(prev => [...prev, { id, type, title, message }]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleTransaction = (data: { type: TransactionType; bloodType: BloodType; quantity: number; notes: string; recipientOrDonor: string }) => {
    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: data.type,
      bloodType: data.bloodType,
      quantity: data.quantity,
      date: new Date().toISOString(),
      notes: data.notes,
      recipientOrDonor: data.recipientOrDonor
    };

    setTransactions(prev => [newTransaction, ...prev]);

    setInventory(prev => {
      const currentQty = prev[data.bloodType] || 0;
      const newQty = data.type === TransactionType.IN 
        ? currentQty + data.quantity 
        : Math.max(0, currentQty - data.quantity);
      
      // Notification Logic
      if (data.type === TransactionType.OUT) {
        // Check if we dropped below thresholds
        if (currentQty >= CRITICAL_THRESHOLD && newQty < CRITICAL_THRESHOLD) {
          addNotification('critical', 'Nível Crítico Atingido!', `O estoque de ${data.bloodType} caiu para nível crítico (${newQty}ml).`);
        } else if (currentQty >= SAFETY_THRESHOLD && newQty < SAFETY_THRESHOLD) {
           addNotification('warning', 'Atenção: Estoque Baixo', `O estoque de ${data.bloodType} caiu abaixo do nível de segurança.`);
        } else {
           addNotification('success', 'Saída Registrada', `${data.quantity}ml de ${data.bloodType} removidos.`);
        }
      } else {
        addNotification('success', 'Entrada Registrada', `${data.quantity}ml de ${data.bloodType} adicionados.`);
      }

      return { ...prev, [data.bloodType]: newQty };
    });
  };

  const runAnalysis = async () => {
    setIsAnalyzing(true);
    const result = await analyzeInventory(inventory, transactions);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const handleRequestDonation = async () => {
    setIsDonationModalOpen(true);
    setIsDrafting(true);
    setDonationDraft(''); // Reset previous draft
    const draft = await generateDonationDraft(inventory);
    setDonationDraft(draft);
    setIsDrafting(false);
  };

  // Prepare data for chart
  const chartData = useMemo(() => {
    return Object.keys(inventory).map(key => ({
      name: key,
      amount: inventory[key],
    }));
  }, [inventory]);

  const totalVolume = Object.values(inventory).reduce((acc, curr) => acc + curr, 0);
  const criticalCount = Object.values(inventory).filter(q => q < CRITICAL_THRESHOLD).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-900 relative">
      
      {/* Notification Container */}
      <div className="fixed top-20 right-6 z-50 flex flex-col items-end pointer-events-none">
        <div className="pointer-events-auto">
          {notifications.map(n => (
            <NotificationToast 
              key={n.id} 
              notification={n} 
              onClose={removeNotification} 
            />
          ))}
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex-shrink-0 md:h-screen sticky top-0 z-30">
        <div className="p-6 border-b border-slate-100 flex items-center gap-2">
          <div className="bg-red-600 p-2 rounded-lg">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">HemoGestão</h1>
            <p className="text-xs text-slate-400 font-medium">Controle Inteligente</p>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
              activeTab === 'dashboard' 
                ? 'bg-red-50 text-red-700 shadow-sm' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
              activeTab === 'history' 
                ? 'bg-red-50 text-red-700 shadow-sm' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <History className="w-5 h-5" />
            Histórico
          </button>
        </nav>

        <div className="absolute bottom-0 w-full p-4">
           <div className="bg-slate-900 rounded-xl p-4 text-white">
             <div className="flex items-center gap-2 mb-2">
               <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
               <span className="text-xs font-semibold text-slate-300">SYSTEM STATUS</span>
             </div>
             <p className="text-sm text-slate-400">Online & Syncing</p>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto max-h-screen">
        
        {/* Top Header */}
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-0">
          <h2 className="text-xl font-bold text-slate-800">
            {activeTab === 'dashboard' ? 'Visão Geral do Estoque' : 'Histórico de Movimentações'}
          </h2>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleRequestDonation}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-all shadow-lg shadow-indigo-200"
            >
              <Megaphone className="w-5 h-5" />
              <span className="hidden sm:inline">Solicitar Doação</span>
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-all shadow-lg shadow-slate-200"
            >
              <PlusCircle className="w-5 h-5" />
              <span className="hidden sm:inline">Nova Movimentação</span>
            </button>
          </div>
        </header>

        <div className="p-6 max-w-7xl mx-auto space-y-8">
          
          {activeTab === 'dashboard' && (
            <>
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                  <div className="p-4 bg-blue-50 text-blue-600 rounded-full">
                    <Droplet className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-400">Volume Total</p>
                    <h3 className="text-2xl font-bold text-slate-800">{(totalVolume / 1000).toFixed(1)} Litros</h3>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                  <div className={`p-4 rounded-full ${criticalCount > 0 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-400">Níveis Críticos</p>
                    <h3 className="text-2xl font-bold text-slate-800">{criticalCount} <span className="text-sm font-normal text-slate-400">tipos</span></h3>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 cursor-pointer hover:border-purple-200 transition-colors" onClick={runAnalysis}>
                  <div className="p-4 bg-purple-50 text-purple-600 rounded-full">
                    <Activity className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-400">Análise Inteligente</p>
                    <h3 className="text-base font-bold text-indigo-600 flex items-center gap-1">
                      {isAnalyzing ? 'Analisando...' : 'Gerar Relatório AI'}
                    </h3>
                  </div>
                </div>
              </div>

              {/* AI Analysis Result */}
              {aiAnalysis && (
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-6 relative overflow-hidden animate-in fade-in slide-in-from-top-4">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Activity className="w-32 h-32" />
                  </div>
                  <div className="flex items-start gap-4 relative z-10">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                      <FileText className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div className="flex-1 prose prose-sm prose-indigo max-w-none">
                      <ReactMarkdown>{aiAnalysis}</ReactMarkdown>
                    </div>
                    <button onClick={() => setAiAnalysis(null)} className="text-slate-400 hover:text-slate-600">
                      <ArrowDownLeft className="w-5 h-5 rotate-45" />
                    </button>
                  </div>
                </div>
              )}

              {/* Blood Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {Object.keys(inventory).map((type) => (
                  <BloodCard key={type} type={type} quantity={inventory[type]} />
                ))}
              </div>

              {/* Chart Section */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-6">Visão Gráfica do Estoque</h3>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                      <RechartsTooltip 
                        cursor={{fill: '#f1f5f9'}}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      />
                      <ReferenceLine y={SAFETY_THRESHOLD} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: 'Alerta', position: 'right', fill: '#f59e0b', fontSize: 12 }} />
                      <ReferenceLine y={CRITICAL_THRESHOLD} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Crítico', position: 'right', fill: '#ef4444', fontSize: 12 }} />
                      <Bar dataKey="amount" radius={[8, 8, 0, 0]} barSize={40}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.amount < CRITICAL_THRESHOLD ? '#ef4444' : entry.amount < SAFETY_THRESHOLD ? '#f59e0b' : '#10b981'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {activeTab === 'history' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
               <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Tipo</th>
                      <th className="px-6 py-4 font-semibold">Sangue</th>
                      <th className="px-6 py-4 font-semibold">Quantidade</th>
                      <th className="px-6 py-4 font-semibold">Data</th>
                      <th className="px-6 py-4 font-semibold">Origem/Destino</th>
                      <th className="px-6 py-4 font-semibold">Notas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                          Nenhuma transação registrada ainda.
                        </td>
                      </tr>
                    ) : (
                      transactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                              tx.type === TransactionType.IN 
                                ? 'bg-emerald-100 text-emerald-700' 
                                : 'bg-red-100 text-red-700'
                            }`}>
                              {tx.type === TransactionType.IN ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                              {tx.type === TransactionType.IN ? 'Entrada' : 'Saída'}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-medium text-slate-900">
                            <span className="inline-block w-8 h-8 rounded-full bg-slate-100 text-center leading-8 text-xs font-bold text-slate-600">
                              {tx.bloodType}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-medium text-slate-700">{tx.quantity} ml</td>
                          <td className="px-6 py-4 text-slate-500">
                            {new Date(tx.date).toLocaleDateString()} <span className="text-slate-300 text-xs">{new Date(tx.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          </td>
                          <td className="px-6 py-4 text-slate-600 font-medium">{tx.recipientOrDonor}</td>
                          <td className="px-6 py-4 text-slate-500 max-w-xs truncate" title={tx.notes}>{tx.notes}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      <TransactionModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleTransaction}
      />
      
      <DonationDraftModal
        isOpen={isDonationModalOpen}
        onClose={() => setIsDonationModalOpen(false)}
        isLoading={isDrafting}
        draft={donationDraft}
      />

      <AIChat inventory={inventory} />

    </div>
  );
}

export default App;