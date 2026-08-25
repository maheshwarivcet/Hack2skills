import React, { useState, useEffect } from 'react';
import {
  ListChecks,
  DollarSign,
  Calculator,
  Sparkles,
  Calendar,
  Layers,
  Plus,
  Bot,
  Users,
  Clock,
  MapPin,
  Utensils,
  PartyPopper,
  Info,
  ShoppingBag,
  Scissors,
  CheckCircle2,
} from 'lucide-react';
import { Header } from './components/Header';
import { ShoppingListView } from './components/ShoppingListView';
import { BudgetBreakdown } from './components/BudgetBreakdown';
import { PartyCalculators } from './components/PartyCalculators';
import { ThemeAndTimeline } from './components/ThemeAndTimeline';
import { AgentChatDrawer } from './components/AgentChatDrawer';
import { PartySetupModal } from './components/PartySetupModal';
import { ItemEditorModal } from './components/ItemEditorModal';
import { CheckoutModal } from './components/CheckoutModal';
import { CUJStepper } from './components/CUJStepper';
import { PRESET_PARTIES } from './data/presets';
import { CheckoutDetails, PartyPlan, ShoppingItem } from './types';

const STORAGE_KEY = 'party_planner_shopping_plans_v1';

export default function App() {
  const [plans, setPlans] = useState<PartyPlan[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load saved plans:', e);
    }
    // Default initial plan from CymbalMart presets
    const defaultPreset = PRESET_PARTIES[0];
    return [
      {
        id: 'plan-default',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...defaultPreset.initialPlan,
      },
    ];
  });

  const [activePlanId, setActivePlanId] = useState<string>(() => {
    return plans[0]?.id || 'plan-default';
  });

  const [activeTab, setActiveTab] = useState<'checklist' | 'budget' | 'calculators' | 'theme'>('checklist');

  // Modals & Drawers state
  const [isSetupModalOpen, setIsSetupModalOpen] = useState(false);
  const [isAgentDrawerOpen, setIsAgentDrawerOpen] = useState(false);
  const [isItemEditorOpen, setIsItemEditorOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ShoppingItem | null>(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
    } catch (e) {
      console.error('Failed to persist plans:', e);
    }
  }, [plans]);

  const currentPlan = plans.find((p) => p.id === activePlanId) || plans[0];

  // Helper to update current plan
  const updateCurrentPlan = (updater: (prev: PartyPlan) => PartyPlan) => {
    setPlans((prevPlans) =>
      prevPlans.map((p) => (p.id === currentPlan.id ? updater(p) : p)),
    );
  };

  // Item Management Handlers
  const handleTogglePurchased = (itemId: string) => {
    updateCurrentPlan((plan) => ({
      ...plan,
      updatedAt: new Date().toISOString(),
      items: plan.items.map((i) =>
        i.id === itemId ? { ...i, purchased: !i.purchased } : i,
      ),
    }));
  };

  const handleUpdateActualPrice = (itemId: string, actualPrice: number | undefined) => {
    updateCurrentPlan((plan) => ({
      ...plan,
      updatedAt: new Date().toISOString(),
      items: plan.items.map((i) =>
        i.id === itemId ? { ...i, actualPrice } : i,
      ),
    }));
  };

  const handleUpdateQuantity = (itemId: string, quantity: number) => {
    updateCurrentPlan((plan) => ({
      ...plan,
      updatedAt: new Date().toISOString(),
      items: plan.items.map((i) =>
        i.id === itemId ? { ...i, quantity } : i,
      ),
    }));
  };

  const handleSaveItem = (savedItem: ShoppingItem) => {
    updateCurrentPlan((plan) => {
      const exists = plan.items.some((i) => i.id === savedItem.id);
      const items = exists
        ? plan.items.map((i) => (i.id === savedItem.id ? savedItem : i))
        : [savedItem, ...plan.items];
      return {
        ...plan,
        updatedAt: new Date().toISOString(),
        items,
      };
    });
  };

  const handleDeleteItem = (itemId: string) => {
    updateCurrentPlan((plan) => ({
      ...plan,
      updatedAt: new Date().toISOString(),
      items: plan.items.filter((i) => i.id !== itemId),
    }));
  };

  const handleBulkTogglePurchased = (itemIds: string[], status: boolean) => {
    const idSet = new Set(itemIds);
    updateCurrentPlan((plan) => ({
      ...plan,
      updatedAt: new Date().toISOString(),
      items: plan.items.map((i) =>
        idSet.has(i.id) ? { ...i, purchased: status } : i,
      ),
    }));
  };

  const handleDeletePurchased = () => {
    if (confirm('Remove all completed/purchased items from the shopping list?')) {
      updateCurrentPlan((plan) => ({
        ...plan,
        updatedAt: new Date().toISOString(),
        items: plan.items.filter((i) => !i.purchased),
      }));
    }
  };

  const handleAddCalculatedItems = (newItems: ShoppingItem[]) => {
    updateCurrentPlan((plan) => ({
      ...plan,
      updatedAt: new Date().toISOString(),
      items: [...newItems, ...plan.items],
    }));
    setActiveTab('checklist');
  };

  const handlePlanGenerated = (newPlan: PartyPlan) => {
    setPlans((prev) => [newPlan, ...prev]);
    setActivePlanId(newPlan.id);
    setActiveTab('checklist');
  };

  const handleDeletePlan = (planId: string) => {
    if (plans.length <= 1) return;
    const remaining = plans.filter((p) => p.id !== planId);
    setPlans(remaining);
    setActivePlanId(remaining[0].id);
  };

  const handleUpdateCheckoutDetails = (details: CheckoutDetails) => {
    updateCurrentPlan((plan) => ({
      ...plan,
      updatedAt: new Date().toISOString(),
      checkoutDetails: details,
    }));
  };

  // Auto-Balance Budget Handler (CUJ Step 2: Align items with total budget)
  const handleAutoBalanceBudget = () => {
    const totalEst = currentPlan.items.reduce((sum, i) => sum + i.estimatedPrice, 0);
    const diff = totalEst - currentPlan.budget;
    if (diff <= 0) return;

    let saved = 0;
    const updatedItems = currentPlan.items.map((item) => {
      if (saved >= diff) return item;

      if (item.priority === 'optional') {
        const itemCost = item.estimatedPrice;
        saved += itemCost;
        return {
          ...item,
          priority: 'optional' as const,
          estimatedPrice: Math.round(item.estimatedPrice * 0.7 * 100) / 100,
          portionRationale: (item.portionRationale || '') + ' (Budget trimmed 30%)',
        };
      }

      if (item.priority === 'recommended' && !item.isCymbalBrand) {
        const discount = Math.round(item.estimatedPrice * 0.2 * 100) / 100;
        saved += discount;
        return {
          ...item,
          isCymbalBrand: true,
          brandName: 'Cymbal Everyday Value',
          estimatedPrice: Math.max(1, item.estimatedPrice - discount),
          memberSavings: (item.memberSavings || 0) + discount,
          portionRationale: (item.portionRationale || '') + ' (Swapped to Cymbal Brand value)',
        };
      }

      return item;
    });

    updateCurrentPlan((plan) => ({
      ...plan,
      updatedAt: new Date().toISOString(),
      items: updatedItems,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-sans selection:bg-rose-500 selection:text-white">
      
      {/* Top Navigation Header */}
      <Header
        currentPlan={currentPlan}
        savedPlans={plans}
        onSelectPlan={setActivePlanId}
        onOpenNewPartyModal={() => setIsSetupModalOpen(true)}
        onOpenAgentChat={() => setIsAgentDrawerOpen(true)}
        onOpenCheckout={() => setIsCheckoutModalOpen(true)}
        onDeletePlan={handleDeletePlan}
      />

      {/* Critical User Journey (CUJ) Stepper Banner */}
      <CUJStepper
        currentPlan={currentPlan}
        activeTab={activeTab}
        onSetActiveTab={setActiveTab}
        onOpenSetupModal={() => setIsSetupModalOpen(true)}
        onOpenAgentChat={() => setIsAgentDrawerOpen(true)}
        onOpenCheckout={() => setIsCheckoutModalOpen(true)}
        onAutoBalance={handleAutoBalanceBudget}
      />

      {/* Hero Party Context Banner */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            {/* Party Title & Meta Tags */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  {currentPlan.title}
                </h1>
                <span className="text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 rounded-full">
                  {currentPlan.eventType}
                </span>
                {currentPlan.theme && (
                  <span className="text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                    🎨 {currentPlan.theme}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <strong>{currentPlan.guestCount} Guests</strong> ({currentPlan.adultsCount} Adults, {currentPlan.kidsCount} Kids)
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <strong>{currentPlan.durationHours} Hours</strong>
                </span>
                <span className="flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                  <strong>${currentPlan.budget} Target Budget</strong>
                </span>
                <span className="flex items-center gap-1 text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {currentPlan.venueType}
                </span>
              </div>
            </div>

            {/* Quick Agent & Checkout Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                id="hero-open-agent-btn"
                onClick={() => setIsAgentDrawerOpen(true)}
                className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
              >
                <Bot className="w-4 h-4 text-rose-600" />
                <span>Ask AI Agent</span>
              </button>

              <button
                id="hero-add-item-btn"
                onClick={() => {
                  setEditingItem(null);
                  setIsItemEditorOpen(true);
                }}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Add Item</span>
              </button>

              <button
                id="hero-checkout-btn"
                onClick={() => setIsCheckoutModalOpen(true)}
                className="px-4 py-2 bg-slate-950 hover:bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition-all transform active:scale-95"
              >
                <ShoppingBag className="w-4 h-4 text-rose-400" />
                <span>Checkout</span>
              </button>
            </div>
          </div>

          {/* Primary Feature Tabs */}
          <div className="flex items-center gap-1 border-t border-slate-100 mt-4 pt-3 overflow-x-auto no-scrollbar">
            <button
              id="tab-checklist"
              onClick={() => setActiveTab('checklist')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === 'checklist'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <ListChecks className="w-4 h-4" />
              <span>Shopping Masterlist ({currentPlan.items.length})</span>
            </button>

            <button
              id="tab-budget"
              onClick={() => setActiveTab('budget')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === 'budget'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <DollarSign className="w-4 h-4" />
              <span>Budget & Aisle Savings</span>
            </button>

            <button
              id="tab-calculators"
              onClick={() => setActiveTab('calculators')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === 'calculators'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>Portion & Bar Estimators</span>
            </button>

            <button
              id="tab-theme"
              onClick={() => setActiveTab('theme')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === 'theme'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Theme, Recipe & Timeline</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full">
        {activeTab === 'checklist' && (
          <ShoppingListView
            plan={currentPlan}
            onTogglePurchased={handleTogglePurchased}
            onUpdateActualPrice={handleUpdateActualPrice}
            onUpdateQuantity={handleUpdateQuantity}
            onEditItem={(item) => {
              setEditingItem(item);
              setIsItemEditorOpen(true);
            }}
            onDeleteItem={handleDeleteItem}
            onAddItem={() => {
              setEditingItem(null);
              setIsItemEditorOpen(true);
            }}
            onBulkTogglePurchased={handleBulkTogglePurchased}
            onDeletePurchased={handleDeletePurchased}
            onOpenSetupModal={() => setIsSetupModalOpen(true)}
            onOpenCheckout={() => setIsCheckoutModalOpen(true)}
            onAutoBalance={handleAutoBalanceBudget}
          />
        )}

        {activeTab === 'budget' && (
          <BudgetBreakdown
            plan={currentPlan}
            onUpdateItems={(items) => {
              updateCurrentPlan((plan) => ({
                ...plan,
                updatedAt: new Date().toISOString(),
                items,
              }));
            }}
            onOpenCheckout={() => setIsCheckoutModalOpen(true)}
          />
        )}

        {activeTab === 'calculators' && (
          <PartyCalculators
            plan={currentPlan}
            onAddCalculatedItems={handleAddCalculatedItems}
          />
        )}

        {activeTab === 'theme' && <ThemeAndTimeline plan={currentPlan} />}
      </main>

      {/* AI Agent Chat Drawer */}
      <AgentChatDrawer
        isOpen={isAgentDrawerOpen}
        onClose={() => setIsAgentDrawerOpen(false)}
        currentParty={currentPlan}
        onAddItemsToPlan={handleAddCalculatedItems}
      />

      {/* Party Setup Modal (CUJ Task 1: Define Event) */}
      <PartySetupModal
        isOpen={isSetupModalOpen}
        onClose={() => setIsSetupModalOpen(false)}
        onPlanGenerated={handlePlanGenerated}
      />

      {/* Item Add/Edit Modal */}
      <ItemEditorModal
        isOpen={isItemEditorOpen}
        item={editingItem}
        onClose={() => {
          setIsItemEditorOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
      />

      {/* Final Checkout Modal (CUJ Task 3: Refine & Checkout) */}
      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        plan={currentPlan}
        onUpdateCheckoutDetails={handleUpdateCheckoutDetails}
      />

      {/* Floating CymbalMart Assistant Chatbot Launcher */}
      {!isAgentDrawerOpen && (
        <button
          id="floating-cymbalmart-assistant-btn"
          onClick={() => setIsAgentDrawerOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white rounded-full shadow-xl hover:shadow-2xl shadow-rose-600/30 transition-all transform hover:-translate-y-0.5 active:scale-95 group"
          title="Open CymbalMart Assistant Chatbot"
        >
          <div className="relative">
            <Bot className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-300 rounded-full border-2 border-rose-600 animate-ping" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-rose-600" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-black tracking-wide leading-tight flex items-center gap-1">
              <span>CymbalMart Assistant</span>
              <Sparkles className="w-3 h-3 text-amber-200" />
            </span>
            <span className="text-[10px] text-rose-100 font-medium leading-tight">
              Customer Shopping & Party Bot
            </span>
          </div>
        </button>
      )}
    </div>
  );
}
