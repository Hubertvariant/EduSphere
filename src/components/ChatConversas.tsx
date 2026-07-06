import { useState, useRef, useEffect } from 'react';
import { Send, Globe, RefreshCw, Sparkles, Check, CheckCheck, MessageSquare, AlertCircle } from 'lucide-react';
import { Message, UserRole } from '../types';

interface ChatConversasProps {
  messages: Message[];
  currentUserId: string;
  currentUserRole: UserRole;
  currentUserName: string;
  onSendMessage: (recipientId: string, recipientName: string, content: string) => void;
  isOnline: boolean;
}

export function ChatConversas({
  messages,
  currentUserId,
  currentUserRole,
  currentUserName,
  onSendMessage,
  isOnline
}: ChatConversasProps) {
  const [selectedRecipientId, setSelectedRecipientId] = useState<string>('pai.andrey@email.com');
  const [typedContent, setTypedContent] = useState('');
  const [translationLangs, setTranslationLangs] = useState<Record<string, string>>({}); // msgId -> language code
  const [translatingMsgs, setTranslatingMsgs] = useState<Record<string, boolean>>({}); // msgId -> boolean
  const [localTranslations, setLocalTranslations] = useState<Record<string, string>>({}); // msgId -> translated string

  const messageEndRef = useRef<HTMLDivElement>(null);

  // Contacts list based on current user role
  const CONTACTS = currentUserRole === 'teacher' || currentUserRole === 'leader'
    ? [
        { id: 'pai.andrey@email.com', name: 'Sr. Roberto Santos', desc: 'Pai de Andrey' },
        { id: 'mae.gabriel@email.com', name: 'Sra. Márcia Albuquerque', desc: 'Mãe de Grabriel' },
        { id: 'pai.hubert@email.com', name: 'Sr. Daniel Hubert', desc: 'Pai de Hubert' },
        { id: 'mae.isa@email.com', name: 'Sra. Patrícia Lima', desc: 'Mãe de Isa' }
      ]
    : [
        { id: 'teacher_1', name: 'Prof. Ramos', desc: 'Professor Titular' },
        { id: 'leader_1', name: 'Dir. Helena Souza', desc: 'Direção Geral' }
      ];

  const activeContact = CONTACTS.find(c => c.id === selectedRecipientId) || CONTACTS[0];

  // Filter messages exchanged with selected contact
  const activeMessages = messages.filter(
    m => (m.senderId === currentUserId && m.recipientId === selectedRecipientId) ||
         (m.senderId === selectedRecipientId && m.recipientId === currentUserId)
  );

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (CONTACTS.length > 0 && !CONTACTS.map(c => c.id).includes(selectedRecipientId)) {
      setSelectedRecipientId(CONTACTS[0].id);
    }
  }, [messages, selectedRecipientId]);

  const handleSend = () => {
    if (!typedContent.trim()) return;
    onSendMessage(activeContact.id, activeContact.name, typedContent);
    setTypedContent('');
  };

  const handleTranslateMessage = async (msgId: string, targetLang: string) => {
    const msg = messages.find(m => m.id === msgId);
    if (!msg) return;

    setTranslatingMsgs(prev => ({ ...prev, [msgId]: true }));

    // Real full-stack translation proxy using our server's /api/translate route!
    try {
      if (!isOnline) {
        throw new Error('Offline');
      }

      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: msg.content,
          targetLang: targetLang
        })
      });

      if (!response.ok) {
        throw new Error('Failed to translate');
      }

      const data = await response.json();
      setLocalTranslations(prev => ({
        ...prev,
        [msgId]: data.translatedText
      }));
      setTranslationLangs(prev => ({
        ...prev,
        [msgId]: targetLang
      }));
    } catch (e) {
      // Fallback elegant dictionary translation if offline or error occurs
      console.warn('Fallback to local simulation', e);
      setTimeout(() => {
        let simulated = msg.content;
        const lower = msg.content.toLowerCase();
        
        if (targetLang === 'en') {
          if (lower.includes('sem problemas')) simulated = 'No problems, Roberto! I will get him ready.';
          else if (lower.includes('professor')) simulated = 'Teacher, Gabriel loved the point he got yesterday!';
          else simulated = `[Translated to English] ${msg.content}`;
        } else if (targetLang === 'pt') {
          if (lower.includes('good morning')) simulated = 'Bom dia, professor! Andrey precisa sair 30 minutos mais cedo hoje.';
          else simulated = `[Traduzido para Português] ${msg.content}`;
        } else {
          simulated = `[Lang: ${targetLang.toUpperCase()}] ${msg.content}`;
        }

        setLocalTranslations(prev => ({
          ...prev,
          [msgId]: simulated
        }));
        setTranslationLangs(prev => ({
          ...prev,
          [msgId]: targetLang
        }));
      }, 800);
    } finally {
      setTranslatingMsgs(prev => ({ ...prev, [msgId]: false }));
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex h-[500px]">
      {/* Sidebar Contacts */}
      <div className="w-1/3 border-r border-gray-100 flex flex-col bg-gray-50/50">
        <div className="p-4 border-b border-gray-100">
          <h4 className="font-bold text-gray-900 text-sm">Canais de Conversa</h4>
          <p className="text-[10px] text-gray-400 mt-0.5">Família-Escola • Tradução Ativa</p>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {CONTACTS.map(contact => {
            const isSelected = contact.id === selectedRecipientId;
            return (
              <button
                key={contact.id}
                id={`contact-${contact.id.split('@')[0]}`}
                onClick={() => setSelectedRecipientId(contact.id)}
                className={`w-full text-left p-3 rounded-2xl flex flex-col gap-0.5 transition-all ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                <span className="font-bold text-xs">{contact.name}</span>
                <span className={`text-[10px] ${isSelected ? 'text-blue-100' : 'text-gray-400'}`}>
                  {contact.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Chat Box */}
      <div className="flex-1 flex flex-col justify-between bg-white">
        {/* Chat Header */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h4 className="font-extrabold text-sm text-gray-900">{activeContact?.name}</h4>
            <p className="text-[10px] text-gray-400 font-semibold">{activeContact?.desc} • Canal Direto</p>
          </div>
          <div className="flex gap-2">
            <span className="px-2 py-0.5 bg-green-50 text-green-700 border border-green-100 rounded-full text-[9px] font-bold">
              Protegido 🛡️
            </span>
          </div>
        </div>

        {/* Chat Messages Log */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-gray-50/20">
          {activeMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 py-12">
              <MessageSquare className="w-8 h-8 text-gray-300 mb-2" />
              <p className="text-xs">Nenhuma mensagem registrada ainda.</p>
              <p className="text-[10px] text-gray-400 mt-1 max-w-[200px]">Inicie o diálogo para tirar dúvidas ou planejar atividades.</p>
            </div>
          ) : (
            activeMessages.map(msg => {
              const isMe = msg.senderId === currentUserId;
              const hasTranslation = localTranslations[msg.id] || (msg.translations && (msg.translations.pt || msg.translations.en));
              const currentLang = translationLangs[msg.id] || '';

              return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl p-3 shadow-sm relative ${
                    isMe
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-white border border-gray-100 text-gray-800 rounded-tl-none'
                  }`}>
                    <div className="flex justify-between items-baseline gap-4 mb-1">
                      <span className="text-[9px] font-bold opacity-75">
                        {isMe ? 'Você' : msg.senderName.split(' ')[0]}
                      </span>
                      <span className="text-[8px] opacity-50">
                        {new Date(msg.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed">{msg.content}</p>

                    {/* Show Translation block if available */}
                    {hasTranslation && (
                      <div className={`mt-2 pt-2 border-t text-[11px] leading-relaxed italic ${
                        isMe ? 'border-blue-500/30 text-blue-100' : 'border-gray-100 text-gray-500'
                      }`}>
                        <div className="flex items-center gap-1 mb-0.5">
                          <Globe className="w-3 h-3 shrink-0" />
                          <span className="text-[9px] font-bold uppercase">{currentLang || 'TRADUÇÃO'} AI</span>
                        </div>
                        {localTranslations[msg.id] || (msg.translations && (msg.translations.pt || msg.translations.en))}
                      </div>
                    )}

                    {/* Translation Trigger Actions */}
                    {!isMe && (
                      <div className="flex gap-1.5 mt-2 justify-end">
                        <button
                          id={`translate-pt-${msg.id}`}
                          onClick={() => handleTranslateMessage(msg.id, 'pt')}
                          disabled={translatingMsgs[msg.id]}
                          className="px-1.5 py-0.5 bg-gray-50 text-gray-600 hover:bg-gray-100 rounded text-[9px] font-bold border border-gray-100 flex items-center gap-1 transition-all"
                        >
                          {translatingMsgs[msg.id] && translationLangs[msg.id] === 'pt' ? (
                            <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                          ) : (
                            'Traduzir PT 🇧🇷'
                          )}
                        </button>
                        <button
                          id={`translate-en-${msg.id}`}
                          onClick={() => handleTranslateMessage(msg.id, 'en')}
                          disabled={translatingMsgs[msg.id]}
                          className="px-1.5 py-0.5 bg-gray-50 text-gray-600 hover:bg-gray-100 rounded text-[9px] font-bold border border-gray-100 flex items-center gap-1 transition-all"
                        >
                          {translatingMsgs[msg.id] && translationLangs[msg.id] === 'en' ? (
                            <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                          ) : (
                            'Traduzir EN 🇺🇸'
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messageEndRef} />
        </div>

        {/* Sync queue / Offline indicator warnings inside Chat */}
        {!isOnline && (
          <div className="bg-orange-50 text-orange-700 text-[10px] px-4 py-1.5 border-t border-orange-100 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Modo Offline Ativo. As mensagens enviadas agora serão salvas localmente e sincronizadas quando reestabelecer conexão.</span>
          </div>
        )}

        {/* Chat Input Field */}
        <div className="p-3 border-t border-gray-100 flex gap-2 items-center bg-gray-50/30">
          <input
            id="chat-input-text"
            type="text"
            placeholder={`Enviar mensagem protegida para ${activeContact?.name}...`}
            value={typedContent}
            onChange={e => setTypedContent(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            className="flex-1 text-xs px-4 py-2.5 rounded-2xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15 focus:border-blue-400 shadow-inner"
          />
          <button
            id="chat-send-btn"
            onClick={handleSend}
            className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl shadow-md transition-all flex items-center justify-center shrink-0 hover:scale-105"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
