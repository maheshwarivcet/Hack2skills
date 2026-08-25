import React, { useState } from 'react';
import {
  Check,
  ExternalLink,
  Edit2,
  Trash2,
  Tag,
  Store,
  DollarSign,
  AlertCircle,
  Sparkles,
  ShoppingBag,
  Zap,
  MapPin,
  ShieldCheck,
  Percent,
} from 'lucide-react';
import { ShoppingItem } from '../types';
import { getStoreSearchUrl } from '../utils/exportUtils';

interface ShoppingItemRowProps {
  item: ShoppingItem;
  onTogglePurchased: (id: string) => void;
  onUpdateActualPrice: (id: string, price: number | undefined) => void;
  onUpdateQuantity: (id: string, qty: number) => void;
  onEdit: (item: ShoppingItem) => void;
  onDelete: (id: string) => void;
}

export const ShoppingItemRow: React.FC<ShoppingItemRowProps> = ({
  item,
  onTogglePurchased,
  onUpdateActualPrice,
  onUpdateQuantity,
  onEdit,
  onDelete,
}) => {
  const [storeMenuOpen, setStoreMenuOpen] = useState(false);
  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [tempPrice, setTempPrice] = useState(
    item.actualPrice !== undefined ? item.actualPrice.toString() : item.estimatedPrice.toString()
  );

  const handlePriceBlur = () => {
    setIsEditingPrice(false);
    const parsed = parseFloat(tempPrice);
    if (!isNaN(parsed) && parsed >= 0) {
      onUpdateActualPrice(item.id, parsed);
    }
  };

  const priorityClasses = {
    must_have: 'bg-rose-50 text-rose-700 border-rose-200',
    recommended: 'bg-amber-50 text-amber-700 border-amber-200',
    optional: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  const priorityLabels = {
    must_have: 'Must-Have',
    recommended: 'Recommended',
    optional: 'Optional',
  };

  return (
    <div
      id={`item-row-${item.id}`}
      className={`group flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-3.5 rounded-xl border transition-all gap-3 ${
        item.purchased
          ? 'bg-slate-50/70 border-slate-200 opacity-75'
          : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs'
      }`}
    >
      {/* Left side: Checkbox, Title, Badges, Rationale */}
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <button
          id={`toggle-item-${item.id}`}
          onClick={() => onTogglePurchased(item.id)}
          className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border transition-all shrink-0 ${
            item.purchased
              ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
              : 'border-slate-300 hover:border-slate-400 bg-white'
          }`}
          title={item.purchased ? 'Mark as needed' : 'Mark as in cart / purchased'}
        >
          {item.purchased && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span
              className={`text-sm font-semibold transition-all ${
                item.purchased ? 'line-through text-slate-400' : 'text-slate-900'
              }`}
            >
              {item.name}
            </span>

            {/* CymbalMart Brand Badge */}
            {(item.isCymbalBrand || item.brandName) && (
              <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" />
                <span>{item.brandName || 'Cymbal Value'}</span>
              </span>
            )}

            {/* Priority Badge */}
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                priorityClasses[item.priority] || priorityClasses.recommended
              }`}
            >
              {priorityLabels[item.priority] || item.priority}
            </span>

            {/* Member Savings Badge */}
            {item.memberSavings && item.memberSavings > 0 && (
              <span className="text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                <Percent className="w-2.5 h-2.5 text-amber-600" />
                <span>Save ${item.memberSavings.toFixed(2)}</span>
              </span>
            )}

            {/* Busy Host Prep Shortcut Tag */}
            {item.prepShortcut && (
              <span className="text-[10px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 px-1.5 py-0.5 rounded-md flex items-center gap-1">
                <Zap className="w-2.5 h-2.5 text-indigo-500" />
                <span>{item.prepShortcut}</span>
              </span>
            )}

            {/* Dietary Tags */}
            {item.dietaryTags?.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded-md"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Location / Aisle & Portion Rationale */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1">
            <span className="flex items-center gap-1 text-slate-700 font-semibold bg-slate-100 px-2 py-0.5 rounded-md text-[11px]">
              <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
              <span>{item.aisle || item.store || 'CymbalMart Supercenter'}</span>
            </span>

            {item.portionRationale && (
              <span className="text-slate-500 italic text-[11px]">
                ↳ {item.portionRationale}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right side: Quantity, Price, Store search link & actions */}
      <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
        
        {/* Quantity Controls */}
        <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
          <button
            onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
            className="w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-white rounded font-bold text-xs transition-colors"
          >
            -
          </button>
          <span className="px-2 text-xs font-semibold text-slate-800 whitespace-nowrap">
            {item.quantity} <span className="font-normal text-slate-500 text-[11px]">{item.unit}</span>
          </span>
          <button
            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            className="w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-white rounded font-bold text-xs transition-colors"
          >
            +
          </button>
        </div>

        {/* Price display / editor */}
        <div className="flex flex-col items-end min-w-[70px]">
          {isEditingPrice ? (
            <div className="flex items-center gap-1">
              <span className="text-xs text-slate-400">$</span>
              <input
                type="number"
                step="0.5"
                autoFocus
                value={tempPrice}
                onChange={(e) => setTempPrice(e.target.value)}
                onBlur={handlePriceBlur}
                onKeyDown={(e) => e.key === 'Enter' && handlePriceBlur()}
                className="w-16 px-1 py-0.5 text-xs font-bold text-slate-900 border border-rose-300 rounded outline-none focus:ring-1 focus:ring-rose-500 text-right"
              />
            </div>
          ) : (
            <button
              onClick={() => setIsEditingPrice(true)}
              className="text-right group/price"
              title="Click to edit actual cost"
            >
              <div className="text-xs font-bold text-slate-800 group-hover/price:text-rose-600 font-mono">
                ${(item.actualPrice ?? item.estimatedPrice).toFixed(2)}
              </div>
              <div className="text-[10px] text-slate-400">
                {item.actualPrice !== undefined ? 'actual' : 'est.'}
              </div>
            </button>
          )}
        </div>

        {/* Store Links Dropdown */}
        <div className="relative">
          <button
            onClick={() => setStoreMenuOpen(!storeMenuOpen)}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors flex items-center gap-1"
            title="Open CymbalMart item search"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </button>

          {storeMenuOpen && (
            <div className="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-30 text-xs animate-in fade-in">
              <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Store Lookup Links
              </div>
              <a
                href={getStoreSearchUrl(item, 'cymbalmart')}
                target="_blank"
                rel="noreferrer"
                onClick={() => setStoreMenuOpen(false)}
                className="flex items-center justify-between px-3 py-1.5 hover:bg-rose-50 text-rose-700 font-semibold"
              >
                <span>CymbalMart Express</span>
                <ExternalLink className="w-3 h-3 text-rose-500" />
              </a>
              <a
                href={getStoreSearchUrl(item, 'instacart')}
                target="_blank"
                rel="noreferrer"
                onClick={() => setStoreMenuOpen(false)}
                className="flex items-center justify-between px-3 py-1.5 hover:bg-slate-50 text-slate-700 hover:text-emerald-700"
              >
                <span>Instacart Express</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
              <a
                href={getStoreSearchUrl(item, 'target')}
                target="_blank"
                rel="noreferrer"
                onClick={() => setStoreMenuOpen(false)}
                className="flex items-center justify-between px-3 py-1.5 hover:bg-slate-50 text-slate-700 hover:text-red-700"
              >
                <span>Target / Amazon</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
              <a
                href={getStoreSearchUrl(item, 'google')}
                target="_blank"
                rel="noreferrer"
                onClick={() => setStoreMenuOpen(false)}
                className="flex items-center justify-between px-3 py-1.5 hover:bg-slate-50 text-slate-700 hover:text-indigo-700 border-t border-slate-100 mt-1 pt-1.5"
              >
                <span>Google Product Search</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            </div>
          )}
        </div>

        {/* Edit & Delete */}
        <button
          onClick={() => onEdit(item)}
          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          title="Edit item details"
        >
          <Edit2 className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => onDelete(item.id)}
          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="Remove from list"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
