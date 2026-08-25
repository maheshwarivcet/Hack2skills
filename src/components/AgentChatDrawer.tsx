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
  RotateCcw,
  Volume2,
  DollarSign,
  Salad,
  Clock,
  ShieldCheck,
  Truck,
  Layers,
} from 'lucide-react';
import { ChatMessage, PartyPlan, ShoppingItem } from '../types';

interface AgentChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentParty: PartyPlan;
  onAddItemsToPlan: (items: ShoppingItem[]) => void;
}

const CATEGORY_PROMPTS = [
  {
    icon: DollarSign,
    label: 'Cut $30 from Budget',
    prompt: 'How can I save $30 by swapping to CymbalMart store brands without sacrificing taste?',
  },
  {
    icon: Salad,
    label: 'Vegan & Gluten-Free',
    prompt: 'I have guests with dietary restrictions. What gluten-free and vegan items should I add?',
  },
  {
    icon: Clock,
    label: '10-Min Prep Hacks',
    prompt: 'Suggest 10-minute ready-to-serve appetizer platters and bakery items to save prep time.',
  },
  {
    icon: Sparkles,
    label: 'Ice & Bar Formula',
    prompt: 'Calculate exact ice bags, signature mocktail/cocktail supplies, and cups for my headcount.',
  },
  {
    icon: Truck,
    label: 'Curbside & Delivery',
    prompt: 'How does CymbalMart 2-Hour Express Delivery and Curbside Bay Pickup work for this order?',
  },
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
      content: `👋 Hi there! I'm **CymbalMart Assistant**, your personal shopping & party co-pilot for "${currentParty.title}".

I can help you:
• Calculate hospitality portion sizes (ice, drinks, appetizers, dinnerware)
• Swap premium items for **CymbalMart Store Brands** to keep under your $${currentParty.budget} budget
• Recommend dietary substitutes (Vegan, Gluten-Free, Nut-Free)
• Guide you through Aisle Navigation, Express 2-Hour Delivery, and Curbside Pickup

How can I help you today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      quickSuggestions: [
        'How to cut $30 from this budget?',
        'How much ice and cups do I need?',
        'Show Cymbal Brand value swaps',
        'Add vegetarian & gluten-free options',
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
        throw new Error(data.error || 'Failed to get response from CymbalMart Assistant');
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

  const handleResetChat = () => {
    setMessages([
      {
        id: 'welcome-new',
        role: 'assistant',
        content: `Hello! I'm **CymbalMart Assistant**. How can I help you customize "${currentParty.title}" or find items in store?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickSuggestions: [
          'How to cut $30 from this budget?',
          'How much ice and cups do I need?',
          'Add vegan & gluten-free options',
        ],
      },
    ]);
  };

  return (
    <div
      id="cymbalmart-assistant-drawer"
      className="fixed inset-y-0 right-0 z-50 w-full sm:w-[500px] bg-white shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200"
    >
      {/* Drawer Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900 text-white">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-600 via-rose-500 to-amber-500 flex items-center justify-center shadow-md text-white font-black text-sm">
              <Bot className="w-5 h-5" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full" />
          </div>
          <div>
            <div className="text-sm font-extrabold flex items-center gap-2">
              <span>CymbalMart Assistant</span>
              <span className="text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                Live Chatbot
              </span>
            </div>
            <p className="text-[11px] text-slate-300 truncate max-w-[270px]">
              Customer Co-pilot for {currentParty.title}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleResetChat}
            title="Reset Chat Conversation"
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            title="Close Assistant"
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Category Quick Chips Bar */}
      <div className="px-3 py-2 bg-slate-100/90 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {CATEGORY_PROMPTS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={idx}
              onClick={() => handleSendMessage(item.prompt)}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-300 rounded-lg text-xs font-semibold whitespace-nowrap shadow-2xs transition-all active:scale-95 shrink-0"
            >
              <Icon className="w-3.5 h-3.5 text-rose-600" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/70">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[92%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-xs ${
                msg.role === 'user'
                  ? 'bg-rose-600 text-white rounded-tr-xs'
                  : 'bg-white text-slate-800 border border-slate-200/90 rounded-tl-xs'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 text-[11px] font-bold text-rose-600">
                  <span className="flex items-center gap-1.5">
                    <Bot className="w-3.5 h-3.5" />
                    <span>CymbalMart Assistant</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">{msg.timestamp}</span>
                </div>
              )}

              <div className="whitespace-pre-wrap">{msg.content}</div>

              {/* Actionable Suggested Items from AI */}
              {msg.suggestedItems && msg.suggestedItems.length > 0 && (
                <div className="mt-3.5 pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-800">
                    <span className="flex items-center gap-1 text-indigo-700">
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Recommended CymbalMart Products:</span>
                    </span>
                    <span className="text-emerald-700 font-mono font-bold">
                      {msg.suggestedItems.length} items
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {msg.suggestedItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 flex items-center justify-between text-xs gap-2"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">{item.name}</div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                            <span>{item.quantity} {item.unit}</span>
                            <span>•</span>
                            <span className="font-semibold text-slate-800">${item.estimatedPrice}</span>
                            {item.aisle && (
                              <>
                                <span>•</span>
                                <span className="text-rose-700 font-medium">{item.aisle}</span>
                              </>
                            )}
                          </div>
                        </div>

                        {item.memberSavings && (
                          <span className="shrink-0 text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md font-bold">
                            Save ${item.memberSavings}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => handleAddSuggestedItems(msg.suggestedItems!, msg.id)}
                    disabled={addedItemsMap[msg.id]}
                    className="w-full mt-2.5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-emerald-600 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs"
                  >
                    {addedItemsMap[msg.id] ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Added to Active Shopping Cart!</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Add All {msg.suggestedItems.length} Products to Shopping List</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {msg.role === 'user' && (
              <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>
            )}

            {/* Quick Follow-up suggestions */}
            {msg.quickSuggestions && msg.quickSuggestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2.5 max-w-[92%]">
                {msg.quickSuggestions.map((sug, sIdx) => (
                  <button
                    key={sIdx}
                    onClick={() => handleSendMessage(sug)}
                    className="text-[11px] font-medium bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-200 px-3 py-1 rounded-full shadow-2xs transition-all text-left"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-3 p-3.5 bg-white border border-slate-200 rounded-2xl rounded-tl-xs max-w-[85%] text-xs text-slate-600 shadow-xs">
            <div className="w-4 h-4 border-2 border-rose-500/30 border-t-rose-600 rounded-full animate-spin shrink-0" />
            <div>
              <span className="font-bold text-slate-900">CymbalMart Assistant</span> is searching store aisles & calculating...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <div className="p-3.5 bg-white border-t border-slate-200">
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
            placeholder="Ask CymbalMart Assistant (e.g. swap store brands, mocktails, ice count)..."
            className="flex-1 px-4 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="p-2.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white rounded-xl shadow-xs transition-colors"
            title="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <p className="text-[10px] text-slate-400 text-center mt-2">
          CymbalMart Assistant provides real-time aisle suggestions & hospitality portion math.
        </p>
      </div>
    </div>
  );
};

