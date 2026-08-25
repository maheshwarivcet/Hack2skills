import React, { useState } from 'react';
import {
  Palette,
  Wine,
  Calendar,
  Clock,
  CheckCircle2,
  Sparkles,
  Copy,
  Check,
  GlassWater,
  ListTodo,
} from 'lucide-react';
import { PartyPlan } from '../types';

interface ThemeAndTimelineProps {
  plan: PartyPlan;
}

export const ThemeAndTimeline: React.FC<ThemeAndTimelineProps> = ({ plan }) => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});

  const handleCopyHex = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  const toggleTask = (taskKey: string) => {
    setCompletedTasks((prev) => ({
      ...prev,
      [taskKey]: !prev[taskKey],
    }));
  };

  return (
    <div className="space-y-6">
      
      {/* Theme & Aesthetic Summary Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center">
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">{plan.theme}</h3>
              <p className="text-xs text-slate-500">{plan.eventType} • {plan.venueType}</p>
            </div>
          </div>

          {/* Color Palette Swatches */}
          {plan.colorPalette && plan.colorPalette.length > 0 && (
            <div className="flex items-center gap-2">
              {plan.colorPalette.map((color, idx) => (
                <button
                  key={idx}
                  onClick={() => handleCopyHex(color.hex)}
                  className="group relative flex flex-col items-center"
                  title={`Copy ${color.name} (${color.hex})`}
                >
                  <div
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-white shadow-xs transition-transform group-hover:scale-110 flex items-center justify-center"
                    style={{ backgroundColor: color.hex }}
                  >
                    {copiedHex === color.hex && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                  </div>
                  <span className="text-[9px] font-semibold text-slate-500 mt-1 max-w-[60px] truncate text-center">
                    {color.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {plan.themeSummary && (
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
            {plan.themeSummary}
          </p>
        )}
      </div>

      {/* Two Columns: Signature Drink & Shopping Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Signature Drink Card */}
        {plan.signatureDrink && plan.signatureDrink.name && (
          <div className="bg-gradient-to-br from-rose-50/80 via-white to-amber-50/40 p-6 rounded-2xl border border-rose-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-rose-600 text-white flex items-center justify-center shadow-xs">
                  <Wine className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
                    Signature Party Drink ({plan.signatureDrink.isAlcoholic ? 'Cocktail' : 'Mocktail'})
                  </span>
                  <h4 className="font-bold text-slate-900 text-base">{plan.signatureDrink.name}</h4>
                </div>
              </div>
              <span className="text-xs font-semibold text-slate-500 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                {plan.signatureDrink.servings} Servings
              </span>
            </div>

            {/* Ingredients */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Ingredients Needed:
              </span>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-700">
                {plan.signatureDrink.ingredients.map((ing, i) => (
                  <li key={i} className="flex items-center gap-2 bg-white/80 p-2 rounded-lg border border-slate-200/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                    <span className="truncate">{ing}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Instructions */}
            <div className="space-y-1 text-xs text-slate-700">
              <span className="font-bold text-slate-700 uppercase tracking-wider">
                Preparation & Service:
              </span>
              <p className="p-3 bg-white/80 rounded-xl border border-slate-200/60 leading-relaxed">
                {plan.signatureDrink.instructions}
              </p>
            </div>

            {plan.signatureDrink.tips && (
              <div className="text-[11px] text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200/80 flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span><strong>Pro Tip:</strong> {plan.signatureDrink.tips}</span>
              </div>
            )}
          </div>
        )}

        {/* Shopping Timeline */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base">Procurement Run-of-Show</h4>
                <p className="text-xs text-slate-500">What to order and buy across the schedule</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {plan.shoppingTimeline?.map((phase, pIdx) => (
              <div key={pIdx} className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-900 bg-indigo-50/80 px-2.5 py-1 rounded-lg">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{phase.timeframe}</span>
                </div>
                <div className="space-y-1.5 pl-2">
                  {phase.tasks.map((task, tIdx) => {
                    const key = `${pIdx}-${tIdx}`;
                    const isDone = completedTasks[key] || false;
                    return (
                      <div
                        key={tIdx}
                        onClick={() => toggleTask(key)}
                        className="flex items-start gap-2 text-xs text-slate-700 hover:text-slate-900 cursor-pointer select-none p-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <button
                          className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border transition-colors shrink-0 ${
                            isDone ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                        </button>
                        <span className={isDone ? 'line-through text-slate-400' : 'text-slate-800'}>
                          {task}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
