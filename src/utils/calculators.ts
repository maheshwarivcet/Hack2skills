export interface CalculationParams {
  guestCount: number;
  adultsCount: number;
  kidsCount: number;
  durationHours: number;
  drinkingStyle: 'light' | 'moderate' | 'festive' | 'non_alcoholic';
  foodStyle: 'heavy_meal' | 'appetizers_only' | 'finger_food_and_sweets' | 'bbq_buffet';
}

export interface BarBreakdown {
  totalDrinks: number;
  wineBottles: number;
  beerCans: number;
  liquorBottles750ml: number;
  sodaAndMixerLiters: number;
  iceLbs: number;
  garnishesLimesLemonsCount: number;
  cupsCount: number;
}

export interface FoodBreakdown {
  appetizerPieces: number;
  meatProteinLbs: number;
  sideDishLbs: number;
  breadOrBunsCount: number;
  dessertServings: number;
  chipsAndDipsLbs: number;
}

export function calculateBarSupplies(params: CalculationParams): BarBreakdown {
  const { adultsCount, kidsCount, durationHours, drinkingStyle } = params;

  // Rate of drinks per person
  let drinksPerAdultPerHour = 1.0;
  if (drinkingStyle === 'light') drinksPerAdultPerHour = 0.75;
  if (drinkingStyle === 'moderate') drinksPerAdultPerHour = 1.0;
  if (drinkingStyle === 'festive') drinksPerAdultPerHour = 1.35;
  if (drinkingStyle === 'non_alcoholic') drinksPerAdultPerHour = 0;

  // First hour usually has 1.5x consumption
  const adultAlcoholicDrinks = drinkingStyle === 'non_alcoholic'
    ? 0
    : Math.round(adultsCount * (drinksPerAdultPerHour * (durationHours + 0.5)));

  const nonAlcoholicDrinks = Math.round((kidsCount * 1.5 * durationHours) + (adultsCount * 0.75 * durationHours));
  const totalDrinks = adultAlcoholicDrinks + nonAlcoholicDrinks;

  // Typical party alcohol split: 50% Wine, 30% Beer, 20% Liquor/Cocktails (or user adjustable)
  const wineDrinks = Math.round(adultAlcoholicDrinks * 0.45);
  const beerDrinks = Math.round(adultAlcoholicDrinks * 0.35);
  const liquorDrinks = Math.round(adultAlcoholicDrinks * 0.20);

  // 1 bottle of wine = 5 glasses (750ml)
  const wineBottles = Math.ceil(wineDrinks / 5);

  // 1 beer = 1 can/bottle
  const beerCans = beerDrinks;

  // 1 bottle of liquor (750ml) = ~16 standard cocktail pours (1.5 oz each)
  const liquorBottles750ml = Math.ceil(liquorDrinks / 16);

  // Mixers: ~3 oz mixer per cocktail + sodas for non-drinkers
  const mixerOunces = (liquorDrinks * 4) + (nonAlcoholicDrinks * 8);
  const sodaAndMixerLiters = Math.ceil(mixerOunces / 33.8); // 1 Liter = 33.8 oz

  // Ice: ~1.5 lbs per person for cooling + drinks in normal weather, 2 lbs in summer/outdoor
  const iceLbs = Math.max(10, Math.ceil((adultsCount + kidsCount) * 1.5));

  // Garnish count (limes/lemons)
  const garnishesLimesLemonsCount = Math.max(6, Math.ceil(adultAlcoholicDrinks / 6));

  // Cups: 1.5 to 2 cups per person to account for setting down cups or different drinks
  const cupsCount = Math.ceil((adultsCount + kidsCount) * 2.2);

  return {
    totalDrinks,
    wineBottles,
    beerCans,
    liquorBottles750ml,
    sodaAndMixerLiters,
    iceLbs,
    garnishesLimesLemonsCount,
    cupsCount,
  };
}

export function calculateFoodSupplies(params: CalculationParams): FoodBreakdown {
  const { adultsCount, kidsCount, durationHours, foodStyle } = params;
  const totalGuests = adultsCount + (kidsCount * 0.6); // kids eat approx 60% of an adult

  let appetizerPieces = 0;
  let meatProteinLbs = 0;
  let sideDishLbs = 0;
  let breadOrBunsCount = 0;
  let dessertServings = Math.ceil((adultsCount + kidsCount) * 1.2);
  let chipsAndDipsLbs = 0;

  if (foodStyle === 'appetizers_only') {
    // 3-4 bites per person per hour
    const bitesPerHour = 3.5;
    appetizerPieces = Math.ceil(totalGuests * bitesPerHour * durationHours);
    chipsAndDipsLbs = Math.round(totalGuests * 0.25 * 10) / 10;
  } else if (foodStyle === 'heavy_meal' || foodStyle === 'bbq_buffet') {
    // 6-8 oz cooked meat per person (= 8-10 oz raw)
    meatProteinLbs = Math.round((totalGuests * 0.55) * 10) / 10;
    sideDishLbs = Math.round((totalGuests * 0.5) * 10) / 10;
    breadOrBunsCount = Math.ceil(totalGuests * 1.5);
    appetizerPieces = Math.ceil(totalGuests * 3); // light starter
    chipsAndDipsLbs = Math.round(totalGuests * 0.15 * 10) / 10;
  } else {
    // Finger food and sweets
    appetizerPieces = Math.ceil(totalGuests * 6);
    chipsAndDipsLbs = Math.round(totalGuests * 0.3 * 10) / 10;
    dessertServings = Math.ceil((adultsCount + kidsCount) * 1.5);
  }

  return {
    appetizerPieces,
    meatProteinLbs,
    sideDishLbs,
    breadOrBunsCount,
    dessertServings,
    chipsAndDipsLbs,
  };
}
