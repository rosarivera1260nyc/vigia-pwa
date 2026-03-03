import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
  orderBy,
  Timestamp,
  increment,
  serverTimestamp,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'YOUR_API_KEY',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'YOUR_PROJECT.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'YOUR_PROJECT_ID',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'YOUR_PROJECT.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_ID || 'YOUR_MESSAGING_ID',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || 'YOUR_APP_ID',
};

let db = null;
let app = null;

export function isFirebaseConfigured() {
  return firebaseConfig.apiKey !== 'YOUR_API_KEY';
}

export function initFirebase() {
  if (!isFirebaseConfigured()) {
    console.log('[VIGÍA] Demo mode');
    return null;
  }
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    console.log('[VIGÍA] Firebase connected');
    return db;
  } catch (err) {
    console.error('[VIGÍA] Firebase init failed:', err);
    return null;
  }
}

// Anonymous creator token — stored locally so only creator can delete their own content
export function getCreatorToken() {
  let token = localStorage.getItem('vigia_token');
  if (!token) {
    token = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('vigia_token', token);
  }
  return token;
}

// ═══════════════════════════════════════════
// SIGHTINGS
// ═══════════════════════════════════════════

export async function addSighting(sighting) {
  if (!db) return null;
  try {
    const docRef = await addDoc(collection(db, 'sightings'), {
      type: sighting.type,
      lat: sighting.lat,
      lng: sighting.lng,
      location: sighting.location,
      description: sighting.description,
      verified: 0,
      flagged: 0,
      creatorToken: getCreatorToken(),
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    console.error('[VIGÍA] Failed to add sighting:', err);
    return null;
  }
}

export function subscribeSightings(callback) {
  if (!db) return () => {};
  const cutoff = Timestamp.fromDate(new Date(Date.now() - 24 * 60 * 60 * 1000));
  const q = query(
    collection(db, 'sightings'),
    where('createdAt', '>=', cutoff),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snapshot) => {
    const sightings = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      time: d.data().createdAt?.toMillis() || Date.now(),
      comments: [],
    }));
    callback(sightings);
  }, (err) => {
    console.error('[VIGÍA] Sightings listener error:', err);
  });
}

export async function verifySighting(id) {
  if (!db) return;
  await updateDoc(doc(db, 'sightings', id), { verified: increment(1) }).catch(console.error);
}

export async function flagSighting(id) {
  if (!db) return;
  await updateDoc(doc(db, 'sightings', id), { flagged: increment(1) }).catch(console.error);
}

export async function deleteSighting(id) {
  if (!db) return;
  await deleteDoc(doc(db, 'sightings', id)).catch(console.error);
}

// ═══════════════════════════════════════════
// COMMENTS
// ═══════════════════════════════════════════

export async function addComment(sightingId, text) {
  if (!db) return null;
  try {
    const ref = await addDoc(collection(db, 'sightings', sightingId, 'comments'), {
      text,
      creatorToken: getCreatorToken(),
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    console.error('[VIGÍA] Failed to add comment:', err);
    return null;
  }
}

export function subscribeComments(sightingId, callback) {
  if (!db) return () => {};
  const q = query(
    collection(db, 'sightings', sightingId, 'comments'),
    orderBy('createdAt', 'asc')
  );
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      time: d.data().createdAt?.toMillis() || Date.now(),
    })));
  });
}

// ═══════════════════════════════════════════
// COMMUNITY POSTS
// ═══════════════════════════════════════════

export async function addPost(text, category = 'general') {
  if (!db) return null;
  try {
    const ref = await addDoc(collection(db, 'posts'), {
      text,
      category,
      likes: 0,
      creatorToken: getCreatorToken(),
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    console.error('[VIGÍA] Failed to add post:', err);
    return null;
  }
}

export function subscribePosts(callback) {
  if (!db) return () => {};
  const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      time: d.data().createdAt?.toMillis() || Date.now(),
    })));
  }, (err) => {
    console.error('[VIGÍA] Posts listener error:', err);
  });
}

export async function likePost(id) {
  if (!db) return;
  await updateDoc(doc(db, 'posts', id), { likes: increment(1) }).catch(console.error);
}

export async function deletePost(id) {
  if (!db) return;
  await deleteDoc(doc(db, 'posts', id)).catch(console.error);
}
