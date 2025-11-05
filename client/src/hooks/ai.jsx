import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";


export const useChat = () => {
  const [loading, setLoading] = useState(false);
  const auth = useAuth();
  const [chats, setChats] = useState([]);

  useEffect(() =>{
    const helper = async () =>{
      const res = await loadChats();
      if (!res){
        console.error("Couldn't get chats from loadChats");
        return
      }
      setChats(res.chats);
    }
    helper();
  },[auth.user])

   const loadChats = async () =>{
    if(!auth.user){
      console.error("no logged in user when loading chats");
      return;
    }
    const token = await auth.user.getIdToken();
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/db/getchats",
          {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return res.data;
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setLoading(false);
    }


  }

  const sendMessage = async (message) => {
    if (!auth.user) {
      console.error("No logged-in user");
      return;
    }
    const user_chat = {role: "user", text: message};
    setChats((prevChats) => [...(prevChats || []), user_chat]);
    const token = await auth.user.getIdToken();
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

  const startConversation = async () =>{
    if (!auth.user) {
      console.error("No logged-in user");
      return;
    }
    if (!chats || chats.length === 0) {
  return; // no chats to process
}

    const token = await auth.user.getIdToken();
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/ai/chat",
        { prompt: "$InitializeConversation$" },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      
      const ai_chat = {role: "ai", text: res.data.text};
      setChats((prevChats) => [...(prevChats || []), ai_chat]);

      return res.data;
    } catch (err) {
      console.error("Error starting conve:", err);
    } finally {
      setLoading(false);
    }
  };

  const clearChats = async () =>{
    if (!auth.user) {
      console.error("No logged-in user");
      return;
    }
    if (!chats || chats.length === 0) {
      return; // no chats to process
    }

    const token = await auth.user.getIdToken();
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/db/clear",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setChats([]);
      return res.data;
    } catch (err) {
      console.error("Error clearing chat data:", err);
    } finally {
      setLoading(false);
    }

  }

  return { startConversation, sendMessage, loading, chats, clearChats};
};
