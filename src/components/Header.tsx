import React, { useState } from 'react';
import {
  Sparkles,
  Plus,
  Printer,
  Download,
  Share2,
  CheckCircle2,
  Calendar,
  Layers,
  Bot,
  Copy,
  ChevronDown,
  Trash2,
  FolderOpen,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { PartyPlan } from '../types';
import { generateTextChecklist, exportToCSV, printShoppingList } from '../utils/exportUtils';

interface HeaderProps {
  currentPlan: PartyPlan;
  savedPlans: PartyPlan[];
  onSelectPlan: (id: string) => void;
  onOpenNewPartyModal: () => void;
  onOpenAgentChat: () => void;
  onOpenCheckout?: () => void;
  onDeletePlan: (id: string) => void;
  unreadAgentSuggestions?: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentPlan,
  savedPlans,
  onSelectPlan,
  onOpenNewPartyModal,
  onOpenAgentChat,
  onOpenCheckout,
  onDeletePlan,
  unreadAgentSuggestions = 0,
}) => {
  const [plansDropdownOpen, setPlansDropdownOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const purchasedCount = currentPlan.items.filter((i) => i.purchased).length;
  const totalCount = currentPlan.items.length;
  const progressPercent = totalCount > 0 ? Math.round((purchasedCount / totalCount) * 100) : 0;

  const totalSpent = currentPlan.items
    .filter((i) => i.purchased)
    .reduce((sum, i) => sum + (i.actualPrice ?? i.estimatedPrice), 0);
  const totalEstimated = currentPlan.items.reduce((sum, i) => sum + i.estimatedPrice, 0);

  const handleCopy = () => {
    const text = generateTextChecklist(currentPlan);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header id="app-header" className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          
          {/* Brand & Active Party Selector */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-tr from-rose-600 via-rose-500 to-amber-500 flex items-center justify-center shadow-md shadow-rose-500/20 text-white shrink-0">
              <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>

            <div className="relative min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                  CymbalMart
                </span>
                <span className="text-xs text-slate-500 font-medium hidden sm:inline">
                  Party Planner Shopping Agent
                </span>
              </div>

              {/* Dropdown toggle for saved parties */}
              <div className="relative">
                <button
                  id="active-party-dropdown-btn"
                  onClick={() => setPlansDropdownOpen(!plansDropdownOpen)}
                  className="flex items-center gap-1.5 text-base sm:text-lg font-bold text-slate-900 hover:text-rose-600 transition-colors truncate max-w-[200px] sm:max-w-xs md:max-w-sm mt-0.5 text-left"
                >
                  <span className="truncate">{currentPlan.title}</span>
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                </button>

                {/* Dropdown Menu */}
                {plansDropdownOpen && (
                  <div
                    id="saved-plans-menu"
                    className="absolute left-0 mt-2 w-72 sm:w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2"
                  >
                    <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                      <span>Saved Party Plans</span>
                      <span>{savedPlans.length} plans</span>
                    </div>

                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                      {savedPlans.map((plan) => (
                        <div
                          key={plan.id}
                          className={`flex items-center justify-between px-3 py-2.5 hover:bg-slate-50 transition-colors ${
                            plan.id === currentPlan.id ? 'bg-rose-50/70' : ''
                          }`}
                        >
                          <button
                            onClick={() => {
                              onSelectPlan(plan.id);
                              setPlansDropdownOpen(false);
                            }}
                            className="flex-1 text-left min-w-0 pr-2"
                          >
                            <div className="text-sm font-semibold text-slate-800 truncate">{plan.title}</div>
                            <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                              <span>{plan.guestCount} guests</span>
                              <span>•</span>
                              <span>${plan.budget} budget</span>
                            </div>
                          </button>

                          {savedPlans.length > 1 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm(`Are you sure you want to delete "${plan.title}"?`)) {
                                  onDeletePlan(plan.id);
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors"
                              title="Delete plan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="p-2 border-t border-slate-100 mt-1">
                      <button
                        onClick={() => {
                          setPlansDropdownOpen(false);
                          onOpenNewPartyModal();
                        }}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-medium transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Plan New Event with AI</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Metrics & Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Progress Pill */}
            <div className="hidden lg:flex items-center gap-3 bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-xl text-xs">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-slate-500">In Cart</span>
                <span className="font-semibold text-slate-800">
                  {purchasedCount} of {totalCount} items ({progressPercent}%)
                </span>
              </div>
              <div className="w-16 bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Budget Pill */}
            <div className="hidden sm:flex flex-col items-end bg-slate-50 border border-slate-200 px-3 py-1 rounded-xl text-xs">
              <span className="text-[10px] uppercase font-bold text-slate-500">Est. Total / Budget</span>
              <span className="font-bold text-slate-800 font-mono">
                <span className={totalEstimated > currentPlan.budget ? 'text-amber-700 font-bold' : 'text-emerald-700 font-bold'}>
                  ${totalEstimated.toFixed(0)}
                </span>
                <span className="text-slate-400 font-normal"> / ${currentPlan.budget}</span>
              </span>
            </div>

            {/* Share / Export Menu */}
            <div className="flex items-center gap-1.5">
              <button
                id="copy-checklist-btn"
                onClick={handleCopy}
                className="p-2 sm:px-3 sm:py-2 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-1.5 shadow-2xs transition-all"
                title="Copy text checklist to clipboard"
              >
                {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span className="hidden md:inline">{copied ? 'Copied!' : 'Copy List'}</span>
              </button>

              <button
                id="print-checklist-btn"
                onClick={() => printShoppingList(currentPlan)}
                className="p-2 sm:px-3 sm:py-2 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-1.5 shadow-2xs transition-all"
                title="Print clean CymbalMart aisle guide"
              >
                <Printer className="w-4 h-4" />
                <span className="hidden md:inline">Print Aisle Guide</span>
              </button>

              <button
                id="export-csv-btn"
                onClick={() => exportToCSV(currentPlan)}
                className="p-2 sm:px-3 sm:py-2 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-1.5 shadow-2xs transition-all"
                title="Export as CSV spreadsheet"
              >
                <Download className="w-4 h-4" />
                <span className="hidden md:inline">CSV</span>
              </button>
            </div>

            {/* CymbalMart Assistant Chatbot Toggle */}
            <button
              id="open-agent-chat-btn"
              onClick={onOpenAgentChat}
              className="relative flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-md shadow-rose-500/20 transition-all active:scale-95"
              title="Chat with CymbalMart Assistant"
            >
              <Bot className="w-4 h-4" />
              <span className="hidden sm:inline">CymbalMart Assistant</span>
              <span className="sm:hidden">Assistant</span>
              {unreadAgentSuggestions > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-300 text-slate-900 rounded-full font-bold text-[10px] flex items-center justify-center animate-bounce">
                  {unreadAgentSuggestions}
                </span>
              )}
            </button>

            {/* Final CUJ Step 3: Checkout CTA Button */}
            {onOpenCheckout && (
              <button
                id="header-checkout-btn"
                onClick={onOpenCheckout}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-sm transition-all transform active:scale-95"
              >
                <ShoppingBag className="w-4 h-4 text-rose-400" />
                <span className="hidden sm:inline">Checkout</span>
                <span className="bg-rose-600 text-white text-[10px] px-1.5 py-0.2 rounded-full font-mono">
                  {currentPlan.items.length}
                </span>
              </button>
            )}

          </div>
        </div>
      </div>
    </header>
  );
};
