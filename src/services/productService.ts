import { 
  collection, 
  getDocs, 
  getDoc, 
  doc, 
  query, 
  where, 
  onSnapshot,
  Unsubscribe,
  addDoc,
  deleteDoc,
  updateDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase/firebase';
import { Product } from '../types';
import { MOCK_PRODUCTS } from '../constants';

const COLLECTION = 'products';

const isFirebaseInitialized = () => !!db;

// Fetch all products (One-time fetch)
export const getAllProducts = async (): Promise<Product[]> => {
  if (!isFirebaseInitialized()) {
    console.warn("Firebase not initialized. Using mock data.");
    return new Promise(resolve => setTimeout(() => resolve(MOCK_PRODUCTS), 1000));
  }

  try {
    const snapshot = await getDocs(collection(db!, COLLECTION));
    if (snapshot.empty) return [];
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  } catch (error) {
    console.error("Error fetching all products:", error);
    return [];
  }
};

// Get Single Product
export const getProductById = async (id: string): Promise<Product | null> => {
  if (!isFirebaseInitialized()) {
    return MOCK_PRODUCTS.find(p => p.id === id) || null;
  }

  try {
    const docRef = await getDoc(doc(db!, COLLECTION, id));
    if (docRef.exists()) {
      return { id: docRef.id, ...docRef.data() } as Product;
    }
    return null;
  } catch (error) {
    console.error(`Error fetching product ${id}:`, error);
    return null;
  }
};

// Get Products by Category
export const getProductsByCategory = async (category: string): Promise<Product[]> => {
  if (!isFirebaseInitialized()) {
    return MOCK_PRODUCTS.filter(p => p.category === category);
  }

  try {
    const q = query(collection(db!, COLLECTION), where("category", "==", category));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  } catch (error) {
    console.error(`Error fetching category ${category}:`, error);
    return [];
  }
};

// Search Products (Client-side filtering for small dataset is cost-effective)
export const searchProducts = async (queryStr: string): Promise<Product[]> => {
  const allProducts = await getAllProducts();
  const lowerQuery = queryStr.toLowerCase();
  
  return allProducts.filter(product => 
    product.name.toLowerCase().includes(lowerQuery) || 
    product.description.toLowerCase().includes(lowerQuery) ||
    product.category.toLowerCase().includes(lowerQuery)
  );
};

// Create Product
export const createProduct = async (productData: Omit<Product, 'id'>): Promise<string | null> => {
  if (!isFirebaseInitialized()) {
    console.warn("Firebase not initialized.");
    return null;
  }

  try {
    const docRef = await addDoc(collection(db!, COLLECTION), productData);
    return docRef.id;
  } catch (error) {
    console.error("Error creating product:", error);
    return null;
  }
};

// Update Product
export const updateProduct = async (id: string, productData: Partial<Product>): Promise<void> => {
  if (!isFirebaseInitialized()) return;
  try {
    await updateDoc(doc(db!, COLLECTION, id), productData);
  } catch (error) {
    console.error("Error updating product:", error);
    throw error;
  }
};

// Delete Product
export const deleteProduct = async (id: string): Promise<void> => {
  if (!isFirebaseInitialized()) {
    console.warn("Firebase not initialized.");
    return;
  }

  try {
    await deleteDoc(doc(db!, COLLECTION, id));
  } catch (error) {
    console.error("Error deleting product:", error);
  }
};

// Real-time Listener
export const subscribeToProducts = (callback: (products: Product[]) => void): Unsubscribe => {
  if (!isFirebaseInitialized()) {
    // Simulate async data arrival
    setTimeout(() => callback(MOCK_PRODUCTS), 1000);
    return () => {};
  }

  const q = query(collection(db!, COLLECTION));
  
  return onSnapshot(q, (snapshot) => {
    const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
    callback(products);
  }, (error) => {
    console.error("Realtime product listener error:", error);
    callback([]);
  });
};