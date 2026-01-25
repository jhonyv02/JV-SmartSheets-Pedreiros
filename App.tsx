import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Hammer, Wallet, Brain, Menu, X, LogOut, HardHat, Calculator, Crown, Star, Users, ScanLine } from 'lucide-react';
import { auth } from './services/firebase'; // Importando o serviço
import { onAuthStateChanged, signOut } from 'firebase/auth'; // Métodos do Firebase
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import Works from './components/Works';
import Finance from './components/Finance';
import GeminiAdvisor from './components/GeminiAdvisor';
import BudgetCalculator from './components/BudgetCalculator';
import UpgradePlan from './components/UpgradePlan';
import Onboarding from './components/Onboarding';
import AuthModal from './components/AuthModal'; 
import Team from './components/Team'; 
import AIMeasurement from './components/AIMeasurement'; 
import { Work, Transaction, ViewState, TeamMember, Measurement } from './types';
import { INITIAL_WORKS, INITIAL_TRANSACTIONS, INITIAL_TEAM } from './constants';

function App() {
  // Estado de Login gerenciado pelo Firebase Listener
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [userName, setUserName] = useState("Parceiro");

  // Onboarding persiste no LocalStorage
  const [hasOnboarded, setHasOnboarded] = useState(() => {
    return localStorage.getItem('jv_has_onboarded') === 'true';
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [currentView, setCurrentView] = useState<ViewState>('landing');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Application State com Persistência Local
  const [works, setWorks] = useState<Work[]>(() => {
    const saved = localStorage.getItem('jv_works');
    return saved ? JSON.parse(saved) : INITIAL_WORKS;
  });
  
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('jv_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [team, setTeam] = useState<TeamMember[]>(() => {
    const saved = localStorage.getItem('jv_team');
    return saved ? JSON.parse(saved) : INITIAL_TEAM;
  });

  const [measurements, setMeasurements] = useState<Measurement[]>(() => {
    const saved = localStorage.getItem('jv_measurements');
    return saved ? JSON.parse(saved) : [];
  });

  // Persistir dados sempre que mudarem
  useEffect(() => {
    if (isLoggedIn) {
      localStorage.setItem('jv_works', JSON.stringify(works));
      localStorage.setItem('jv_transactions', JSON.stringify(transactions));
      localStorage.setItem('jv_team', JSON.stringify(team));
      localStorage.setItem('jv_measurements', JSON.stringify(measurements));
    }
  }, [works, transactions, team, measurements, isLoggedIn]);

  // Efeito para monitorar o estado da autenticação do Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsLoggedIn(true);
        setUserName(user.displayName || user.email?.split('@')[0] || "Parceiro");
        // Se usuário logou, mas estava na landing page, vai pro dashboard (ou onboarding)
        if (currentView === 'landing') {
           if (!hasOnboarded) {
             setCurrentView('onboarding');
           } else {
             setCurrentView('dashboard');
           }
        }
      } else {
        setIsLoggedIn(false);
        setCurrentView('landing');
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, [hasOnboarded, currentView]);

  const handleOpenAuth = () => {
    setIsAuthModalOpen(true);
  };

  const handleCloseAuth = () => {
    setIsAuthModalOpen(false);
  };

  // Callback chamado pelo modal APÓS sucesso no Firebase
  const handleRegisterSuccess = (name: string) => {
    setUserName(name);
    setIsAuthModalOpen(false);
    
    // Verifica se já fez onboarding neste dispositivo
    const alreadyOnboarded = localStorage.getItem('jv_has_onboarded') === 'true';
    
    if (!alreadyOnboarded) {
      setHasOnboarded(false);
      // Se é a primeira vez mesmo, limpamos os dados de exemplo para começar limpo
      // Mas se o usuário recarregar a página antes de terminar, ele volta aqui. 
      // Vamos manter os dados iniciais vazios apenas se não tiver nada salvo no storage
      if (!localStorage.getItem('jv_works')) {
          setWorks([]); 
          setTransactions([]);
          setTeam([{ id: '1', name: name, role: 'Admin', status: 'online' }]); 
      }
      setCurrentView('onboarding');
    } else {
      setHasOnboarded(true);
      setCurrentView('dashboard');
    }
  };

  const handleCompleteOnboarding = () => {
    localStorage.setItem('jv_has_onboarded', 'true');
    setHasOnboarded(true);
    setCurrentView('dashboard');
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // NÃO removemos 'jv_has_onboarded' para que o usuário não precise refazer o onboarding ao voltar
      setIsPro(false);
      // Não limpamos os estados works/transactions aqui para que, ao logar novamente, os dados persistidos no localStorage sejam carregados.
      setCurrentView('landing');
    } catch (error) {
      console.error("Erro ao sair", error);
    }
  };

  const handleUpgradeSuccess = () => {
    setIsPro(true);
    setCurrentView('dashboard');
  };

  const NavItem = ({ view, icon: Icon, label, highlight = false }: { view: ViewState, icon: React.ElementType, label: string, highlight?: boolean }) => (
    <button
      onClick={() => {
        setCurrentView(view);
        setIsMobileMenuOpen(false);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
        currentView === view 
          ? 'bg-amber-500 text-slate-900 shadow-lg shadow-amber-900/50 font-bold' 
          : highlight 
            ? 'bg-gradient-to-r from-amber-500/20 to-yellow-600/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30'
            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
      }`}
    >
      <Icon className={`w-5 h-5 ${highlight ? 'text-amber-400' : ''}`} />
      {label}
    </button>
  );

  // Loading state simples enquanto verifica o Firebase
  if (loadingAuth) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-500">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-500"></div>
        <p>Carregando seu escritório...</p>
      </div>
    </div>;
  }

  if (!isLoggedIn) {
    return (
      <>
        <LandingPage onLogin={handleOpenAuth} />
        <AuthModal 
          isOpen={isAuthModalOpen} 
          onClose={handleCloseAuth} 
          onRegister={handleRegisterSuccess} 
        />
      </>
    );
  }

  if (currentView === 'onboarding') {
    return <Onboarding onComplete={handleCompleteOnboarding} />;
  }

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden font-sans text-slate-100">
      
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex w-64 bg-slate-900 flex-col p-4 border-r border-slate-800">
        <div className="flex items-center gap-3 px-2 mb-10 mt-2">
          <div className="bg-amber-500 p-2 rounded-lg shadow-lg shadow-amber-500/20">
            <HardHat className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-tight">JV SmartSheets</h1>
            <p className="text-slate-500 text-xs flex items-center gap-1">
              {isPro ? <span className="text-amber-400 font-bold flex items-center gap-1"><Crown className="w-3 h-3"/> PRO Ativo</span> : 'Versão Grátis'}
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          <NavItem view="dashboard" icon={LayoutDashboard} label="Visão Geral" />
          <NavItem view="works" icon={Hammer} label="Minhas Obras" />
          <NavItem view="calculator" icon={Calculator} label="Gerar Orçamento" />
          <NavItem view="finance" icon={Wallet} label="Livro Caixa" />
          <NavItem view="measure" icon={ScanLine} label="Medidor IA" />
          <NavItem view="team" icon={Users} label="Equipe & Chat" />
          <NavItem view="ai-advisor" icon={Brain} label="Consultor IA" />
          
          {!isPro && (
            <div className="pt-4 mt-2">
              <NavItem view="upgrade" icon={Crown} label="Seja PRO" highlight={true} />
            </div>
          )}
        </nav>

        <div className="pt-4 border-t border-slate-800">
           <button 
             onClick={handleLogout}
             className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all"
           >
             <LogOut className="w-5 h-5" />
             Sair
           </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-950">
        
        {/* Mobile Header */}
        <header className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center z-20 shadow-md border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="bg-amber-500 p-1.5 rounded-lg">
              <HardHat className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-slate-100">JV Pedreiros</span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-slate-300">
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </header>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-sm z-30 pt-20 px-4 space-y-2 md:hidden">
            <NavItem view="dashboard" icon={LayoutDashboard} label="Visão Geral" />
            <NavItem view="works" icon={Hammer} label="Minhas Obras" />
            <NavItem view="calculator" icon={Calculator} label="Gerar Orçamento" />
            <NavItem view="finance" icon={Wallet} label="Livro Caixa" />
            <NavItem view="measure" icon={ScanLine} label="Medidor IA" />
            <NavItem view="team" icon={Users} label="Equipe & Chat" />
            <NavItem view="ai-advisor" icon={Brain} label="Consultor IA" />
            {!isPro && (
              <NavItem view="upgrade" icon={Crown} label="Seja PRO" highlight={true} />
            )}
             <button 
               onClick={handleLogout}
               className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all border-t border-slate-800 mt-4"
             >
               <LogOut className="w-5 h-5" />
               Sair
             </button>
          </div>
        )}

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative scroll-smooth bg-slate-950 text-slate-100">
          <div className="max-w-7xl mx-auto h-full">
            {currentView === 'dashboard' && (
              <Dashboard 
                transactions={transactions} 
                works={works} 
                userName={userName}
                isPro={isPro}
                onUpgradeClick={() => setCurrentView('upgrade')}
                onViewAllWorks={() => setCurrentView('works')}
              />
            )}
            {currentView === 'works' && (
              <Works works={works} setWorks={setWorks} transactions={transactions} />
            )}
            {currentView === 'calculator' && (
              <BudgetCalculator />
            )}
            {currentView === 'finance' && (
              <Finance 
                transactions={transactions} 
                setTransactions={setTransactions} 
                works={works}
                isPro={isPro}
                onUpgrade={() => setCurrentView('upgrade')}
              />
            )}
            {currentView === 'measure' && (
              <AIMeasurement 
                works={works} 
                measurements={measurements} 
                onSaveMeasurement={(m) => setMeasurements([...measurements, m])} 
              />
            )}
            {currentView === 'team' && (
              <Team 
                team={team} 
                setTeam={setTeam} 
                currentUser={userName} 
                isPro={isPro} 
                onUpgrade={() => setCurrentView('upgrade')}
              />
            )}
            {currentView === 'ai-advisor' && (
              <GeminiAdvisor transactions={transactions} works={works} isPro={isPro} />
            )}
            {currentView === 'upgrade' && (
              <UpgradePlan onUpgrade={handleUpgradeSuccess} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;