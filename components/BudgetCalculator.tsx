import React, { useState } from 'react';
import { Calculator, Copy, CheckCircle, Plus, Trash2, DollarSign, Clock, ShoppingCart, Sparkles, X, Loader2, Package, MessageCircle, Eye, AlertTriangle, Briefcase } from 'lucide-react';
import { generateBudgetEstimation } from '../services/geminiService';

interface MaterialItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

const BudgetCalculator: React.FC = () => {
  // Pricing Mode: Daily Rate vs Fixed Project Price
  const [pricingMode, setPricingMode] = useState<'daily' | 'fixed'>('daily');

  // Labor Settings
  const [dailyRate, setDailyRate] = useState<number>(250); 
  const [helperRate, setHelperRate] = useState<number>(150); 
  const [fixedPrice, setFixedPrice] = useState<number>(0);
  const [days, setDays] = useState<number>(5);
  const [profitMargin, setProfitMargin] = useState<number>(30); 

  // Materials List
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  
  // Manual Entry State
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState<number | string>(1);
  const [newItemPrice, setNewItemPrice] = useState<number>(0);

  // Results State
  const [resultText, setResultText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [totals, setTotals] = useState({ 
    serviceTotal: 0, 
    materialTotal: 0, 
    grandTotal: 0 
  });

  // AI Modal State
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const quickPrompts = [
    "Levantar muro de 10m x 2m",
    "Colocar 50m² de piso cerâmico",
    "Pintar apartamento de 2 quartos",
    "Fazer contrapiso de garagem 30m²"
  ];

  // Input Mask Helper
  const handleMoneyChange = (val: string, setter: (v: number) => void) => {
    const numericValue = parseInt(val.replace(/\D/g, '')) || 0;
    setter(numericValue / 100);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const qty = Number(newItemQty) || 0;
    const price = newItemPrice || 0;

    const newItem: MaterialItem = {
      id: Date.now().toString(),
      name: newItemName,
      quantity: qty,
      unitPrice: price
    };

    setMaterials([...materials, newItem]);
    setNewItemName('');
    setNewItemQty(1);
    setNewItemPrice(0);
  };

  const removeMaterial = (id: string) => {
    setMaterials(materials.filter(m => m.id !== id));
  };

  const calculate = () => {
    let laborBaseCost = 0;
    let laborSoloCost = 0; // Custo sem o ajudante

    if (pricingMode === 'daily') {
      laborBaseCost = (dailyRate + helperRate) * days;
      laborSoloCost = dailyRate * days;
    } else {
      laborBaseCost = fixedPrice;
      laborSoloCost = fixedPrice; // Em preço fixo, difícil separar matematicamente sem input
    }

    // Profit is added on top of labor
    const profitValue = laborBaseCost * (profitMargin / 100);
    const profitSoloValue = laborSoloCost * (profitMargin / 100);

    const serviceTotal = laborBaseCost + profitValue;
    const serviceSoloTotal = laborSoloCost + profitSoloValue;
    
    // Material total (internal use)
    const materialTotal = materials.reduce((acc, curr) => acc + (curr.quantity * curr.unitPrice), 0);

    setTotals({
      serviceTotal,
      materialTotal,
      grandTotal: serviceTotal + materialTotal
    });

    // Generate WhatsApp Text
    let pricingSection = "";

    if (pricingMode === 'daily') {
      pricingSection = `*1. OPÇÕES DE MÃO DE OBRA*
Tempo Estimado: ${days} dias

✅ *OPÇÃO A: COM AJUDANTE (Equipe)*
Valor: ${serviceTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
_(Serviço mais ágil e completo)_

✅ *OPÇÃO B: SEM AJUDANTE (Só Profissional)*
Valor: ${serviceSoloTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
_(Caso o proprietário forneça auxílio na obra)_`;
    } else {
      pricingSection = `*1. MÃO DE OBRA (EMPREITADA)*
Tempo Estimado: ${days} dias
✅ *VALOR FECHADO: ${serviceTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}*`;
    }

    const text = `*👷 ORÇAMENTO DE SERVIÇO*
Data: ${new Date().toLocaleDateString('pt-BR')}

${pricingSection}

------------------------------

*2. LISTA DE MATERIAIS (PARA COMPRAR)*
_Estimativa de quantidade para compra:_

${materials.length > 0 ? materials.map(m => `▪ ${m.quantity.toLocaleString('pt-BR')}x ${m.name}`).join('\n') : '(Nenhum material listado)'}

------------------------------
_Válido por 15 dias._`;

    setResultText(text);
  };

  const handleCopy = () => {
    if (resultText) {
      navigator.clipboard.writeText(resultText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShareWhatsApp = () => {
    if (resultText) {
      const encodedText = encodeURIComponent(resultText);
      const url = `https://wa.me/?text=${encodedText}`;
      window.open(url, '_blank');
    }
  };

  const handleAIGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setIsGenerating(true);
    try {
      const estimation = await generateBudgetEstimation(aiPrompt);
      
      setDays(estimation.estimatedDays);
      setMaterials(estimation.materials.map(m => ({
        id: Date.now().toString() + Math.random(),
        name: m.name,
        quantity: m.quantity,
        unitPrice: m.unitPrice
      })));
      
      setIsAIModalOpen(false);
      setAiPrompt('');
      
    } catch (error) {
      console.error(error);
      alert("Erro ao gerar orçamento. Tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-20 md:pb-0 relative animate-fade-in">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center justify-center gap-2">
          <Calculator className="w-8 h-8 text-amber-500" />
          Calculadora de Orçamento
        </h2>
        <p className="text-slate-400 mt-2">
          Descreva o serviço e a IA calcula os materiais e o tempo para você.
        </p>
      </div>

      {/* AI Trigger */}
      <div className="flex justify-center mb-6">
        <button 
          onClick={() => setIsAIModalOpen(true)}
          className="bg-gradient-to-r from-amber-600 to-amber-500 text-slate-900 px-6 py-3 rounded-full font-bold shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40 transition-all flex items-center gap-2 animate-pulse hover:animate-none transform hover:-translate-y-1"
        >
          <Sparkles className="w-5 h-5" /> Assistente IA: Gerar Lista Automática
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        
        {/* LEFT COLUMN: Inputs */}
        <div className="space-y-6 animate-fade-in">
          
          {/* 1. Labor Config */}
          <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-500" /> 1. Configuração do Serviço
            </h3>

            {/* Mode Selector */}
            <div className="bg-slate-950 p-1 rounded-xl flex mb-6 border border-slate-800">
              <button 
                onClick={() => setPricingMode('daily')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                  pricingMode === 'daily' 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'text-slate-400 hover:text-white'
                }`}
              >
                <Clock className="w-4 h-4" /> Por Diária
              </button>
              <button 
                onClick={() => setPricingMode('fixed')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                  pricingMode === 'fixed' 
                  ? 'bg-amber-500 text-slate-900 shadow-lg' 
                  : 'text-slate-400 hover:text-white'
                }`}
              >
                <Briefcase className="w-4 h-4" /> Empreitada
              </button>
            </div>

            <div className="space-y-4">
              {pricingMode === 'daily' ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Sua Diária</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-slate-500 text-sm">R$</span>
                      <input 
                        type="text" 
                        value={dailyRate.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} 
                        onChange={e => handleMoneyChange(e.target.value, setDailyRate)} 
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 pl-9 text-white font-bold focus:ring-2 focus:ring-blue-500 outline-none" 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Diária Ajudante</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-slate-500 text-sm">R$</span>
                      <input 
                        type="text" 
                        value={helperRate.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} 
                        onChange={e => handleMoneyChange(e.target.value, setHelperRate)} 
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 pl-9 text-white focus:ring-2 focus:ring-blue-500 outline-none" 
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                   <label className="block text-xs font-semibold text-amber-400 mb-1">Valor Total da Empreitada</label>
                    <div className="relative">
                      <span className="absolute left-3 top-3.5 text-amber-500 text-lg font-bold">R$</span>
                      <input 
                        type="text" 
                        value={fixedPrice === 0 ? '' : fixedPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        placeholder="0,00"
                        onChange={e => handleMoneyChange(e.target.value, setFixedPrice)} 
                        className="w-full bg-slate-800 border border-amber-500/50 rounded-xl p-3 pl-10 text-white font-bold text-xl focus:ring-2 focus:ring-amber-500 outline-none" 
                      />
                    </div>
                </div>
              )}

              {/* Time Slider */}
              <div className="pt-2 border-t border-slate-800 mt-2">
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Dias Estimados
                </label>
                <div className="flex items-center gap-4">
                   <input 
                    type="range" 
                    min="1" 
                    max="60" 
                    value={days} 
                    onChange={e => setDays(Number(e.target.value))} 
                    className={`flex-1 h-2 rounded-lg appearance-none cursor-pointer ${pricingMode === 'daily' ? 'bg-blue-900 accent-blue-500' : 'bg-slate-700 accent-slate-500'}`}
                  />
                  <input 
                    type="number" 
                    value={days} 
                    onChange={e => setDays(Number(e.target.value))} 
                    className="w-20 bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-center text-white font-bold" 
                  />
                  <span className="text-slate-400 text-sm">dias</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Materials */}
          <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-amber-500" /> 2. Lista de Materiais
              </h3>
              <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-1 rounded border border-slate-700">
                Visão do Cliente: Apenas Quantidade
              </span>
            </div>
            
            {/* Add Form */}
            <form onSubmit={handleAddItem} className="bg-slate-950/50 p-4 rounded-xl border border-slate-800 mb-4">
              <div className="mb-3">
                <label className="block text-xs font-semibold text-slate-500 mb-1">Nome do Material</label>
                <input 
                  type="text" 
                  placeholder="Ex: Sacos de Cimento (50kg)" 
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-sm text-white focus:border-amber-500 outline-none"
                  value={newItemName}
                  onChange={e => setNewItemName(e.target.value)}
                />
              </div>
              <div className="flex gap-3">
                <div className="w-20">
                   <label className="block text-xs font-semibold text-slate-500 mb-1">Qtd</label>
                   <input 
                    type="number" 
                    placeholder="1" 
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-sm text-white text-center focus:border-amber-500 outline-none"
                    value={newItemQty}
                    onChange={e => setNewItemQty(e.target.value)}
                  />
                </div>
                <div className="flex-1">
                   <label className="block text-xs font-semibold text-slate-500 mb-1">Preço Est. (Interno)</label>
                   <div className="relative">
                      <span className="absolute left-2 top-2 text-slate-500 text-xs">R$</span>
                      <input 
                        type="text" 
                        placeholder="0,00" 
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 pl-7 text-sm text-white focus:border-amber-500 outline-none"
                        value={newItemPrice === 0 ? '' : newItemPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        onChange={e => handleMoneyChange(e.target.value, setNewItemPrice)}
                      />
                   </div>
                </div>
                <div className="flex items-end">
                   <button 
                    type="submit"
                    className="bg-amber-500 text-slate-900 font-bold px-4 py-2 rounded-lg hover:bg-amber-400 transition-colors h-[38px] flex items-center gap-1"
                   >
                     <Plus className="w-4 h-4" />
                   </button>
                </div>
              </div>
            </form>

            {/* List */}
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {materials.length === 0 ? (
                <div className="text-center py-6 text-slate-500 border border-dashed border-slate-800 rounded-xl">
                  <Package className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">Nenhum material adicionado.</p>
                </div>
              ) : (
                materials.map((item) => (
                  <div key={item.id} className="flex justify-between items-center bg-slate-800 p-3 rounded-lg border border-slate-700 animate-fade-in">
                    <div className="flex items-center gap-3">
                      <div className="bg-slate-700 p-2 rounded-md">
                        <Package className="w-4 h-4 text-slate-400" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-200 text-sm">{item.name}</div>
                        <div className="text-xs text-slate-400">
                          Qtd: <span className="text-white font-bold">{item.quantity.toLocaleString('pt-BR')}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {item.unitPrice > 0 && (
                        <div className="text-slate-600 text-[10px] italic pr-2 border-r border-slate-700">
                           {item.unitPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </div>
                      )}
                      <button 
                        onClick={() => removeMaterial(item.id)} 
                        className="text-slate-600 hover:text-red-500 p-1.5 hover:bg-slate-700 rounded-md transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 3. Margin */}
          <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-sm">
             <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-500" /> 
              3. Margem de Lucro
            </h3>
            <div className="flex items-center gap-4">
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={profitMargin} 
                onChange={e => setProfitMargin(Number(e.target.value))} 
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-green-500"
              />
              <span className="text-green-400 font-bold w-16 text-right text-lg">{profitMargin}%</span>
            </div>
            <p className="text-xs text-slate-500 mt-3">
              {pricingMode === 'daily' 
                ? 'Lucro aplicado sobre a soma das diárias.' 
                : 'Margem de segurança sobre o preço fixo.'}
            </p>
          </div>

          <button 
            onClick={calculate}
            className="w-full bg-amber-500 text-slate-900 py-4 rounded-xl font-bold text-lg hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
          >
            <Calculator className="w-5 h-5" /> Calcular Orçamento
          </button>
        </div>

        {/* RIGHT COLUMN: Results */}
        <div className="space-y-6">
          {resultText ? (
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl sticky top-4 animate-fade-in-up">
              
              {/* Header */}
              <div className="bg-slate-950/50 p-6 border-b border-slate-800">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-xs font-bold text-amber-500 uppercase tracking-wider">
                      Valor Total (Equipe)
                    </span>
                    <div className="text-4xl font-bold text-white mt-1">
                      {totals.serviceTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </div>
                  </div>
                </div>

                {totals.materialTotal > 0 && (
                  <div className="bg-slate-900 rounded-lg p-3 border border-slate-800 flex justify-between items-center opacity-60">
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-400">Custo Est. Material (Interno)</span>
                    </div>
                    <span className="text-sm font-semibold text-slate-400">
                      {totals.materialTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Eye className="w-4 h-4 text-cyan-500" /> Prévia da Mensagem (WhatsApp)
                    </h4>
                  </div>
                  
                  <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 relative group max-h-[400px] overflow-y-auto custom-scrollbar">
                     <pre className="text-xs md:text-sm text-slate-400 whitespace-pre-wrap font-sans bg-transparent border-none p-0 leading-relaxed">
                      {resultText}
                     </pre>
                  </div>

                  {copied && <p className="text-center text-xs text-green-400 font-bold animate-fade-in">Copiado para a área de transferência!</p>}

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={handleCopy}
                      className={`py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                        copied 
                          ? 'bg-slate-600 text-white' 
                          : 'bg-slate-700 text-white hover:bg-slate-600'
                      }`}
                    >
                      {copied ? <CheckCircle className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                      {copied ? 'Copiado' : 'Copiar'}
                    </button>

                    <button
                      onClick={handleShareWhatsApp}
                      className="bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-500 transition-colors shadow-lg shadow-green-900/20 flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-5 h-5" /> Enviar no WhatsApp
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-12 bg-slate-900/30 rounded-2xl border-2 border-slate-800 border-dashed text-slate-500 min-h-[400px]">
              <div className="bg-slate-800/50 p-4 rounded-full mb-4">
                <Calculator className="w-8 h-8 opacity-50" />
              </div>
              <p className="font-medium text-lg">Pronto para Calcular</p>
              <p className="text-sm text-center max-w-xs mt-2">
                Configure suas taxas e materiais para gerar um orçamento profissional.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* AI GENERATION MODAL */}
      {isAIModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 animate-fade-in-up shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" /> Assistente de Orçamento IA
              </h3>
              <button onClick={() => setIsAIModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <p className="text-slate-400 text-sm mb-4">
              Descreva o serviço (ex: "Levantar muro de 10m x 2m") e a IA estimará materiais e tempo.
            </p>
            
            <div className="mb-4">
               <p className="text-xs font-bold text-slate-500 uppercase mb-2">Ideias Rápidas:</p>
               <div className="flex flex-wrap gap-2">
                 {quickPrompts.map((prompt, idx) => (
                   <button 
                    key={idx}
                    onClick={() => setAiPrompt(prompt)}
                    className="text-xs bg-slate-800 text-slate-300 px-3 py-1.5 rounded-full hover:bg-slate-700 border border-slate-700 transition-colors"
                   >
                     {prompt}
                   </button>
                 ))}
               </div>
            </div>

            <form onSubmit={handleAIGenerate}>
              <div className="mb-4">
                <textarea 
                  value={aiPrompt}
                  onChange={e => setAiPrompt(e.target.value)}
                  placeholder="Ex: Construir um muro de arrimo com 15m de comprimento por 2m de altura..."
                  className="w-full h-32 bg-slate-800 border border-slate-700 rounded-xl p-3 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-amber-500 outline-none resize-none text-sm"
                  autoFocus
                />
              </div>

              <button 
                type="submit" 
                disabled={isGenerating || !aiPrompt.trim()}
                className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                  isGenerating 
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                    : 'bg-amber-500 text-slate-900 hover:bg-amber-400'
                }`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" /> Calculando...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" /> Gerar Lista
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetCalculator;