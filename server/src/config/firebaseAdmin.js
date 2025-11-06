import admin from "firebase-admin";
import { readFileSync } from "fs";
import 'dotenv/config';

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);


// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

// Firestore database instance
export const db = admin.firestore();

// Verify Firebase ID token
export const verifyToken = async (token) => {
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    return decoded;
  } catch (err) {
    console.error("Invalid token", err);
    return null;
  }
};

// Optional: export the admin object if needed
export default admin;
