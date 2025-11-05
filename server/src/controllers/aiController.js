// ** 1. ADD NEW SDK IMPORT **
import 'dotenv/config';
import { GoogleGenAI } from '@google/genai'; 

import { SystemInstruction } from "../config/modelParameters.js";
import { addMessageToChat, getUserChats } from "./dbController.js";

const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});

const MODEL_NAME = 'gemini-2.5-flash-preview-09-2025';

const historyToContent = (history) => {
    const validHistory = history.filter(message => message && message.text && message.text.trim().length > 0);

    return validHistory.map(message => ({
        role: message.role === 'ai' ? 'model' : 'user', 
        parts: [{ text: message.text }]
    }));
};

export const sendMessage = async (req, res) => {
    const userQuery = req.body?.prompt;
    
    if (!userQuery) {
        return res.status(400).json({ 
            error: "Missing required field: 'prompt' in the request body." 
        });
    }

    let conversationHistory = await getUserChats(req.user.uid) || [];
    const contentsPayload = historyToContent(conversationHistory);

    contentsPayload.push({
        role: 'user', 
        parts: [{ text: userQuery }] 
    });
    
    addMessageToChat(req.user.uid, "user", userQuery);

    try {
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: contentsPayload, 
            config: {
                systemInstruction: SystemInstruction, 
                maxOutputTokens: 200, 
                tools: [{ googleSearch: {} }],
            }
        });

        // --- 5. SDK Response Processing (Simplified) ---
        // SDK handles checking for successful API communication
        const generatedText = response.text;
        
        if (!generatedText) {
             return res.status(500).json({ 
                error: "API response was successful but contained no text content." 
            });
        }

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

        // Save the AI response to the database
        addMessageToChat(req.user.uid, "ai", generatedText);
        
        return res.status(200).json({ 
            text: generatedText, // Now contains raw Markdown
            sources: sources 
        });

    } catch (error) {
        console.error("Gemini API SDK Error:", error.message);
        // The SDK error handling is often more informative
        return res.status(500).json({ 
            error: `Internal Server Error: ${error.message}` 
        });
    }
};
