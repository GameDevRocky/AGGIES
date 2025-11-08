// Import necessary React hooks for state management and lifecycle handling
import { useState, useEffect } from "react";
// Import axios for making HTTP requests
import axios from "axios";
// Import authentication context to access the current user
import { useAuth } from "../context/AuthContext";

// Custom hook to handle database-related operations
export const useDB = () => {
  const [loading, setLoading] = useState(false); // Track loading state
  const { user } = useAuth(); // Access the authenticated user from context
  const [producers, setProducers] = useState([]);
  const [events, setEvents] = useState([]);
  const [products, setProducts] = useState([]);
  const [producer, setProducer] = useState(null);
  

  useEffect(() =>{
    const producerHelper = async () => {
      const prods = await getProducers();
      if (!prods){
        console.error("Couldn't retrieve producers");
        return;
      }
      setProducers(prods.producers);
    }
    const eventHelper = async () => {
      const events = await getEvents();
      if (!events){
        console.error("Couldn't retrieve events");
        return;
      }
      setEvents(events.events);
    }
    producerHelper();
    eventHelper();
  }, [])

  useEffect(() => {
    const productHelper = async () => {
      console.log(`Producer?: ${producer != null}`)
      if(!producer){
        console.error("No Producer selected");
        return;
      }
      const products = await getProdProducts();
      if (!products){
        console.error("Couldn't retrieve products");
        return;
      }
      setProducts(products.products)
    }

    productHelper();
  }, [producer])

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

  const getProdProducts = async () => {
    if (!user) return {}; // Return empty object if no user is logged in

    setLoading(true); // Set loading state to true during the fetch process
    try {
      // Retrieve Firebase authentication token
      const token = await user.getIdToken();
      const res = await axios.post(`${import.meta.env.VITE_API_BASE}/api/db/get-prod-products`, {producerID: producer.producerID}, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Return fetched user data
      return res.data;
    } catch (err) {
      // Log any errors encountered during the request
      console.error("Error fetching Firestore prod-products data:", err);
      return {};
    } finally {
      // Reset loading state after the request completes
      setLoading(false);
    }
  }

  const getEvents = async () => {
    if (!user) return {}; // Return empty object if no user is logged in

    setLoading(true); // Set loading state to true during the fetch process
    try {
      // Retrieve Firebase authentication token
      const token = await user.getIdToken();
      const res = await axios.post(`${import.meta.env.VITE_API_BASE}/api/db/getevents`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      // Return fetched user data
      return res.data;
    } catch (err) {
      // Log any errors encountered during the request
      console.error("Error fetching Firestore events data:", err);
      return {};
    } finally {
      // Reset loading state after the request completes
      setLoading(false);
    }
  }

  // Return loading state and function for use in components
  return { producer, producers, products, loading, events, setProducer, getUserData };
};
