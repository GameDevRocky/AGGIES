import { db } from "../config/firebaseAdmin.js";


// createUser.js
export const createUser = async ({ uid, firstName, lastName, email }) => {
  const usersRef = db.collection('users');
  const docRef = usersRef.doc(uid); // use uid as doc ID
  await docRef.set({ firstName, lastName, email, createdAt: new Date() });
  const newUser = await docRef.get();
  return { id: docRef.id, ...newUser.data() };
};




export const getUserById = async (id) => {
  const docRef = db.collection('users').doc(id);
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
