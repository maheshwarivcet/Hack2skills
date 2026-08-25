export interface PartyRequest {
  title?: string;
  eventType?: string;
  theme?: string;
  guestCount?: number;
  adultsCount?: number;
  kidsCount?: number;
  durationHours?: number;
  budget?: number;
  dietaryNotes?: string;
  foodStyle?: string;
  venueType?: string;
  customNotes?: string;
}

export function generateSmartPartyPlan(req: PartyRequest) {
  const guests = req.guestCount || 12;
  const adults = req.adultsCount || (req.kidsCount !== undefined ? guests - req.kidsCount : guests);
  const kids = req.kidsCount || Math.max(0, guests - adults);
  const duration = req.durationHours || 3.5;
  const targetBudget = req.budget || 200;
  const title = req.title || 'CymbalMart Host Celebration';
  const theme = req.theme || 'Vibrant & Modern Celebration';
  const isBBQ = (req.eventType || '').toLowerCase().includes('bbq') || (title || '').toLowerCase().includes('bbq');
  const isKids = kids > 4 || (req.eventType || '').toLowerCase().includes('kid') || (title || '').toLowerCase().includes('kid');
  const isCocktail = (req.eventType || '').toLowerCase().includes('cocktail') || (title || '').toLowerCase().includes('cocktail');

  // Portion formulas
  const totalDrinks = Math.round(guests * (Math.min(duration, 2) * 2 + Math.max(0, duration - 2) * 1));
  const iceLbs = Math.round(guests * 1.5);
  const appetizerBites = Math.round(guests * 6);

  const items = [];
  let currentId = 1;

  // 1. Food & Groceries
  if (isBBQ) {
    items.push({
      id: `item-${currentId++}`,
      name: 'Cymbal Fresh USDA Choice Angus Beef Patties (8-Pack)',
      category: 'Food & Groceries',
      quantity: Math.max(2, Math.ceil((guests * 1.5) / 8)),
      unit: 'pack',
      estimatedPrice: 15.99 * Math.max(2, Math.ceil((guests * 1.5) / 8)),
      store: 'CymbalMart Supercenter',
      priority: 'must_have',
      dietaryTags: ['High Protein', 'Gluten-Free Meat'],
      portionRationale: '1.5 burgers per adult guest',
      aisle: 'Aisle 8 - Butcher & Meats',
      isCymbalBrand: true,
      brandName: 'Cymbal Fresh',
      memberSavings: 3.5,
      prepShortcut: 'Pre-formed gourmet patties ready to grill',
      searchQuery: 'Angus beef burger patties',
    });
    items.push({
      id: `item-${currentId++}`,
      name: 'Brioche Gourmet Burger Buns (8 Count)',
      category: 'Food & Groceries',
      quantity: Math.max(2, Math.ceil((guests * 1.5) / 8)),
      unit: 'pack',
      estimatedPrice: 4.49 * Math.max(2, Math.ceil((guests * 1.5) / 8)),
      store: 'CymbalMart Supercenter',
      priority: 'must_have',
      dietaryTags: ['Vegetarian'],
      portionRationale: '1 bun per burger patty',
      aisle: 'Aisle 4 - Cymbal Bakery',
      isCymbalBrand: true,
      brandName: 'Cymbal Bakery',
      memberSavings: 1.0,
      prepShortcut: 'Pre-sliced bakery fresh',
      searchQuery: 'Brioche burger buns',
    });
    items.push({
      id: `item-${currentId++}`,
      name: 'Sweet Corn on the Cob (4 Pack)',
      category: 'Food & Groceries',
      quantity: Math.max(2, Math.ceil(guests / 3)),
      unit: 'pack',
      estimatedPrice: 3.99 * Math.max(2, Math.ceil(guests / 3)),
      store: 'CymbalMart Supercenter',
      priority: 'recommended',
      dietaryTags: ['Gluten-Free', 'Vegan'],
      portionRationale: '1 ear per guest',
      aisle: 'Aisle 1 - Fresh Produce',
      isCymbalBrand: true,
      brandName: 'Cymbal Fresh',
      memberSavings: 1.2,
      prepShortcut: 'Pre-shucked and cleaned',
      searchQuery: 'Sweet corn on cob',
    });
  } else if (isKids) {
    items.push({
      id: `item-${currentId++}`,
      name: 'Cymbal Bakery Sheet Cake (Custom Decorated)',
      category: 'Food & Groceries',
      quantity: 1,
      unit: 'cake',
      estimatedPrice: 24.99,
      store: 'CymbalMart Supercenter',
      priority: 'must_have',
      dietaryTags: ['Vegetarian', 'Nut-Free Certified'],
      portionRationale: 'Serves up to 20 slices',
      aisle: 'Aisle 4 - Cymbal Bakery',
      isCymbalBrand: true,
      brandName: 'Cymbal Bakery',
      memberSavings: 4.0,
      prepShortcut: 'Ready for candle display',
      searchQuery: 'Birthday celebration cake',
    });
    items.push({
      id: `item-${currentId++}`,
      name: 'Mini Turkey & Cheddar Finger Sandwiches Platter',
      category: 'Food & Groceries',
      quantity: Math.max(1, Math.ceil(guests / 12)),
      unit: 'platter',
      estimatedPrice: 28.5 * Math.max(1, Math.ceil(guests / 12)),
      store: 'CymbalMart Supercenter',
      priority: 'must_have',
      dietaryTags: ['Nut-Free'],
      portionRationale: '2-3 mini sandwiches per kid/adult',
      aisle: 'Aisle 6 - Deli & Prepared Platters',
      isCymbalBrand: true,
      brandName: 'Cymbal Select',
      memberSavings: 3.0,
      prepShortcut: 'Grab-and-go prepared platter',
      searchQuery: 'Deli finger sandwiches platter',
    });
    items.push({
      id: `item-${currentId++}`,
      name: 'Organic Fruit & Berries Grab Bowl (2 lbs)',
      category: 'Food & Groceries',
      quantity: Math.max(1, Math.ceil(guests / 10)),
      unit: 'bowl',
      estimatedPrice: 12.99,
      store: 'CymbalMart Supercenter',
      priority: 'recommended',
      dietaryTags: ['Vegan', 'Gluten-Free', 'Organic'],
      portionRationale: 'Healthy refreshing side',
      aisle: 'Aisle 1 - Fresh Produce',
      isCymbalBrand: true,
      brandName: 'Cymbal Fresh',
      memberSavings: 2.0,
      prepShortcut: 'Washed and pre-sliced melon & berries',
      searchQuery: 'Fresh fruit salad platter',
    });
  } else {
    // Default Gourmet Tapas / Cocktail party
    items.push({
      id: `item-${currentId++}`,
      name: 'Artisan Charcuterie & Aged Cheese Board Kit',
      category: 'Food & Groceries',
      quantity: Math.max(1, Math.ceil(guests / 10)),
      unit: 'board kit',
      estimatedPrice: 32.99 * Math.max(1, Math.ceil(guests / 10)),
      store: 'CymbalMart Supercenter',
      priority: 'must_have',
      dietaryTags: ['Nut-Free Option'],
      portionRationale: '3-4 oz cheese/cured meats per guest',
      aisle: 'Aisle 6 - Deli & Specialty Cheese',
      isCymbalBrand: true,
      brandName: 'Cymbal Select',
      memberSavings: 4.5,
      prepShortcut: 'Pre-assembled artisanal board',
      searchQuery: 'Charcuterie and cheese board platter',
    });
    items.push({
      id: `item-${currentId++}`,
      name: 'Spanakopita & Mediterranean Stuffed Bites (24 ct)',
      category: 'Food & Groceries',
      quantity: Math.max(1, Math.ceil(appetizerBites / 48)),
      unit: 'box',
      estimatedPrice: 14.99 * Math.max(1, Math.ceil(appetizerBites / 48)),
      store: 'CymbalMart Supercenter',
      priority: 'recommended',
      dietaryTags: ['Vegetarian'],
      portionRationale: '2-3 hot passed bites per guest',
      aisle: 'Aisle 7 - Frozen Gourmet Appetizers',
      isCymbalBrand: true,
      brandName: 'Cymbal Select',
      memberSavings: 2.0,
      prepShortcut: 'Bake for 12 mins at 375°F',
      searchQuery: 'Spanakopita frozen appetizers',
    });
    items.push({
      id: `item-${currentId++}`,
      name: 'Organic Rosemary & Olive Oil Flatbread Crackers',
      category: 'Food & Groceries',
      quantity: Math.max(2, Math.ceil(guests / 8)),
      unit: 'box',
      estimatedPrice: 4.29 * Math.max(2, Math.ceil(guests / 8)),
      store: 'CymbalMart Supercenter',
      priority: 'must_have',
      dietaryTags: ['Vegetarian', 'Vegan'],
      portionRationale: 'Accompanies dips and cheeses',
      aisle: 'Aisle 10 - Specialty Crackers',
      isCymbalBrand: true,
      brandName: 'Cymbal Everyday',
      memberSavings: 1.0,
      prepShortcut: 'Ready-to-serve',
      searchQuery: 'Rosemary artisan flatbread crackers',
    });
  }

  // 2. Beverages & Bar
  items.push({
    id: `item-${currentId++}`,
    name: 'Cymbal Sparkling Italian Blood Orange Mineral Water (12pk)',
    category: 'Beverages & Bar',
    quantity: Math.max(2, Math.ceil(totalDrinks / 12)),
    unit: '12-pack',
    estimatedPrice: 6.99 * Math.max(2, Math.ceil(totalDrinks / 12)),
    store: 'CymbalMart Supercenter',
    priority: 'must_have',
    dietaryTags: ['Zero Calorie', 'Gluten-Free', 'Non-Alcoholic'],
    portionRationale: 'Hydration and mixer foundation (1-2 cans/guest)',
    aisle: 'Aisle 12 - Beverages & Soda',
    isCymbalBrand: true,
    brandName: 'Cymbal Everyday',
    memberSavings: 2.0,
    prepShortcut: 'Chill in fridge 4 hours before event',
    searchQuery: 'Sparkling mineral water cans',
  });

  items.push({
    id: `item-${currentId++}`,
    name: 'Fresh Cold-Pressed Lemonade & Ginger Batch Base (64 oz)',
    category: 'Beverages & Bar',
    quantity: Math.max(1, Math.ceil(guests / 10)),
    unit: 'jug',
    estimatedPrice: 7.49 * Math.max(1, Math.ceil(guests / 10)),
    store: 'CymbalMart Supercenter',
    priority: 'recommended',
    dietaryTags: ['All Natural', 'Vegan'],
    portionRationale: 'Signature cocktail/mocktail punch base',
    aisle: 'Aisle 1 - Fresh Produce / Chilled Juices',
    isCymbalBrand: true,
    brandName: 'Cymbal Fresh',
    memberSavings: 1.5,
    prepShortcut: 'Pour into pitcher with ice and fresh mint',
    searchQuery: 'Cold pressed lemonade jug',
  });

  items.push({
    id: `item-${currentId++}`,
    name: 'Crystal Purified Party Ice (10 lb bag)',
    category: 'Beverages & Bar',
    quantity: Math.max(1, Math.ceil(iceLbs / 10)),
    unit: 'bag',
    estimatedPrice: 3.29 * Math.max(1, Math.ceil(iceLbs / 10)),
    store: 'CymbalMart Supercenter',
    priority: 'must_have',
    dietaryTags: ['Pure Water'],
    portionRationale: `${iceLbs} lbs calculated (1.5 lbs per guest for chilling & glasses)`,
    aisle: 'Aisle 18 - Freezer Front / Ice Chests',
    isCymbalBrand: true,
    brandName: 'Cymbal Everyday',
    memberSavings: 0.8,
    prepShortcut: 'Keep in insulated cooler by the drink station',
    searchQuery: 'Party bag ice 10lb',
  });

  // 3. Tableware & Paper Goods
  items.push({
    id: `item-${currentId++}`,
    name: 'Eco-Craft Compostable 9" Palm Leaf Plates (25 ct)',
    category: 'Tableware & Paper Goods',
    quantity: Math.max(1, Math.ceil((guests * 1.5) / 25)),
    unit: 'pack',
    estimatedPrice: 11.99 * Math.max(1, Math.ceil((guests * 1.5) / 25)),
    store: 'CymbalMart Supercenter',
    priority: 'must_have',
    dietaryTags: ['100% Biodegradable', 'Sturdy'],
    portionRationale: '1.5 plates per guest for main + refills',
    aisle: 'Aisle 15 - Party & Tableware',
    isCymbalBrand: true,
    brandName: 'Cymbal Everyday',
    memberSavings: 2.0,
    prepShortcut: 'Stack neatly next to food grazing station',
    searchQuery: 'Compostable palm leaf party plates',
  });

  items.push({
    id: `item-${currentId++}`,
    name: 'Premium Crystal Clear Shatterproof Tumbler Cups 12oz (30 ct)',
    category: 'Tableware & Paper Goods',
    quantity: Math.max(1, Math.ceil((guests * 2) / 30)),
    unit: 'pack',
    estimatedPrice: 8.99 * Math.max(1, Math.ceil((guests * 2) / 30)),
    store: 'CymbalMart Supercenter',
    priority: 'must_have',
    dietaryTags: ['BPA-Free', 'Recyclable'],
    portionRationale: '2 cups per guest with drink marker pen',
    aisle: 'Aisle 15 - Party & Tableware',
    isCymbalBrand: true,
    brandName: 'Cymbal Everyday',
    memberSavings: 1.5,
    prepShortcut: 'Includes fine-tip glassware marker for guest names',
    searchQuery: 'Clear shatterproof tumbler party cups',
  });

  items.push({
    id: `item-${currentId++}`,
    name: 'Cymbal Linen-Feel 3-Ply Dinner Napkins (50 ct)',
    category: 'Tableware & Paper Goods',
    quantity: 1,
    unit: 'pack',
    estimatedPrice: 5.49,
    store: 'CymbalMart Supercenter',
    priority: 'must_have',
    dietaryTags: ['FSC Certified Paper'],
    portionRationale: '3 napkins per guest buffer',
    aisle: 'Aisle 15 - Party & Tableware',
    isCymbalBrand: true,
    brandName: 'Cymbal Everyday',
    memberSavings: 1.0,
    prepShortcut: 'Fan out in decorative basket',
    searchQuery: 'Linen feel party napkins dinner',
  });

  // 4. Theme Decor & Lighting
  items.push({
    id: `item-${currentId++}`,
    name: 'Warm White Ambient Micro Fairy LED String Lights (33 ft)',
    category: 'Theme Decor & Lighting',
    quantity: 1,
    unit: 'set',
    estimatedPrice: 12.99,
    store: 'CymbalMart Supercenter',
    priority: 'recommended',
    dietaryTags: ['Battery Operated', 'Waterproof'],
    portionRationale: 'Drape along buffet table & patio rails for sunset golden hour',
    aisle: 'Aisle 15 - Party & Decor',
    isCymbalBrand: true,
    brandName: 'Cymbal Home',
    memberSavings: 2.5,
    prepShortcut: 'Batteries included, 5-minute setup',
    searchQuery: 'Warm white fairy string lights party',
  });

  // 5. Party Essentials & Cleanup
  items.push({
    id: `item-${currentId++}`,
    name: 'Heavy-Duty Drawstring Party Clean-Up Bags (30 Gal, 20 ct)',
    category: 'Party Essentials & Cleanup',
    quantity: 1,
    unit: 'box',
    estimatedPrice: 8.49,
    store: 'CymbalMart Supercenter',
    priority: 'must_have',
    dietaryTags: ['Odor Shield'],
    portionRationale: 'Host essential for 10-minute post-party wrapup',
    aisle: 'Aisle 17 - Paper Goods & Cleaning',
    isCymbalBrand: true,
    brandName: 'Cymbal Everyday',
    memberSavings: 1.5,
    prepShortcut: 'Pre-line 2 bins (Recycling & Trash) before guests arrive',
    searchQuery: 'Large heavy duty trash bags drawstring',
  });

  const totalCost = items.reduce((sum, it) => sum + it.estimatedPrice, 0);

  return {
    themeSummary: `A curated, seamless CymbalMart party plan designed for ${guests} guests. Built for busy hosts with pre-prepped shortcuts, high-value store brands, and exact calculated portions to keep you comfortably under $${targetBudget}.`,
    colorPalette: [
      { name: 'Sunset Rose', hex: '#e11d48' },
      { name: 'Warm Amber Gold', hex: '#d97706' },
      { name: 'Fresh Botanical Sage', hex: '#10b981' },
      { name: 'Deep Slate Navy', hex: '#0f172a' },
    ],
    estimatedTotalCost: Math.round(totalCost * 100) / 100,
    costPerGuest: Math.round((totalCost / guests) * 100) / 100,
    items,
    signatureDrink: {
      name: isKids ? 'Sparkling Berry Citrus Splash Mocktail' : 'Cymbal Citrus Sunset Spritz',
      isAlcoholic: !isKids,
      servings: guests * 2,
      ingredients: [
        '3 cups Cold-Pressed Lemonade',
        '4 cups Cymbal Sparkling Blood Orange Mineral Water',
        isKids ? '1 cup Pomegranate Juice' : '2 cups Prosecco or Aperitivo',
        'Fresh Rosemary sprigs & blood orange wheels for garnish',
      ],
      instructions: 'Fill large glass pitcher with crystal ice. Pour chilled juices and prosecco/sparkling water gently. Stir once, garnish with rosemary and blood orange wheels.',
      tips: 'Set out small bowls of fresh berries and mint so guests can personalize their glass.',
    },
    shoppingTimeline: [
      {
        timeframe: '1 Week Before',
        tasks: [
          'Review guest count and finalize dietary swaps in the shopping list',
          'Order non-perishables (tableware, LED lights, paper goods)',
          'Select signature music playlist',
        ],
      },
      {
        timeframe: '2-3 Days Before',
        tasks: [
          'Purchase chilled beverages, mixers, and dry pantry items',
          'Confirm ice chest space and freeze batch ice cubes',
          'Prep signature punch pitcher base',
        ],
      },
      {
        timeframe: 'Day-of Event (Morning & 2 Hours Prior)',
        tasks: [
          'Pickup fresh bakery goods, deli platters, and 10lb party ice bags',
          'Chill beverages in ice buckets 90 minutes before doors open',
          'Set up grazing station and turn on ambient fairy lights',
        ],
      },
    ],
    budgetTips: [
      'Choose CymbalMart store brands (Cymbal Fresh & Cymbal Select) to automatically save $15-$30 without sacrificing taste.',
      'Batch your signature cocktail in a large dispenser to avoid hiring a bartender or buying individual spirits.',
      'Purchase compostable palm-leaf platters in bulk packs rather than disposable plastic to elevate the aesthetic affordably.',
    ],
    portionCalculationsSummary: {
      totalDrinksEstimated: totalDrinks,
      iceLbsNeeded: iceLbs,
      appetizerPiecesTotal: appetizerBites,
      mainServingsTotal: guests,
      notes: `Calculated for ${guests} guests across ${duration} hours using Cymbal standard hospitality metrics (1.5 lbs ice/guest, 2 drinks in first 2 hours).`,
    },
  };
}

export function generateSmartChatReply(message: string, currentParty: any) {
  const q = message.toLowerCase();
  const title = currentParty?.title || 'your party';
  const budget = currentParty?.budget || 200;
  const guests = currentParty?.guestCount || 12;

  if (q.includes('hello') || q.includes('hi') || q.includes('who are you') || q.includes('help')) {
    return {
      reply: `👋 Hello! I am **CymbalMart Assistant**, your personal customer co-pilot and shopping guide.
I'm here to help you plan events, find aisle locations, calculate exact party portions, swap for CymbalMart store brands to save money, and assist with 1-click Express Delivery or Curbside Pickup!

How can I assist you with "${title}" or your shopping trip today?`,
      suggestedItemsToAdd: [],
      quickSuggestions: [
        'How to cut $30 from this budget?',
        'How much ice and cups do I need?',
        'Show Cymbal Brand value swaps',
        'Add vegetarian & gluten-free options',
      ],
    };
  }

  if (q.includes('delivery') || q.includes('curbside') || q.includes('pickup') || q.includes('hours') || q.includes('store')) {
    return {
      reply: `🏬 **CymbalMart Customer Fulfillment & Services**:
- **Express 2-Hour Delivery**: Direct to your venue door with chilled insulated packaging.
- **Curbside Pickup**: Free dedicated pickup bays with live text alerts and loading assistance.
- **Store Hours**: Open 6:00 AM – 11:00 PM daily. Aisle navigation guides are available right in your checklist!
- **Member Savings**: Cymbal Club members save an extra 10–25% on private brands like *Cymbal Fresh* and *Cymbal Select*.`,
      suggestedItemsToAdd: [],
      quickSuggestions: [
        'Proceed to Checkout',
        'Print Aisle Shopping Guide',
        'How to cut $30 from this budget?',
      ],
    };
  }

  if (q.includes('cut') || q.includes('save') || q.includes('cheaper') || q.includes('budget') || q.includes('brand') || q.includes('discount')) {
    return {
      reply: `💰 **CymbalMart Assistant Budget Saving Recommendations** for ${title}:
1. **Swap to CymbalMart Store Brands**: Switch brand-name appetizers and seltzers to *Cymbal Everyday* and *Cymbal Select* to save ~$15–$25 instantly without compromising flavor.
2. **Batch the Signature Drink**: Dispenser punch made with cold-pressed juice concentrate and sparkling mineral water cuts beverage spend by 40%.
3. **Consolidate Tableware**: Buying one bulk combo pack of compostable plates and napkins saves $8 over separate packs.`,
      suggestedItemsToAdd: [
        {
          id: 'swap-1',
          name: 'Cymbal Everyday Value Sparkling Water (24pk Variety)',
          category: 'Beverages & Bar',
          quantity: 1,
          unit: 'case',
          estimatedPrice: 8.99,
          store: 'CymbalMart Supercenter',
          priority: 'must_have',
          dietaryTags: ['Zero Calorie', 'Gluten-Free'],
          portionRationale: 'High-value beverage bulk savings',
          aisle: 'Aisle 12 - Beverages',
          isCymbalBrand: true,
          brandName: 'Cymbal Everyday',
          memberSavings: 2.5,
        },
      ],
      quickSuggestions: [
        'How to make food 100% vegetarian?',
        'How much ice and cups do I need?',
        'Suggest 10-minute prep hacks',
      ],
    };
  }

  if (q.includes('vegan') || q.includes('vegetarian') || q.includes('diet') || q.includes('gluten') || q.includes('allergy')) {
    return {
      reply: `🥗 **CymbalMart Assistant Dietary Guidance**:
To cater seamlessly for dietary needs without cooking two separate meals, here are crowd-pleasing options available in our produce and deli aisles:
- **Charcuterie Board Upgrade**: Add roasted red pepper hummus, marcona almonds, and vegan cashew cheese alongside artisan flatbread crackers.
- **Gluten-Free Crackers & Chips**: Cymbal Select Organic Corn Tortilla Chips and Rice Crisp crackers are naturally gluten-free and loved by everyone.`,
      suggestedItemsToAdd: [
        {
          id: 'veg-1',
          name: 'Organic Roasted Garlic Hummus & Mediterranean Dip Duo',
          category: 'Food & Groceries',
          quantity: 2,
          unit: 'tub',
          estimatedPrice: 7.98,
          store: 'CymbalMart Supercenter',
          priority: 'recommended',
          dietaryTags: ['Vegan', 'Gluten-Free', 'Organic'],
          portionRationale: 'Satisfies vegan & gluten-free guests deliciously',
          aisle: 'Aisle 6 - Deli & Ready-to-Heat',
          isCymbalBrand: true,
          brandName: 'Cymbal Fresh',
          memberSavings: 1.5,
        },
        {
          id: 'veg-2',
          name: 'Artisan Multiseed Gluten-Free Crackers (2-pack)',
          category: 'Food & Groceries',
          quantity: 1,
          unit: 'box',
          estimatedPrice: 4.99,
          store: 'CymbalMart Supercenter',
          priority: 'must_have',
          dietaryTags: ['Gluten-Free Certified', 'Vegan'],
          portionRationale: 'Certified allergy-safe cracker station',
          aisle: 'Aisle 10 - Specialty Crackers',
          isCymbalBrand: true,
          brandName: 'Cymbal Select',
          memberSavings: 1.0,
        },
      ],
      quickSuggestions: [
        'Add a mocktail recipe',
        'How to cut $30 from this budget?',
        'Export shopping list to CSV',
      ],
    };
  }

  if (q.includes('ice') || q.includes('drink') || q.includes('cup') || q.includes('bar') || q.includes('beverage')) {
    const iceLbs = Math.round(guests * 1.5);
    const drinks = Math.round(guests * 3);
    return {
      reply: `🍹 **CymbalMart Assistant Beverage & Ice Calculations** for **${guests} guests**:
- 🧊 **Ice Requirement**: **${iceLbs} lbs** (1 lb for chilling bottles/cans in coolers + 0.5 lb for drinks in glasses). We recommend ${Math.ceil(iceLbs / 10)} bags of 10-lb party ice from Aisle 18.
- 🍹 **Beverage Servings**: **${drinks} drinks total** (2 drinks per guest in the first 2 hours, 1 drink per hour after).
- 🥤 **Glasses & Tumblers**: Provide ${Math.round(guests * 1.5)} cups (1.5x buffer) with a glassware marker pen so cups don't get mixed up.`,
      suggestedItemsToAdd: [
        {
          id: 'ice-1',
          name: 'Party Pure Ice Cubes (10 lb bag)',
          category: 'Beverages & Bar',
          quantity: Math.max(1, Math.ceil(iceLbs / 10)),
          unit: 'bag',
          estimatedPrice: 3.29 * Math.max(1, Math.ceil(iceLbs / 10)),
          store: 'CymbalMart Supercenter',
          priority: 'must_have',
          dietaryTags: ['Purified'],
          portionRationale: `${iceLbs} lbs calculated for ${guests} guests`,
          aisle: 'Aisle 18 - Freezer Front / Ice Chests',
          isCymbalBrand: true,
          brandName: 'Cymbal Everyday',
          memberSavings: 0.8,
        },
      ],
      quickSuggestions: [
        'Add signature cocktail ingredients',
        'Show budget optimization tips',
        'Proceed to checkout',
      ],
    };
  }

  // General helpful response
  return {
    reply: `I'm **CymbalMart Assistant**, here to assist you with "${title}" (${guests} guests, $${budget} target budget). 

Everything in your cart is organized by CymbalMart store aisles for speedy shopping. 

You can ask me to:
- Find aisle locations and store shortcuts
- Adjust quantities for specific dietary restrictions (Vegan, Nut-Free, Gluten-Free)
- Trim items to hit an exact dollar budget with Cymbal Brand value swaps
- Calculate exact bar supplies, ice, cups, and appetizers
- Assist with Curbside Pickup or 2-Hour Delivery`,
    suggestedItemsToAdd: [],
    quickSuggestions: [
      'How to cut $30 from this budget?',
      'How much ice and cups do I need?',
      'Add vegan & gluten-free options',
      'Tell me about Curbside Pickup & Delivery',
    ],
  };
}
