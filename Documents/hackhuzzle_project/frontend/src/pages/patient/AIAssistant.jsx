import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, ShieldAlert } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const INITIAL_MSG = {
  role: 'assistant',
  text: "Hello! I'm your ClinervaAI Health Assistant. I can only answer questions based on your doctor-approved medical data. How can I help you today?",
};

export default function AIAssistant() {
  const { patient } = useAuth();
  const [messages, setMessages] = useState([INITIAL_MSG]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text }]);
    setLoading(true);
    try {
      const res = await api.post('/ai/chat', { message: text, patient_id: patient?.id || 1 });
      setMessages(prev => [...prev, { role: 'assistant', text: res.data.reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Sorry, I could not process that. Please try again.' }]);
    }
    finally { setLoading(false); }
  };

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

  return (
    <div className="portal-layout">
      <Sidebar type="patient" />
      <main className="main-content flex flex-col" style={{ height: '100vh', padding: 0 }}>
        {/* Header */}
        <div className="p-6 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <h1 className="text-xl font-bold gradient-text">AI Health Assistant</h1>
          <div className="flex items-center gap-2 mt-1">
            <ShieldAlert size={12} className="text-yellow-400" />
            <p className="text-xs" style={{ color: 'var(--color-muted)' }}>Answers based ONLY on your doctor-approved data · No general medical advice</p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                {/* Avatar */}
                <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center"
                  style={{ background: m.role === 'user' ? 'linear-gradient(135deg, rgba(56,189,248,0.3), rgba(129,140,248,0.3))' : 'linear-gradient(135deg, rgba(52,211,153,0.2), rgba(56,189,248,0.2))' }}>
                  {m.role === 'user' ? <User size={14} className="text-sky-400" /> : <Bot size={14} className="text-emerald-400" />}
                </div>
                {/* Bubble */}
                <div className={m.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                  <p className="text-sm leading-relaxed">{m.text}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <motion.div className="flex gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, rgba(52,211,153,0.2), rgba(56,189,248,0.2))' }}>
                <Bot size={14} className="text-emerald-400" />
              </div>
              <div className="chat-bubble-ai flex items-center gap-1 px-5 py-4">
                <div className="w-2 h-2 rounded-full bg-sky-400 dot-1" />
                <div className="w-2 h-2 rounded-full bg-purple-400 dot-2" />
                <div className="w-2 h-2 rounded-full bg-emerald-400 dot-3" />
              </div>
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex gap-3">
            <textarea
              className="input flex-1 resize-none"
              rows={1}
              placeholder="Ask about your health data…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              style={{ minHeight: '42px', maxHeight: '100px' }}
            />
            <motion.button onClick={send} disabled={loading || !input.trim()} className="btn-primary px-4"
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Send size={16} />
            </motion.button>
          </div>
        </div>
      </main>
    </div>
  );
}
