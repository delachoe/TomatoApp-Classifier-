import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Hello! I am your TomatoCare Virtual Assistant. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.id || 'anonymous',
          message: userMessage
        })
      });
      
      const data = await response.json();
      if (data.status === 'success') {
        setMessages(prev => [...prev, { role: 'bot', text: data.reply }]);
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'bot', text: error.message || 'Sorry, I am having trouble connecting right now. Please try again later.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Button with Pulsing Glow */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-4 rounded-full shadow-2xl transition-all duration-300 relative group ${
          isOpen ? 'bg-gray-200 text-gray-800 rotate-90' : 'bg-primary text-white hover:scale-110 active:scale-95'
        }`}
      >
        {!isOpen && (
          <span className="absolute inset-0 rounded-full bg-primary/40 animate-ping group-hover:animate-none"></span>
        )}
        <div className="relative z-10">
          {isOpen ? <X size={24} /> : <MessageCircle size={32} />}
        </div>
      </button>

      {/* Chat Window - Adjusted Position (lower) */}
      {isOpen && (
        <div className="absolute bottom-14 right-0 w-[350px] sm:w-[400px] h-[450px] max-h-[calc(100vh-100px)] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-100 animate-in fade-in slide-in-from-bottom-10">
          {/* Header */}
          <div className="p-6 bg-primary text-white flex items-center space-x-3">
            <div className="p-2 bg-white/20 rounded-xl">
              <Bot size={24} />
            </div>
            <div>
              <h3 className="font-bold">TomatoCare Virtual Assistant</h3>
              <p className="text-xs text-white/80">Tomato Care Expert • Online</p>
            </div>
          </div>

          {/* Messages */}
          <div 
            ref={scrollRef}
            className="flex-1 p-6 overflow-y-auto space-y-4 bg-gray-50/50"
          >
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-end flex-row-reverse'}`}>
                <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                  msg.role === 'user' 
                    ? 'bg-primary text-white rounded-tr-none' 
                    : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-end flex-row-reverse">
                <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm border border-gray-100 italic text-gray-400 text-xs flex items-center">
                  <Loader2 size={12} className="animate-spin mr-2" />
                  Botanist is thinking...
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100">
            <div className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your tomato plants..."
                className="w-full pl-4 pr-12 py-3 bg-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="absolute right-2 top-2 p-1.5 text-primary hover:bg-white rounded-lg transition-colors disabled:opacity-50"
              >
                <Send size={20} />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ChatWidget;
