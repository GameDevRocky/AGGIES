// Import Firestore database instance from Firebase Admin configuration
import { db } from "../config/firebaseAdmin.js";

// Create a new user document in Firestore using the UID as the document ID
export const createUser = async ({ uid, firstName, lastName, email }) => {
  const usersRef = db.collection('users'); // Reference to 'users' collection
  const docRef = usersRef.doc(uid); // Create a document reference using UID
  await docRef.set({ firstName, lastName, email, createdAt: new Date() }); // Save user data
  const newUser = await docRef.get(); // Retrieve newly created document
  return { id: docRef.id, ...newUser.data() }; // Return user data with ID
};

// Retrieve a user's chat history from Firestore
export const getUserChats = async (uid) => {
  const docRef = db.collection("users").doc(uid); // Reference to user document
  const doc = await docRef.get(); // Fetch document snapshot
  if (!doc.exists) return []; // Return empty array if user not found
  return doc.data().chats; // Return stored chat messages
};

// Express route handler to load chats for authenticated users
export const loadUserChats = async (req, res) => {
  const user = req.user; // Extract user info from request
  if (!user) return res.status(401).json({ error: "Unauthorized" }); // Ensure authentication

  try {
    const chats = await getUserChats(user.uid); // Fetch user's chat history
    res.status(200).json({ chats }); // Respond with chat data
  } catch (err) {
    console.error("Error loading chats:", err); // Log any retrieval errors
    res.status(500).json({ error: "Failed to load chats" }); // Respond with error
  }
};

// Add a new message to a user's chat history, maintaining a maximum message limit
export const addMessageToChat = async (uid, role, text, maxMessages = 10) => {
  const docRef = db.collection("users").doc(uid); // Reference user document
  const doc = await docRef.get(); // Get document snapshot
  if (!doc.exists) return; // Exit if document doesn't exist

  const chats = doc.data().chats || []; // Get existing chats or initialize empty array
  chats.push({ role, text }); // Append new message
  if (chats.length > maxMessages) chats.shift(); // Remove oldest message if exceeding limit

  await docRef.update({ chats }); // Update Firestore with new chat data
};

// Clear all chat messages for a specific user
export const clearChats = async (id) => {
  const docRef = db.collection('users').doc(id); // Reference user document
  const doc = await docRef.get(); // Fetch user document
  if (!doc.exists) return null; // Exit if not found
  await docRef.update({ chats: [] }); // Reset chat array
  return true; // Return success flag
};

// Express route handler to clear an authenticated user's chat history
export const clear = async (req, res) => {
  const user = req.user; // Extract user info
  if (!user) return res.status(401).json({ error: "Unauthorized" }); // Require authentication

  try {
    await clearChats(user.uid); // Clear chats for user
    res.status(200).json({ message: "Chats cleared successfully" }); // Confirm success
  } catch (err) {
    console.error("Error clearing chats:", err); // Log errors
    res.status(500).json({ error: "Failed to clear chats" }); // Respond with failure
  }
};

// Express route handler to fetch authenticated user's profile information
export const getUserRoute = async (req, res) => {
  const user = req.user; // Extract user info
  if (!user) return res.status(401).json({ error: "Unauthorized" }); // Require authentication
  try {
    const uid  = user.uid; // Get user ID
    const userData = await getUserById(uid); // Retrieve user data
    if (!userData) return res.status(404).json({ error: "User not found" }); // Handle missing user
    res.status(200).json(userData); // Send user data as response
  } catch (err) {
    console.error("Error fetching user:", err); // Log fetch error
    res.status(500).json({ error: "Failed to fetch user" }); // Respond with failure
  }
};

// Retrieve a user document by its UID
export const getUserById = async (id) => {
  const docRef = db.collection("users").doc(id); // Reference to specific user document
  const doc = await docRef.get(); // Fetch document snapshot

  if (!doc.exists) return null; // Return null if not found
  return { id: doc.id, ...doc.data() }; // Return document data with ID
};

// Retrieve a user document by their email address
export const getUserByEmail = async (email) => {
  const usersRef = db.collection('users'); // Reference to 'users' collection
  const snapshot = await usersRef.where('email', '==', email).get(); // Query for matching email

  if (snapshot.empty) return null; // Return null if no results

  const doc = snapshot.docs[0]; // Get first matching document
  return { id: doc.id, ...doc.data() }; // Return user data with ID
};


export const getProducerInfo = async(req, res) => {
  const user = req.user; // Extract user info
  if (!user) return res.status(401).json({ error: "Unauthorized" }); // Require authentication
  try {
    const producer = (await db.collection('producers').where('producerID', '==', req.body.producerID).get()).docs[0];
    res.status(200).json(
      {
        producerID: producer.data().producerID, 
        name: producer.data().name, 
        imgLink: producer.data().imgLink,
        location: producer.data().location,
        tags: producer.data().tags,
        category: producer.data().category
      }
    );
  } catch (err) {
    console.error("Error in getProducerInfo:", err);
    res.status(500).json({ error: "Failed to get producer info" });
  }
}

export const getProducers = async (req, res) => {
  const user = req.user; // Extract user info
  if (!user) return res.status(401).json({ error: "Unauthorized" }); // Require authentication
  try {
    const producerQuery = (await db.collection('producers').get()).docs;
    const producers = []
    producerQuery.forEach(entry => {
      producers.push(
       {
        producerID: entry.data().producerID, 
        name: entry.data().name, 
        imgLink: entry.data().imgLink,
        location: entry.data().location,
        tags: entry.data().tags,
        category: entry.data().category
      })
    });
    res.status(200).json({ producers: producers });
  } catch (err) {
    console.error("Error in getProducers:", err);
    res.status(500).json({ error: "Failed to get producers" });
  }
}

export const getProdProducts = async (req, res) => {
  const user = req.user; // Extract user info
  if (!user) return res.status(401).json({ error: "Unauthorized" }); // Require authentication
  try {
    const productQuery = (await db.collection('products').where('producerID', '==', req.body.producerID).get()).docs;
    const products = []
    productQuery.forEach(entry => {
      products.push(
        {
          name: entry.data().name, 
          producerID: entry.data().producerID,
          productID: entry.data().productID, 
          description: entry.data().description,
          imgLink: entry.data().imgLink
        })
    });
    res.status(200).json({ products: products });
  } catch (err) {

  }
}

export const setUserAnswers = async (req, res) => {
  const user = req.user;
  if(!user) return res.status(401).json({ error: "Unauthorized" }); // Require authentication
  try {
    const userRef = await db.collection('users').doc(user.uid);
    await userRef.update({
      answers: req.body.answers
    });
  } catch (err) {
    console.error("Error in setUserAnswers:", err);
    res.status(500).json({ error: `Failed to set answers of userID: ${user.uid}` });
  }
}

export const getEvents = async (req, res) => {
  const user = req.user;
  if(!user) return res.status(401).json({ error: "Unauthorized" }); // Require authentication
  try {
    const eventQuery = (await db.collection('events').get()).docs;
    const events = []
    eventQuery.forEach(entry => {
      events.push(
        {
          name: entry.data().name, 
          eventID: entry.data().eventID,
          date: entry.data().date.toDate(),
          location: entry.data().location,
          description: entry.data().description,
          category: entry.data().category,
          imgLink: entry.data().imgLink,
        }
      )
      res.status(200).json({ events: events });
    });
  } catch (err) {
    console.error("Error in getEvents:", err);
    res.status(500).json({ error: `Failed to get events` });
  }
}