// Import environment variables from the .env file
import 'dotenv/config';
// Import the Google GenAI SDK for interacting with the Gemini model
import { GoogleGenAI } from '@google/genai'; 

// Import system instruction configuration and database helper functions
import { SystemInstruction } from "../config/modelParameters.js";
import { addMessageToChat, getUserById, getUserChats } from "./dbController.js";

/**
 * Converts a base64-encoded image string and MIME type into a Part object
 * for the Gemini API.
 * @param {string} base64Image - The base64-encoded image data.
 * @param {string} mimeType - The MIME type of the image (e.g., 'image/jpeg').
 * @returns {object} The Part object for the API content.
 */
const imagePart = (base64Image, mimeType) => ({
    inlineData: {
        data: base64Image,
        mimeType,
    },
});
// Initialize the Gemini AI client using the API key from environment variables
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Define the Gemini model name to be used for text generation
const MODEL_NAME = 'gemini-2.5-flash-preview-09-2025';

const historyToContent = (history) => {
  if (!Array.isArray(history)) return [];

  return history
    .filter(
      (message) =>
        message &&
        typeof message.text === "string" &&
        message.text.trim().length > 0
    )
    .map((message) => ({
      role: message.role === "ai" ? "model" : "user",
      parts: [{ text: message.text.trim() }],
    }));
};


// ... existing imports and historyToContent function ...
// historyToContent can remain as-is since past messages are only text

// Controller function to handle incoming AI chat requests
// Controller function to handle incoming AI chat requests (text-only)
export const sendMessage = async (req, res) => {
  const userQuery = req.body?.prompt;
  const user_context = req.user_context;
  console.log(user_context);

  // Validate user input
  if (!userQuery) {
    return res.status(400).json({
      error: "Missing required field: 'prompt' in the request body.",
    });
  }

  // Retrieve existing chat history
  let conversationHistory = await getUserChats(req.user.uid) || [];

  // Convert chat history into Gemini-compatible format
  const contentsPayload = historyToContent(conversationHistory);

  // Append new user message
  contentsPayload.push({
    role: "user",
    parts: [{ text: userQuery }],
  });

  // Save user message to database
  addMessageToChat(req.user.uid, "user", userQuery);

  // Combine user context with system instructions
  const system_context = [...(user_context || []), ...SystemInstruction.parts];

  try {
    // Send request to Gemini
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: contentsPayload,
      config: {
        systemInstruction: system_context,
        maxOutputTokens: 200,
        tools: [{ googleSearch: {} }],
      },
    });

    const generatedText = response.text;

    if (!generatedText) {
      return res.status(500).json({
        error: "API response was successful but contained no text content.",
      });
    }

    // Save AI response
    addMessageToChat(req.user.uid, "ai", generatedText);

    // Return AI text output
    return res.status(200).json({
      text: generatedText,
      sources: [],
    });
  } catch (error) {
    console.error("Gemini API SDK Error:", error.message);
    return res.status(500).json({
      error: `Internal Server Error: ${error.message}`,
    });
  }
};



export const sendImage = async (req, res) => {
  try {
    const { image } = req.body;

    if (!image?.inlineData?.data || !image?.inlineData?.mimeType) {
      return res.status(400).json({
        error: "Missing or invalid image format. Expected { inlineData: { mimeType, data } }",
      });
    }

    // Build the contents payload correctly for Gemini
    const contents = [
      {
        inlineData: {
          mimeType: image.inlineData.mimeType,
          data: image.inlineData.data,
        },
      },
      {
        text: "Describe what you see in this image.", // <— you can change this easily
      },
    ];

    // Send to Gemini
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
    });

    // Extract model’s text output
    const text = response.text;
    if (!text) {
      return res.status(500).json({ error: "Gemini returned no output." });
    }

    res.status(200).json({ text });
  } catch (error) {
    console.error("Error sending image to Gemini:", error);
    res.status(500).json({ error: error.message });
  }
};


// Helper: safe JSON extraction from model output
function extractJsonArray(text) {
  if (!text || typeof text !== 'string') return null;
  const start = text.indexOf('[');
  const end = text.lastIndexOf(']');
  if (start === -1 || end === -1 || end <= start) return null;
  const jsonStr = text.slice(start, end + 1);
  try { return JSON.parse(jsonStr); } catch (e) { return null; }
}

// Heuristic ranking for mock or fallback. Accepts a normalized context (`ctx`) that
// may include `restaurant` and `dietaryRestrictions` as the user's two primary inputs.
function heuristicRankProviders(providers, ctx = {}) {
  // ctx may contain: transport, dietaryRestrictions, restaurant
  const transport = (ctx.transport || '').toLowerCase();
  // prefer the explicit dietaryRestrictions field, fallback to older keys
  const dietary = (ctx.dietaryRestrictions || ctx.dietary || '').toLowerCase();
  const service = (ctx.restaurant || ctx.service || '').toLowerCase();

  return providers.map(p => {
    const tags = (p.tags || []).map(t => String(t).toLowerCase());
    let score = 0;
    // boost when provider tags match the requested restaurant type
    if (service && tags.some(t => t.includes(service))) score += 30;
    // dietary match
    if (dietary && tags.some(t => t.includes(dietary))) score += 25;
    // rating (if present) contributes
    const rating = typeof p.rating === 'number' ? p.rating : 3.0;
    score += (rating / 5) * 35; // up to 35 points
    // small deterministic distance surrogate based on producerID hash
    const idHash = p.producerID ? [...p.producerID].reduce((s,c)=>s+c.charCodeAt(0),0) % 100 : 50;
    const distanceFactor = 100 - idHash; // larger hash => closer
    score += (distanceFactor / 100) * 10; // up to 10
    return { ...p, score };
  }).sort((a,b) => b.score - a.score).map((p, idx) => ({ ...p, rank: idx + 1 }));
}

export const getSmartRecommendations = async (req, res) => {
  console.log("ENBE")
    const answers = (await db.collection('user_answers').doc(req.user.uid)).get().data()

    mock = !USE_REAL
    maxCandidates = 8

    // Load candidate producers from Firestore
    const producerDocs = (await db.collection('producers').get()).docs;
    const producers = producerDocs.map(d => ({ producerID: d.data().producerID, name: d.data().name, imgLink: d.data().imgLink, location: d.data().location, tags: d.data().tags || [], category: d.data().category }));

    // normalize context for ranking/prompting
    const ctx = {
        ...answers,
        restaurant: answers.restaurant || '',
        dietaryRestrictions: answers.dietaryRestrictions || ''
    };

    if (mock || !aiClient || !MAPS_KEY) {
        // Use deterministic heuristic ranking for mock / fallback
        const ranked = heuristicRankProviders(producers, ctx).slice(0, maxCandidates);
        return ranked;
    }

    // REAL mode: Use Google Maps Text Search to get nearby places then ask Gemini to rank
    try {
        const queryTerm = `${ctx.dietaryRestrictions || ''} ${ctx.restaurant || 'food'} near ${answers.zipCode || ''}`.trim();
        const mapsUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(queryTerm)}&key=${MAPS_KEY}`;
        const mapsResp = await axios.get(mapsUrl, { timeout: 5000 });
        const results = mapsResp.data?.results || [];
        const candidates = results.slice(0, Math.max(maxCandidates, 10)).map(r => ({ id: r.place_id, name: r.name, location: r.formatted_address || r.vicinity, rating: r.rating || 0, tags: r.types || [], image: r.photos?.[0]?.photo_reference || null }));

        // Prepare prompt for Gemini — only include the two user-specified fields (restaurant and dietaryRestrictions)
        const prompt = `You are a strict ranking engine. Given the USER NEEDS and the LIST OF PROVIDERS below, return a minified JSON array with objects {"id","rank"} ranking the providers from 1 (best) to ${candidates.length} (worst).\n\nUSER NEEDS:\n- Restaurant: ${ctx.restaurant || ''}\n- Dietary Restrictions: ${ctx.dietaryRestrictions || ''}\n- Zip: ${answers.zipCode || ''}\n\nLIST OF PROVIDERS:\n${JSON.stringify(candidates.map(c => ({ id: c.id, name: c.name, location: c.location, rating: c.rating })), null, 2)}\n\nRules:\n1) For dietary restrictions, prioritize providers whose tags indicate compatibility. 2) Prioritize higher-rated providers when compatibility is equal. 3) Output ONLY a JSON array.`;

        const response = await aiClient.models.generateContent({ model: MODEL_NAME, contents: [{ role: 'user', parts: [{ text: prompt }] }], config: { maxOutputTokens: 500 } });
        const text = response?.text || '';
        const parsed = extractJsonArray(text);
        if (!parsed || !Array.isArray(parsed)) {
            // fallback to heuristic
            return heuristicRankProviders(producers, ctx).slice(0, maxCandidates);
        }

        // Map ranked ids back to candidate objects
        const ranked = parsed.map(item => {
            const found = candidates.find(c => c.id === item.id);
            return found ? { ...found, rank: item.rank } : null;
        }).filter(Boolean).sort((a, b) => a.rank - b.rank).slice(0, maxCandidates);

        return ranked;
    } catch (e) {
        console.error('Real-mode recommendation error, falling back to heuristic:', e.message || e);
        return heuristicRankProviders(producers, ctx).slice(0, maxCandidates);
    }
}