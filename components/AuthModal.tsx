import React, { useState } from 'react';
import { HardHat, X, ArrowRight, User, Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { auth, googleProvider } from '../services/firebase';
import { signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, AuthError } from 'firebase/auth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegister: (name: string) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onRegister }) => {
  const [isLogin, setIsLogin] = useState(false); // Toggle entre Login e Cadastro
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  // Tradução de erros do Firebase para Português
  const handleFirebaseError = (error: AuthError) => {
    console.error("Firebase Error:", error.code, error.message);
    switch (error.code) {
      case 'auth/email-already-in-use':
        setError('Este e-mail já está em uso. Tente fazer login.');
        break;
      case 'auth/invalid-email':
        setError('E-mail inválido.');
        break;
      case 'auth/operation-not-allowed':
        setError('Operação não permitida.');
        break;
      case 'auth/weak-password':
        setError('A senha é muito fraca. Use pelo menos 6 caracteres.');
        break;
      case 'auth/user-disabled':
        setError('Este usuário foi desativado.');
        break;
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        setError('E-mail ou senha incorretos.');
        break;
      case 'auth/popup-closed-by-user':
        setError('Login com Google cancelado.');
        break;
      default:
        setError('Ocorreu um erro. Tente novamente.');
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      // O App.tsx vai detectar a mudança de auth, mas chamamos onRegister para fechar o modal e setar estados locais se necessário
      onRegister(user.displayName || "Usuário Google");
    } catch (error: any) {
      handleFirebaseError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (!isLogin && name.length < 3) {
      setError("Por favor, digite seu nome ou nome da empresa.");
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        // LOGIN
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        onRegister(user.displayName || user.email?.split('@')[0] || "Usuário");
      } else {
        // CADASTRO
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Atualizar o nome do usuário no perfil do Firebase
        await updateProfile(user, {
          displayName: name
        });
        
        onRegister(name);
      }
    } catch (error: any) {
      handleFirebaseError(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError(null);
    setEmail('');
    setPassword('');
    setName('');
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-slate-900 w-full max-w-md rounded-2xl border border-slate-800 shadow-2xl overflow-hidden animate-fade-in-up relative">
        
        {/* Header */}
        <div className="bg-slate-950 p-6 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-amber-500 p-1.5 rounded-lg">
              <HardHat className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-white text-lg">JV SmartSheets</span>
          </div>
          <button onClick={onClose} disabled={loading} className="text-slate-500 hover:text-white disabled:opacity-50">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <h2 className="text-2xl font-bold text-white mb-2">
            {isLogin ? 'Bem-vindo de volta!' : 'Crie sua conta Grátis'}
          </h2>
          <p className="text-slate-400 mb-6 text-sm">
            {isLogin ? 'Acesse suas obras e financeiro.' : 'Comece a controlar suas obras em 30 segundos.'}
          </p>

          {/* Google Login Button */}
          <button 
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full bg-white text-slate-700 hover:bg-slate-100 font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-3 mb-6 relative group"
          >
             {/* Google G Icon SVG */}
             <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M6.16 14.63c-.25-.75-.39-1.57-.39-2.45 0-.88.14-1.7.39-2.45V6.89H2.18c-1.73 3.44-1.73 7.6 0 11.04l3.98-3.3z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 6.89l3.98 3.3c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
            <span>{isLogin ? 'Entrar com Google' : 'Cadastrar com Google'}</span>
          </button>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-slate-900 text-slate-500">Ou continue com email</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm flex items-center gap-2 animate-fade-in">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            {!isLogin && (
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">Seu Nome ou Empresa</label>
                <div className="relative">
                  <User className="absolute left-3 top-3.5 w-5 h-5 text-slate-500" />
                  <input 
                    type="text" 
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:ring-2 focus:ring-amber-500 outline-none placeholder:text-slate-600 transition-all focus:border-transparent"
                    placeholder="Ex: João Construções"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 w-5 h-5 text-slate-500" />
                <input 
                  type="email" 
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:ring-2 focus:ring-amber-500 outline-none placeholder:text-slate-600 transition-all focus:border-transparent"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">Senha</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 w-5 h-5 text-slate-500" />
                <input 
                  type="password" 
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:ring-2 focus:ring-amber-500 outline-none placeholder:text-slate-600 transition-all focus:border-transparent"
                  placeholder="******"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className={`w-full font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 mt-2 shadow-lg ${
                loading 
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-900 shadow-amber-500/20'
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Processando...
                </>
              ) : (
                <>
                  {isLogin ? 'Entrar no Sistema' : 'Criar Conta Grátis'}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button 
              onClick={toggleMode}
              disabled={loading}
              className="text-slate-400 text-sm hover:text-white underline underline-offset-4 disabled:opacity-50"
            >
              {isLogin ? 'Não tem conta? Cadastre-se' : 'Já tem conta? Fazer Login'}
            </button>
          </div>
        </div>

        {/* Footer info */}
        <div className="bg-slate-950 p-4 text-center border-t border-slate-800">
          <p className="text-xs text-slate-500">Seus dados estão seguros e criptografados pelo Google.</p>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;