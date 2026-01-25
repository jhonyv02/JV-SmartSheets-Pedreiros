import React, { useState, useEffect } from 'react';
import { Check, X, Crown, ShieldCheck, Zap, Users, Star, QrCode, Copy, Loader2, ArrowLeft, AlertTriangle } from 'lucide-react';

interface UpgradePlanProps {
  onUpgrade: () => void;
}

const UpgradePlan: React.FC<UpgradePlanProps> = ({ onUpgrade }) => {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'generating' | 'pending' | 'verifying' | 'success'>('idle');
  const [copied, setCopied] = useState(false);
  const [dots, setDots] = useState('');

  // Dados simulados do PIX
  const pixCode = "00020126580014BR.GOV.BCB.PIX0136123e4567-e89b-12d3-a456-426614174000520400005303986540519.905802BR5913JV SmartSheets6009Sao Paulo62070503***6304E6CD";
  
  // Efeito de "Aguardando..."
  useEffect(() => {
    if (paymentStatus === 'pending') {
      const interval = setInterval(() => {
        setDots(prev => prev.length >= 3 ? '' : prev + '.');
      }, 500);
      return () => clearInterval(interval);
    }
  }, [paymentStatus]);

  const handleSelectPlan = (plan: string) => {
    setSelectedPlan(plan);
    setPaymentStatus('generating');
    
    // Simula geração do QR Code
    setTimeout(() => {
      setPaymentStatus('pending');
    }, 1500);
  };

  const handleCopyPix = () => {
    navigator.clipboard.writeText(pixCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Esta função agora é explicitamente uma simulação de DEV
  const handleDevSimulatePayment = () => {
    setPaymentStatus('verifying');
    // Simula verificação do webhook
    setTimeout(() => {
      setPaymentStatus('success');
      setTimeout(() => {
        onUpgrade();
      }, 2000);
    }, 2500);
  };

  const resetFlow = () => {
    setSelectedPlan(null);
    setPaymentStatus('idle');
  };

  // TELA DE PAGAMENTO PIX
  if (selectedPlan && paymentStatus !== 'idle') {
    return (
      <div className="max-w-md mx-auto min-h-[500px] flex items-center justify-center animate-fade-in pb-20 md:pb-0">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full shadow-2xl relative overflow-hidden">
          
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            {paymentStatus !== 'success' && (
              <button onClick={resetFlow} className="p-2 hover:bg-slate-800 rounded-full text-slate-400">
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div className="flex items-center gap-2">
              <img src="https://img.icons8.com/color/48/mercado-pago.png" alt="Mercado Pago" className="w-6 h-6" />
              <span className="font-bold text-white">Pagamento via PIX</span>
            </div>
          </div>

          {paymentStatus === 'generating' && (
            <div className="py-20 text-center">
              <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
              <p className="text-slate-300 font-medium">Gerando QR Code...</p>
              <p className="text-sm text-slate-500">Conectando ao Mercado Pago</p>
            </div>
          )}

          {paymentStatus === 'pending' && (
            <div className="animate-fade-in">
              <div className="text-center mb-6">
                <p className="text-slate-400 text-sm mb-1">Valor a pagar</p>
                <div className="text-3xl font-bold text-white">
                  {selectedPlan === 'pro' ? 'R$ 19,90' : 'R$ 59,90'}
                </div>
              </div>

              {/* QR Code Container */}
              <div className="bg-white p-4 rounded-xl mx-auto w-64 h-64 mb-6 flex items-center justify-center border-4 border-blue-500/20">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${pixCode}`} 
                  alt="QR Code PIX" 
                  className="w-full h-full opacity-90"
                />
              </div>

              <div className="space-y-4">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center gap-3">
                  <div className="flex-1 overflow-hidden">
                    <p className="text-xs text-slate-500 mb-1">Pix Copia e Cola</p>
                    <p className="text-sm text-slate-300 truncate font-mono">{pixCode}</p>
                  </div>
                  <button 
                    onClick={handleCopyPix}
                    className={`p-2 rounded-lg transition-colors ${copied ? 'bg-green-500 text-white' : 'bg-slate-800 text-blue-400 hover:bg-slate-700'}`}
                  >
                    {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  </button>
                </div>

                <div className="text-center text-xs text-slate-500 pb-2 border-b border-slate-800">
                  <p>1. Abra o app do seu banco</p>
                  <p>2. Escolha pagar via Pix &gt; Copia e Cola</p>
                  <p>3. Cole o código acima</p>
                </div>

                {/* STATUS DE ESPERA AUTOMÁTICA (SUBSTITUI O BOTÃO DE "JÁ PAGUEI") */}
                <div className="bg-blue-500/10 p-4 rounded-xl border border-blue-500/20 flex flex-col items-center justify-center gap-2 text-center animate-pulse">
                   <div className="flex items-center gap-2 text-blue-400 font-bold">
                     <Loader2 className="w-4 h-4 animate-spin" />
                     <span>Aguardando confirmação do banco{dots}</span>
                   </div>
                   <p className="text-xs text-blue-300/70">
                     Não feche esta tela. A liberação é automática assim que o pagamento for processado.
                   </p>
                </div>

                {/* BOTÃO SECRETO/DEV PARA TESTE */}
                <div className="pt-4 text-center">
                  <button 
                    onClick={handleDevSimulatePayment}
                    className="text-[10px] text-slate-600 hover:text-amber-500 uppercase font-bold tracking-widest transition-colors flex items-center justify-center gap-1 mx-auto"
                  >
                    <AlertTriangle className="w-3 h-3" />
                    [Modo Teste] Simular Aprovação
                  </button>
                </div>
              </div>
            </div>
          )}

          {paymentStatus === 'verifying' && (
            <div className="py-20 text-center animate-fade-in">
              <Loader2 className="w-12 h-12 text-green-500 animate-spin mx-auto mb-4" />
              <p className="text-slate-300 font-medium">Pagamento Identificado!</p>
              <p className="text-sm text-slate-500">Ativando sua licença...</p>
            </div>
          )}

          {paymentStatus === 'success' && (
            <div className="py-12 text-center animate-fade-in">
              <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-green-500/20">
                <Check className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Pagamento Aprovado!</h3>
              <p className="text-slate-400 mb-6">Seu plano PRO foi ativado com sucesso.</p>
              <div className="text-sm text-slate-500">Redirecionando...</div>
            </div>
          )}

        </div>
      </div>
    );
  }

  // TELA DE SELEÇÃO DE PLANOS
  return (
    <div className="max-w-6xl mx-auto pb-20 md:pb-0 animate-fade-in">
      <div className="text-center mb-10">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
          Invista na sua Ferramenta de Trabalho
        </h2>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          Pagamento único mensal via PIX. Sem cartão de crédito, sem fidelidade.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 items-start relative px-4 md:px-0">
        
        {/* PLANO 1: INICIANTE */}
        <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 text-slate-300 relative z-10 opacity-75 grayscale hover:grayscale-0 transition-all duration-300">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-100">Iniciante</h3>
            <div className="flex items-end gap-1 mt-2">
              <span className="text-3xl font-bold text-slate-100">Grátis</span>
            </div>
            <p className="text-sm text-slate-500 mt-2">Para quem está começando.</p>
          </div>

          <button 
            disabled
            className="w-full py-3 rounded-xl font-semibold bg-slate-800 text-slate-400 mb-6 cursor-default border border-slate-700"
          >
            Seu Plano Atual
          </button>

          <ul className="space-y-4 text-sm">
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-slate-400" /> 
              <span>Até 2 obras ativas</span>
            </li>
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-slate-400" /> 
              <span>Controle financeiro básico</span>
            </li>
            <li className="flex items-center gap-3 opacity-50">
              <X className="w-4 h-4" /> 
              <span>Sem Consultor IA</span>
            </li>
          </ul>
        </div>

        {/* PLANO 2: PROFISSIONAL (DESTAQUE) */}
        <div className="bg-slate-900 rounded-2xl p-6 border-2 border-green-500 text-white relative transform md:-translate-y-4 shadow-2xl shadow-green-500/10 z-20">
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-green-500 text-slate-900 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-lg flex items-center gap-1">
             Melhor Custo-Benefício
          </div>

          <div className="mb-4">
            <h3 className="text-xl font-bold text-green-400 flex items-center gap-2">
              <Crown className="w-5 h-5 fill-green-500" /> Profissional
            </h3>
            <div className="flex items-end gap-1 mt-2">
              <span className="text-4xl font-extrabold text-white">R$ 19,90</span>
              <span className="text-slate-400 mb-1">/mês</span>
            </div>
            <p className="text-sm text-green-200 mt-2 bg-green-500/10 inline-block px-2 py-0.5 rounded">Preço promocional de lançamento</p>
          </div>

          <button 
            onClick={() => handleSelectPlan('pro')}
            className="w-full py-4 rounded-xl font-bold bg-green-600 text-white mb-6 hover:bg-green-500 transition-all shadow-lg shadow-green-500/20 flex items-center justify-center gap-2"
          >
            <QrCode className="w-5 h-5" /> Pagar com PIX
          </button>

          <div className="space-y-4 text-sm font-medium">
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">Tudo Liberado:</p>
            <li className="flex items-center gap-3">
              <div className="bg-green-500/20 p-1 rounded-full"><Check className="w-3 h-3 text-green-500" /></div>
              <span>Obras Ilimitadas</span>
            </li>
            <li className="flex items-center gap-3">
              <div className="bg-green-500/20 p-1 rounded-full"><Check className="w-3 h-3 text-green-500" /></div>
              <span>Consultor IA Financeiro</span>
            </li>
            <li className="flex items-center gap-3">
              <div className="bg-green-500/20 p-1 rounded-full"><Check className="w-3 h-3 text-green-500" /></div>
              <span>Controle de Fiado (Pendências)</span>
            </li>
             <li className="flex items-center gap-3">
              <div className="bg-green-500/20 p-1 rounded-full"><Check className="w-3 h-3 text-green-500" /></div>
              <span>Calculadora de Orçamento PRO</span>
            </li>
          </div>
        </div>

        {/* PLANO 3: EQUIPE */}
        <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 text-slate-300 relative z-10">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-500" /> Equipe
            </h3>
            <div className="flex items-end gap-1 mt-2">
              <span className="text-3xl font-bold text-slate-100">R$ 59,90</span>
              <span className="text-slate-400 mb-1">/mês</span>
            </div>
            <p className="text-sm text-slate-500 mt-2">Para pequenas construtoras.</p>
          </div>

          <button 
            onClick={() => handleSelectPlan('team')}
            className="w-full py-3 rounded-xl font-semibold bg-slate-800 text-white mb-6 hover:bg-slate-700 transition-colors border border-slate-700 hover:border-slate-600 flex items-center justify-center gap-2"
          >
             <QrCode className="w-4 h-4" /> Pagar com PIX
          </button>

          <ul className="space-y-4 text-sm">
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-blue-500" /> 
              <span>Tudo do Profissional</span>
            </li>
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-blue-500" /> 
              <span>Até 5 Usuários</span>
            </li>
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-blue-500" /> 
              <span>Gestão de Tarefas</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-12 flex flex-col md:flex-row justify-center items-center gap-6 text-sm text-slate-500">
        <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-green-500" /> Ambiente Seguro Mercado Pago</span>
        <span className="flex items-center gap-2"><Zap className="w-4 h-4 text-amber-500" /> Liberação Imediata</span>
      </div>
    </div>
  );
};

export default UpgradePlan;