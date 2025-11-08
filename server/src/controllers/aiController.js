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
