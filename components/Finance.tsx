import React, { useState } from 'react';
import { Plus, ArrowDownCircle, ArrowUpCircle, Filter, X, CheckCircle2, Clock, Wallet, Calendar, FileText, Lock, Crown } from 'lucide-react';
import { Transaction, Work } from '../types';

interface FinanceProps {
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  works: Work[];
  isPro?: boolean;
  onUpgrade?: () => void;
}

const Finance: React.FC<FinanceProps> = ({ transactions, setTransactions, works, isPro = false, onUpgrade }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'income' | 'expense' | 'pending'>('all');

  const [newTrans, setNewTrans] = useState<Partial<Transaction>>({
    type: 'expense',
    description: '',
    amount: 0,
    category: 'Material',
    date: new Date().toISOString().split('T')[0],
    status: 'paid'
  });

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const transaction: Transaction = {
      id: Date.now().toString(),
      type: newTrans.type as 'income' | 'expense',
      description: newTrans.description || 'Sem descrição',
      amount: newTrans.amount || 0,
      date: newTrans.date || new Date().toISOString().split('T')[0],
      category: newTrans.category || 'Outros',
      workId: newTrans.workId,
      status: newTrans.status as 'paid' | 'pending'
    };
    setTransactions([transaction, ...transactions]);
    setIsModalOpen(false);
    // Reset form
    setNewTrans({
      type: 'expense',
      description: '',
      amount: 0,
      category: 'Material',
      date: new Date().toISOString().split('T')[0],
      status: 'paid'
    });
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    const numberValue = Number(value) / 100;
    setNewTrans({ ...newTrans, amount: numberValue });
  };

  const toggleStatus = (id: string) => {
    if (!isPro && onUpgrade) {
       // Se tentar mudar status e não for PRO, manda pro upgrade
       onUpgrade();
       return;
    }
    setTransactions(transactions.map(t => {
      if (t.id === id) {
        return { ...t, status: t.status === 'paid' ? 'pending' : 'paid' };
      }
      return t;
    }));
  };

  const handleFilterChange = (newFilter: 'all' | 'income' | 'expense' | 'pending') => {
    if (newFilter === 'pending' && !isPro && onUpgrade) {
      onUpgrade();
      return;
    }
    setFilter(newFilter);
  };

  const filteredTransactions = transactions.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'pending') return t.status === 'pending';
    return t.type === filter;
  });

  return (
    <div className="space-y-6 pb-20 md:pb-0 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-white">📒 Livro Caixa</h2>
        <div className="flex gap-2 w-full sm:w-auto">
          {/* Export Button (Pro Feature) */}
          <button 
            onClick={!isPro && onUpgrade ? onUpgrade : undefined}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors shadow-lg text-sm border ${isPro ? 'bg-slate-800 text-white border-slate-700 hover:bg-slate-700' : 'bg-slate-900 text-slate-500 border-slate-800 opacity-75 cursor-not-allowed'}`}
          >
            {isPro ? <FileText className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span className="hidden sm:inline">Exportar</span> PDF
          </button>

           <button 
            onClick={() => {
              setNewTrans({...newTrans, type: 'income', status: 'paid'});
              setIsModalOpen(true);
            }}
            className="flex-1 sm:flex-none bg-green-600 text-white px-4 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-green-500 transition-colors shadow-lg shadow-green-900/20 text-sm"
          >
            <Plus className="w-4 h-4" /> Receber
          </button>
          <button 
            onClick={() => {
              setNewTrans({...newTrans, type: 'expense', status: 'paid'});
              setIsModalOpen(true);
            }}
            className="flex-1 sm:flex-none bg-red-600 text-white px-4 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-red-500 transition-colors shadow-lg shadow-red-900/20 text-sm"
          >
            <Plus className="w-4 h-4" /> Pagar
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <button 
          onClick={() => handleFilterChange('all')}
          className={`px-4 py-2 text-sm font-medium rounded-full transition-colors whitespace-nowrap ${filter === 'all' ? 'bg-slate-700 text-white border-transparent' : 'bg-slate-900 text-slate-400 border border-slate-800'}`}
        >
          📋 Tudo
        </button>
        <button 
          onClick={() => handleFilterChange('income')}
          className={`px-4 py-2 text-sm font-medium rounded-full transition-colors whitespace-nowrap ${filter === 'income' ? 'bg-green-600 text-white border-transparent' : 'bg-slate-900 text-slate-400 border border-slate-800'}`}
        >
          💰 Entradas
        </button>
        <button 
          onClick={() => handleFilterChange('expense')}
          className={`px-4 py-2 text-sm font-medium rounded-full transition-colors whitespace-nowrap ${filter === 'expense' ? 'bg-red-600 text-white border-transparent' : 'bg-slate-900 text-slate-400 border border-slate-800'}`}
        >
          💸 Saídas
        </button>
        
        {/* PRO Filter */}
        <button 
          onClick={() => handleFilterChange('pending')}
          className={`px-4 py-2 text-sm font-medium rounded-full transition-colors whitespace-nowrap flex items-center gap-2 ${
            filter === 'pending' 
            ? 'bg-orange-500 text-white border-transparent' 
            : !isPro 
              ? 'bg-slate-900 text-slate-500 border border-slate-800/50' 
              : 'bg-slate-900 text-slate-400 border border-slate-800'
          }`}
        >
          {!isPro && <Lock className="w-3 h-3" />}
          ⏳ Pendentes/Fiado
        </button>
      </div>

      {/* Transactions List */}
      <div className="bg-slate-900 rounded-xl shadow-sm border border-slate-800 overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center text-slate-500">
            <Wallet className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-lg font-medium">Nenhuma conta encontrada</p>
            <p className="text-sm">Toque nos botões acima para adicionar.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {filteredTransactions.map(t => (
              <div key={t.id} className="p-4 flex items-center justify-between hover:bg-slate-800/50 transition-colors group">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-full ${t.type === 'income' ? 'bg-green-500/10' : 'bg-red-500/10'} relative`}>
                    {t.type === 'income' ? (
                      <ArrowUpCircle className="w-6 h-6 text-green-500" />
                    ) : (
                      <ArrowDownCircle className="w-6 h-6 text-red-500" />
                    )}
                    {t.status === 'pending' && (
                       <div className="absolute -top-1 -right-1 bg-orange-500 rounded-full p-0.5 border-2 border-slate-900 animate-pulse">
                         <Clock className="w-3 h-3 text-white" />
                       </div>
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm md:text-base">{t.description}</div>
                    <div className="text-xs text-slate-400 flex gap-2 flex-wrap mt-0.5">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3"/> {new Date(t.date).toLocaleDateString('pt-BR')}</span>
                      <span>•</span>
                      <span className="capitalize">{t.category}</span>
                      {t.workId && (
                        <>
                          <span className="hidden sm:inline">•</span>
                          <span className="text-blue-400 hidden sm:inline font-medium">🏗️ {works.find(w => w.id === t.workId)?.name}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col items-end gap-1">
                  <div className={`font-bold ${t.type === 'income' ? 'text-green-400' : 'text-red-400'} text-base md:text-lg`}>
                    {t.type === 'income' ? '+' : '-'} {t.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </div>
                  
                  {/* Status Toggle Button */}
                  <button 
                    onClick={() => toggleStatus(t.id)}
                    className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 font-bold transition-all ${
                      t.status === 'paid' 
                        ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20' 
                        : 'bg-orange-500/10 text-orange-400 hover:bg-orange-500/20 border border-orange-500/20'
                    }`}
                  >
                    {t.status === 'paid' ? (
                      <><CheckCircle2 className="w-3 h-3" /> PAGO</>
                    ) : (
                      <><Clock className="w-3 h-3" /> PENDENTE</>
                    )}
                    {!isPro && t.status === 'paid' && <Lock className="w-2.5 h-2.5 ml-1 opacity-50" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 animate-fade-in-up">
            <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
              <h3 className={`text-xl font-bold flex items-center gap-2 ${newTrans.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                {newTrans.type === 'income' ? <ArrowUpCircle /> : <ArrowDownCircle />}
                {newTrans.type === 'income' ? 'Receber Dinheiro' : 'Registrar Gasto'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white bg-slate-800 p-2 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddTransaction} className="space-y-4">
               <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">📝 Descrição</label>
                <input 
                  required
                  type="text" 
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none transition-all placeholder:text-slate-500 text-white"
                  placeholder={newTrans.type === 'income' ? "Ex: Adiantamento Dona Maria" : "Ex: 5 Sacos Cimento"}
                  value={newTrans.description}
                  onChange={e => setNewTrans({...newTrans, description: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1">💵 Valor</label>
                  <input 
                    required
                    type="text" 
                    className={`w-full p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none font-bold text-lg ${newTrans.type === 'income' ? 'text-green-400' : 'text-red-400'}`}
                    placeholder="R$ 0,00"
                    value={newTrans.amount ? newTrans.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : ''}
                    onChange={handleAmountChange}
                  />
                </div>
                <div>
                   <label className="block text-sm font-semibold text-slate-300 mb-1">📅 Data</label>
                  <input 
                    required
                    type="date" 
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-white appearance-none"
                    value={newTrans.date}
                    onChange={e => setNewTrans({...newTrans, date: e.target.value})}
                    style={{ colorScheme: 'dark' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1">🏷️ Tipo</label>
                  <select 
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-white"
                    value={newTrans.category}
                    onChange={e => setNewTrans({...newTrans, category: e.target.value})}
                  >
                    {newTrans.type === 'expense' ? (
                      <>
                        <option value="Material">🧱 Material</option>
                        <option value="Ajudante">👷 Ajudante/Diária</option>
                        <option value="Transporte">⛽ Transporte</option>
                        <option value="Alimentação">🍱 Alimentação</option>
                        <option value="Ferramentas">🔨 Ferramentas</option>
                        <option value="Outros">📦 Outros</option>
                      </>
                    ) : (
                      <>
                         <option value="Mão de Obra">👷 Mão de Obra</option>
                         <option value="Adiantamento">💵 Adiantamento</option>
                         <option value="Empreitada">🤝 Empreitada</option>
                         <option value="Diária">🗓️ Diária</option>
                         <option value="Outros">📦 Outros</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1 flex items-center gap-1">
                    📌 Situação {!isPro && <Crown className="w-3 h-3 text-amber-500" />}
                  </label>
                  <select 
                    className={`w-full p-3 border rounded-xl focus:ring-2 focus:ring-amber-500 outline-none ${
                      !isPro && newTrans.status === 'paid'
                      ? 'bg-slate-800 border-slate-700 text-white'
                      : 'bg-slate-800 border-slate-700 text-white'
                    }`}
                    value={newTrans.status}
                    onChange={e => {
                      if (!isPro && e.target.value === 'pending' && onUpgrade) {
                        onUpgrade();
                        return;
                      }
                      setNewTrans({...newTrans, status: e.target.value as 'paid' | 'pending' })
                    }}
                  >
                    <option value="paid">✅ Já Recebi/Paguei</option>
                    <option value="pending">⏳ Vou Receber/Pagar {isPro ? '' : '(PRO)'}</option>
                  </select>
                </div>
              </div>

               <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">🏗️ Vincular a Obra (Opcional)</label>
                <select 
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-white"
                  value={newTrans.workId || ''}
                  onChange={e => setNewTrans({...newTrans, workId: e.target.value})}
                >
                  <option value="">🏠 Nenhuma Obra (Gasto Geral)</option>
                  {works.map(w => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>

              <button 
                type="submit" 
                className={`w-full py-4 rounded-xl font-bold text-slate-900 transition-colors mt-2 text-lg shadow-lg ${newTrans.type === 'income' ? 'bg-green-500 hover:bg-green-400 shadow-green-500/20' : 'bg-red-500 hover:bg-red-400 shadow-red-500/20'}`}
              >
                Confirmar
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Finance;