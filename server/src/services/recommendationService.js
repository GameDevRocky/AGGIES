import 'dotenv/config';
import axios from 'axios';
import { GoogleGenAI } from '@google/genai';
import { db } from '../config/firebaseAdmin.js';

//const MAPS_KEY = process.env.GOOGLE_MAPS_API_KEY;
const GEMINI_KEY = process.env.GEMINI_API_KEY;
const USE_REAL = process.env.RECOMMENDATIONS_REAL === 'true';

// Initialize Gemini client if available
let aiClient = null;
const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-2.5-flash-preview-09-2025';
if (GEMINI_KEY) {
  try {
    aiClient = new GoogleGenAI({ apiKey: GEMINI_KEY });
  } catch (e) {
    console.warn('Failed to initialize Gemini client, falling back to mock mode:', e.message);
    aiClient = null;
  }
}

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

export async function getSmartRecommendations({ userId, answers = {}, mock = !USE_REAL, maxCandidates = 8 }) {
  // Load candidate producers from Firestore
  const producerDocs = (await db.collection('producers').get()).docs;
  const producers = producerDocs.map(d => ({ producerID: d.data().producerID, name: d.data().name, imgLink: d.data().imgLink, location: d.data().location, tags: d.data().tags || [], category: d.data().category}));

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
    }).filter(Boolean).sort((a,b) => a.rank - b.rank).slice(0, maxCandidates);

    return ranked;
  } catch (e) {
  console.error('Real-mode recommendation error, falling back to heuristic:', e.message || e);
  return heuristicRankProviders(producers, ctx).slice(0, maxCandidates);
  }
}

export default { getSmartRecommendations };
