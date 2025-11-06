import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";


export const useDB = () => {
  const [loading, setLoading] = useState(false);
  const {user} = useAuth();

  const getUserData = async () => {
  if (!user) return {};

  setLoading(true);
  try {
    const token = await user.getIdToken();
    const res = await axios.get("http://localhost:5000/api/db/getuserdata", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("Error fetching Firestore user data:", err);
    return {};
  } finally {
    setLoading(false);
  }
};


  return {loading, getUserData};
};
