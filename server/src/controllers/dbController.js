import { db } from "../config/firebaseAdmin.js";


export const createUser = async ({ uid, firstName, lastName, email }) => {
  const usersRef = db.collection('users');
  const docRef = usersRef.doc(uid); // use uid as doc ID
  await docRef.set({ firstName, lastName, email, createdAt: new Date() });
  const newUser = await docRef.get();
  return { id: docRef.id, ...newUser.data() };
};

export const getUserChats = async (uid) => {
  const docRef = db.collection("users").doc(uid);
  const doc = await docRef.get();
  if (!doc.exists) return [];
  return doc.data().chats;
};

export const loadUserChats = async (req, res) => {
  const user = req.user;
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  try {
    const chats = await getUserChats(user.uid);
    res.status(200).json({ chats });
  } catch (err) {
    console.error("Error loading chats:", err);
    res.status(500).json({ error: "Failed to load chats" });
  }
};


export const addMessageToChat = async (uid, role, text, maxMessages = 10) => {
  const docRef = db.collection("users").doc(uid);
  const doc = await docRef.get();
  if (!doc.exists) return;

  const chats = doc.data().chats || [];
  chats.push({ role, text });
  if (chats.length > maxMessages) chats.shift(); 

  await docRef.update({ chats }); 
};

export const clearChats = async (id) => {
  const docRef = db.collection('users').doc(id);
  const doc = await docRef.get();
  if (!doc.exists) return null;
  await docRef.update({ chats: [] });
  return true;
};

export const clear = async (req, res) => {
  const user = req.user;
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  try {
    await clearChats(user.uid);
    res.status(200).json({ message: "Chats cleared successfully" });
  } catch (err) {
    console.error("Error clearing chats:", err);
    res.status(500).json({ error: "Failed to clear chats" });
  }
};


export const getUserRoute = async (req, res) => {
  const user = req.user;
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  try {
    const uid  = user.uid;
    const userData = await getUserById(uid);
    if (!userData) return res.status(404).json({ error: "User not found" });
    res.status(200).json(userData);
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ error: "Failed to fetch user" });
  }
};


export const getUserById = async (id) => {
  const docRef = db.collection("users").doc(id);
  const doc = await docRef.get();

  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
};


export const getUserByEmail = async (email) => {
  const usersRef = db.collection('users');
  const snapshot = await usersRef.where('email', '==', email).get();

  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() };
};
