import React from 'react';
import { ArrowRight, CheckCircle, Shield, TrendingUp, Smartphone, HardHat, LayoutDashboard, Hammer, Wallet, Users, Lock, Crown } from 'lucide-react';

interface LandingPageProps {
  onLogin: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLogin }) => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col text-slate-100">
      {/* Header */}
      <header className="w-full py-6 px-4 md:px-8 flex justify-between items-center bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-amber-500 p-2 rounded-lg shadow-lg shadow-amber-500/20">
            <HardHat className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">JV SmartSheets <span className="hidden sm:inline text-amber-500">— Pedreiros</span></h1>
        </div>
        <button 
          onClick={onLogin}
          className="bg-slate-800 text-white border border-slate-700 px-5 py-2 rounded-full font-medium hover:bg-slate-700 transition-colors text-sm md:text-base"
        >
          Entrar / Cadastrar
        </button>
      </header>
      
      {/* PREVIEW INTERATIVO */}
      <div className="w-full bg-slate-950 border-b border-slate-800 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-900/10 via-slate-950 to-slate-950 pointer-events-none"></div>
        <div className="max-w-6xl mx-auto pt-10 pb-0 px-4 relative z-10">
          <div className="relative rounded-t-2xl border border-slate-800 border-b-0 bg-slate-900 shadow-2xl overflow-hidden mx-auto max-w-4xl transform translate-y-0 hover:translate-y-[-5px] transition-transform duration-500 group">
             {/* Fake Browser Header */}
             <div className="bg-slate-950 px-4 py-3 flex items-center gap-2 border-b border-slate-800">
               <div className="flex gap-1.5">
                 <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                 <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                 <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
               </div>
               <div className="flex-1 bg-slate-900 rounded-md h-6 mx-4 border border-slate-800 flex items-center px-3 text-[10px] text-slate-500 font-mono">
                 https://app.jvsmartsheets.com.br/dashboard
               </div>
             </div>
             
             {/* High Fidelity App Preview Content */}
             <div className="p-6 grid grid-cols-12 gap-6 opacity-100 select-none bg-slate-950/50">
               
               {/* Sidebar Fake */}
               <div className="hidden sm:flex col-span-3 bg-slate-900 rounded-xl border border-slate-800 p-3 flex-col gap-2 h-64">
                 <div className="flex items-center gap-2 p-2 bg-amber-500/10 text-amber-500 rounded-lg border border-amber-500/20 mb-2 cursor-pointer">
                    <LayoutDashboard className="w-4 h-4" />
                    <div className="h-2 w-20 bg-amber-500/40 rounded"></div>
                 </div>
                 <div className="flex items-center gap-2 p-2 text-slate-500 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer">
                    <Hammer className="w-4 h-4" />
                    <div className="h-2 w-16 bg-slate-700 rounded"></div>
                 </div>
                 <div className="flex items-center gap-2 p-2 text-slate-500 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer">
                    <Wallet className="w-4 h-4" />
                    <div className="h-2 w-14 bg-slate-700 rounded"></div>
                 </div>
                 <div className="flex items-center gap-2 p-2 text-slate-500 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer">
                    <Users className="w-4 h-4" />
                    <div className="h-2 w-12 bg-slate-700 rounded"></div>
                 </div>
                 
                 <div className="mt-auto p-3 bg-gradient-to-r from-amber-500/10 to-yellow-500/10 rounded-lg border border-amber-500/20">
                    <div className="flex items-center gap-2 mb-2 text-amber-500">
                      <Crown className="w-4 h-4" />
                      <span className="text-[10px] font-bold uppercase">Seja PRO</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                       <div className="h-full w-2/3 bg-amber-500"></div>
                    </div>
                 </div>
               </div>

               {/* Main Content Fake */}
               <div className="col-span-12 sm:col-span-9 space-y-4">
                 {/* Top Stats */}
                 <div className="flex gap-4">
                   <div className="flex-1 bg-slate-900 p-4 rounded-xl border border-slate-800 hover:border-green-500/30 transition-colors cursor-pointer group/card relative overflow-hidden">
                     <div className="absolute top-0 right-0 p-2 opacity-10 group-hover/card:opacity-20 transition-opacity">
                        <TrendingUp className="w-12 h-12 text-green-500" />
                     </div>
                     <div className="text-xs text-slate-500 mb-1 font-medium uppercase tracking-wider">Lucro Líquido</div>
                     <div className="text-2xl font-bold text-white">R$ 4.250,00</div>
                     <div className="text-[10px] text-green-400 mt-1 flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" /> +12% esse mês
                     </div>
                   </div>
                   <div className="flex-1 bg-slate-900 p-4 rounded-xl border border-slate-800 hover:border-blue-500/30 transition-colors cursor-pointer group/card relative overflow-hidden">
                     <div className="absolute top-0 right-0 p-2 opacity-10 group-hover/card:opacity-20 transition-opacity">
                        <Wallet className="w-12 h-12 text-blue-500" />
                     </div>
                     <div className="text-xs text-slate-500 mb-1 font-medium uppercase tracking-wider">A Receber</div>
                     <div className="text-2xl font-bold text-blue-400">R$ 1.800,00</div>
                     <div className="text-[10px] text-slate-400 mt-1">
                        2 pagamentos pendentes
                     </div>
                   </div>
                 </div>

                 {/* Recent Works List */}
                 <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                   <div className="flex justify-between mb-4 items-center">
                     <div className="text-sm font-bold text-white">Obras Recentes</div>
                     <div className="text-[10px] text-amber-500 cursor-pointer hover:underline">Ver todas</div>
                   </div>
                   <div className="space-y-3">
                      {/* Item 1 */}
                      <div className="flex justify-between items-center p-3 bg-slate-950 rounded-lg border border-slate-800 hover:border-slate-700 transition-colors cursor-pointer">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                              <Hammer className="w-4 h-4 text-slate-400" />
                           </div>
                           <div>
                              <div className="text-xs font-bold text-slate-200">Reforma Banheiro</div>
                              <div className="text-[10px] text-slate-500">Cliente: Dona Maria</div>
                           </div>
                        </div>
                        <span className="text-[10px] bg-green-500/10 text-green-400 px-2 py-1 rounded-full font-bold">Em Dia</span>
                      </div>
                      
                      {/* Item 2 */}
                       <div className="flex justify-between items-center p-3 bg-slate-950 rounded-lg border border-slate-800 hover:border-slate-700 transition-colors cursor-pointer">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                              <Hammer className="w-4 h-4 text-slate-400" />
                           </div>
                           <div>
                              <div className="text-xs font-bold text-slate-200">Muro Jd. Flores</div>
                              <div className="text-[10px] text-slate-500">Cliente: Sr. João</div>
                           </div>
                        </div>
                        <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-1 rounded-full font-bold">Iniciando</span>
                      </div>
                   </div>
                 </div>
               </div>
             </div>
             
             {/* Overlay Gradient for Fade effect at bottom */}
             <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-slate-900 via-slate-900/80 to-transparent pointer-events-none"></div>
             
             {/* Call to Action Floating */}
             <div className="absolute bottom-8 left-0 w-full text-center z-20">
               <span className="text-slate-300 text-xs font-medium bg-slate-800/90 px-4 py-2 rounded-full border border-slate-700 backdrop-blur-md shadow-xl flex items-center gap-2 w-fit mx-auto animate-bounce">
                 <Smartphone className="w-3 h-3 text-amber-500" />
                 Toque para testar o sistema real
               </span>
             </div>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <main className="flex-grow">
        <section className="py-16 md:py-24 px-4 text-center max-w-4xl mx-auto">
          <div className="inline-block bg-amber-500/10 text-amber-400 border border-amber-500/20 px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
            Feito para Pedreiros, Eletricistas e Mestres de Obra
          </div>
          <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-6 leading-tight">
            Controle suas Obras e Dinheiro <span className="text-amber-500">sem dor de cabeça.</span>
          </h2>
          <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Abandone o caderninho. Tenha o controle total de empreitadas, diárias e lucros no seu celular. Simples como o Zap.
          </p>
          <button 
            onClick={onLogin}
            className="bg-amber-500 text-slate-900 px-8 py-4 rounded-xl text-lg font-bold shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition-all flex items-center gap-2 mx-auto transform hover:-translate-y-1"
          >
            Começar Grátis Agora <ArrowRight className="w-5 h-5" />
          </button>
          <p className="mt-4 text-sm text-slate-500">
            Não precisa de cartão de crédito • Instalação em 30 segundos
          </p>
        </section>

        {/* Benefits Grid */}
        <section className="bg-slate-900 py-16 px-4 border-t border-slate-800">
          <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
            <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 hover:border-green-500/50 transition-colors group">
              <TrendingUp className="w-10 h-10 text-green-500 mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold mb-2 text-white">Saiba seu Lucro Real</h3>
              <p className="text-slate-400">Descubra exatamente quanto sobra no bolso em cada empreitada. Nunca mais pague para trabalhar.</p>
            </div>
            <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 hover:border-blue-500/50 transition-colors group">
              <Smartphone className="w-10 h-10 text-blue-500 mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold mb-2 text-white">Escritório no Bolso</h3>
              <p className="text-slate-400">Anote gastos de material e pagamentos de ajudante na hora. Funciona em qualquer celular.</p>
            </div>
            <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 hover:border-amber-500/50 transition-colors group">
              <Shield className="w-10 h-10 text-amber-500 mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold mb-2 text-white">Profissionalismo</h3>
              <p className="text-slate-400">Envie relatórios bonitos para seus clientes e passe mais confiança e credibilidade.</p>
            </div>
          </div>
        </section>

        {/* Social Proof */}
        <section className="py-16 px-4 bg-slate-950 text-white text-center border-t border-slate-800">
          <h3 className="text-2xl font-bold mb-8">Quem usa, recomenda</h3>
          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
            <div className="bg-slate-900 p-6 rounded-xl text-left border border-slate-800">
              <p className="italic text-slate-300 mb-4">"Antes eu misturava o dinheiro da obra com o de casa. Agora sei exatamente quanto ganho. O JV SmartSheets salvou meu casamento!"</p>
              <div className="font-bold text-amber-500">- Antônio Carlos, Pedreiro</div>
            </div>
            <div className="bg-slate-900 p-6 rounded-xl text-left border border-slate-800">
              <p className="italic text-slate-300 mb-4">"Muito simples de usar. Não tem aquelas frescuras de sistema complicado. É baixar e usar."</p>
              <div className="font-bold text-amber-500">- Marcos Lima, Eletricista</div>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="py-16 px-4 max-w-5xl mx-auto">
          <h3 className="text-3xl font-bold text-center mb-10 text-white">Escolha seu Plano</h3>
          <div className="grid md:grid-cols-3 gap-8 items-start">
            {/* Free */}
            <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-sm">
              <h4 className="text-xl font-bold text-white mb-2">Iniciante</h4>
              <div className="text-4xl font-extrabold mb-4 text-white">Grátis</div>
              <ul className="space-y-3 mb-8 text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle className="w-5 h-5 text-green-500" /> Até 2 obras ativas</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-5 h-5 text-green-500" /> Controle financeiro básico</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-5 h-5 text-green-500" /> App Web</li>
              </ul>
              <button onClick={onLogin} className="w-full py-3 border-2 border-slate-700 rounded-xl font-bold text-white hover:border-slate-500 transition-colors">
                Cadastrar Grátis
              </button>
            </div>

            {/* Pro - Featured */}
            <div className="bg-slate-900 p-8 rounded-2xl border-2 border-amber-500 shadow-xl shadow-amber-500/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-amber-500 text-slate-900 text-xs font-bold px-3 py-1 rounded-bl-xl">MAIS VENDIDO</div>
              <h4 className="text-xl font-bold text-white mb-2">Profissional</h4>
              <div className="text-4xl font-extrabold mb-1 text-white">R$ 19,90<span className="text-sm font-normal text-slate-400">/mês</span></div>
              <p className="text-sm text-amber-400 mb-4">Menos de R$ 1,00 por dia</p>
              <ul className="space-y-3 mb-8 text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle className="w-5 h-5 text-amber-500" /> Obras ilimitadas</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-5 h-5 text-amber-500" /> Controle de Pendências</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-5 h-5 text-amber-500" /> Consultor IA Financeiro</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-5 h-5 text-amber-500" /> Backup Automático</li>
              </ul>
              <button onClick={onLogin} className="w-full py-3 bg-amber-500 text-slate-900 rounded-xl font-bold hover:bg-amber-400 transition-colors shadow-md">
                Criar Conta Grátis
              </button>
            </div>

            {/* Team */}
            <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-sm">
              <h4 className="text-xl font-bold text-white mb-2">Equipe</h4>
              <div className="text-4xl font-extrabold mb-4 text-white">R$ 59,90<span className="text-sm font-normal text-slate-400">/mês</span></div>
              <ul className="space-y-3 mb-8 text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle className="w-5 h-5 text-green-500" /> Tudo do Profissional</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-5 h-5 text-green-500" /> Até 10 usuários</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-5 h-5 text-green-500" /> Chat em Tempo Real</li>
              </ul>
              <button onClick={onLogin} className="w-full py-3 border-2 border-slate-700 rounded-xl font-bold text-white hover:border-slate-500 transition-colors">
                Falar com Vendas
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 py-8 text-center text-slate-500 text-sm border-t border-slate-800">
        <p>&copy; 2024 JV SmartSheets. Todos os direitos reservados.</p>
        <p className="mt-2">Feito para o trabalhador brasileiro.</p>
      </footer>
    </div>
  );
};

export default LandingPage;