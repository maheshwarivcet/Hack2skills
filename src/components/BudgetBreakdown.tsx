import React, { useState } from 'react';
import {
  DollarSign,
  TrendingDown,
  PieChart,
  ShoppingBag,
  Users,
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  Sparkles,
  Scissors,
  ShieldCheck,
  Percent,
  MapPin,
} from 'lucide-react';
import { PartyPlan, ShoppingItem } from '../types';

interface BudgetBreakdownProps {
  plan: PartyPlan;
  onUpdateItems?: (items: ShoppingItem[]) => void;
  onOpenCheckout?: () => void;
}

export const BudgetBreakdown: React.FC<BudgetBreakdownProps> = ({
  plan,
  onUpdateItems,
  onOpenCheckout,
}) => {
  const [balancedSuccessMsg, setBalancedSuccessMsg] = useState<string | null>(null);

  const totalEstimated = plan.items.reduce((sum, i) => sum + i.estimatedPrice, 0);
  const totalSpent = plan.items
    .filter((i) => i.purchased)
    .reduce((sum, i) => sum + (i.actualPrice ?? i.estimatedPrice), 0);

  const memberSavingsTotal = plan.items.reduce(
    (sum, item) => sum + (item.memberSavings || (item.isCymbalBrand ? 1.5 : 0)),
    0
  );

  const remainingBudget = plan.budget - totalEstimated;
  const isOverBudget = totalEstimated > plan.budget;
  const spentPercent = Math.min(100, Math.round((totalEstimated / plan.budget) * 100));

  // Category breakdown
  const categoryTotals: Record<string, { estimated: number; spent: number; count: number }> = {};
  plan.items.forEach((item) => {
    if (!categoryTotals[item.category]) {
      categoryTotals[item.category] = { estimated: 0, spent: 0, count: 0 };
    }
    categoryTotals[item.category].estimated += item.estimatedPrice;
    categoryTotals[item.category].count += 1;
    if (item.purchased) {
      categoryTotals[item.category].spent += item.actualPrice ?? item.estimatedPrice;
    }
  });

  // Aisle / Department breakdown
  const aisleTotals: Record<string, number> = {};
  plan.items.forEach((item) => {
    const aisle = item.aisle || item.store || 'General Grocery';
    aisleTotals[aisle] = (aisleTotals[aisle] || 0) + (item.actualPrice ?? item.estimatedPrice);
  });

  const sortedAisles = Object.entries(aisleTotals).sort((a, b) => b[1] - a[1]);

  // Auto-Balance Budget Logic (CUJ Task 2: Align items with total budget)
  const handleAutoBalanceBudget = () => {
    if (!onUpdateItems) return;
    const diff = totalEstimated - plan.budget;
    if (diff <= 0) {
      setBalancedSuccessMsg('Cart is already perfectly within your budget! ($' + remainingBudget.toFixed(2) + ' buffer)');
      setTimeout(() => setBalancedSuccessMsg(null), 3000);
      return;
    }

    // Smart trim: Reduce quantities of optional items, or reduce buffer items
    let saved = 0;
    const updatedItems = plan.items.map((item) => {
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
        // Swap to Cymbal value brand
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

    onUpdateItems(updatedItems);
    setBalancedSuccessMsg(`Trimmed $${saved.toFixed(2)} by switching to Cymbal store brands & adjusting margins!`);
    setTimeout(() => setBalancedSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      
      {/* CUJ Step 2 Header & Auto-Balance Bar */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-5 rounded-2xl shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded">
              CUJ Step 2 · Review & Align
            </span>
            <span className="text-xs text-slate-300">Live Budget Balance Engine</span>
          </div>
          <h2 className="text-lg font-bold text-white mt-1">
            Budget Alignment for {plan.guestCount} Guests (${plan.budget} Target)
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Compare target budget vs estimated cart vs Cymbal Club member pricing.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <button
            id="auto-balance-budget-btn"
            onClick={handleAutoBalanceBudget}
            className="flex-1 md:flex-initial px-4 py-2.5 bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-600 hover:to-rose-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-all transform active:scale-98"
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>Auto-Balance to ${plan.budget}</span>
          </button>

          {onOpenCheckout && (
            <button
              id="proceed-to-checkout-from-budget-btn"
              onClick={onOpenCheckout}
              className="flex-1 md:flex-initial px-4 py-2.5 bg-white text-slate-900 hover:bg-slate-100 rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Checkout</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-rose-600" />
            </button>
          )}
        </div>
      </div>

      {balancedSuccessMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{balancedSuccessMsg}</span>
        </div>
      )}

      {/* Top 3 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Target Budget */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Target Budget</span>
            <DollarSign className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">${plan.budget}</div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>${(plan.budget / Math.max(1, plan.guestCount)).toFixed(2)} / guest target</span>
            </div>
          </div>
        </div>

        {/* Estimated Cart Total */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Estimated Cart Total</span>
            <ShoppingBag className="w-4 h-4 text-rose-500" />
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-950 font-mono">
              ${totalEstimated.toFixed(2)}
            </div>
            <div className="text-xs mt-1 flex items-center gap-1.5 font-medium">
              {isOverBudget ? (
                <span className="text-amber-700 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-amber-600" />
                  +${(totalEstimated - plan.budget).toFixed(2)} over budget target
                </span>
              ) : (
                <span className="text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  ${remainingBudget.toFixed(2)} buffer remaining under budget
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Cymbal Club Member Value */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Cymbal Club Savings</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 font-mono">
              ${memberSavingsTotal.toFixed(2)}
            </div>
            <div className="text-xs text-emerald-800 mt-1 flex items-center gap-1">
              <Percent className="w-3 h-3 text-emerald-600" />
              <span>Applied store brand member perks</span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Budget Health Gauge */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-800">
          <span className="flex items-center gap-1.5">
            <span>Budget Utilization Health</span>
            <span className={`px-2 py-0.5 rounded text-[10px] ${
              isOverBudget ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
            }`}>
              {isOverBudget ? 'Review Recommended' : 'Optimal'}
            </span>
          </span>
          <span className="font-mono">{spentPercent}% of ${plan.budget}</span>
        </div>

        <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden flex">
          <div
            className={`h-full transition-all duration-500 ${
              isOverBudget ? 'bg-amber-500' : spentPercent > 85 ? 'bg-emerald-500' : 'bg-emerald-600'
            }`}
            style={{ width: `${Math.min(100, spentPercent)}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>$0 Start</span>
          <span>Target Budget: ${plan.budget}</span>
        </div>
      </div>

      {/* Category Breakdown & CymbalMart Aisle Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Spend by Category */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <PieChart className="w-4 h-4 text-rose-600" />
              <span>Spend by Category</span>
            </h3>
            <span className="text-xs text-slate-400">{Object.keys(categoryTotals).length} categories</span>
          </div>

          <div className="space-y-3">
            {Object.entries(categoryTotals).map(([category, data]) => {
              const catPercent = totalEstimated > 0 ? Math.round((data.estimated / totalEstimated) * 100) : 0;
              return (
                <div key={category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-800 font-semibold">{category} ({data.count})</span>
                    <span className="text-slate-600 font-bold font-mono">
                      ${data.estimated.toFixed(2)}{' '}
                      <span className="text-slate-400 font-normal">({catPercent}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-rose-500 to-amber-500 h-full rounded-full"
                      style={{ width: `${catPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Spend by CymbalMart Aisle / Department */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-600" />
              <span>Spend by Store Aisle & Department</span>
            </h3>
            <span className="text-xs text-slate-400">{sortedAisles.length} aisles</span>
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {sortedAisles.map(([aisleName, amount]) => {
              const aislePercent = totalEstimated > 0 ? Math.round((amount / totalEstimated) * 100) : 0;
              return (
                <div
                  key={aisleName}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                >
                  <div className="font-semibold text-slate-800 truncate max-w-[220px]">
                    {aisleName}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 font-mono">${amount.toFixed(2)}</span>
                    <span className="text-[10px] text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                      {aislePercent}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* AI Smart Procurement Tips */}
      {plan.budgetTips && plan.budgetTips.length > 0 && (
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 p-5 rounded-2xl border border-amber-200 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
            <Lightbulb className="w-4 h-4 text-amber-600" />
            <span>AI Procurement & CymbalMart Budget Tips</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {plan.budgetTips.map((tip, idx) => (
              <div
                key={idx}
                className="bg-white/85 backdrop-blur-xs p-3 rounded-xl border border-amber-200/80 text-xs text-slate-700 leading-relaxed shadow-2xs flex items-start gap-2"
              >
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 font-bold flex items-center justify-center shrink-0 text-[10px]">
                  {idx + 1}
                </span>
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
