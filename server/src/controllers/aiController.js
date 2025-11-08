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

// Convert conversation history into a format the Gemini API expects
const historyToContent = (history) => {
    // Filter out any invalid or empty messages
    const validHistory = history.filter(message => message && message.text && message.text.trim().length > 0);

    // Map each message to the proper role and structure required by the API
    return validHistory.map(message => ({
        role: message.role === 'ai' ? 'model' : 'user', 
        parts: [{ text: message.text }]
    }));
};

// ... existing imports and historyToContent function ...
// historyToContent can remain as-is since past messages are only text

// Controller function to handle incoming AI chat requests
export const sendMessage = async (req, res) => {
    // Extract the user prompt, image data, and mime type from the request body
    const userQuery = req.body?.prompt;
    const base64Image = req.body?.image; 
    const mimeType = req.body?.mimeType; 
    const user_context = req.user_context;
    console.log(user_context);

    // Validate the input
    if (!userQuery && !base64Image) {
        return res.status(400).json({ 
            error: "Missing required field: 'prompt' or 'image' in the request body." 
        });
    }

    // --- 1. Build the Parts Array for the NEW User Message ---
    let newUserParts = [];

    // If an image is provided, add it as the first part
    if (base64Image && mimeType) {
        newUserParts.push(imagePart(base64Image, mimeType));
    }
    
    // Add the user's text prompt (even if it's just an empty string for an image-only prompt)
    if (userQuery) {
        newUserParts.push({ text: userQuery });
    }

    // --- 2. Build the Full Contents Payload ---
    
    // Retrieve existing chat history (text-only) for the authenticated user
    let conversationHistory = await getUserChats(req.user.uid) || [];
    // Convert text chat history into Gemini-compatible format
    const contentsPayload = historyToContent(conversationHistory);
    
    // Append the new user message (with image and text) to the payload
    contentsPayload.push({
        role: 'user', 
        parts: newUserParts // This now contains [imagePart, {text: userQuery}] or just [{text: userQuery}]
    });
    
    // --- 3. Store ONLY THE TEXT message in the database ---
    if (userQuery) {
        addMessageToChat(req.user.uid, "user", userQuery);
    }

    const system_context = [...user_context || [] , ...SystemInstruction.parts];
    
    try {
        // Send the complete payload to the Gemini model
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: contentsPayload, 
            config: {
                systemInstruction: system_context, 
                maxOutputTokens: 200, 
                tools: [{ googleSearch: {} }], 
            }
        });

        // ... (rest of the response handling remains the same) ...

        const generatedText = response.text;
        
        if (!generatedText) {
             return res.status(500).json({ 
                 error: "API response was successful but contained no text content." 
             });
        }

        // Extract and format sources
        let sources = [];
        // ... (source extraction logic) ...

        // Save the AI-generated response to the user's chat history
        addMessageToChat(req.user.uid, "ai", generatedText);
        
        // Return the generated text and any related sources to the client
        return res.status(200).json({ 
            text: generatedText, 
            sources: sources 
        });

    } catch (error) {
        // Log and return a server error response if the API call fails
        console.error("Gemini API SDK Error:", error.message);
        return res.status(500).json({ 
            error: `Internal Server Error: ${error.message}` 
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
