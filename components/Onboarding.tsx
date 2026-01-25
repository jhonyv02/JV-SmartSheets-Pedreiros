import React, { useState } from 'react';
import { ArrowRight, Check, HardHat, DollarSign, Hammer } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);

  const nextStep = () => setStep(step + 1);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 max-w-lg w-full rounded-2xl shadow-2xl p-8 animate-fade-in-up border border-slate-800">
        
        {/* Progress Bar */}
        <div className="flex gap-2 mb-8">
          <div className={`h-2 flex-1 rounded-full ${step >= 1 ? 'bg-amber-500' : 'bg-slate-700'}`}></div>
          <div className={`h-2 flex-1 rounded-full ${step >= 2 ? 'bg-amber-500' : 'bg-slate-700'}`}></div>
          <div className={`h-2 flex-1 rounded-full ${step >= 3 ? 'bg-amber-500' : 'bg-slate-700'}`}></div>
        </div>

        {/* Step 1: Welcome */}
        {step === 1 && (
          <div className="text-center">
            <div className="bg-amber-500/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <HardHat className="w-10 h-10 text-amber-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-4">Bem-vindo, Parceiro!</h2>
            <p className="text-slate-400 text-lg mb-8">
              O JV SmartSheets foi feito para você largar o caderno e controlar suas obras pelo celular.
            </p>
            <button onClick={nextStep} className="w-full bg-white text-slate-900 py-4 rounded-xl font-bold text-lg hover:bg-slate-200 transition-colors flex items-center justify-center gap-2">
              Vamos começar <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Step 2: Role/Focus */}
        {step === 2 && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-2 text-center">Qual seu principal objetivo?</h2>
            <p className="text-slate-400 mb-8 text-center">Isso ajuda a personalizar sua tela inicial.</p>
            
            <div className="space-y-4 mb-8">
              <button onClick={nextStep} className="w-full p-4 border-2 border-slate-700 rounded-xl flex items-center gap-4 hover:border-amber-500 hover:bg-slate-800 transition-all group text-left">
                <div className="bg-green-500/20 p-3 rounded-lg group-hover:bg-green-500/30">
                  <DollarSign className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <h3 className="font-bold text-white">Controlar o Dinheiro</h3>
                  <p className="text-sm text-slate-400">Saber quanto lucro e quanto gastei.</p>
                </div>
              </button>

              <button onClick={nextStep} className="w-full p-4 border-2 border-slate-700 rounded-xl flex items-center gap-4 hover:border-amber-500 hover:bg-slate-800 transition-all group text-left">
                <div className="bg-blue-500/20 p-3 rounded-lg group-hover:bg-blue-500/30">
                  <Hammer className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <h3 className="font-bold text-white">Organizar Obras</h3>
                  <p className="text-sm text-slate-400">Gerenciar clientes e prazos.</p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Ready */}
        {step === 3 && (
          <div className="text-center">
            <div className="bg-green-500/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-4">Tudo Pronto!</h2>
            <p className="text-slate-400 text-lg mb-8">
              Você já está com a versão <strong>PRO Gratuita</strong> ativada por 7 dias. Aproveite para cadastrar sua primeira obra.
            </p>
            <button onClick={onComplete} className="w-full bg-amber-500 text-slate-900 py-4 rounded-xl font-bold text-lg hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/20">
              Ir para meu Painel
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default Onboarding;