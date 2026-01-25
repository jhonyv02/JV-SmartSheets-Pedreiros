import { Work, Transaction, Client, TeamMember, ChatMessage } from './types';

export const APP_NAME = "JV SmartSheets";
export const TAGLINE = "Pedreiros";

// Dados iniciais para demonstração (Simulando um usuário ativo)
export const INITIAL_WORKS: Work[] = [
  {
    id: '1',
    name: 'Reforma Banheiro Apto 102',
    clientName: 'Dona Maria',
    status: 'active',
    budget: 4500,
    startDate: '2024-02-15',
    progress: 60,
    totalInstallments: 2
  },
  {
    id: '2',
    name: 'Construção Muro Jd. Flores',
    clientName: 'Sr. João',
    status: 'pending',
    budget: 12000,
    startDate: '2024-03-10',
    progress: 0,
    totalInstallments: 4
  },
   {
    id: '3',
    name: 'Pintura Fachada Comercial',
    clientName: 'Loja Silva',
    status: 'completed',
    budget: 2800,
    startDate: '2024-01-20',
    progress: 100,
    totalInstallments: 1
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: '1', type: 'income', description: 'Entrada Reforma Banheiro', amount: 2250, date: '2024-02-15', workId: '1', category: 'Adiantamento', status: 'paid' },
  { id: '2', type: 'expense', description: 'Sacos de Cimento (10x)', amount: 350, date: '2024-02-16', workId: '1', category: 'Material', status: 'paid' },
  { id: '3', type: 'expense', description: 'Diária Ajudante (Marcos)', amount: 150, date: '2024-02-17', workId: '1', category: 'Ajudante', status: 'paid' },
  { id: '4', type: 'expense', description: 'Uber Ida/Volta', amount: 45, date: '2024-02-17', category: 'Transporte', status: 'paid' },
  { id: '5', type: 'income', description: 'Final Pintura Loja', amount: 2800, date: '2024-01-25', workId: '3', category: 'Empreitada', status: 'paid' },
  { id: '6', type: 'expense', description: 'Almoço Marmita', amount: 25, date: '2024-02-18', category: 'Alimentação', status: 'paid' },
  { id: '7', type: 'income', description: 'Parcela 2 Banheiro', amount: 2250, date: '2024-03-01', workId: '1', category: 'Mão de Obra', status: 'pending' },
  { id: '8', type: 'expense', description: 'Areia e Brita', amount: 600, date: '2024-03-11', workId: '2', category: 'Material', status: 'pending' },
];

export const INITIAL_TEAM: TeamMember[] = [
  { id: '1', name: 'Você', role: 'Admin', status: 'online' },
  { id: '2', name: 'Marcos Silva', role: 'Mestre', status: 'online' },
  { id: '3', name: 'José Pereira', role: 'Pedreiro', status: 'offline' },
  { id: '4', name: 'Ana Contábil', role: 'Financeiro', status: 'busy' },
];

export const INITIAL_CHAT: ChatMessage[] = [
  { id: '1', senderId: '2', senderName: 'Marcos Silva', text: 'Bom dia! O cimento chegou na obra do Jd. Flores?', timestamp: '08:30' },
  { id: '2', senderId: '1', senderName: 'Você', text: 'Chegou sim, acabei de dar baixa no sistema.', timestamp: '08:32' },
  { id: '3', senderId: '2', senderName: 'Marcos Silva', text: 'Beleza, vou começar a fundação.', timestamp: '08:33' },
];