import React, { useState, useEffect, useRef } from 'react';
import { Users, Circle, Send, Plus, MoreVertical, Search, MessageSquare, Phone, UserPlus, X, Lock, Crown, CheckCircle } from 'lucide-react';
import { TeamMember, ChatMessage } from '../types';

interface TeamProps {
  team: TeamMember[];
  setTeam: React.Dispatch<React.SetStateAction<TeamMember[]>>;
  currentUser: string;
  isPro: boolean;
  onUpgrade: () => void;
}

const Team: React.FC<TeamProps> = ({ team, setTeam, currentUser, isPro, onUpgrade }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', senderId: '2', senderName: 'Marcos Silva', text: 'Bom dia! O cimento chegou na obra do Jd. Flores?', timestamp: '08:30' },
    { id: '2', senderId: '1', senderName: 'Você', text: 'Chegou sim, acabei de dar baixa no sistema.', timestamp: '08:32' },
    { id: '3', senderId: '2', senderName: 'Marcos Silva', text: 'Beleza, vou começar a fundação.', timestamp: '08:33' },
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('Pedreiro');
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (isPro) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isPro]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const msg: ChatMessage = {
      id: Date.now().toString(),
      senderId: '1',
      senderName: 'Você',
      text: newMessage,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages([...messages, msg]);
    setNewMessage('');

    // Simular resposta automática
    setTimeout(() => {
      const reply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        senderId: '2',
        senderName: 'Marcos Silva',
        text: 'Combinado! 👍',
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, reply]);
    }, 2000);
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (team.length >= 10) {
      alert("Limite de 10 usuários atingido.");
      return;
    }
    
    const newMember: TeamMember = {
      id: Date.now().toString(),
      name: newMemberName,
      role: newMemberRole as any,
      status: 'offline'
    };

    setTeam([...team, newMember]);
    setIsInviteModalOpen(false);
    setNewMemberName('');
    
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      senderId: 'sys',
      senderName: 'Sistema',
      text: `${newMemberName} entrou na equipe como ${newMemberRole}.`,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      isSystem: true
    }]);
  };

  // --- PAYWALL / BLOQUEIO PARA FREE ---
  if (!isPro) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center animate-fade-in pb-20 md:pb-0">
        <div className="max-w-2xl w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 md:p-12 relative overflow-hidden shadow-2xl">
          {/* Background Effects */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
          
          <div className="relative z-10 flex flex-col items-center">
            <div className="bg-slate-800 p-4 rounded-full mb-6 relative">
              <Users className="w-10 h-10 text-slate-400" />
              <div className="absolute -top-1 -right-1 bg-amber-500 rounded-full p-1.5 border-4 border-slate-900">
                <Lock className="w-4 h-4 text-slate-900" />
              </div>
            </div>

            <h2 className="text-3xl font-bold text-white mb-3">
              Desbloqueie o Modo Equipe
            </h2>
            <p className="text-slate-400 text-lg mb-8 max-w-lg">
              Gerencie seus funcionários e comunique-se com a obra em tempo real sem sair do aplicativo.
            </p>

            <div className="grid md:grid-cols-2 gap-4 w-full mb-8 text-left">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-start gap-3">
                <MessageSquare className="w-5 h-5 text-green-500 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white">Chat em Tempo Real</h4>
                  <p className="text-xs text-slate-400">Chega de misturar obra com conversas pessoais no WhatsApp.</p>
                </div>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-start gap-3">
                <Users className="w-5 h-5 text-blue-500 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white">Gestão de Membros</h4>
                  <p className="text-xs text-slate-400">Adicione mestres, pedreiros e financeiro. Saiba quem está online.</p>
                </div>
              </div>
            </div>

            <button 
              onClick={onUpgrade}
              className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 font-bold text-white transition-all duration-200 bg-amber-600 font-lg rounded-xl hover:bg-amber-500 hover:shadow-lg hover:shadow-amber-500/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-600"
            >
              <Crown className="w-5 h-5" />
              Liberar Acesso Agora
            </button>
            <p className="mt-4 text-xs text-slate-500">Disponível nos planos Profissional e Equipe.</p>
          </div>
        </div>
      </div>
    );
  }

  // --- CONTEÚDO PARA PRO / TEAM ---
  return (
    <div className="flex h-[calc(100vh-140px)] md:h-[calc(100vh-60px)] gap-6 pb-4 animate-fade-in">
      
      {/* LEFT COLUMN: TEAM LIST */}
      <div className="w-full md:w-80 bg-slate-900 rounded-2xl border border-slate-800 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950">
          <div>
            <h2 className="text-white font-bold text-lg">Minha Equipe</h2>
            <p className="text-xs text-slate-400">{team.length}/10 Usuários</p>
          </div>
          <button 
            onClick={() => setIsInviteModalOpen(true)}
            className="bg-amber-500 hover:bg-amber-400 text-slate-900 p-2 rounded-lg transition-colors"
          >
            <UserPlus className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="p-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-500 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Buscar membro..." 
              className="w-full bg-slate-800 text-sm text-white rounded-lg pl-9 pr-3 py-2 outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {team.map(member => (
            <div key={member.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold border border-slate-600">
                    {member.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-900 ${
                    member.status === 'online' ? 'bg-green-500' : 
                    member.status === 'busy' ? 'bg-red-500' : 'bg-slate-500'
                  }`}></div>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{member.name} {member.id === '1' && '(Você)'}</h3>
                  <p className="text-xs text-slate-400">{member.role}</p>
                </div>
              </div>
              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="text-slate-400 hover:text-white"><MoreVertical className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT COLUMN: CHAT */}
      <div className="hidden md:flex flex-1 bg-slate-900 rounded-2xl border border-slate-800 flex-col overflow-hidden relative">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950 flex justify-between items-center shadow-sm z-10">
          <div className="flex items-center gap-3">
            <div className="bg-slate-800 p-2 rounded-lg">
              <MessageSquare className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h3 className="font-bold text-white">Chat Geral da Obra</h3>
              <p className="text-xs text-green-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                Online agora
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white">
              <Phone className="w-5 h-5" />
            </button>
            <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white">
              <MoreVertical className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-900">
          {messages.map(msg => {
            if (msg.isSystem) {
              return (
                <div key={msg.id} className="flex justify-center my-4">
                  <span className="bg-slate-800 text-slate-400 text-xs px-3 py-1 rounded-full">{msg.text}</span>
                </div>
              );
            }
            const isMe = msg.senderId === '1';
            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                  <div className={`flex items-end gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                    {!isMe && (
                      <div className="w-8 h-8 rounded-full bg-slate-700 flex-shrink-0 flex items-center justify-center text-xs text-white font-bold border border-slate-600">
                        {msg.senderName.substring(0, 1)}
                      </div>
                    )}
                    <div className={`p-3 rounded-2xl text-sm leading-relaxed ${
                      isMe 
                        ? 'bg-amber-500 text-slate-900 rounded-tr-none' 
                        : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 px-2">{msg.timestamp}</span>
                </div>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {/* Chat Input */}
        <div className="p-4 bg-slate-950 border-t border-slate-800">
          <form onSubmit={handleSendMessage} className="flex items-center gap-3">
            <button type="button" className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white hover:bg-slate-700">
               <Plus className="w-5 h-5" />
            </button>
            <input 
              type="text" 
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Digite uma mensagem..." 
              className="flex-1 bg-slate-800 text-white rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-500 border border-slate-700 placeholder:text-slate-500"
            />
            <button 
              type="submit" 
              className={`p-3 rounded-xl transition-all ${
                newMessage.trim() 
                  ? 'bg-amber-500 text-slate-900 hover:bg-amber-400 shadow-lg shadow-amber-500/20' 
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
              disabled={!newMessage.trim()}
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>

      {/* MOBILE WARNING (If on mobile, Chat replaces the list or handled differently) */}
      <div className="md:hidden fixed bottom-20 right-4 z-40">
        <button className="bg-amber-500 text-slate-900 p-4 rounded-full shadow-lg shadow-amber-500/30 font-bold flex items-center gap-2">
          <MessageSquare className="w-5 h-5" /> Chat
        </button>
      </div>

      {/* ADD MEMBER MODAL */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm p-6 animate-fade-in-up">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-amber-500" /> Adicionar Membro
              </h3>
              <button onClick={() => setIsInviteModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">Nome</label>
                <input 
                  required
                  type="text" 
                  value={newMemberName}
                  onChange={e => setNewMemberName(e.target.value)}
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-amber-500"
                  placeholder="Ex: João Pedreiro"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">Função</label>
                <select 
                  value={newMemberRole}
                  onChange={e => setNewMemberRole(e.target.value)}
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-amber-500"
                >
                  <option value="Pedreiro">Pedreiro</option>
                  <option value="Mestre">Mestre de Obras</option>
                  <option value="Financeiro">Financeiro</option>
                  <option value="Ajudante">Ajudante</option>
                </select>
              </div>

              <button 
                type="submit" 
                className="w-full bg-amber-500 text-slate-900 py-3 rounded-xl font-bold hover:bg-amber-400 transition-colors mt-2"
              >
                Enviar Convite
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Team;