import React, { useState, useEffect } from 'react';
import { X, Plus, Save, Tag, Store, DollarSign } from 'lucide-react';
import { ItemCategory, ItemPriority, ShoppingItem } from '../types';

interface ItemEditorModalProps {
  isOpen: boolean;
  item: ShoppingItem | null;
  onClose: () => void;
  onSave: (item: ShoppingItem) => void;
}

const CATEGORIES: ItemCategory[] = [
  'Food & Groceries',
  'Beverages & Bar',
  'Tableware & Paper Goods',
  'Theme Decor & Lighting',
  'Entertainment, Favors & Games',
  'Party Essentials & Cleanup',
];

export const ItemEditorModal: React.FC<ItemEditorModalProps> = ({
  isOpen,
  item,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Food & Groceries');
  const [quantity, setQuantity] = useState(1);
  const [unit, setUnit] = useState('pack');
  const [estimatedPrice, setEstimatedPrice] = useState(10);
  const [actualPrice, setActualPrice] = useState<string>('');
  const [store, setStore] = useState('Local Supermarket');
  const [priority, setPriority] = useState<ItemPriority>('recommended');
  const [portionRationale, setPortionRationale] = useState('');
  const [dietaryTagsStr, setDietaryTagsStr] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (item) {
      setName(item.name);
      setCategory(item.category);
      setQuantity(item.quantity);
      setUnit(item.unit);
      setEstimatedPrice(item.estimatedPrice);
      setActualPrice(item.actualPrice !== undefined ? item.actualPrice.toString() : '');
      setStore(item.store);
      setPriority(item.priority);
      setPortionRationale(item.portionRationale || '');
      setDietaryTagsStr((item.dietaryTags || []).join(', '));
      setSearchQuery(item.searchQuery || '');
    } else {
      setName('');
      setCategory('Food & Groceries');
      setQuantity(1);
      setUnit('item');
      setEstimatedPrice(10);
      setActualPrice('');
      setStore('Costco / Trader Joe\'s');
      setPriority('recommended');
      setPortionRationale('');
      setDietaryTagsStr('');
      setSearchQuery('');
    }
  }, [item, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const dietaryTags = dietaryTagsStr
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const savedItem: ShoppingItem = {
      id: item?.id || 'item-' + Date.now(),
      name: name.trim(),
      category,
      quantity: Number(quantity) || 1,
      unit: unit.trim() || 'item',
      estimatedPrice: Number(estimatedPrice) || 0,
      actualPrice: actualPrice.trim() !== '' ? Number(actualPrice) : undefined,
      purchased: item?.purchased || false,
      store: store.trim() || 'Store',
      priority,
      portionRationale: portionRationale.trim() || undefined,
      dietaryTags: dietaryTags.length > 0 ? dietaryTags : undefined,
      searchQuery: searchQuery.trim() || name.trim(),
    };

    onSave(savedItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h3 className="font-bold text-slate-900 text-base">
            {item ? 'Edit Shopping Item' : 'Add Item to Shopping List'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 max-h-[80vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Item Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Fresh Haas Avocados (Bag of 10)"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none bg-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ItemPriority)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none bg-white"
              >
                <option value="must_have">Must-Have (Essential)</option>
                <option value="recommended">Recommended</option>
                <option value="optional">Optional / Nice to Have</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Qty
              </label>
              <input
                type="number"
                min="0.1"
                step="any"
                value={quantity}
                onChange={(e) => setQuantity(parseFloat(e.target.value) || 1)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Unit
              </label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="pack, lbs, bottles"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Est. ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={estimatedPrice}
                onChange={(e) => setEstimatedPrice(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Actual ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={actualPrice}
                onChange={(e) => setActualPrice(e.target.value)}
                placeholder="optional"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none text-emerald-700 font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Store / Vendor
              </label>
              <input
                type="text"
                value={store}
                onChange={(e) => setStore(e.target.value)}
                placeholder="Costco, Trader Joe's, Target..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Dietary Tags (comma separated)
              </label>
              <input
                type="text"
                value={dietaryTagsStr}
                onChange={(e) => setDietaryTagsStr(e.target.value)}
                placeholder="Vegan, Gluten-Free, Nut-Free"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Portion Rationale / Notes (Optional)
            </label>
            <input
              type="text"
              value={portionRationale}
              onChange={(e) => setPortionRationale(e.target.value)}
              placeholder="e.g. 3 tacos per guest (45 total tortillas)"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{item ? 'Save Changes' : 'Add to Shopping List'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
