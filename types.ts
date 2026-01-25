export interface Work {
  id: string;
  name: string;
  clientName: string;
  status: 'active' | 'completed' | 'pending';
  budget: number;
  downPayment?: number; // Novo campo: Valor da entrada/sinal
  startDate: string;
  progress: number;
  totalInstallments?: number; // Novo campo: número de parcelas
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  description: string;
  amount: number;
  date: string;
  workId?: string; // Optional: link to a specific work
  category: string;
  status: 'paid' | 'pending'; // New: Control parcelamentos/pendencias
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: 'Admin' | 'Mestre' | 'Pedreiro' | 'Financeiro';
  status: 'online' | 'offline' | 'busy';
  avatar?: string; // Iniciais ou URL
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isSystem?: boolean;
}

export interface Measurement {
  id: string;
  workId: string; // Obrigatório vincular a uma obra ou 'geral'
  workName: string;
  imageUrl: string;
  objectName: string;
  width: number | null;
  height: number | null;
  area: number | null;
  date: string;
}

export type ViewState = 'landing' | 'onboarding' | 'dashboard' | 'works' | 'finance' | 'ai-advisor' | 'calculator' | 'upgrade' | 'team' | 'measure';

export interface DashboardStats {
  totalRevenue: number;
  totalExpenses: number;
  profit: number;
  activeWorks: number;
  pendingIncome: number;
  pendingExpense: number;
}