// Import necessary React hooks for state management and side effects
import { createContext, useContext, useState, useEffect } from "react";
// Import axios for making HTTP requests
import axios from "axios";
// Import authentication context to access current user and user update function
import { useAuth } from "../context/AuthContext";
import { convertImage } from "../utils";
// Custom hook to handle chat functionality
export const useChat = () => {
  const [loading, setLoading] = useState(false); // Tracks whether a chat operation is in progress
  const { user, user_context } = useAuth(); // Get the authenticated user and updater from context
  const [chats, setChats] = useState([]); // Store chat history locally

  const getRecommendations = async () => {
    if (!user) {
      console.error("no logged in user when loading chats");
      return;
    }
    const token = await user.getIdToken(); // Get Firebase auth token
    setLoading(true);

    try {
      // Request user's chat history from the backend
      const res = await axios.post(
        `${import.meta.env.VITE_API_BASE}/api/ai/recommendations`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log(res)

      return res.data;
    } catch (err) {
      // Log any errors during fetch and initialize a conversation
      console.error("Error loading chats:", err);
    } finally {
      setLoading(false);
    }

  }

  // Function to load chat history from the backend
  const loadChats = async () => {
    if (!user) {
      console.error("no logged in user when loading chats");
      return;
    }
    const token = await user.getIdToken(); // Get Firebase auth token
    setLoading(true);



    try {
      // Request user's chat history from the backend
      const res = await axios.post(
        `${import.meta.env.VITE_API_BASE}/api/db/getchats`,
          {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Store chats from the response
      setChats(res.data.chats);

      // If user has no chats, start a new conversation
      if (res?.data?.chats?.length === 0) {
        startConversation();
      }

      return res.data;
    } catch (err) {
      // Log any errors during fetch and initialize a conversation
      console.error("Error loading chats:", err);
      startConversation();
    } finally {
      setLoading(false);
    }
  };

  // Function to send a message and receive an AI response
  const sendMessage = async (message) => {
    if (!user) {
      console.error("No logged-in user");
      return;
    }

    // Add user's message to local chat
    const user_chat = { role: "user", text: message };
    setChats((prevChats) => [...(prevChats || []), user_chat]);
    const token = await user.getIdToken();
    setLoading(true);
    try {
      // Send the user's message to AI endpoint
      const res = await axios.post(
        `${import.meta.env.VITE_API_BASE}/api/ai/chat`,
        { prompt: message},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Add AI response to local chat
      const ai_chat = { role: "ai", text: res.data.text };
      setChats((prevChats) => [...(prevChats || []), ai_chat]);

      return res.data;
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setLoading(false);
    }
  };


// Inside your useChat hook, add this function:
const sendImage = async (imageFile) => {
  if (!user) {
    console.error("No logged-in user");
    return;
  }

  if (!imageFile) {
    console.error("No image provided");
    return;
  }

  const token = await user.getIdToken();
  setLoading(true);

  try {
    // Convert the image for Gemini API
    const converted = await convertImage(imageFile);

    // Add user's image message to local chat
    const user_chat = { role: "user", image: URL.createObjectURL(imageFile) };
    setChats((prevChats) => [...(prevChats || []), user_chat]);

    // Send the image to backend
    const res = await axios.post(
      `${import.meta.env.VITE_API_BASE}/api/ai/image-upload`,
      { image: converted },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    // Add AI response to local chat
    const ai_chat = { role: "ai", text: res.data.text };
    setChats((prevChats) => [...(prevChats || []), ai_chat]);

    return res.data;
  } catch (err) {
    console.error("Error sending image:", err);
  } finally {
    setLoading(false);
  }
};


  // Function to initialize a default AI greeting
  const startConversation = () => {
    if (!user) {
      console.error("No logged-in user");
      return;
    }

    setLoading(true);
    const message = `Hey, how can I help you today?`;
    const ai_chat = { role: "ai", text: message };
    setChats([ai_chat]); // Start chat with AI greeting
    setLoading(false);
  };

  // Function to clear chat history from both frontend and backend
  const clearChats = async () => {
    if (!user) {
      console.error("No logged-in user");
      return;
    }

    if (!chats || chats.length === 0) {
      return;
    }

    const token = await user.getIdToken();
    setLoading(true);

    try {
      // Clear chats in the backend database
      const res = await axios.post(
        `${import.meta.env.VITE_API_BASE}/api/db/clear`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Start a new empty conversation after clearing
      startConversation();
      return res.data;
    } catch (err) {
      console.error("Error clearing chat data:", err);
    } finally {
      setLoading(false);
    }
  };



  // Return chat functions and state for use in components
  return { startConversation, sendMessage,sendImage, getRecommendations, loading, chats, clearChats, loadChats };
};
