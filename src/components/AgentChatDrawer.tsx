import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  Bot,
  User,
  Sparkles,
  Plus,
  Check,
  Lightbulb,
  ArrowRight,
  MessageSquare,
  ShoppingBag,
} from 'lucide-react';
import { ChatMessage, PartyPlan, ShoppingItem } from '../types';

interface AgentChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentParty: PartyPlan;
  onAddItemsToPlan: (items: ShoppingItem[]) => void;
}

const QUICK_PROMPTS = [
  '💡 How can I cut $40 without ruining the vibe?',
  '🥑 I have 3 vegan guests, what should I swap?',
  '🍹 Add a signature non-alcoholic mocktail to my list',
  '🧊 How much ice and cups do I need exactly?',
  '🧀 What are the best Costco vs Trader Joe items to buy in bulk?',
];

export const AgentChatDrawer: React.FC<AgentChatDrawerProps> = ({
  isOpen,
  onClose,
  currentParty,
  onAddItemsToPlan,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hello! I'm your Party Procurement & Shopping Agent for "${currentParty.title}". I can help you calculate portions, suggest dietary swaps, optimize your budget, or recommend store procurement strategies. What's on your mind?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      quickSuggestions: [
        'How to cut $30 from this budget?',
        'Add vegan & gluten-free options',
        'Suggest playlist & lighting tips',
      ],
    },
  ]);

  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [addedItemsMap, setAddedItemsMap] = useState<Record<string, boolean>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSendMessage = async (textToSend?: string) => {
    const message = textToSend || inputMessage;
    if (!message.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: 'user-' + Date.now(),
      role: 'user',
      content: message.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: message.trim(),
          currentParty,
          history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to get response from Shopping Agent');
      }

      const botMsg: ChatMessage = {
        id: 'bot-' + Date.now(),
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedItems: data.suggestedItemsToAdd,
        quickSuggestions: data.quickSuggestions,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: 'err-' + Date.now(),
        role: 'assistant',
        content: `I encountered an issue: ${err.message || 'Please check your connection and try again.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSuggestedItems = (items: ShoppingItem[], messageId: string) => {
    const formatted = items.map((it) => ({
      ...it,
      id: 'suggested-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      purchased: false,
    }));
    onAddItemsToPlan(formatted);
    setAddedItemsMap((prev) => ({ ...prev, [messageId]: true }));
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-white shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200">
      
      {/* Drawer Header */}
      <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-rose-500 flex items-center justify-center shadow-xs">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold flex items-center gap-1.5">
              <span>Shopping & Planning Agent</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <p className="text-[11px] text-slate-300 truncate max-w-[260px]">
              Assisting with {currentParty.title}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/60">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[90%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed shadow-xs ${
                msg.role === 'user'
                  ? 'bg-rose-600 text-white rounded-tr-xs'
                  : 'bg-white text-slate-800 border border-slate-200 rounded-tl-xs'
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.content}</div>

              {/* Actionable Suggested Items from AI */}
              {msg.suggestedItems && msg.suggestedItems.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                  <span className="text-[11px] font-bold text-indigo-900 flex items-center gap-1">
                    <ShoppingBag className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Suggested Items to Add:</span>
                  </span>

                  <div className="space-y-1.5">
                    {msg.suggestedItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-50 p-2 rounded-lg border border-slate-200 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">{item.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {item.quantity} {item.unit} • Est. ${item.estimatedPrice} ({item.store})
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => handleAddSuggestedItems(msg.suggestedItems!, msg.id)}
                    disabled={addedItemsMap[msg.id]}
                    className="w-full mt-2 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-emerald-600 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {addedItemsMap[msg.id] ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Added to Your Shopping List!</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add All {msg.suggestedItems.length} Items to Shopping List</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>

            {/* Quick Follow-up suggestions */}
            {msg.quickSuggestions && msg.quickSuggestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2 max-w-[90%]">
                {msg.quickSuggestions.map((sug, sIdx) => (
                  <button
                    key={sIdx}
                    onClick={() => handleSendMessage(sug)}
                    className="text-[11px] font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-full shadow-2xs transition-all text-left"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 p-3 bg-white border border-slate-200 rounded-2xl rounded-tl-xs max-w-[80%] text-xs text-slate-500 shadow-xs">
            <div className="w-3.5 h-3.5 border-2 border-rose-500/30 border-t-rose-600 rounded-full animate-spin" />
            <span>Agent is formulating shopping advice...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Carousel if fewer messages */}
      {messages.length <= 2 && (
        <div className="px-4 py-2 bg-slate-100/80 border-t border-slate-200 overflow-x-auto no-scrollbar flex items-center gap-1.5">
          {QUICK_PROMPTS.map((prompt, pIdx) => (
            <button
              key={pIdx}
              onClick={() => handleSendMessage(prompt)}
              className="text-[11px] whitespace-nowrap bg-white hover:bg-rose-50 hover:text-rose-700 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg transition-colors font-medium"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Chat Input */}
      <div className="p-3 bg-white border-t border-slate-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Ask Shopping Agent (e.g. Cut $50 from budget, add vegan dessert)..."
            className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="p-2.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white rounded-xl shadow-xs transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
