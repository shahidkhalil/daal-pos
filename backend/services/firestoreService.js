import { db } from '../firebase.js';
import admin from 'firebase-admin';

// Generic CRUD operations
export const createDocument = async (collection, data) => {
  const docRef = await db.collection(collection).add({
    ...data,
    created_at: data.created_at || admin.firestore.Timestamp.now(),
    updated_at: data.updated_at || admin.firestore.Timestamp.now(),
  });
  return docRef.id;
};

export const getDocument = async (collection, id) => {
  const doc = await db.collection(collection).doc(id).get();
  if (!doc.exists) {
    return null;
  }
  return { id: doc.id, ...doc.data() };
};

export const updateDocument = async (collection, id, data) => {
  await db.collection(collection).doc(id).update({
    ...data,
    updated_at: admin.firestore.Timestamp.now(),
  });
};

export const deleteDocument = async (collection, id) => {
  await db.collection(collection).doc(id).delete();
};

export const getAllDocuments = async (collection, orderBy = 'created_at', order = 'desc') => {
  const snapshot = await db.collection(collection).orderBy(orderBy, order).get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const queryDocuments = async (collection, field, operator, value) => {
  const snapshot = await db.collection(collection).where(field, operator, value).get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const batchWrite = async (operations) => {
  const batch = db.batch();
  operations.forEach(({ type, collection, id, data }) => {
    const ref = db.collection(collection).doc(id);
    if (type === 'create') {
      batch.set(ref, { 
        ...data, 
        created_at: admin.firestore.Timestamp.now(), 
        updated_at: admin.firestore.Timestamp.now() 
      });
    } else if (type === 'update') {
      batch.update(ref, { ...data, updated_at: admin.firestore.Timestamp.now() });
    } else if (type === 'delete') {
      batch.delete(ref);
    }
  });
  await batch.commit();
};
