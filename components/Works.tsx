import React, { useState } from 'react';
import { Plus, Search, MapPin, Calendar, MoreVertical, X, Calculator, HardHat, User, Wallet, DollarSign, Trash2, CheckCircle, Edit, TrendingUp, AlertCircle, Coins } from 'lucide-react';
import { Work, Transaction } from '../types';

interface WorksProps {
  works: Work[];
  setWorks: React.Dispatch<React.SetStateAction<Work[]>>;
  transactions: Transaction[]; // Nova prop para calcular detalhes financeiros
}

const Works: React.FC<WorksProps> = ({ works, setWorks, transactions }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // States for Manage/Details Modals
  const [selectedWork, setSelectedWork] = useState<Work | null>(null);
  const [viewMode, setViewMode] = useState<'details' | 'edit' | null>(null);

  // New Work State
  const [newWork, setNewWork] = useState<Partial<Work>>({
    name: '',
    clientName: '',
    budget: 0,
    downPayment: 0,
    startDate: '',
    status: 'active',
    totalInstallments: 1
  });

  const handleAddWork = (e: React.FormEvent) => {
    e.preventDefault();
    const work: Work = {
      id: Date.now().toString(),
      name: newWork.name || 'Nova Obra',
      clientName: newWork.clientName || 'Cliente',
      budget: newWork.budget || 0,
      downPayment: newWork.downPayment || 0,
      startDate: newWork.startDate || new Date().toISOString().split('T')[0],
      status: 'active',
      progress: 0,
      totalInstallments: newWork.totalInstallments || 1
    };
    setWorks([work, ...works]);
    setIsModalOpen(false);
    setNewWork({ name: '', clientName: '', budget: 0, downPayment: 0, startDate: '', totalInstallments: 1 });
  };

  const handleUpdateWork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWork) return;

    setWorks(works.map(w => w.id === selectedWork.id ? selectedWork : w));
    setViewMode(null);
    setSelectedWork(null);
  };

  const handleDeleteWork = () => {
    if (!selectedWork) return;
    if (window.confirm('Tem certeza que deseja excluir esta obra?')) {
      setWorks(works.filter(w => w.id !== selectedWork.id));
      setViewMode(null);
      setSelectedWork(null);
    }
  };

  const handleMoneyInput = (val: string, field: 'budget' | 'downPayment', isEditing = false) => {
    const numericValue = parseInt(val.replace(/\D/g, '')) || 0;
    const finalValue = numericValue / 100;

    if (isEditing && selectedWork) {
      setSelectedWork({ ...selectedWork, [field]: finalValue });
    } else {
      setNewWork({ ...newWork, [field]: finalValue });
    }
  };

  // Calculate financials for a specific work
  const getWorkFinancials = (workId: string) => {
    const workTransactions = transactions.filter(t => t.workId === workId);
    const income = workTransactions.filter(t => t.type === 'income' && t.status === 'paid').reduce((acc, t) => acc + t.amount, 0);
    const expenses = workTransactions.filter(t => t.type === 'expense' && t.status === 'paid').reduce((acc, t) => acc + t.amount, 0);
    const pending = workTransactions.filter(t => t.type === 'income' && t.status === 'pending').reduce((acc, t) => acc + t.amount, 0);
    
    return { income, expenses, pending, profit: income - expenses };
  };

  const filteredWorks = works.filter(w => 
    w.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    w.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Helper calculation for New Work Preview
  const calculateInstallments = (budget: number, downPayment: number, installments: number) => {
    const remaining = Math.max(0, budget - downPayment);
    if (installments <= 0) return 0;
    return remaining / installments;
  };

  const newWorkInstallmentValue = calculateInstallments(newWork.budget || 0, newWork.downPayment || 0, newWork.totalInstallments || 1);

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-white">🧱 Minhas Obras</h2>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-amber-500 text-slate-900 px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-5 h-5" /> Nova Obra
        </button>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <Search className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
        <input 
          type="text" 
          placeholder="🔎 Buscar obra ou cliente..." 
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Works List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredWorks.map(work => (
          <div key={work.id} className="bg-slate-900 rounded-xl shadow-sm border border-slate-800 overflow-hidden hover:border-amber-500/30 transition-all">
            <div className="p-5">
              <div className="flex justify-between items-start mb-4">
                <div className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider
                  ${work.status === 'active' ? 'bg-amber-500/10 text-amber-400' : 
                    work.status === 'completed' ? 'bg-green-500/10 text-green-400' : 'bg-slate-700 text-slate-400'}`}>
                  {work.status === 'active' ? '🏗️ Em Andamento' : work.status === 'completed' ? '✅ Concluída' : '⏳ Pendente'}
                </div>
                <button 
                  onClick={() => { setSelectedWork(work); setViewMode('edit'); }}
                  className="text-slate-500 hover:text-slate-300"
                >
                  <Edit className="w-4 h-4" />
                </button>
              </div>
              
              <h3 className="font-bold text-lg text-white mb-1">{work.name}</h3>
              <p className="text-slate-400 text-sm mb-4 flex items-center gap-1"><User className="w-3 h-3"/> {work.clientName}</p>
              
              <div className="space-y-2 text-sm text-slate-400 mb-6">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <span>Início: {new Date(work.startDate).toLocaleDateString('pt-BR')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="font-semibold text-slate-300 flex items-center gap-1">💰 Orçamento:</div>
                  <span className="font-bold text-green-400 bg-green-500/10 px-2 py-0.5 rounded">
                    {work.budget.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </span>
                </div>
                
                {/* Visualização de Entrada e Parcelas no Card */}
                {work.downPayment && work.downPayment > 0 ? (
                  <div className="flex items-center gap-2 text-amber-300 text-xs">
                    <Coins className="w-3 h-3" />
                    <span>Entrada: {work.downPayment.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                  </div>
                ) : null}

                {work.totalInstallments && work.totalInstallments > 1 && (
                  <div className="flex items-center gap-2 text-blue-400 bg-blue-500/10 px-2 py-1 rounded-md text-xs w-fit">
                    <Calculator className="w-3 h-3" />
                    <span>
                      {work.totalInstallments}x de {calculateInstallments(work.budget, work.downPayment || 0, work.totalInstallments).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                  </div>
                )}
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-800 rounded-full h-2.5 mb-1">
                <div 
                  className={`h-2.5 rounded-full ${work.status === 'completed' ? 'bg-green-500' : 'bg-amber-500'}`} 
                  style={{ width: `${work.progress}%` }}
                ></div>
              </div>
              <div className="text-right text-xs text-slate-500 font-medium">{work.progress}% Completo</div>
            </div>
            
            <div className="bg-slate-950/50 px-5 py-3 border-t border-slate-800 flex justify-between items-center">
              <button 
                onClick={() => { setSelectedWork(work); setViewMode('details'); }}
                className="text-slate-400 font-medium text-sm hover:text-white flex items-center gap-1"
              >
                <Search className="w-4 h-4" /> Detalhes
              </button>
              <button 
                onClick={() => { setSelectedWork(work); setViewMode('edit'); }}
                className="text-amber-500 font-medium text-sm hover:text-amber-400 flex items-center gap-1"
              >
                <Edit className="w-4 h-4" /> Gerenciar
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* CREATE WORK MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 animate-fade-in-up max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <div className="bg-amber-500/20 p-2 rounded-lg">
                  <HardHat className="w-6 h-6 text-amber-500" />
                </div>
                <h3 className="text-xl font-bold text-white">Nova Obra</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white bg-slate-800 p-2 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddWork} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">🏗️ Nome da Obra</label>
                <input 
                  required
                  type="text" 
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-white placeholder:text-slate-500"
                  placeholder="Ex: Reforma Banheiro Apto 101"
                  value={newWork.name}
                  onChange={e => setNewWork({...newWork, name: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">👤 Nome do Cliente</label>
                <input 
                  required
                  type="text" 
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-white placeholder:text-slate-500"
                  placeholder="Ex: Sr. Antonio"
                  value={newWork.clientName}
                  onChange={e => setNewWork({...newWork, clientName: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">💰 Orçamento Total</label>
                <input 
                  required
                  type="text" 
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none font-bold text-green-400 text-lg"
                  placeholder="R$ 0,00"
                  value={newWork.budget ? newWork.budget.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : ''}
                  onChange={(e) => handleMoneyInput(e.target.value, 'budget')}
                />
              </div>

              {/* SEÇÃO DE ENTRADA */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="flex justify-between items-center mb-3">
                  <label className="text-sm font-semibold text-slate-300">Tem Entrada (Sinal)?</label>
                  <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                    <button
                      type="button"
                      onClick={() => setNewWork({ ...newWork, downPayment: 0 })}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${!newWork.downPayment ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      Não
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewWork({ ...newWork, downPayment: 1 })} // Seta 1 centavo pra ativar o campo, ou mantém o valor se já houver
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${newWork.downPayment ? 'bg-amber-500 text-slate-900' : 'text-slate-400 hover:text-white'}`}
                    >
                      Sim
                    </button>
                  </div>
                </div>

                {(newWork.downPayment !== undefined && newWork.downPayment !== 0) && (
                  <div className="animate-fade-in">
                    <label className="block text-xs text-slate-500 mb-1">Valor da Entrada</label>
                    <input 
                      type="text" 
                      className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none text-white font-semibold"
                      placeholder="R$ 0,00"
                      value={newWork.downPayment.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      onChange={(e) => handleMoneyInput(e.target.value, 'downPayment')}
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">📅 Parcelamento (Restante)</label>
                <select
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-white"
                  value={newWork.totalInstallments}
                  onChange={e => setNewWork({...newWork, totalInstallments: parseInt(e.target.value)})}
                >
                  <option value="1">À Vista (1x)</option>
                  <option value="2">2x Parcelas</option>
                  <option value="3">3x Parcelas</option>
                  <option value="4">4x Parcelas</option>
                  <option value="5">5x Parcelas</option>
                  <option value="6">6x Parcelas</option>
                  <option value="10">10x Parcelas</option>
                  <option value="12">12x Parcelas</option>
                </select>
              </div>

              {/* Installment Preview */}
              {(newWork.budget || 0) > 0 && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 text-sm text-blue-300 animate-fade-in space-y-1">
                  {(newWork.downPayment || 0) > 0 && (
                     <div className="flex justify-between border-b border-blue-500/20 pb-1 mb-1">
                       <span>Entrada:</span>
                       <span className="font-bold">{newWork.downPayment?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                     </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span>
                      {(newWork.totalInstallments || 1) > 1 ? `Restante em ${newWork.totalInstallments}x:` : 'Valor Restante:'}
                    </span>
                    <span className="font-bold text-lg text-blue-400">
                      {newWorkInstallmentValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">🗓️ Data de Início</label>
                <input 
                  required
                  type="date" 
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-white appearance-none"
                  value={newWork.startDate}
                  onChange={e => setNewWork({...newWork, startDate: e.target.value})}
                  style={{ colorScheme: 'dark' }}
                />
              </div>

              <button 
                type="submit" 
                className="w-full bg-amber-500 text-slate-900 py-4 rounded-xl font-bold hover:bg-amber-400 transition-colors mt-2 text-lg shadow-lg shadow-amber-500/20"
              >
                Cadastrar Obra
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT / MANAGE MODAL */}
      {viewMode === 'edit' && selectedWork && (
         <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 animate-fade-in-up max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Edit className="w-5 h-5 text-amber-500" /> Gerenciar Obra
              </h3>
              <button onClick={() => setViewMode(null)} className="text-slate-400 hover:text-white bg-slate-800 p-2 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleUpdateWork} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">Nome da Obra</label>
                <input 
                  type="text" 
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  value={selectedWork.name}
                  onChange={e => setSelectedWork({...selectedWork, name: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">Status</label>
                <select 
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  value={selectedWork.status}
                  onChange={e => {
                    const status = e.target.value as 'active' | 'completed' | 'pending';
                    setSelectedWork({
                      ...selectedWork, 
                      status,
                      progress: status === 'completed' ? 100 : selectedWork.progress
                    });
                  }}
                >
                  <option value="active">🏗️ Em Andamento</option>
                  <option value="pending">⏳ Pendente (Orçamento)</option>
                  <option value="completed">✅ Concluída</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">Progresso: {selectedWork.progress}%</label>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  value={selectedWork.progress}
                  onChange={e => setSelectedWork({...selectedWork, progress: parseInt(e.target.value)})}
                />
              </div>

               <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1">Valor Total</label>
                  <input 
                    type="text" 
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-green-400 font-bold"
                    value={selectedWork.budget.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    onChange={(e) => handleMoneyInput(e.target.value, 'budget', true)}
                  />
               </div>

                {/* EDITAR ENTRADA */}
               <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                 <div className="flex justify-between items-center mb-3">
                    <label className="text-sm font-semibold text-slate-300">Teve Entrada?</label>
                    <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                      <button
                        type="button"
                        onClick={() => setSelectedWork({ ...selectedWork, downPayment: 0 })}
                        className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${!selectedWork.downPayment ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}
                      >
                        Não
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedWork({ ...selectedWork, downPayment: selectedWork.downPayment || 1 })}
                        className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${selectedWork.downPayment ? 'bg-amber-500 text-slate-900' : 'text-slate-400 hover:text-white'}`}
                      >
                        Sim
                      </button>
                    </div>
                 </div>
                 
                 {(selectedWork.downPayment !== undefined && selectedWork.downPayment > 0) && (
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Valor Entrada</label>
                      <input 
                        type="text" 
                        className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none text-white font-semibold"
                        value={selectedWork.downPayment.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        onChange={(e) => handleMoneyInput(e.target.value, 'downPayment', true)}
                      />
                    </div>
                 )}
               </div>

               <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1">Parcelas (Restante)</label>
                  <select
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                    value={selectedWork.totalInstallments || 1}
                    onChange={e => setSelectedWork({...selectedWork, totalInstallments: parseInt(e.target.value)})}
                  >
                    <option value="1">À Vista (1x)</option>
                    <option value="2">2x Parcelas</option>
                    <option value="3">3x Parcelas</option>
                    <option value="4">4x Parcelas</option>
                    <option value="5">5x Parcelas</option>
                    <option value="6">6x Parcelas</option>
                    <option value="10">10x Parcelas</option>
                    <option value="12">12x Parcelas</option>
                  </select>
                </div>

              {/* Installment Preview for Edit */}
              {(selectedWork.budget > 0) && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 flex flex-col items-center justify-center gap-1 text-sm text-blue-300 animate-fade-in -mt-2">
                   {(selectedWork.downPayment || 0) > 0 && (
                     <div className="text-xs text-slate-400 w-full flex justify-between px-2">
                        <span>Entrada:</span>
                        <span>{selectedWork.downPayment?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                     </div>
                   )}
                  <div className="flex items-center gap-2">
                    <Calculator className="w-3 h-3" />
                    <span>
                      Restante: {selectedWork.totalInstallments}x de <span className="font-bold text-blue-400">{calculateInstallments(selectedWork.budget, selectedWork.downPayment || 0, selectedWork.totalInstallments || 1).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                    </span>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">Data Início</label>
                <input 
                  type="date" 
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white appearance-none"
                  value={selectedWork.startDate}
                  onChange={e => setSelectedWork({...selectedWork, startDate: e.target.value})}
                  style={{ colorScheme: 'dark' }}
                />
              </div>

              <div className="flex gap-3 pt-2">
                 <button 
                  type="button"
                  onClick={handleDeleteWork}
                  className="flex-1 bg-red-500/10 text-red-500 border border-red-500/20 py-3 rounded-xl font-bold hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-5 h-5" /> Excluir
                </button>
                <button 
                  type="submit" 
                  className="flex-[2] bg-amber-500 text-slate-900 py-3 rounded-xl font-bold hover:bg-amber-400 transition-colors flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" /> Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAILS / FINANCIAL SUMMARY MODAL */}
      {viewMode === 'details' && selectedWork && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 animate-fade-in-up">
            <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-xl font-bold text-white">{selectedWork.name}</h3>
                <p className="text-sm text-slate-400">{selectedWork.clientName}</p>
              </div>
              <button onClick={() => setViewMode(null)} className="text-slate-400 hover:text-white bg-slate-800 p-2 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stats */}
            {(() => {
              const stats = getWorkFinancials(selectedWork.id);
              return (
                <div className="space-y-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <p className="text-sm text-slate-400 mb-1">Orçamento Combinado</p>
                    <div className="text-2xl font-bold text-white flex items-center gap-2">
                      <Wallet className="w-5 h-5 text-amber-500" />
                      {selectedWork.budget.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <p className="text-sm text-slate-400 mb-1">Gastos (Material)</p>
                      <div className="text-lg font-bold text-red-400">
                        {stats.expenses.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </div>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <p className="text-sm text-slate-400 mb-1">Recebido</p>
                      <div className="text-lg font-bold text-green-400">
                        {stats.income.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                    <div className="flex justify-between items-center mb-2">
                      <p className="font-semibold text-slate-200">Lucro Atual (No Bolso)</p>
                      <TrendingUp className={`w-5 h-5 ${stats.profit >= 0 ? 'text-green-500' : 'text-red-500'}`} />
                    </div>
                    <div className={`text-3xl font-bold ${stats.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {stats.profit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </div>
                    {stats.pending > 0 && (
                      <div className="mt-2 text-xs text-blue-300 flex items-center gap-1 bg-blue-500/10 p-1.5 rounded">
                        <AlertCircle className="w-3 h-3" /> Falta receber: {stats.pending.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={() => setViewMode('edit')}
                    className="w-full bg-slate-800 text-white py-3 rounded-xl font-medium hover:bg-slate-700 transition-colors"
                  >
                    Editar Informações
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

export default Works;