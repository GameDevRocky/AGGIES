// client/src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import {
  auth,
  googleProvider
} from "../firebase";
import {
  signInWithPopup,
  signInWithRedirect,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";
import axios from "axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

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


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser){
        setUser(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const token = await currentUser.getIdToken();
        const res = await axios.get(
          `http://localhost:5000/api/db/verifyToken`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const userData = await getUserData();
        currentUser.data = userData;
        setUser(currentUser);
      } catch (err) {
        setUser(currentUser);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const updateUser = async () =>{
    if(!user){
      return;
    }
    user.data = await getUserData();

  }

  const loginWithGooglePopup = async () => {
    return signInWithPopup(auth, googleProvider);
  };

  const loginWithEmail = async (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const signupWithEmail = async (email, password) => {
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    return signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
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

export const useAuth = () => useContext(AuthContext);
