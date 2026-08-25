import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { generateSmartPartyPlan, generateSmartChatReply } from './server/fallbackGenerator';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initializer for Gemini client with required User-Agent header
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is missing.');
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', hasGeminiKey: Boolean(process.env.GEMINI_API_KEY) });
});

// Party Plan Generator Endpoint
app.post('/api/plan-party', async (req, res) => {
  const {
    title,
    eventType,
    theme,
    guestCount,
    adultsCount,
    kidsCount,
    durationHours,
    budget,
    dietaryNotes,
    foodStyle,
    venueType,
    customNotes,
  } = req.body;

  // If GEMINI_API_KEY is not present, use the smart local generator immediately
  if (!process.env.GEMINI_API_KEY) {
    const plan = generateSmartPartyPlan(req.body);
    return res.json({ success: true, plan, isFallback: true });
  }

  try {
    const prompt = `You are CymbalMart's AI Party Planning & Shopping Agent.
Your goal is to help busy hosts convert their event intent into a curated, budget-conscious CymbalMart shopping cart.

Event Specification:
- Party Title: "${title || 'Celebration'}"
- Event Type: ${eventType || 'Party'}
- Theme & Vibe: ${theme || 'Festive and Fun'}
- Total Guests: ${guestCount || 10} (${adultsCount || guestCount || 10} Adults, ${kidsCount || 0} Kids)
- Party Duration: ${durationHours || 3} hours
- Target Total Budget: $${budget || 200}
- Food & Catering Style: ${foodStyle || 'Cook from scratch and prepare finger foods'}
- Venue: ${venueType || 'Home / Backyard'}
- Dietary Needs / Special Requests: ${dietaryNotes || 'Standard'}
- Additional Special Requests: ${customNotes || 'None'}

Please generate a realistic, curated CymbalMart shopping plan with:
1. Curated shopping items categorized into:
   - "Food & Groceries"
   - "Beverages & Bar"
   - "Tableware & Paper Goods"
   - "Theme Decor & Lighting"
   - "Entertainment, Favors & Games"
   - "Party Essentials & Cleanup"
2. Map each item to a specific CymbalMart department or aisle (e.g. "Aisle 1 - Fresh Produce", "Aisle 4 - Cymbal Bakery", "Aisle 6 - Deli & Prepared Platters", "Aisle 8 - Butcher & Seafood", "Aisle 10 - Snacks & Dips", "Aisle 12 - Beverages & Soda", "Aisle 15 - Party & Tableware", "Aisle 18 - Essentials & Ice").
3. Flag high-value store brand items (isCymbalBrand: true, brandName: "Cymbal Fresh", "Cymbal Select", "Cymbal Bakery", "Cymbal Everyday") and quantify Cymbal Club Member savings ($0.50 - $4.00 per item).
4. For busy hosts, suggest quick prep shortcuts where applicable (e.g. "Pre-marinated", "Ready-to-serve platter", "Pre-cut fruit bowl").
5. Exact realistic portions based on guest count and duration (e.g. 2-3 drinks for first 2 hours, 1/hr after; 5-6 appetizer bites; 1.5 lb ice per guest).
6. Realistic item unit prices fitting tightly with the target budget ($${budget || 200}).
7. Priority: "must_have", "recommended", or "optional".
8. A signature party drink (cocktail or mocktail) with ingredients and easy batch instructions.
9. Theme color palette (3-4 hex codes with descriptive names).
10. A smart shopping timeline (1 week before, 2-3 days before, day of) and money-saving procurement advice.`;

    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            themeSummary: {
              type: Type.STRING,
              description: 'Catchy summary of the party theme and procurement strategy',
            },
            colorPalette: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  hex: { type: Type.STRING },
                },
                required: ['name', 'hex'],
              },
            },
            estimatedTotalCost: {
              type: Type.NUMBER,
              description: 'Estimated total cost of all recommended items in USD',
            },
            costPerGuest: {
              type: Type.NUMBER,
              description: 'Calculated cost per guest',
            },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  category: {
                    type: Type.STRING,
                    description: 'One of: Food & Groceries, Beverages & Bar, Tableware & Paper Goods, Theme Decor & Lighting, Entertainment, Favors & Games, Party Essentials & Cleanup',
                  },
                  quantity: { type: Type.NUMBER },
                  unit: { type: Type.STRING },
                  estimatedPrice: { type: Type.NUMBER },
                  store: { type: Type.STRING },
                  priority: {
                    type: Type.STRING,
                    description: 'must_have, recommended, or optional',
                  },
                  dietaryTags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  portionRationale: {
                    type: Type.STRING,
                    description: 'Short formula or reason for this quantity (e.g. 2 slices per guest)',
                  },
                  aisle: {
                    type: Type.STRING,
                    description: 'CymbalMart aisle or department e.g. Aisle 1 - Fresh Produce, Aisle 6 - Deli Platter, Aisle 15 - Party Supplies',
                  },
                  isCymbalBrand: {
                    type: Type.BOOLEAN,
                    description: 'True if this is a CymbalMart private label value item',
                  },
                  brandName: {
                    type: Type.STRING,
                    description: 'e.g. Cymbal Fresh, Cymbal Select, Cymbal Bakery, Cymbal Everyday',
                  },
                  memberSavings: {
                    type: Type.NUMBER,
                    description: 'Estimated dollar savings for Cymbal Club members',
                  },
                  prepShortcut: {
                    type: Type.STRING,
                    description: 'Time-saving tip for busy hosts (e.g. Pre-cut, Ready-to-serve)',
                  },
                  searchQuery: {
                    type: Type.STRING,
                    description: 'Specific product search query for store lookup',
                  },
                },
                required: ['id', 'name', 'category', 'quantity', 'unit', 'estimatedPrice', 'store', 'priority'],
              },
            },
            signatureDrink: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                isAlcoholic: { type: Type.BOOLEAN },
                servings: { type: Type.NUMBER },
                ingredients: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                instructions: { type: Type.STRING },
                tips: { type: Type.STRING },
              },
              required: ['name', 'isAlcoholic', 'servings', 'ingredients', 'instructions'],
            },
            shoppingTimeline: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  timeframe: { type: Type.STRING, description: 'e.g., 1 Week Before, 2-3 Days Before, Day-of Morning' },
                  tasks: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ['timeframe', 'tasks'],
              },
            },
            budgetTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            portionCalculationsSummary: {
              type: Type.OBJECT,
              properties: {
                totalDrinksEstimated: { type: Type.NUMBER },
                iceLbsNeeded: { type: Type.NUMBER },
                appetizerPiecesTotal: { type: Type.NUMBER },
                mainServingsTotal: { type: Type.NUMBER },
                notes: { type: Type.STRING },
              },
              required: ['totalDrinksEstimated', 'iceLbsNeeded', 'appetizerPiecesTotal'],
            },
          },
          required: [
            'themeSummary',
            'colorPalette',
            'estimatedTotalCost',
            'costPerGuest',
            'items',
            'signatureDrink',
            'shoppingTimeline',
            'budgetTips',
            'portionCalculationsSummary',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, plan: parsed });
  } catch (error: any) {
    console.warn('Gemini API call failed, using fallback generator:', error?.message);
    const fallbackPlan = generateSmartPartyPlan(req.body);
    return res.json({ success: true, plan: fallbackPlan, isFallback: true });
  }
});

// Interactive Shopping Agent Chat Assistant
app.post('/api/chat-agent', async (req, res) => {
  const { message, currentParty, history = [] } = req.body;

  // If GEMINI_API_KEY is missing, reply immediately with smart fallback
  if (!process.env.GEMINI_API_KEY) {
    const fallbackResponse = generateSmartChatReply(message, currentParty);
    return res.json({ success: true, ...fallbackResponse, isFallback: true });
  }

  try {
    const systemInstruction = `You are "CymbalMart Assistant", CymbalMart's AI Shopping & Party Planning Chatbot.
You interact directly with retail customers and busy party hosts, assisting them in defining their events, discovering products across CymbalMart aisles, reviewing and aligning their shopping cart with their target budget, finding high-value private brand substitutions (Cymbal Fresh, Cymbal Select, Cymbal Bakery, Cymbal Everyday), calculating precise hospitality portion metrics (ice, drinks, appetizers, tableware), and guiding them through express delivery, curbside pickup, or in-store navigation.

Current Party Context:
- Title: ${currentParty?.title || 'Party'}
- Type: ${currentParty?.eventType || 'Party'}
- Theme: ${currentParty?.theme || 'Standard'}
- Guests: ${currentParty?.guestCount || 10} (${currentParty?.adultsCount || 10} Adults, ${currentParty?.kidsCount || 0} Kids)
- Budget: $${currentParty?.budget || 200}
- Current Item Count: ${currentParty?.items?.length || 0} items

Guidelines for CymbalMart Assistant:
1. Always introduce yourself or respond warmly as CymbalMart Assistant.
2. Be polite, speedy, helpful, and resourceful for customers.
3. Recommend high-value CymbalMart private labels ("Cymbal Fresh", "Cymbal Select", "Cymbal Bakery", "Cymbal Everyday") to save money without sacrificing quality.
4. Suggest time-saving shortcuts (e.g. pre-marinated skewers, pre-cut fruit platters, grab-and-go deli boards).
5. When suggesting items to add or swap, include realistic prices, appropriate category, CymbalMart aisle (e.g. Aisle 1 - Produce, Aisle 6 - Deli, Aisle 12 - Beverages), and member savings.`;

    const ai = getAI();
    const prompt = `User request: "${message}"

Recent conversation history:
${history.slice(-6).map((h: any) => `${h.role}: ${h.content}`).join('\n')}

Please respond with advice and, if applicable, suggested shopping items or quantity adjustments.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: 'Helpful conversational response with direct tips and rationale',
            },
            suggestedItemsToAdd: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  category: { type: Type.STRING },
                  quantity: { type: Type.NUMBER },
                  unit: { type: Type.STRING },
                  estimatedPrice: { type: Type.NUMBER },
                  store: { type: Type.STRING },
                  priority: { type: Type.STRING },
                  dietaryTags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  portionRationale: { type: Type.STRING },
                },
                required: ['id', 'name', 'category', 'quantity', 'unit', 'estimatedPrice', 'store', 'priority'],
              },
            },
            quickSuggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2-3 follow up question prompts the user might want to ask next',
            },
          },
          required: ['reply'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, ...parsed });
  } catch (error: any) {
    console.warn('Gemini chat failed, using fallback generator:', error?.message);
    const fallbackResponse = generateSmartChatReply(message, currentParty);
    return res.json({ success: true, ...fallbackResponse, isFallback: true });
  }
});

// Vite Middleware for SPA serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Party Planner Shopping Agent running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
