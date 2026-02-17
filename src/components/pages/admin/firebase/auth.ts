import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { User } from '../../types';

// Google Provider
const googleProvider = new GoogleAuthProvider();

// Sign Up with Email
export const registerUser = async (email: string, password: string, name: string): Promise<User | null> => {
  if (!auth || !db) throw new Error("Firebase not initialized");
  
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const fbUser = userCredential.user;

  await updateProfile(fbUser, { displayName: name });

  const newUser: User = {
    id: fbUser.uid,
    name: name,
    email: email,
    role: 'customer',
    wishlist: []
  };

  // Create User Document in Firestore
  await setDoc(doc(db, 'users', fbUser.uid), newUser);
  
  return newUser;
};

// Login with Email
export const loginUser = async (email: string, password: string): Promise<User | null> => {
  if (!auth || !db) throw new Error("Firebase not initialized");

  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const fbUser = userCredential.user;

  // Fetch user data from Firestore
  const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
  
  if (userDoc.exists()) {
    return userDoc.data() as User;
  }
  
  return null;
};

// Login with Google
export const loginWithGoogle = async (): Promise<User | null> => {
  if (!auth || !db) throw new Error("Firebase not initialized");

  const result = await signInWithPopup(auth, googleProvider);
  const fbUser = result.user;

  const userRef = doc(db, 'users', fbUser.uid);
  const userDoc = await getDoc(userRef);

  if (userDoc.exists()) {
    return userDoc.data() as User;
  } else {
    // Create new user if first login
    const newUser: User = {
      id: fbUser.uid,
      name: fbUser.displayName || 'User',
      email: fbUser.email || '',
      role: 'customer',
      wishlist: []
    };
    await setDoc(userRef, newUser);
    return newUser;
  }
};

// Logout
export const logoutUser = async () => {
  if (!auth) return;
  await signOut(auth);
};

// Auth State Observer
export const subscribeToAuthChanges = (callback: (user: User | null) => void) => {
  if (!auth || !db) return () => {};
  
  return onAuthStateChanged(auth, async (fbUser) => {
    if (fbUser) {
      const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
      if (userDoc.exists()) {
        callback(userDoc.data() as User);
      } else {
        callback(null);
      }
    } else {
      callback(null);
    }
  });
};
