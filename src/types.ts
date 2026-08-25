export type ItemCategory =
  | 'Food & Groceries'
  | 'Beverages & Bar'
  | 'Tableware & Paper Goods'
  | 'Theme Decor & Lighting'
  | 'Entertainment, Favors & Games'
  | 'Party Essentials & Cleanup';

export type ItemPriority = 'must_have' | 'recommended' | 'optional';

export type FulfillmentMethod = 'delivery' | 'curbside_pickup' | 'in_store';

export interface ShoppingItem {
  id: string;
  name: string;
  category: ItemCategory;
  quantity: number;
  unit: string;
  estimatedPrice: number;
  actualPrice?: number;
  purchased: boolean;
  store: string;
  priority: ItemPriority;
  dietaryTags?: string[];
  portionRationale?: string;
  searchQuery?: string;
  notes?: string;
  aisle?: string;
  isCymbalBrand?: boolean;
  brandName?: string;
  memberSavings?: number;
  prepShortcut?: string;
}

export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface SignatureDrink {
  name: string;
  isAlcoholic: boolean;
  servings: number;
  ingredients: string[];
  instructions: string;
  tips?: string;
}

export interface TimelinePhase {
  timeframe: string;
  tasks: string[];
}

export interface PortionCalculations {
  totalDrinksEstimated: number;
  iceLbsNeeded: number;
  appetizerPiecesTotal: number;
  mainServingsTotal?: number;
  notes?: string;
}

export interface CheckoutDetails {
  fulfillmentMethod: FulfillmentMethod;
  storeLocation: string;
  deliverySlot?: string;
  pickupSlot?: string;
  deliveryAddress?: string;
  specialDeliveryInstructions?: string;
  appliedPromoCode?: string;
  promoDiscount: number;
  cymbalClubMemberId: string;
  estimatedTax: number;
  bagFee: number;
  tipAmount: number;
  orderNumber?: string;
  orderStatus?: 'draft' | 'placed' | 'ready_for_pickup' | 'out_for_delivery';
  orderPlacedAt?: string;
}

export interface PartyPlan {
  id: string;
  title: string;
  eventType: string;
  theme: string;
  guestCount: number;
  adultsCount: number;
  kidsCount: number;
  durationHours: number;
  budget: number;
  foodStyle: string;
  venueType: string;
  dietaryNotes: string;
  customNotes?: string;
  createdAt: string;
  updatedAt: string;
  
  // AI Generated / Managed Plan Details
  themeSummary: string;
  colorPalette: ColorSwatch[];
  estimatedTotalCost: number;
  costPerGuest: number;
  items: ShoppingItem[];
  signatureDrink: SignatureDrink;
  shoppingTimeline: TimelinePhase[];
  budgetTips: string[];
  portionCalculationsSummary: PortionCalculations;
  checkoutDetails?: CheckoutDetails;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestedItems?: ShoppingItem[];
  quickSuggestions?: string[];
}

export interface PartyPreset {
  id: string;
  title: string;
  eventType: string;
  theme: string;
  guestCount: number;
  adultsCount: number;
  kidsCount: number;
  durationHours: number;
  budget: number;
  foodStyle: string;
  venueType: string;
  dietaryNotes: string;
  description: string;
  badge?: string;
  initialPlan: Omit<PartyPlan, 'id' | 'createdAt' | 'updatedAt'>;
}
