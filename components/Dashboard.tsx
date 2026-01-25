import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DollarSign, HardHat, TrendingDown, TrendingUp, AlertCircle, Clock, Crown, Star, ArrowUpRight, Lock, AlertTriangle, Hammer } from 'lucide-react';
import { Transaction, Work, DashboardStats } from '../types';

interface DashboardProps {
  transactions: Transaction[];
  works: Work[];
  userName: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
  onViewAllWorks?: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ transactions, works, userName, isPro = false, onUpgradeClick, onViewAllWorks }) => {
  // Calculate Stats
  const calculateStats = (): DashboardStats => {
    // Only paid transactions count for real cash flow
    const income = transactions.filter(t => t.type === 'income' && t.status === 'paid').reduce((acc, curr) => acc + curr.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense' && t.status === 'paid').reduce((acc, curr) => acc + curr.amount, 0);
    
    // Pending
    const pendingIncome = transactions.filter(t => t.type === 'income' && t.status === 'pending').reduce((acc, curr) => acc + curr.amount, 0);
    const pendingExpense = transactions.filter(t => t.type === 'expense' && t.status === 'pending').reduce((acc, curr) => acc + curr.amount, 0);

    return {
      totalRevenue: income,
      totalExpenses: expense,
      profit: income - expense,
      activeWorks: works.filter(w => w.status === 'active').length,
      pendingIncome,
      pendingExpense
    };
  };

  const stats = calculateStats();

  // Find alerts (Pending transactions)
  // Se não for pro, pegamos alertas fictícios ou reais, mas eles serão "borrados" ou bloqueados visualmente
  const alerts = transactions.filter(t => t.status === 'pending').sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(0, 3);

  // Lógica de Alertas Urgentes de OBRA
  const urgentWorkAlerts = works.filter(work => {
    const start = new Date(work.startDate);
    const now = new Date();
    const diffTime = now.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 3600 * 24));

    // Critério 1: Obra Ativa, começou há mais de 7 dias, mas progresso < 10% (Obra Travada)
    const isStalled = work.status === 'active' && diffDays > 7 && work.progress < 10;
    
    // Critério 2: Obra Pendente, mas data de início já passou (Atraso no Início)
    const isLateToStart = work.status === 'pending' && start < now;

    return isStalled || isLateToStart;
  });

  // Prepare chart data
  const chartData = [
    { name: 'Recebido', amount: stats.totalRevenue, color: '#10b981' }, // Green
    { name: 'Gasto', amount: stats.totalExpenses, color: '#ef4444' },    // Red
    { name: 'A Receber', amount: stats.pendingIncome, color: '#3b82f6' }, // Blue
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Olá, {userName} 🧱</h2>
          <p className="text-slate-400">Resumo da sua firma hoje.</p>
        </div>
        <button 
          onClick={!isPro ? onUpgradeClick : undefined}
          className={`mt-4 md:mt-0 px-4 py-2 rounded-lg text-sm font-semibold border flex items-center gap-2 transition-all group ${
          isPro 
            ? 'bg-gradient-to-r from-amber-500/20 to-yellow-600/20 text-amber-400 border-amber-500/30 shadow-lg shadow-amber-500/10 cursor-default' 
            : 'bg-slate-800 text-slate-400 border-slate-700 cursor-pointer hover:bg-slate-700 hover:text-white hover:border-slate-500'
        }`}>
          {isPro ? (
            <><Crown className="w-4 h-4" /> Membro PRO</>
          ) : (
            <>
              Plano Grátis 
              <span className="bg-amber-500/10 text-amber-500 text-[10px] px-1.5 py-0.5 rounded ml-1 group-hover:bg-amber-500 group-hover:text-slate-900 transition-colors flex items-center gap-0.5">
                 UPGRADE <ArrowUpRight className="w-3 h-3" />
              </span>
            </>
          )}
        </button>
      </div>

      {/* SEÇÃO DE ALERTAS URGENTES DE OBRA */}
      <div className="animate-fade-in-up">
        {isPro ? (
          urgentWorkAlerts.length > 0 && (
            <div className="bg-red-900/10 border border-red-500/30 rounded-xl p-4 mb-2">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" />
                <h3 className="font-bold text-red-400">Obras com Problemas ({urgentWorkAlerts.length})</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                {urgentWorkAlerts.map(work => (
                  <div key={work.id} className="bg-slate-900 p-3 rounded-lg border border-red-900/50 flex justify-between items-center shadow-sm hover:border-red-500/30 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="bg-red-500/10 p-2 rounded-full">
                        <Hammer className="w-4 h-4 text-red-500" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-200 text-sm">{work.name}</div>
                        <div className="text-xs text-red-400 font-semibold">
                          {work.status === 'pending' ? '⚠️ Atraso no Início' : '⚠️ Obra Travada (Lenta)'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                       <span className="text-xs text-slate-500">Progresso</span>
                       <div className="text-sm font-bold text-white">{work.progress}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        ) : (
          /* FREE TIER GENERIC ALERT */
          <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 flex items-start gap-4 mb-2 relative overflow-hidden">
             <div className="bg-amber-500/10 p-2 rounded-lg shrink-0">
               <AlertTriangle className="w-5 h-5 text-amber-500" />
             </div>
             <div className="flex-1">
               <h3 className="font-bold text-amber-500 text-sm mb-1 flex items-center gap-2">
                 Dica do Mestre: Atenção ao Ritmo!
                 {!isPro && <Lock className="w-3 h-3 text-slate-500" />}
               </h3>
               <p className="text-xs text-slate-400 leading-relaxed">
                 Obras que demoram para engrenar tendem a dar prejuízo. Mantenha o progresso atualizado diariamente no sistema.
               </p>
               <button onClick={onUpgradeClick} className="mt-2 text-[10px] font-bold text-amber-500 hover:text-amber-400 flex items-center gap-1">
                 Assine o PRO para alertas automáticos de atraso <ArrowUpRight className="w-3 h-3" />
               </button>
             </div>
          </div>
        )}
      </div>

      {/* Alerts Section (Financial) (LOCKED FOR FREE) */}
      <div className="relative">
        {/* Overlay de Bloqueio se não for PRO */}
        {!isPro && (
           <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px] z-10 rounded-xl flex items-center justify-center border border-slate-800">
             <div className="text-center p-4">
               <div className="bg-slate-900 p-3 rounded-full inline-block mb-3 border border-slate-700">
                 <Lock className="w-5 h-5 text-amber-500" />
               </div>
               <h3 className="text-white font-bold text-sm mb-1">Controle de Prazos Financeiros</h3>
               <p className="text-slate-400 text-xs mb-3">Veja o que vence hoje e evite calotes.</p>
               <button 
                 onClick={onUpgradeClick}
                 className="bg-amber-500 text-slate-900 px-4 py-2 rounded-lg text-xs font-bold hover:bg-amber-400 transition-colors"
               >
                 Liberar no PRO
               </button>
             </div>
           </div>
        )}

        <div className={`bg-orange-950/30 border border-orange-500/30 rounded-xl p-4 ${!isPro ? 'opacity-50 pointer-events-none' : ''}`}>
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-5 h-5 text-orange-500" />
            <h3 className="font-bold text-orange-400">Contas e Recebimentos Próximos</h3>
          </div>
          <div className="space-y-2">
            {alerts.length > 0 ? alerts.map(alert => (
              <div key={alert.id} className="flex justify-between items-center bg-slate-900 p-3 rounded-lg border border-slate-800 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${alert.type === 'income' ? 'bg-blue-500/10' : 'bg-red-500/10'}`}>
                    <Clock className={`w-4 h-4 ${alert.type === 'income' ? 'text-blue-400' : 'text-red-400'}`} />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-200 text-sm">{alert.description}</div>
                    <div className="text-xs text-slate-400">Vence: {new Date(alert.date).toLocaleDateString('pt-BR')}</div>
                  </div>
                </div>
                <div className={`font-bold text-sm ${alert.type === 'income' ? 'text-blue-400' : 'text-red-400'}`}>
                   {alert.type === 'income' ? 'A Receber' : 'A Pagar'} {alert.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </div>
              </div>
            )) : (
              <div className="text-center text-slate-500 py-4 text-sm">
                Nenhuma pendência próxima.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {/* Profit */}
        <div className="col-span-2 bg-slate-900 p-5 rounded-xl shadow-sm border border-slate-800">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-slate-400 font-medium text-sm">Lucro Líquido (No Bolso)</h3>
            <div className={`p-2 rounded-lg ${stats.profit >= 0 ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
              <DollarSign className={`w-5 h-5 ${stats.profit >= 0 ? 'text-green-400' : 'text-red-400'}`} />
            </div>
          </div>
          <div className={`text-3xl font-bold ${stats.profit >= 0 ? 'text-white' : 'text-red-400'}`}>
            {stats.profit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </div>
        </div>

        {/* Pending Income */}
        <div className="bg-slate-900 p-5 rounded-xl shadow-sm border border-slate-800 relative overflow-hidden group">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-slate-400 font-medium text-sm">A Receber</h3>
            <div className="p-2 rounded-lg bg-blue-500/10">
              <TrendingUp className="w-4 h-4 text-blue-400" />
            </div>
          </div>
          <div className="text-xl font-bold text-blue-400 blur-[2px] group-hover:blur-0 transition-all">
            {isPro ? stats.pendingIncome.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'R$ *****'}
          </div>
          <div className="text-xs text-slate-500 mt-1">
             {isPro ? '💸 Parcelas futuras' : <span className="flex items-center gap-1 text-amber-500 cursor-pointer" onClick={onUpgradeClick}><Lock className="w-3 h-3"/> Ver no PRO</span>}
          </div>
        </div>

        {/* Active Works */}
        <div className="bg-slate-900 p-5 rounded-xl shadow-sm border border-slate-800">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-slate-400 font-medium text-sm">Obras Ativas</h3>
            <div className="p-2 rounded-lg bg-amber-500/10">
              <HardHat className="w-4 h-4 text-amber-500" />
            </div>
          </div>
          <div className="text-xl font-bold text-white">
            {stats.activeWorks}
          </div>
           <div className="text-xs text-slate-500 mt-1">🏗️ Trabalhando agora</div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Chart Section */}
        <div className="lg:col-span-2 bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-800">
          <h3 className="text-lg font-bold text-white mb-6">Fluxo de Caixa</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `R$${value/1000}k`} tick={{ fill: '#94a3b8' }} />
                <Tooltip 
                  cursor={{ fill: '#1e293b' }}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: '1px solid #334155', color: '#f8fafc' }}
                  itemStyle={{ color: '#f8fafc' }}
                  formatter={(value: number) => [value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), 'Valor']}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]} barSize={60}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions / Recent Works */}
        <div className="bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-800">
          <h3 className="text-lg font-bold text-white mb-4">Obras Recentes</h3>
          <div className="space-y-4">
            {works.slice(0, 3).map(work => (
              <div key={work.id} className="flex items-center justify-between p-3 bg-slate-950 rounded-lg border border-slate-800">
                <div>
                  <div className="font-semibold text-sm text-slate-200">{work.name}</div>
                  <div className="text-xs text-slate-400">{work.clientName}</div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                  work.status === 'active' ? 'bg-amber-500/10 text-amber-400' :
                  work.status === 'completed' ? 'bg-green-500/10 text-green-400' :
                  'bg-slate-800 text-slate-400'
                }`}>
                  {work.status === 'active' ? 'Andamento' : work.status === 'completed' ? 'Concluída' : 'Orçamento'}
                </span>
              </div>
            ))}
            {works.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-4">Nenhuma obra cadastrada ainda.</p>
            )}
            <button 
              onClick={onViewAllWorks}
              className="w-full text-center text-sm font-medium text-amber-500 hover:text-amber-400 py-2"
            >
              Ver todas as obras
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;