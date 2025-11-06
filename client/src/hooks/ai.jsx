import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";


export const useChat = () => {
  const [loading, setLoading] = useState(false);
  const {user, updateUser} = useAuth();
  const [chats, setChats] = useState([]);

   const loadChats = async () =>{
    if(!user){
      console.error("no logged in user when loading chats");
      return;
    }
    const token = await user.getIdToken();
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/db/getchats",
          {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setChats(res.data.chats);
      if (res?.data?.chats?.length === 0){
        startConversation();
      }
      return res.data;
    } catch (err) {
      console.error("Error loading chats:", err);
      startConversation();
    } finally {
      setLoading(false);
    }
  }

  const sendMessage = async (message) => {
    if (!user) {
      console.error("No logged-in user");
      return;
    }
    const user_chat = {role: "user", text: message};
    setChats((prevChats) => [...(prevChats || []), user_chat]);
    const token = await user.getIdToken();
    setLoading(true);
    

    try {
      const res = await axios.post(
        "http://localhost:5000/api/ai/chat",
        { prompt: message },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      
      const ai_chat = {role: "ai", text: res.data.text};
      setChats((prevChats) => [...(prevChats || []), ai_chat]);

      return res.data;
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setLoading(false);
    }
  };

  const startConversation = () =>{
    if (!user ) {
      console.error("No logged-in user");
      return;
    }

    setLoading(true);
    const message = `Hey, how can I help you today?`
    const ai_chat = {role: "ai", text: message};
    setChats([ai_chat]);
    setLoading(false);
  };

  const clearChats = async () =>{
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
      const res = await axios.post(
        "http://localhost:5000/api/db/clear",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      startConversation();
      return res.data;
    } catch (err) {
      console.error("Error clearing chat data:", err);
    } finally {
      setLoading(false);
    }

  }

  return { startConversation, sendMessage, loading, chats, clearChats, loadChats};
};
