import React, { useState } from 'react';
import {
  Search,
  Filter,
  Plus,
  CheckCircle2,
  ListFilter,
  Store,
  Sparkles,
  ShoppingBag,
  Layers,
  CheckSquare,
  Square,
  Trash2,
  Navigation,
  Scissors,
  Zap,
  Tag,
  ArrowRight,
  MapPin,
  Percent,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ItemCategory, ItemPriority, PartyPlan, ShoppingItem } from '../types';
import { ShoppingItemRow } from './ShoppingItemRow';

interface ShoppingListViewProps {
  plan: PartyPlan;
  onTogglePurchased: (id: string) => void;
  onUpdateActualPrice: (id: string, price: number | undefined) => void;
  onUpdateQuantity: (id: string, qty: number) => void;
  onEditItem: (item: ShoppingItem) => void;
  onDeleteItem: (id: string) => void;
  onAddItem: () => void;
  onBulkTogglePurchased: (itemIds: string[], status: boolean) => void;
  onDeletePurchased: () => void;
  onOpenSetupModal?: () => void;
  onOpenCheckout?: () => void;
  onAutoBalance?: () => void;
}

export const ShoppingListView: React.FC<ShoppingListViewProps> = ({
  plan,
  onTogglePurchased,
  onUpdateActualPrice,
  onUpdateQuantity,
  onEditItem,
  onDeleteItem,
  onAddItem,
  onBulkTogglePurchased,
  onDeletePurchased,
  onOpenSetupModal,
  onOpenCheckout,
  onAutoBalance,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStore, setSelectedStore] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'needed' | 'purchased'>('all');
  const [quickConstraint, setQuickConstraint] = useState<'all' | 'low_prep' | 'cymbal_brand' | 'gluten_free' | 'must_have'>('all');
  const [groupBy, setGroupBy] = useState<'aisle' | 'category' | 'store'>('aisle');

  // Unique lists for filters
  const allCategories = Array.from(new Set(plan.items.map((i) => i.category)));
  const allStores = Array.from(new Set(plan.items.map((i) => i.store)));

  const totalEstimated = plan.items.reduce((sum, i) => sum + i.estimatedPrice, 0);
  const isOverBudget = totalEstimated > plan.budget;
  const remainingBudget = plan.budget - totalEstimated;

  // Filter items
  const filteredItems = plan.items.filter((item) => {
    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchStore = item.store.toLowerCase().includes(q);
      const matchCat = item.category.toLowerCase().includes(q);
      const matchAisle = item.aisle?.toLowerCase().includes(q);
      const matchBrand = item.brandName?.toLowerCase().includes(q);
      const matchTags = item.dietaryTags?.some((t) => t.toLowerCase().includes(q));
      if (!matchName && !matchStore && !matchCat && !matchAisle && !matchBrand && !matchTags) return false;
    }

    // Category
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;

    // Store
    if (selectedStore !== 'all' && item.store !== selectedStore) return false;

    // Priority
    if (selectedPriority !== 'all' && item.priority !== selectedPriority) return false;

    // Quick constraint chips
    if (quickConstraint === 'low_prep' && !item.prepShortcut) return false;
    if (quickConstraint === 'cymbal_brand' && !item.isCymbalBrand && !item.brandName) return false;
    if (quickConstraint === 'gluten_free' && !item.dietaryTags?.some((t) => t.toLowerCase().includes('gluten'))) return false;
    if (quickConstraint === 'must_have' && item.priority !== 'must_have') return false;

    // Purchased status
    if (statusFilter === 'needed' && item.purchased) return false;
    if (statusFilter === 'purchased' && !item.purchased) return false;

    return true;
  });

  const totalPurchased = plan.items.filter((i) => i.purchased).length;
  const totalItems = plan.items.length;
  const isAllChecked = totalItems > 0 && totalPurchased === totalItems;

  const handleToggle = (id: string) => {
    onTogglePurchased(id);
    const item = plan.items.find((i) => i.id === id);
    if (item && !item.purchased) {
      if (totalPurchased + 1 === totalItems) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    }
  };

  // Group items
  const groups: Record<string, ShoppingItem[]> = {};
  if (groupBy === 'aisle') {
    filteredItems.forEach((item) => {
      const aisle = item.aisle || 'General Grocery & Produce';
      if (!groups[aisle]) groups[aisle] = [];
      groups[aisle].push(item);
    });
  } else if (groupBy === 'category') {
    filteredItems.forEach((item) => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    });
  } else {
    filteredItems.forEach((item) => {
      if (!groups[item.store]) groups[item.store] = [];
      groups[item.store].push(item);
    });
  }

  const groupKeys = Object.keys(groups);

  return (
    <div className="space-y-4">
      
      {/* CUJ Workflow Tracker / Action Banner for Busy Hosts */}
      <div className="bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 rounded-2xl p-4 sm:p-5 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded">
              CymbalMart CUJ Workflow
            </span>
            <span className="text-xs text-rose-100 font-medium">
              {plan.guestCount} Guests ({plan.adultsCount} Adults, {plan.kidsCount} Kids)
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-white">
            {plan.title}
          </h2>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-rose-50">
            <span>Cart: <strong className="text-white">${totalEstimated.toFixed(2)}</strong></span>
            <span>•</span>
            <span>Target: <strong className="text-white">${plan.budget}</strong></span>
            <span>•</span>
            <span>
              {isOverBudget ? (
                <strong className="text-amber-200">+$({(totalEstimated - plan.budget).toFixed(2)}) over budget</strong>
              ) : (
                <strong className="text-emerald-200">${remainingBudget.toFixed(2)} under budget</strong>
              )}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          {onOpenSetupModal && (
            <button
              id="cuj-step-1-btn"
              onClick={onOpenSetupModal}
              className="flex-1 md:flex-initial px-3 py-2 bg-white/15 hover:bg-white/25 text-white rounded-xl text-xs font-bold border border-white/20 transition-colors"
            >
              1. Redefine Event
            </button>
          )}

          {onAutoBalance && isOverBudget && (
            <button
              id="cuj-step-2-autobalance-btn"
              onClick={onAutoBalance}
              className="flex-1 md:flex-initial px-3 py-2 bg-amber-400 hover:bg-amber-300 text-slate-900 rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-1 transition-all"
            >
              <Scissors className="w-3.5 h-3.5" />
              <span>Trim to ${plan.budget}</span>
            </button>
          )}

          {onOpenCheckout && (
            <button
              id="cuj-step-3-checkout-btn"
              onClick={onOpenCheckout}
              className="flex-1 md:flex-initial px-4 py-2 bg-slate-950 hover:bg-slate-900 text-white rounded-xl text-xs font-bold shadow-lg shadow-black/20 flex items-center justify-center gap-1.5 transition-all transform active:scale-98"
            >
              <span>3. Checkout ({plan.items.length} items)</span>
              <ArrowRight className="w-3.5 h-3.5 text-rose-400" />
            </button>
          )}
        </div>
      </div>

      {/* Search, Grouping & Constraint Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="search-shopping-items-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search CymbalMart items, aisles, shortcuts (e.g. Carnitas, Aisle 6, Vegan)..."
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            )}
          </div>

          {/* Quick Filter Selects */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-xl bg-slate-50 hover:bg-white text-slate-700 outline-none cursor-pointer"
            >
              <option value="all">All Items ({plan.items.length})</option>
              <option value="needed">Needed Only ({plan.items.filter((i) => !i.purchased).length})</option>
              <option value="purchased">In Cart / Bought ({plan.items.filter((i) => i.purchased).length})</option>
            </select>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-xl bg-slate-50 hover:bg-white text-slate-700 outline-none cursor-pointer max-w-[140px] truncate"
            >
              <option value="all">All Categories</option>
              {allCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {/* Group By Toggle (Aisle / Category / Store) */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setGroupBy('aisle')}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all flex items-center gap-1 ${
                  groupBy === 'aisle' ? 'bg-white shadow-xs text-rose-600' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Sort sequentially by CymbalMart aisles for fast in-store navigation"
              >
                <MapPin className="w-3 h-3" />
                <span>Aisle</span>
              </button>
              <button
                onClick={() => setGroupBy('category')}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                  groupBy === 'category' ? 'bg-white shadow-xs text-rose-600' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Category
              </button>
              <button
                onClick={() => setGroupBy('store')}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                  groupBy === 'store' ? 'bg-white shadow-xs text-rose-600' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Store
              </button>
            </div>

            {/* Add Item CTA */}
            <button
              id="add-item-btn"
              onClick={onAddItem}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Item</span>
            </button>
          </div>
        </div>

        {/* Quick Constraint Chips for Busy Hosts */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar pt-1 border-t border-slate-100">
          <button
            onClick={() => setQuickConstraint('all')}
            className={`px-2.5 py-1 rounded-lg font-bold text-[11px] whitespace-nowrap transition-colors ${
              quickConstraint === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
            }`}
          >
            All Items ({plan.items.length})
          </button>
          <button
            onClick={() => setQuickConstraint(quickConstraint === 'low_prep' ? 'all' : 'low_prep')}
            className={`px-2.5 py-1 rounded-lg font-bold text-[11px] whitespace-nowrap transition-colors flex items-center gap-1 ${
              quickConstraint === 'low_prep'
                ? 'bg-indigo-600 text-white'
                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'
            }`}
          >
            <Zap className="w-3 h-3" />
            <span>Low-Prep Shortcuts ({plan.items.filter((i) => i.prepShortcut).length})</span>
          </button>
          <button
            onClick={() => setQuickConstraint(quickConstraint === 'cymbal_brand' ? 'all' : 'cymbal_brand')}
            className={`px-2.5 py-1 rounded-lg font-bold text-[11px] whitespace-nowrap transition-colors flex items-center gap-1 ${
              quickConstraint === 'cymbal_brand'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
            }`}
          >
            <Tag className="w-3 h-3" />
            <span>Cymbal Brand Savings ({plan.items.filter((i) => i.isCymbalBrand || i.brandName).length})</span>
          </button>
          <button
            onClick={() => setQuickConstraint(quickConstraint === 'must_have' ? 'all' : 'must_have')}
            className={`px-2.5 py-1 rounded-lg font-bold text-[11px] whitespace-nowrap transition-colors flex items-center gap-1 ${
              quickConstraint === 'must_have'
                ? 'bg-amber-600 text-white'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
            }`}
          >
            <span>Must-Have Essentials ({plan.items.filter((i) => i.priority === 'must_have').length})</span>
          </button>
          <button
            onClick={() => setQuickConstraint(quickConstraint === 'gluten_free' ? 'all' : 'gluten_free')}
            className={`px-2.5 py-1 rounded-lg font-bold text-[11px] whitespace-nowrap transition-colors flex items-center gap-1 ${
              quickConstraint === 'gluten_free'
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
            }`}
          >
            <span>Gluten-Free</span>
          </button>
        </div>
      </div>

      {/* Grouped Shopping Checklist */}
      {groupKeys.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-base">No items match your filter</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try clearing search queries or reset constraint filters.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedStore('all');
              setSelectedPriority('all');
              setQuickConstraint('all');
              setStatusFilter('all');
            }}
            className="mt-4 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-slate-800 transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {groupKeys.map((groupName) => {
            const itemsInGroup = groups[groupName];
            const groupPurchased = itemsInGroup.filter((i) => i.purchased).length;
            const groupTotal = itemsInGroup.length;
            const groupPercent = Math.round((groupPurchased / groupTotal) * 100);
            const groupCost = itemsInGroup.reduce(
              (sum, i) => sum + (i.actualPrice ?? i.estimatedPrice),
              0
            );

            return (
              <div
                key={groupName}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
              >
                {/* Group Header */}
                <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {groupBy === 'aisle' ? (
                      <MapPin className="w-4 h-4 text-rose-600" />
                    ) : groupBy === 'category' ? (
                      <Layers className="w-4 h-4 text-indigo-600" />
                    ) : (
                      <Store className="w-4 h-4 text-amber-600" />
                    )}
                    <h3 className="font-bold text-slate-900 text-sm">{groupName}</h3>
                    <span className="text-xs text-slate-500 font-medium">
                      ({groupPurchased}/{groupTotal} in cart)
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-800 font-mono">
                      ${groupCost.toFixed(2)}
                    </span>

                    {/* Progress mini bar */}
                    <div className="w-16 bg-slate-200 h-1.5 rounded-full overflow-hidden hidden sm:block">
                      <div
                        className="bg-emerald-500 h-full transition-all duration-300"
                        style={{ width: `${groupPercent}%` }}
                      />
                    </div>

                    {/* Quick Group Check / Uncheck */}
                    <button
                      onClick={() => {
                        const allGroupChecked = groupPurchased === groupTotal;
                        onBulkTogglePurchased(
                          itemsInGroup.map((i) => i.id),
                          !allGroupChecked
                        );
                      }}
                      className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md transition-colors"
                    >
                      {groupPurchased === groupTotal ? 'Uncheck All' : 'Check All'}
                    </button>
                  </div>
                </div>

                {/* Items in this group */}
                <div className="p-2 sm:p-3 space-y-2">
                  {itemsInGroup.map((item) => (
                    <ShoppingItemRow
                      key={item.id}
                      item={item}
                      onTogglePurchased={handleToggle}
                      onUpdateActualPrice={onUpdateActualPrice}
                      onUpdateQuantity={onUpdateQuantity}
                      onEdit={onEditItem}
                      onDelete={onDeleteItem}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom bulk actions & Checkout CTA */}
      <div className="flex flex-col sm:flex-row items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 gap-2">
        <div className="flex items-center gap-3">
          <span>{totalPurchased} / {totalItems} items in cart</span>
          {totalPurchased > 0 && (
            <button
              onClick={onDeletePurchased}
              className="text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Checked</span>
            </button>
          )}
        </div>

        {onOpenCheckout && (
          <button
            onClick={onOpenCheckout}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-3.5 h-3.5 text-rose-400" />
          </button>
        )}
      </div>
    </div>
  );
};
