// client/src/context/AuthContext.jsx

// Import necessary React hooks and context utilities
import { createContext, useContext, useEffect, useState } from "react";
// Import Firebase authentication and provider setup
import { auth, googleProvider } from "../firebase";
// Import Firebase Auth functions
import {
  signInWithPopup,
  signInWithRedirect,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";
// Import Axios for HTTP requests
import axios from "axios";

// Create a new authentication context
const AuthContext = createContext();

// AuthProvider wraps the entire app and manages authentication state
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Stores the currently authenticated user
  const [user_context, setUserContext] = useState([]);
  const [loading, setLoading] = useState(true); // Indicates whether authentication data is still being loaded

  // Fetch additional user data from the backend (e.g., Firestore data)
  const getUserData = async () => {
    if (!user) return {}; // If there's no user, return an empty object

    setLoading(true);
    try {
      // Retrieve Firebase authentication token for secure requests
      const token = await user.getIdToken();
      // Send GET request to backend to fetch Firestore user data
      const res = await axios.get(`${import.meta.env.VITE_API_BASE}/api/db/getuserdata`, {
        headers: { Authorization: `Bearer ${token}` }, // Include token in headers
      });

      return res.data; // Return the user data received from the backend
    } catch (err) {
      console.error("Error fetching Firestore user data:", err);
      return {}; // Return empty object on error
    } finally {
      setLoading(false); // Stop loading state regardless of success/failure
    }
  };

  const getUserContext = (data) => {
  if (!data) return [];

  return [
    { text: `User first name: ${data.firstName || "Unknown"}` },
    { text: `User last name: ${data.lastName || "Unknown"}` },
    { text: `User email: ${data.email || "Unknown"}` },
    { text: `User role: ${data.role || "User"}` },
    { text: `User joined: ${data.createdAt ? new Date(data.createdAt).toLocaleDateString() : "Unknown"}` }
  ];
};


  // useEffect sets up a listener for authentication state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      // If user logs out or is not authenticated
      if (!currentUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        // Get Firebase ID token to verify the user session with the backend
        const token = await currentUser.getIdToken();
        // Verify the token with the backend API
        const res = await axios.post(
          `${import.meta.env.VITE_API_BASE}/api/db/verifyToken`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        // Fetch and attach additional Firestore user data
        const userData = await getUserData();
        currentUser.data = userData;
        setUser(currentUser); // Store updated user in state
        const c = getUserContext(userData)
        setUserContext(c);
      } catch (err) {
        // If verification fails, still set the Firebase user
        setUser(currentUser);
      } finally {
        setLoading(false); // End loading state
      }
    });

    // Cleanup listener when component unmounts
    return () => unsubscribe();
  }, []);

  // Refresh user data from the backend and update local user object
  const updateUser = async () => {
    if (!user) return;
    user.data = await getUserData();
  };

  // Google authentication via popup
  const loginWithGooglePopup = async () => {
    return signInWithPopup(auth, googleProvider);
  };

  // Email/password login
  const loginWithEmail = async (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  // Email/password signup
  const signupWithEmail = async (email, password) => {
    return createUserWithEmailAndPassword(auth, email, password);
  };

  // Log out user
  const logout = async () => {
    return signOut(auth);
  };

  // Provide authentication state and functions to all components
  return (
    <AuthContext.Provider
      value={{
        user,
        user_context,
        updateUser,
        loading,
        loginWithGooglePopup,
        loginWithEmail,
        signupWithEmail,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to easily access authentication context
export const useAuth = () => useContext(AuthContext);
