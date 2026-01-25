import React, { useState } from 'react';
import { Sparkles, Brain, Loader2, Lock, DollarSign, BarChart2, PieChart, FileText } from 'lucide-react';
import { Transaction, Work } from '../types';
import { generateFinancialAdvice, generatePricingAnalysis, generateSpendingTrends } from '../services/geminiService';

interface GeminiAdvisorProps {
  transactions: Transaction[];
  works: Work[];
  isPro?: boolean;
}

const GeminiAdvisor: React.FC<GeminiAdvisorProps> = ({ transactions, works, isPro = false }) => {
  const [advice, setAdvice] = useState<string | null>(null);
  const [activeAnalysis, setActiveAnalysis] = useState<string | null>(null); // 'general', 'pricing', 'trends'
  const [isLoading, setIsLoading] = useState(false);
  const [showIntro, setShowIntro] = useState(true);

  const handleGenerateAdvice = async () => {
    setIsLoading(true);
    setActiveAnalysis('general');
    setShowIntro(false);
    try {
      const result = await generateFinancialAdvice(transactions, works);
      setAdvice(result);
    } catch (error) {
      setAdvice("Não foi possível gerar o relatório. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePricingAnalysis = async () => {
    setIsLoading(true);
    setActiveAnalysis('pricing');
    setShowIntro(false);
    try {
      const result = await generatePricingAnalysis(transactions, works);
      setAdvice(result);
    } catch (error) {
      setAdvice("Erro na auditoria de preços.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpendingTrends = async () => {
    setIsLoading(true);
    setActiveAnalysis('trends');
    setShowIntro(false);
    try {
      const result = await generateSpendingTrends(transactions);
      setAdvice(result);
    } catch (error) {
      setAdvice("Erro na análise de gastos.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-20 md:pb-0">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white flex items-center justify-center gap-2">
          <PieChart className="w-8 h-8 text-amber-500" />
          Auditoria Financeira
        </h2>
        <p className="text-slate-400 mt-2">
          Sistema automático que analisa suas contas para encontrar falhas e oportunidades de lucro.
        </p>
      </div>

      {showIntro && !advice ? (
        <div className={`bg-gradient-to-br from-indigo-950 to-slate-900 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden border border-indigo-900/50`}>
          {/* Decorative background */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500 opacity-5 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-amber-500 p-2 rounded-lg">
                <FileText className="w-6 h-6 text-slate-900" />
              </div>
              <h3 className="text-xl font-bold">
                Relatório Automático Inteligente
              </h3>
            </div>
            
            <p className="text-slate-300 mb-8 leading-relaxed max-w-2xl">
              Diferente de uma IA comum que "chuta" respostas, nosso sistema cruza matematicamente seus gastos, orçamentos e recebimentos para entregar um diagnóstico preciso de onde seu dinheiro está indo.
            </p>

            <div className="bg-slate-950/50 backdrop-blur-sm rounded-xl p-6 border border-white/5 mb-8">
              <h4 className="font-semibold text-amber-400 mb-2 text-sm uppercase tracking-wide">O que você vai descobrir:</h4>
              <ul className="space-y-2 text-slate-300">
                <li className="flex items-center gap-2">✅ Se sua margem de lucro real está acima de 30%</li>
                <li className="flex items-center gap-2">✅ Qual categoria (Gasolina, Comida, Material) está gastando demais</li>
                <li className="flex items-center gap-2">✅ Se você cobrou barato demais em alguma obra específica</li>
              </ul>
            </div>

            <button 
              onClick={handleGenerateAdvice}
              className="bg-amber-500 text-slate-900 px-8 py-3 rounded-xl font-bold hover:bg-amber-400 transition-all flex items-center gap-2 shadow-lg shadow-amber-900/40"
            >
              <Sparkles className="w-5 h-5" />
              Gerar Relatório Geral
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 rounded-2xl shadow-sm border border-slate-800 p-6">
           {isLoading ? (
             <div className="py-12 text-center flex flex-col items-center justify-center">
               <Loader2 className="w-10 h-10 text-amber-500 animate-spin mb-4" />
               <p className="text-slate-300 font-medium">
                 {activeAnalysis === 'pricing' ? 'Auditando orçamentos...' : 
                  activeAnalysis === 'trends' ? 'Categorizando despesas...' : 
                  'Calculando margens de lucro...'}
               </p>
               <p className="text-slate-500 text-sm mt-2">Processando dados...</p>
             </div>
           ) : (
             <div className="animate-fade-in">
                <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    {activeAnalysis === 'pricing' ? <><DollarSign className="text-green-500"/> Auditoria de Preço</> : 
                     activeAnalysis === 'trends' ? <><BarChart2 className="text-blue-500"/> Raio-X de Gastos</> : 
                     <><FileText className="text-amber-500"/> Relatório Geral</>}
                  </h3>
                </div>
                
                <div className="prose prose-invert max-w-none text-slate-300 bg-slate-950/50 p-6 rounded-xl border border-slate-800">
                  <p className="whitespace-pre-line leading-relaxed">{advice}</p>
                </div>
                <div className="mt-6 flex justify-end">
                  <button 
                    onClick={() => {
                      setAdvice(null);
                      setShowIntro(true);
                      setActiveAnalysis(null);
                    }}
                    className="text-slate-500 hover:text-slate-300 text-sm font-medium"
                  >
                    Voltar para Menu
                  </button>
                </div>
             </div>
           )}
        </div>
      )}

      {/* Feature Cards */}
      <div className="grid md:grid-cols-2 gap-4 mt-8">
        
        {/* Card 1: Pricing Analysis */}
        <button 
          onClick={handlePricingAnalysis}
          disabled={isLoading}
          className={`text-left p-4 rounded-xl border flex items-center gap-4 relative transition-all group ${
            activeAnalysis === 'pricing' ? 'bg-slate-800 border-green-500 ring-1 ring-green-500' :
            isPro ? 'bg-slate-900 border-amber-500/20 hover:border-amber-500/40 hover:bg-slate-800 cursor-pointer' : 
            'bg-slate-900 border-slate-800 hover:bg-slate-800 cursor-pointer'
          }`}
        >
          {!isPro && <Lock className="w-5 h-5 text-slate-600 absolute top-4 right-4 group-hover:text-amber-500 transition-colors" />}
          <div className="bg-green-500/10 p-3 rounded-full">
            <DollarSign className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <h4 className={`font-bold transition-colors ${!isPro ? 'text-slate-300 group-hover:text-white' : 'text-white'}`}>
              Auditoria de Preços
            </h4>
            <p className="text-sm text-slate-400">
              {isPro ? 'Descubra se cobrou barato.' : 'Disponível no Plano PRO'}
            </p>
          </div>
        </button>

        {/* Card 2: Spending Trends */}
        <button 
          onClick={handleSpendingTrends}
          disabled={isLoading}
          className={`text-left p-4 rounded-xl border flex items-center gap-4 relative transition-all group ${
            activeAnalysis === 'trends' ? 'bg-slate-800 border-blue-500 ring-1 ring-blue-500' :
            isPro ? 'bg-slate-900 border-blue-500/20 hover:border-blue-500/40 hover:bg-slate-800 cursor-pointer' : 
            'bg-slate-900 border-slate-800 hover:bg-slate-800 cursor-pointer'
          }`}
        >
          {!isPro && <Lock className="w-5 h-5 text-slate-600 absolute top-4 right-4 group-hover:text-amber-500 transition-colors" />}
          <div className="bg-blue-500/10 p-3 rounded-full">
            <BarChart2 className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <h4 className={`font-bold transition-colors ${!isPro ? 'text-slate-300 group-hover:text-white' : 'text-white'}`}>
              Raio-X de Gastos
            </h4>
            <p className="text-sm text-slate-400">
              {isPro ? 'Onde cortar custos.' : 'Disponível no Plano PRO'}
            </p>
          </div>
        </button>
      </div>
    </div>
  );
};

export default GeminiAdvisor;