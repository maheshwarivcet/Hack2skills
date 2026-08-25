import React, { useState } from 'react';
import {
  Wine,
  UtensilsCrossed,
  Sparkles,
  Users,
  Clock,
  Plus,
  Check,
  RefreshCw,
  Info,
} from 'lucide-react';
import { PartyPlan, ShoppingItem } from '../types';
import {
  calculateBarSupplies,
  calculateFoodSupplies,
  CalculationParams,
} from '../utils/calculators';

interface PartyCalculatorsProps {
  plan: PartyPlan;
  onAddCalculatedItems: (newItems: ShoppingItem[]) => void;
}

export const PartyCalculators: React.FC<PartyCalculatorsProps> = ({
  plan,
  onAddCalculatedItems,
}) => {
  const [activeTab, setActiveTab] = useState<'bar' | 'food'>('bar');

  // Bar Calculator Inputs
  const [barAdults, setBarAdults] = useState(plan.adultsCount || 10);
  const [barKids, setBarKids] = useState(plan.kidsCount || 0);
  const [barHours, setBarHours] = useState(plan.durationHours || 3);
  const [drinkingStyle, setDrinkingStyle] = useState<'light' | 'moderate' | 'festive' | 'non_alcoholic'>('moderate');

  // Food Calculator Inputs
  const [foodAdults, setFoodAdults] = useState(plan.adultsCount || 10);
  const [foodKids, setFoodKids] = useState(plan.kidsCount || 0);
  const [foodHours, setFoodHours] = useState(plan.durationHours || 3);
  const [foodStyle, setFoodStyle] = useState<'heavy_meal' | 'appetizers_only' | 'finger_food_and_sweets' | 'bbq_buffet'>('heavy_meal');

  const [appliedBar, setAppliedBar] = useState(false);
  const [appliedFood, setAppliedFood] = useState(false);

  const barResults = calculateBarSupplies({
    guestCount: barAdults + barKids,
    adultsCount: barAdults,
    kidsCount: barKids,
    durationHours: barHours,
    drinkingStyle,
    foodStyle: 'heavy_meal',
  });

  const foodResults = calculateFoodSupplies({
    guestCount: foodAdults + foodKids,
    adultsCount: foodAdults,
    kidsCount: foodKids,
    durationHours: foodHours,
    drinkingStyle: 'moderate',
    foodStyle,
  });

  const handleApplyBarItems = () => {
    const itemsToAdd: ShoppingItem[] = [];

    if (barResults.wineBottles > 0) {
      itemsToAdd.push({
        id: 'calc-wine-' + Date.now(),
        name: `Red & White Wine Assortment (${barResults.wineBottles} bottles)`,
        category: 'Beverages & Bar',
        quantity: barResults.wineBottles,
        unit: 'bottles',
        estimatedPrice: barResults.wineBottles * 12,
        purchased: false,
        store: 'Trader Joe\'s / Costco / Wine Store',
        priority: 'must_have',
        portionRationale: `Calculated for ${barAdults} adults (${barHours} hrs, ${drinkingStyle} pace)`,
      });
    }

    if (barResults.beerCans > 0) {
      itemsToAdd.push({
        id: 'calc-beer-' + Date.now(),
        name: `Craft Beer & Cider Variety (${barResults.beerCans} cans/bottles)`,
        category: 'Beverages & Bar',
        quantity: Math.ceil(barResults.beerCans / 12),
        unit: '12-packs',
        estimatedPrice: Math.ceil(barResults.beerCans / 12) * 16,
        purchased: false,
        store: 'Supermarket / Costco',
        priority: 'must_have',
        portionRationale: `${barResults.beerCans} total servings`,
      });
    }

    if (barResults.sodaAndMixerLiters > 0) {
      itemsToAdd.push({
        id: 'calc-soda-' + Date.now(),
        name: `Sparkling Waters, Mixers & Sodas (${barResults.sodaAndMixerLiters} Liters)`,
        category: 'Beverages & Bar',
        quantity: barResults.sodaAndMixerLiters,
        unit: 'Liters / 2L Bottles',
        estimatedPrice: barResults.sodaAndMixerLiters * 2.5,
        purchased: false,
        store: 'Local Supermarket / Target',
        priority: 'must_have',
        portionRationale: 'Mixers for cocktails and refreshments for non-drinkers & kids',
      });
    }

    if (barResults.iceLbs > 0) {
      itemsToAdd.push({
        id: 'calc-ice-' + Date.now(),
        name: `Party Beverage Ice Bags (${barResults.iceLbs} lbs)`,
        category: 'Beverages & Bar',
        quantity: Math.ceil(barResults.iceLbs / 10),
        unit: '10-lb bags',
        estimatedPrice: Math.ceil(barResults.iceLbs / 10) * 3,
        purchased: false,
        store: 'Grocery / Convenience Store',
        priority: 'must_have',
        portionRationale: '1.5 lbs ice per guest for chilling cooler and glasses',
      });
    }

    if (barResults.cupsCount > 0) {
      itemsToAdd.push({
        id: 'calc-cups-' + Date.now(),
        name: `Party Drink Cups (${barResults.cupsCount} count)`,
        category: 'Tableware & Paper Goods',
        quantity: 1,
        unit: 'pack',
        estimatedPrice: 10,
        purchased: false,
        store: 'Target / Amazon / Costco',
        priority: 'must_have',
        portionRationale: '2+ cups per guest to account for multiple drink rounds',
      });
    }

    onAddCalculatedItems(itemsToAdd);
    setAppliedBar(true);
    setTimeout(() => setAppliedBar(false), 3000);
  };

  const handleApplyFoodItems = () => {
    const itemsToAdd: ShoppingItem[] = [];

    if (foodResults.meatProteinLbs > 0) {
      itemsToAdd.push({
        id: 'calc-meat-' + Date.now(),
        name: `Main Protein / Meats (${foodResults.meatProteinLbs} lbs)`,
        category: 'Food & Groceries',
        quantity: foodResults.meatProteinLbs,
        unit: 'lbs',
        estimatedPrice: Math.round(foodResults.meatProteinLbs * 6.5),
        purchased: false,
        store: 'Costco / Local Butcher / Supermarket',
        priority: 'must_have',
        portionRationale: `~8-10 oz raw protein per adult guest`,
      });
    }

    if (foodResults.appetizerPieces > 0) {
      itemsToAdd.push({
        id: 'calc-app-' + Date.now(),
        name: `Assorted Finger Appetizers / Tapas (${foodResults.appetizerPieces} pieces)`,
        category: 'Food & Groceries',
        quantity: 1,
        unit: 'assortment batch',
        estimatedPrice: Math.round(foodResults.appetizerPieces * 0.45),
        purchased: false,
        store: 'Trader Joe\'s / Costco / Supermarket',
        priority: 'must_have',
        portionRationale: `${foodResults.appetizerPieces} total pieces calculated for ${foodAdults + foodKids} guests`,
      });
    }

    if (foodResults.chipsAndDipsLbs > 0) {
      itemsToAdd.push({
        id: 'calc-chips-' + Date.now(),
        name: `Party Chips, Pretzels, Salsas & Dips (${foodResults.chipsAndDipsLbs} lbs)`,
        category: 'Food & Groceries',
        quantity: Math.ceil(foodResults.chipsAndDipsLbs),
        unit: 'lbs / bags',
        estimatedPrice: Math.ceil(foodResults.chipsAndDipsLbs) * 4.5,
        purchased: false,
        store: 'Costco / Target',
        priority: 'must_have',
        portionRationale: 'Grazing snacks throughout party',
      });
    }

    if (foodResults.dessertServings > 0) {
      itemsToAdd.push({
        id: 'calc-dessert-' + Date.now(),
        name: `Party Dessert / Cupcakes / Sweet Bites (${foodResults.dessertServings} servings)`,
        category: 'Food & Groceries',
        quantity: foodResults.dessertServings,
        unit: 'servings',
        estimatedPrice: Math.round(foodResults.dessertServings * 1.5),
        purchased: false,
        store: 'Bakery / Trader Joe\'s / Costco',
        priority: 'recommended',
        portionRationale: '1-2 sweet bites per guest',
      });
    }

    onAddCalculatedItems(itemsToAdd);
    setAppliedFood(true);
    setTimeout(() => setAppliedFood(false), 3000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      
      {/* Header & Tabs */}
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50/50">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-rose-600" />
            <span>Interactive Party Portion Calculators</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Catering algorithms calculate precise bar and food quantities without overbuying
          </p>
        </div>

        <div className="flex bg-slate-200/80 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('bar')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'bar'
                ? 'bg-white text-rose-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wine className="w-3.5 h-3.5" />
            <span>Bar & Drinks</span>
          </button>
          <button
            onClick={() => setActiveTab('food')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'food'
                ? 'bg-white text-rose-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>Food & Portions</span>
          </button>
        </div>
      </div>

      <div className="p-5">
        {activeTab === 'bar' ? (
          <div className="space-y-6">
            
            {/* Input Controls */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Adult Drinkers
                </label>
                <input
                  type="number"
                  min="0"
                  value={barAdults}
                  onChange={(e) => setBarAdults(parseInt(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Kids / Non-Drinkers
                </label>
                <input
                  type="number"
                  min="0"
                  value={barKids}
                  onChange={(e) => setBarKids(parseInt(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Duration (Hours)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={barHours}
                  onChange={(e) => setBarHours(parseFloat(e.target.value) || 1)}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Drinking Pace
                </label>
                <select
                  value={drinkingStyle}
                  onChange={(e) => setDrinkingStyle(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white outline-none"
                >
                  <option value="light">Light (0.75 drink/hr)</option>
                  <option value="moderate">Moderate (1 drink/hr)</option>
                  <option value="festive">Festive / Party (1.35 drink/hr)</option>
                  <option value="non_alcoholic">Mocktails & Sodas Only</option>
                </select>
              </div>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl border border-rose-100 bg-rose-50/50">
                <span className="text-[10px] font-bold text-rose-700 uppercase">Total Drinks Needed</span>
                <div className="text-xl font-black text-rose-950 mt-1">{barResults.totalDrinks}</div>
                <span className="text-[11px] text-slate-500">estimated pours</span>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <span className="text-[10px] font-bold text-slate-600 uppercase">Wine Bottles</span>
                <div className="text-xl font-black text-slate-900 mt-1">{barResults.wineBottles}</div>
                <span className="text-[11px] text-slate-500">750ml bottles (~5 glasses/ea)</span>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <span className="text-[10px] font-bold text-slate-600 uppercase">Beer / Ciders</span>
                <div className="text-xl font-black text-slate-900 mt-1">{barResults.beerCans}</div>
                <span className="text-[11px] text-slate-500">cans or bottles</span>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <span className="text-[10px] font-bold text-slate-600 uppercase">Mixers & Sodas</span>
                <div className="text-xl font-black text-slate-900 mt-1">{barResults.sodaAndMixerLiters} L</div>
                <span className="text-[11px] text-slate-500">fizzy & non-alc mixers</span>
              </div>

              <div className="p-3.5 rounded-xl border border-sky-100 bg-sky-50/60">
                <span className="text-[10px] font-bold text-sky-800 uppercase">Bagged Ice</span>
                <div className="text-xl font-black text-sky-950 mt-1">{barResults.iceLbs} lbs</div>
                <span className="text-[11px] text-slate-500">~{Math.ceil(barResults.iceLbs / 10)} bags of 10-lb ice</span>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <span className="text-[10px] font-bold text-slate-600 uppercase">Limes / Lemons</span>
                <div className="text-xl font-black text-slate-900 mt-1">{barResults.garnishesLimesLemonsCount}</div>
                <span className="text-[11px] text-slate-500">fresh cocktail garnishes</span>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <span className="text-[10px] font-bold text-slate-600 uppercase">Drink Cups</span>
                <div className="text-xl font-black text-slate-900 mt-1">{barResults.cupsCount}</div>
                <span className="text-[11px] text-slate-500">glasses or plastic cups</span>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <span className="text-[10px] font-bold text-slate-600 uppercase">Liquor (If Spirits Served)</span>
                <div className="text-xl font-black text-slate-900 mt-1">{barResults.liquorBottles750ml}</div>
                <span className="text-[11px] text-slate-500">750ml bottles (~16 shots/ea)</span>
              </div>
            </div>

            {/* Sync CTA */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-slate-400" />
                <span>Formula accounts for high consumption in the first hour + standard cooling buffer.</span>
              </div>
              <button
                onClick={handleApplyBarItems}
                disabled={appliedBar}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-2"
              >
                {appliedBar ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Added to Shopping List!</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Add Bar Supplies to Shopping List</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Food Inputs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Adult Guests
                </label>
                <input
                  type="number"
                  min="1"
                  value={foodAdults}
                  onChange={(e) => setFoodAdults(parseInt(e.target.value) || 1)}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Kids (eat ~60%)
                </label>
                <input
                  type="number"
                  min="0"
                  value={foodKids}
                  onChange={(e) => setFoodKids(parseInt(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Duration (Hours)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={foodHours}
                  onChange={(e) => setFoodHours(parseFloat(e.target.value) || 1)}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Meal Style
                </label>
                <select
                  value={foodStyle}
                  onChange={(e) => setFoodStyle(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white outline-none"
                >
                  <option value="heavy_meal">Full Dinner Meal / Buffet</option>
                  <option value="appetizers_only">Cocktail Heavy Appetizers</option>
                  <option value="bbq_buffet">BBQ Cookout & Sides</option>
                  <option value="finger_food_and_sweets">Finger Foods & Sweets</option>
                </select>
              </div>
            </div>

            {/* Food Results Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {foodResults.meatProteinLbs > 0 && (
                <div className="p-3.5 rounded-xl border border-rose-100 bg-rose-50/50">
                  <span className="text-[10px] font-bold text-rose-700 uppercase">Meat / Protein</span>
                  <div className="text-xl font-black text-rose-950 mt-1">{foodResults.meatProteinLbs} lbs</div>
                  <span className="text-[11px] text-slate-500">raw yield (~8-10 oz/person)</span>
                </div>
              )}

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <span className="text-[10px] font-bold text-slate-600 uppercase">Appetizers & Tapas</span>
                <div className="text-xl font-black text-slate-900 mt-1">{foodResults.appetizerPieces}</div>
                <span className="text-[11px] text-slate-500">total pieces/bites</span>
              </div>

              {foodResults.sideDishLbs > 0 && (
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                  <span className="text-[10px] font-bold text-slate-600 uppercase">Side Dishes</span>
                  <div className="text-xl font-black text-slate-900 mt-1">{foodResults.sideDishLbs} lbs</div>
                  <span className="text-[11px] text-slate-500">salads, potatoes, pasta</span>
                </div>
              )}

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <span className="text-[10px] font-bold text-slate-600 uppercase">Chips & Dips</span>
                <div className="text-xl font-black text-slate-900 mt-1">{foodResults.chipsAndDipsLbs} lbs</div>
                <span className="text-[11px] text-slate-500">tortilla chips, guac, salsa</span>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <span className="text-[10px] font-bold text-slate-600 uppercase">Dessert Servings</span>
                <div className="text-xl font-black text-slate-900 mt-1">{foodResults.dessertServings}</div>
                <span className="text-[11px] text-slate-500">slices, cupcakes, cookies</span>
              </div>

              {foodResults.breadOrBunsCount > 0 && (
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                  <span className="text-[10px] font-bold text-slate-600 uppercase">Buns / Rolls / Tortillas</span>
                  <div className="text-xl font-black text-slate-900 mt-1">{foodResults.breadOrBunsCount}</div>
                  <span className="text-[11px] text-slate-500">pieces</span>
                </div>
              )}
            </div>

            {/* Sync CTA */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-slate-400" />
                <span>Calculations derived from professional catering standard portion benchmarks.</span>
              </div>
              <button
                onClick={handleApplyFoodItems}
                disabled={appliedFood}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-2"
              >
                {appliedFood ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Added to Shopping List!</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Add Food Items to Shopping List</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
