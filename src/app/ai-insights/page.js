'use client';
import { useState, useRef, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import MarkdownText from '@/components/MarkdownText';
import { Sparkles, Send, Loader2, RefreshCw, User, Bot } from 'lucide-react';

const QUICK_PROMPTS = [
  'Analyze my spending patterns this month',
  'How can I reduce my expenses?',
  'Which category am I overspending in?',
  'Give me tips to save more money',
  'Am I on track with my budgets?',
  'What is my biggest expense category?',
];

export default function AIInsightsPage() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "👋 Hello! I'm your AI financial advisor powered by Google Gemini. I have access to all your transactions and budgets.\n\nYou can ask me anything about your finances — like spending patterns, budget advice, or ways to save more. What would you like to know?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const token = () => localStorage.getItem('auth-token');

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');

    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ type: 'chat', message: msg }),
      });
      const data = await res.json();
      const reply = data.response || data.error || 'Sorry, I could not process that.';
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection error. Please check your Gemini API key.' }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{ role: 'assistant', content: "Chat cleared! How can I help you with your finances today?" }]);
  };

  return (
    <AppLayout>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', maxHeight: '100dvh', overflow: 'hidden' }}>
        <style>{`
          @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
          @keyframes spin { to { transform: rotate(360deg); } }
          @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
          .quick-prompt-btn:hover { border-color: #7c6af7 !important; color: #7c6af7 !important; }
          .send-btn:hover:not(:disabled) { opacity: 0.85; }
        `}</style>

        {/* Header */}
        <div style={{ padding: 'clamp(0.75rem, 2vw, 1.25rem) clamp(1rem, 3vw, 1.5rem)', borderBottom: '1px solid #1e1e2a', background: '#111118', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(124,106,247,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Sparkles size={20} color="#7c6af7" />
            </div>
            <div>
              <h1 style={{ fontSize: 'clamp(0.95rem, 2.5vw, 1.1rem)', fontWeight: '700', color: '#f0f0ff', letterSpacing: '-0.01em' }}>AI Financial Advisor</h1>
              <p style={{ fontSize: '0.72rem', color: '#9090b0', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22d3a0', display: 'inline-block' }} />
                Powered by Google Gemini
              </p>
            </div>
          </div>
          <button onClick={clearChat} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 12px', background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '10px', color: '#9090b0', cursor: 'pointer', fontSize: '0.78rem', fontFamily: 'Space Grotesk, sans-serif', flexShrink: 0 }}>
            <RefreshCw size={13} /> <span>Clear</span>
          </button>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflow: 'auto', padding: 'clamp(1rem, 3vw, 1.5rem)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', animation: 'fadeIn 0.3s ease', ...(msg.role === 'user' ? { flexDirection: 'row-reverse' } : {}) }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '10px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...(msg.role === 'assistant' ? { background: 'rgba(124,106,247,0.15)' } : { background: 'linear-gradient(135deg, #7c6af7, #5b8af0)' }) }}>
                {msg.role === 'assistant' ? <Bot size={17} color="#7c6af7" /> : <User size={17} color="#fff" />}
              </div>
              <div style={{ maxWidth: 'min(75%, calc(100vw - 100px))', ...(msg.role === 'user' ? { alignItems: 'flex-end', display: 'flex', flexDirection: 'column' } : {}) }}>
                <div style={{ padding: '12px 16px', borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px', background: msg.role === 'user' ? 'linear-gradient(135deg, #7c6af7, #5b8af0)' : '#16161f', border: msg.role === 'assistant' ? '1px solid #2a2a3a' : 'none' }}>
                  {msg.role === 'assistant' ? (
                    <MarkdownText content={msg.content} />
                  ) : (
                    <p style={{ fontSize: '0.875rem', lineHeight: '1.65', color: '#fff', whiteSpace: 'pre-wrap', margin: 0 }}>{msg.content}</p>
                  )}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', animation: 'fadeIn 0.3s ease' }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'rgba(124,106,247,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Bot size={17} color="#7c6af7" />
              </div>
              <div style={{ padding: '14px 18px', background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '4px 16px 16px 16px', display: 'flex', gap: '6px', alignItems: 'center' }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#7c6af7', animation: `pulse 1.2s ease ${i * 0.2}s infinite` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick prompts */}
        {messages.length <= 2 && (
          <div style={{ padding: '0 clamp(1rem, 3vw, 1.5rem) 0.75rem', display: 'flex', gap: '6px', flexWrap: 'wrap', flexShrink: 0 }}>
            {QUICK_PROMPTS.map((p, i) => (
              <button key={i} className="quick-prompt-btn" onClick={() => sendMessage(p)} style={{ padding: '6px 13px', background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '100px', color: '#9090b0', fontSize: '0.75rem', cursor: 'pointer', fontFamily: 'Space Grotesk, sans-serif', transition: 'all 0.15s', whiteSpace: 'nowrap' }}>
                {p}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={{ padding: 'clamp(0.75rem, 2vw, 1rem) clamp(1rem, 3vw, 1.5rem)', borderTop: '1px solid #1e1e2a', background: '#111118', flexShrink: 0 }}>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '14px', padding: '10px 10px 10px 16px', transition: 'border-color 0.2s' }}
            onFocusCapture={e => e.currentTarget.style.borderColor = '#7c6af7'}
            onBlurCapture={e => e.currentTarget.style.borderColor = '#2a2a3a'}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder="Ask about your finances... (Enter to send)"
              rows={1}
              style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: '#f0f0ff', fontSize: 'clamp(0.82rem, 2vw, 0.9rem)', resize: 'none', fontFamily: 'Space Grotesk, sans-serif', lineHeight: '1.5', maxHeight: '120px', overflowY: 'auto' }}
            />
            <button className="send-btn" onClick={() => sendMessage()} disabled={loading || !input.trim()}
              style={{ width: '36px', height: '36px', borderRadius: '10px', background: input.trim() && !loading ? 'linear-gradient(135deg, #7c6af7, #5b8af0)' : '#2a2a3a', border: 'none', color: '#fff', cursor: input.trim() && !loading ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s' }}>
              {loading ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={15} />}
            </button>
          </div>
          <p style={{ fontSize: '0.68rem', color: '#5a5a7a', textAlign: 'center', marginTop: '7px' }}>AI analyzes your actual transaction data · Powered by Gemini Flash</p>
        </div>
      </div>
    </AppLayout>
  );
}