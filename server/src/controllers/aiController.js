// Import environment variables from the .env file
import 'dotenv/config';
// Import the Google GenAI SDK for interacting with the Gemini model
import { GoogleGenAI } from '@google/genai'; 

// Import system instruction configuration and database helper functions
import { SystemInstruction } from "../config/modelParameters.js";
import { addMessageToChat, getUserById, getUserChats } from "./dbController.js";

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

// Controller function to handle incoming AI chat requests
export const sendMessage = async (req, res) => {
    // Extract the user prompt from the request body
    const userQuery = req.body?.prompt;
    const user_context = req.user_context;
    console.log(user_context)

    // Validate the input — ensure a prompt was provided
    if (!userQuery) {
        return res.status(400).json({ 
            error: "Missing required field: 'prompt' in the request body." 
        });
    }

    // Retrieve existing chat history for the authenticated user
    let conversationHistory = await getUserChats(req.user.uid) || [];
    // Convert chat history into Gemini-compatible format
    const contentsPayload = historyToContent(conversationHistory);
    
    // Append the new user query to the payload
    contentsPayload.push({
        role: 'user', 
        parts: [{ text: userQuery }] 
    });
    
    // Store the new user message in the database
    addMessageToChat(req.user.uid, "user", userQuery);
    const system_context = [...user_context || [] , ...SystemInstruction.parts]
    try {
        // Send the conversation history and new prompt to the Gemini model
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: contentsPayload, 
            config: {
                systemInstruction: system_context, // Contextual instructions for the model
                maxOutputTokens: 200, // Limit the output length
                tools: [{ googleSearch: {} }], // Enable optional Google Search tool
            }
        });

        // Extract the generated text from the response
        const generatedText = response.text;
        
        // Handle cases where no response text is returned
        if (!generatedText) {
             return res.status(500).json({ 
                error: "API response was successful but contained no text content." 
            });
        }

        // Extract and format source links or references, if any
        let sources = [];
        const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
        if (groundingMetadata && groundingMetadata.groundingAttributions) {
            sources = groundingMetadata.groundingAttributions
                .map(attribution => ({
                    uri: attribution.web?.uri,
                    title: attribution.web?.title,
                }))
                .filter(source => source.uri && source.title); 
        }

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
