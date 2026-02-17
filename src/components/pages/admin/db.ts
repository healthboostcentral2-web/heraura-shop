import { 
  collection, 
  getDocs, 
  getDoc, 
  doc, 
  addDoc, 
  updateDoc, 
  query, 
  where,
  setDoc,
  deleteDoc,
  onSnapshot,
  orderBy
} from 'firebase/firestore';
import { db } from './firebase';
import { Product, Order, CartItem, User } from '../../types';

// --- PRODUCTS ---

export const getProducts = async (): Promise<Product[]> => {
  if (!db) return [];
  const snapshot = await getDocs(collection(db, 'products'));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
};

export const getProductById = async (id: string): Promise<Product | null> => {
  if (!db) return null;
  const docRef = await getDoc(doc(db, 'products', id));
  return docRef.exists() ? ({ id: docRef.id, ...docRef.data() } as Product) : null;
};

export const createProduct = async (product: Omit<Product, 'id'>) => {
  if (!db) return;
  return await addDoc(collection(db, 'products'), product);
};

export const updateProduct = async (id: string, data: Partial<Product>) => {
  if (!db) return;
  await updateDoc(doc(db, 'products', id), data);
};

export const deleteProduct = async (id: string) => {
  if (!db) return;
  await deleteDoc(doc(db, 'products', id));
};

// --- USERS ---

export const getUserProfile = async (userId: string): Promise<User | null> => {
  if (!db) return null;
  const docRef = await getDoc(doc(db, 'users', userId));
  return docRef.exists() ? (docRef.data() as User) : null;
};

// --- ORDERS ---

export const createOrder = async (orderData: Omit<Order, 'id'>): Promise<string> => {
  if (!db) throw new Error("Database not initialized");
  // Create a document reference with an auto-generated ID
  const docRef = await addDoc(collection(db, 'orders'), orderData);
  // Update the document to include its own ID (optional but useful)
  await updateDoc(docRef, { id: docRef.id });
  return docRef.id;
};

export const getUserOrders = async (userId: string): Promise<Order[]> => {
  if (!db) return [];
  const q = query(
    collection(db, 'orders'), 
    where('userId', '==', userId),
    orderBy('date', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
};

export const getAllOrders = async (): Promise<Order[]> => {
  if (!db) return [];
  const q = query(collection(db, 'orders'), orderBy('date', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
};

export const updateOrder = async (id: string, data: Partial<Order>) => {
  if (!db) return;
  await updateDoc(doc(db, 'orders', id), data);
};

// --- WISHLIST ---

export const addToWishlist = async (userId: string, productId: string) => {
  if (!db) return;
  const userRef = doc(db, 'users', userId);
  const userSnap = await getDoc(userRef);
  if (userSnap.exists()) {
    const wishlist = userSnap.data().wishlist || [];
    if (!wishlist.includes(productId)) {
      await updateDoc(userRef, { wishlist: [...wishlist, productId] });
    }
  }
};

export const removeFromWishlist = async (userId: string, productId: string) => {
  if (!db) return;
  const userRef = doc(db, 'users', userId);
  const userSnap = await getDoc(userRef);
  if (userSnap.exists()) {
    const wishlist = userSnap.data().wishlist || [];
    await updateDoc(userRef, { 
      wishlist: wishlist.filter((id: string) => id !== productId) 
    });
  }
};

// --- CART ---

export const subscribeToCart = (userId: string, callback: (cart: CartItem[]) => void) => {
  if (!db) return () => {};
  return onSnapshot(doc(db, 'carts', userId), (doc) => {
    if (doc.exists()) {
      callback(doc.data().items as CartItem[]);
    } else {
      callback([]);
    }
  });
};

export const updateCloudCart = async (userId: string, cart: CartItem[]) => {
  if (!db) return;
  await setDoc(doc(db, 'carts', userId), { 
    items: cart, 
    updatedAt: new Date().toISOString(),
    userId: userId 
  }, { merge: true });
};

export const mergeCart = async (userId: string, localItems: CartItem[]) => {
  if (!db) return;
  const cartRef = doc(db, 'carts', userId);
  const docSnap = await getDoc(cartRef);
  let currentItems: CartItem[] = docSnap.exists() ? docSnap.data().items : [];

  localItems.forEach(localItem => {
    // Check for exact same product variant
    const existingIndex = currentItems.findIndex(i => 
      i.id === localItem.id && 
      i.selectedSize === localItem.selectedSize && 
      i.selectedColor === localItem.selectedColor
    );

    if (existingIndex > -1) {
      currentItems[existingIndex].quantity += localItem.quantity;
    } else {
      // Ensure unique cartId for the new context
      currentItems.push({ ...localItem, cartId: `cloud-${Date.now()}-${Math.random().toString(36).substr(2, 9)}` });
    }
  });

  await setDoc(cartRef, { items: currentItems, updatedAt: new Date().toISOString(), userId });
};

export const getUserCart = async (userId: string): Promise<CartItem[]> => {
  if (!db) return [];
  const docRef = await getDoc(doc(db, 'carts', userId));
  return docRef.exists() ? docRef.data().items : [];
};
