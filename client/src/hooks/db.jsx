// Import necessary React hooks for state management and lifecycle handling
import { createContext, useContext, useState, useEffect } from "react";
// Import axios for making HTTP requests
import axios from "axios";
// Import authentication context to access the current user
import { useAuth } from "../context/AuthContext";

// Custom hook to handle database-related operations
export const useDB = () => {
  const [loading, setLoading] = useState(false); // Track loading state
  const { user } = useAuth(); // Access the authenticated user from context
  const [producers, setProducers] = useState([]);

  useEffect(() =>{

    const helper = async () =>{
      const prods = await getProducers();
      if (!prods){
        console.error("Couldn't retrieve producers");
        return;
      }
      console.log(prods);
      setProducers(prods.producers);
      }
      helper();
  }, [])

  // Function to fetch user data from the backend
  const getUserData = async () => {
    if (!user) return {}; // Return empty object if no user is logged in

    setLoading(true); // Set loading state to true during the fetch process
    try {
      // Retrieve Firebase authentication token
      const token = await user.getIdToken();

      // Send GET request to backend with token in the Authorization header
      const res = await axios.post(`${import.meta.env.VITE_API_BASE}/api/db/getuserdata`, {}, {
        
        headers: { Authorization: `Bearer ${token}` },
      });

      // Return fetched user data
      console.log(res.data);
      setProducers(res.data);
      return res.data;
    } catch (err) {
      // Log any errors encountered during the request
      console.error("Error fetching Firestore user data:", err);
      return {};
    } finally {
      // Reset loading state after the request completes
      setLoading(false);
    }
  };

  const getProducers = async () => {
    if (!user) return {}; // Return empty object if no user is logged in

    setLoading(true); // Set loading state to true during the fetch process
    try {
      // Retrieve Firebase authentication token
      const token = await user.getIdToken();
      const res = await axios.post(`${import.meta.env.VITE_API_BASE}/api/db/getproducers`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Return fetched user data
      console.log(res.data);
      return res.data;
    } catch (err) {
      // Log any errors encountered during the request
      console.error("Error fetching Firestore producers data:", err);
      return {};
    } finally {
      // Reset loading state after the request completes
      setLoading(false);
    }
  }

  // Return loading state and function for use in components
  return { producers, loading, getUserData };
};
