import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Users,
  DollarSign,
  Clock,
  MapPin,
  Utensils,
  AlertCircle,
  Wand2,
  Check,
  Bookmark,
} from 'lucide-react';
import { PRESET_PARTIES } from '../data/presets';
import { PartyPlan, PartyPreset } from '../types';

interface PartySetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPlanGenerated: (plan: PartyPlan) => void;
}

export const PartySetupModal: React.FC<PartySetupModalProps> = ({
  isOpen,
  onClose,
  onPlanGenerated,
}) => {
  const [activeTab, setActiveTab] = useState<'custom' | 'presets'>('custom');

  // Custom Form State
  const [title, setTitle] = useState('Summer Garden Cocktail Party');
  const [eventType, setEventType] = useState('Cocktail & Garden Party');
  const [theme, setTheme] = useState('Botanical Spritz & Sunset Vibes');
  const [guestCount, setGuestCount] = useState(16);
  const [adultsCount, setAdultsCount] = useState(16);
  const [kidsCount, setKidsCount] = useState(0);
  const [durationHours, setDurationHours] = useState(3.5);
  const [budget, setBudget] = useState(220);
  const [foodStyle, setFoodStyle] = useState('Heavy gourmet appetizers & tapas board');
  const [venueType, setVenueType] = useState('Backyard & Garden');
  const [dietaryNotes, setDietaryNotes] = useState('2 Vegetarian, 1 Gluten-Free');
  const [customNotes, setCustomNotes] = useState('Focus on refreshing summer spritzes and easy finger food.');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSelectPreset = (preset: PartyPreset) => {
    const newPlan: PartyPlan = {
      id: 'plan-' + Date.now(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...preset.initialPlan,
    };
    onPlanGenerated(newPlan);
    onClose();
  };

  const handleGenerateAI = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/plan-party', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          eventType,
          theme,
          guestCount: adultsCount + kidsCount,
          adultsCount,
          kidsCount,
          durationHours,
          budget,
          foodStyle,
          venueType,
          dietaryNotes,
          customNotes,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate party shopping plan');
      }

      const generatedPlan: PartyPlan = {
        id: 'plan-' + Date.now(),
        title,
        eventType,
        theme,
        guestCount: adultsCount + kidsCount,
        adultsCount,
        kidsCount,
        durationHours,
        budget,
        foodStyle,
        venueType,
        dietaryNotes,
        customNotes,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...data.plan,
      };

      onPlanGenerated(generatedPlan);
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'An error occurred while generating your plan. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="party-setup-modal-card"
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-rose-500 text-white flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Plan a New Party</h2>
              <p className="text-xs text-slate-500">AI Shopping Agent will calculate portions, budget, and lists</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 bg-slate-50/70 px-6 pt-2">
          <button
            onClick={() => setActiveTab('custom')}
            className={`pb-2.5 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'custom'
                ? 'border-rose-600 text-rose-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Wand2 className="w-4 h-4" />
            Custom AI Party Generator
          </button>
          <button
            onClick={() => setActiveTab('presets')}
            className={`pb-2.5 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'presets'
                ? 'border-rose-600 text-rose-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            Curated Party Templates ({PRESET_PARTIES.length})
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {errorMessage && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div>
                <strong>Error generating plan:</strong> {errorMessage}
              </div>
            </div>
          )}

          {activeTab === 'presets' ? (
            <div className="space-y-3.5">
              <p className="text-xs text-slate-500">
                Choose a pre-engineered master plan with verified portions, recipes, and shopping checklists:
              </p>
              <div className="grid grid-cols-1 gap-3">
                {PRESET_PARTIES.map((preset) => (
                  <div
                    key={preset.id}
                    className="border border-slate-200 hover:border-rose-300 rounded-xl p-4 transition-all hover:shadow-md bg-white text-left group cursor-pointer"
                    onClick={() => handleSelectPreset(preset)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-900 text-sm group-hover:text-rose-600 transition-colors">
                            {preset.title}
                          </h4>
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-600 px-2 py-0.5 rounded-full">
                            {preset.badge}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">{preset.description}</p>
                      </div>
                      <button className="shrink-0 px-3 py-1.5 bg-slate-900 group-hover:bg-rose-600 text-white rounded-lg text-xs font-semibold transition-colors">
                        Load Plan
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-slate-400" /> {preset.guestCount} Guests
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-600" /> ${preset.budget} Budget
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" /> {preset.durationHours} Hours
                      </span>
                      <span className="text-slate-400">• {preset.venueType}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <form onSubmit={handleGenerateAI} className="space-y-4">
              {/* Event Name & Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Party Name / Occasion
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Maya's 30th Birthday BBQ"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Event Type
                  </label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none bg-white"
                  >
                    <option value="Cocktail & Garden Party">Cocktail & Garden Party</option>
                    <option value="Birthday Celebration">Birthday Celebration</option>
                    <option value="Dinner Party / Tasting">Dinner Party / Tasting</option>
                    <option value="Backyard BBQ & Cookout">Backyard BBQ & Cookout</option>
                    <option value="Game Night / Casual Hangout">Game Night / Casual Hangout</option>
                    <option value="Baby Shower / Bridal Shower">Baby Shower / Bridal Shower</option>
                    <option value="Holiday & Festive Gathering">Holiday & Festive Gathering</option>
                    <option value="Kids Birthday Party">Kids Birthday Party</option>
                    <option value="Pool Party / Beach Day">Pool Party / Beach Day</option>
                  </select>
                </div>
              </div>

              {/* Theme & Vibe */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Theme & Aesthetic Vibe
                </label>
                <input
                  type="text"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="e.g. Amalfi Coast Lemon Spritz, Boho Chic, Neon Arcade, Rustic Wine Night"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none"
                />
              </div>

              {/* Guests, Hours, Budget */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Adults
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="200"
                    value={adultsCount}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 1;
                      setAdultsCount(val);
                      setGuestCount(val + kidsCount);
                    }}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Kids
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={kidsCount}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 0;
                      setKidsCount(val);
                      setGuestCount(adultsCount + val);
                    }}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Duration (Hrs)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    max="12"
                    value={durationHours}
                    onChange={(e) => setDurationHours(parseFloat(e.target.value) || 3)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Budget ($)
                  </label>
                  <input
                    type="number"
                    min="20"
                    max="10000"
                    value={budget}
                    onChange={(e) => setBudget(parseInt(e.target.value) || 100)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none font-semibold text-emerald-700"
                  />
                </div>
              </div>

              {/* Food Style & Venue */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Food & Catering Style
                  </label>
                  <input
                    type="text"
                    value={foodStyle}
                    onChange={(e) => setFoodStyle(e.target.value)}
                    placeholder="e.g. Grazing table & tapas, BBQ burgers & ribs, Pizza bar"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Venue / Location
                  </label>
                  <input
                    type="text"
                    value={venueType}
                    onChange={(e) => setVenueType(e.target.value)}
                    placeholder="e.g. Backyard patio, Living room, Park pavilion"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
                  />
                </div>
              </div>

              {/* Dietary Requirements */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Dietary Restrictions & Allergies
                </label>
                <input
                  type="text"
                  value={dietaryNotes}
                  onChange={(e) => setDietaryNotes(e.target.value)}
                  placeholder="e.g. 2 Vegetarians, 1 Vegan, 1 Peanut Allergy, 2 Gluten-Free"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
                />
              </div>

              {/* Custom Instructions */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Specific Requests / Ideas (Optional)
                </label>
                <textarea
                  rows={2}
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="e.g. Include a signature mocktail, suggest Costco bulk items, include playlist lighting tips..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none resize-none"
                />
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-xl font-bold text-sm shadow-md shadow-rose-500/20 flex items-center justify-center gap-2 transition-all"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Shopping Agent is calculating portions & planning...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate Shopping Plan with AI</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
