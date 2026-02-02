import { auth, db } from '../firebase.js';
import { createDocument, getDocument, updateDocument, getAllDocuments } from './firestoreService.js';
import jwt from 'jsonwebtoken';

export const createUser = async (userData) => {
  const { email, password, name, role } = userData;

  // Create Firebase Auth user
  const userRecord = await auth.createUser({
    email,
    password,
    displayName: name,
  });

  // Create user document in Firestore
  await createDocument('users', {
    uid: userRecord.uid,
    email,
    name,
    role: role || 'sales',
  });

  return userRecord.uid;
};

export const getUser = async (uid) => {
  return await getDocument('users', uid);
};

export const getUserByEmail = async (email) => {
  const users = await getAllDocuments('users');
  return users.find(u => u.email === email);
};

export const updateUser = async (uid, userData) => {
  await updateDocument('users', uid, userData);
};

export const generateToken = (uid, role) => {
  return jwt.sign({ uid, role }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

export const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};
