import React from 'react';
import {
  Sparkles,
  CalendarDays,
  ListOrdered,
  Bot,
  ShoppingBag,
  CheckCircle2,
  ArrowRight,
  Zap,
  DollarSign,
  Layers,
} from 'lucide-react';
import { PartyPlan } from '../types';

interface CUJStepperProps {
  currentPlan: PartyPlan;
  activeTab: 'checklist' | 'budget' | 'calculators' | 'theme';
  onSetActiveTab: (tab: 'checklist' | 'budget' | 'calculators' | 'theme') => void;
  onOpenSetupModal: () => void;
  onOpenAgentChat: () => void;
  onOpenCheckout: () => void;
  onAutoBalance: () => void;
}

export const CUJStepper: React.FC<CUJStepperProps> = ({
  currentPlan,
  activeTab,
  onSetActiveTab,
  onOpenSetupModal,
  onOpenAgentChat,
  onOpenCheckout,
  onAutoBalance,
}) => {
  const totalEst = currentPlan.items.reduce((sum, i) => sum + i.estimatedPrice, 0);
  const isOverBudget = totalEst > currentPlan.budget;
  const purchasedCount = currentPlan.items.filter((i) => i.purchased).length;
  const progressPercent = currentPlan.items.length
    ? Math.round((purchasedCount / currentPlan.items.length) * 100)
    : 0;

  return (
    <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 text-white border-b border-slate-800 shadow-inner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        
        {/* Banner Title & Quick Info */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <Zap className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-rose-400">
                  Critical User Journey (CUJ) Workflow
                </span>
                <span className="text-[10px] font-semibold bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md border border-slate-700">
                  Agentic Commerce
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium">
                4-Stage Guided Experience: Intent Capture → Automated Catalog & Portion Scaling → Conversational Refinement → Multi-Channel Checkout
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isOverBudget ? (
              <button
                onClick={onAutoBalance}
                className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 animate-pulse"
                title="Automatically swap to Cymbal Brand value & adjust portions"
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>Auto-Balance Budget (${Math.round((totalEst - currentPlan.budget) * 100) / 100} over)</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 rounded-lg text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Budget Aligned (${Math.round(totalEst)} / ${currentPlan.budget})</span>
              </div>
            )}
          </div>
        </div>

        {/* 4 CUJ Step Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-3">
          
          {/* Step 1: Define Intent */}
          <div
            onClick={onOpenSetupModal}
            className="group cursor-pointer p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 hover:border-rose-500/50 transition-all"
            id="cuj-step-1"
          >
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold text-rose-400 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-rose-500/20 text-rose-300 flex items-center justify-center text-[11px] font-black border border-rose-500/30">
                  1
                </span>
                Define Intent
              </span>
              <span className="text-[10px] text-slate-400 group-hover:text-rose-300 flex items-center gap-0.5 font-semibold">
                Configure <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
            <p className="text-[11px] text-slate-300 font-medium line-clamp-1">
              {currentPlan.eventType} · {currentPlan.guestCount} Guests · ${currentPlan.budget} Budget
            </p>
            <div className="mt-1.5 text-[10px] text-slate-400 flex items-center gap-1">
              <CalendarDays className="w-3 h-3 text-slate-500" />
              <span>Adults: {currentPlan.adultsCount}, Kids: {currentPlan.kidsCount}</span>
            </div>
          </div>

          {/* Step 2: Catalog & Portion Scaling */}
          <div
            onClick={() => onSetActiveTab('checklist')}
            className={`group cursor-pointer p-2.5 rounded-xl border transition-all ${
              activeTab === 'checklist'
                ? 'bg-slate-800 border-rose-500/80 ring-1 ring-rose-500/30'
                : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/60 hover:border-slate-600'
            }`}
            id="cuj-step-2"
          >
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-[11px] font-black border border-emerald-500/30">
                  2
                </span>
                Portion & Aisle Scaling
              </span>
              <span className="text-[10px] text-slate-400 group-hover:text-emerald-300 flex items-center gap-0.5 font-semibold">
                {currentPlan.items.length} Items <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
            <p className="text-[11px] text-slate-300 font-medium line-clamp-1">
              {currentPlan.portionCalculationsSummary?.iceLbsNeeded || 18} lbs Ice · {currentPlan.portionCalculationsSummary?.totalDrinksEstimated || 36} Drinks
            </p>
            <div className="mt-1.5 text-[10px] text-slate-400 flex items-center gap-1">
              <ListOrdered className="w-3 h-3 text-slate-500" />
              <span>Aisle-mapped grocery list</span>
            </div>
          </div>

          {/* Step 3: Conversational Co-pilot */}
          <div
            onClick={onOpenAgentChat}
            className="group cursor-pointer p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 hover:border-amber-500/50 transition-all"
            id="cuj-step-3"
          >
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold text-amber-400 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center text-[11px] font-black border border-amber-500/30">
                  3
                </span>
                CymbalMart Assistant
              </span>
              <span className="text-[10px] text-slate-400 group-hover:text-amber-300 flex items-center gap-0.5 font-semibold">
                Chat <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
            <p className="text-[11px] text-slate-300 font-medium line-clamp-1">
              Dietary swaps, budget cuts & shortcuts
            </p>
            <div className="mt-1.5 text-[10px] text-slate-400 flex items-center gap-1">
              <Bot className="w-3 h-3 text-slate-500" />
              <span>Interactive customer assistant</span>
            </div>
          </div>

          {/* Step 4: Checkout & Route Guide */}
          <div
            onClick={onOpenCheckout}
            className="group cursor-pointer p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 hover:border-indigo-500/50 transition-all"
            id="cuj-step-4"
          >
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold text-indigo-400 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center text-[11px] font-black border border-indigo-500/30">
                  4
                </span>
                Checkout & Fulfillment
              </span>
              <span className="text-[10px] text-slate-400 group-hover:text-indigo-300 flex items-center gap-0.5 font-semibold">
                Order <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
            <p className="text-[11px] text-slate-300 font-medium line-clamp-1">
              Curbside Bay · Express 2hr · In-Store Aisle Pass
            </p>
            <div className="mt-1.5 text-[10px] text-slate-400 flex items-center gap-1">
              <ShoppingBag className="w-3 h-3 text-slate-500" />
              <span>1-Click cart submission</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
