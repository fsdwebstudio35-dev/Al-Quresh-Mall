import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, MessageSquare, X, Send, Bot, User } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

interface Message {
  sender: 'ai' | 'user';
  text: string;
}

export const AIAssistantModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { sender: 'ai', text: 'Welcome to Al-Quresh Mall! I am your AI Shopping Concierge. Looking for exquisite gold jewelry, high-end electronics, or bespoke perfumes? Ask me anything!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { products, stores } = useApp();

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const apiKey = process.env.GEMINI_API_KEY || '';
      if (!apiKey) {
        // Fallback simulation if key not set
        setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            { sender: 'ai', text: `Based on your request "${userMsg}", I recommend exploring our MOCK flagship stores like Al-Quresh Royal Gold and Dubai Elite Tech Emporium. We have fantastic items matching your criteria!` }
          ]);
          setLoading(false);
        }, 1000);
        return;
      }

      const ai = new GoogleGenAI({ apiKey });
      const storeSummary = stores.map(s => `${s.name} (${s.category})`).join(', ');
      const productSummary = products.map(p => `${p.name} - $${p.price} (${p.storeName})`).join('; ');

      const prompt = `You are the AI Concierge for Al-Quresh Mall, an international multi-vendor luxury marketplace. Here are our stores: ${storeSummary}. Here are some top products: ${productSummary}. User asks: "${userMsg}". Give a concise, helpful, luxurious and professional recommendation.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });

      const reply = response.text || 'I recommend exploring our featured luxury collections on Al-Quresh Mall!';
      setMessages((prev) => [...prev, { sender: 'ai', text: reply }]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: 'I am here to help you find the finest gold jewelry, electronics, and couture at Al-Quresh Mall!' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Concierge Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 left-6 z-40 bg-[#FFD500] hover:bg-[#ffc200] text-[#171717] p-4 rounded-full shadow-2xl flex items-center gap-2 font-bold text-xs transition-all hover:scale-105 border-2 border-[#171717]"
        title="AI Shopping Concierge"
      >
        <Sparkles className="w-5 h-5 text-[#36A852]" />
        <span className="hidden sm:inline">AI Mall Concierge</span>
      </button>

      {/* Modal / Chat Window */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#171717] text-white w-full sm:max-w-md h-[550px] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-gray-800 flex flex-col overflow-hidden">
            
            {/* Header */}
            <div className="bg-[#151515] px-6 py-4 border-b border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#FFD500] rounded-xl flex items-center justify-center text-[#171717]">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">Al-Quresh AI Concierge</h3>
                  <p className="text-[10px] text-[#36A852] font-semibold flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#36A852] animate-pulse"></span>
                    Online & Ready to Assist
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-full hover:bg-gray-800 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex items-start gap-2.5 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    m.sender === 'user' ? 'bg-[#36A852] text-white' : 'bg-[#FFD500] text-[#171717]'
                  }`}>
                    {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={`max-w-[75%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#36A852] text-white rounded-br-none'
                      : 'bg-[#151515] text-gray-200 border border-gray-800 rounded-bl-none'
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <div className="w-2 h-2 bg-[#FFD500] rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-[#36A852] rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 bg-[#FFD500] rounded-full animate-bounce [animation-delay:0.4s]"></div>
                  <span>AI Concierge is searching mall collections...</span>
                </div>
              )}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-4 bg-[#151515] border-t border-gray-800 flex items-center gap-2">
              <input
                type="text"
                placeholder="Ask about gold, electronics, oud..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-[#171717] border border-gray-800 text-white px-4 py-2.5 rounded-xl text-xs focus:outline-none focus:border-[#36A852]"
              />
              <button
                type="submit"
                disabled={loading}
                className="bg-[#FFD500] hover:bg-[#ffc200] text-[#171717] p-2.5 rounded-xl transition-all shadow font-bold"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

          </div>
        </div>
      )}
    </>
  );
};
