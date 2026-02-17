import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { 
  loginUser, 
  registerUser, 
  loginWithGoogle, 
  logoutUser, 
  subscribeToAuthChanges 
} from '../lib/firebase/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>; // Kept for interface compatibility
}

const ADMIN_EMAIL = 'admin@heraura.com';

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((firebaseUser) => {
      if (firebaseUser) {
        // Map Firebase User to App User
        const appUser: User = {
          id: firebaseUser.uid,
          email: firebaseUser.email || '',
          name: firebaseUser.displayName || 'User',
          role: firebaseUser.email === ADMIN_EMAIL ? 'admin' : 'customer',
          wishlist: [] // Wishlist functionality momentarily local-only as per "no db" request
        };
        setUser(appUser);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      await loginWithGoogle();
      closeModal();
    } catch (error) {
      console.error(error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    try {
      setLoading(true);
      await loginUser(email, pass);
      closeModal();
    } catch (error) {
      console.error(error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signUpWithEmail = async (email: string, pass: string, name: string) => {
    try {
      setLoading(true);
      await registerUser(email, pass, name);
      closeModal();
    } catch (error) {
      console.error(error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await logoutUser();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Temporary local wishlist toggle until DB is fully integrated
  const toggleWishlist = async (productId: string) => {
    if (!user) {
      openModal();
      return;
    }
    
    setUser(prev => {
      if (!prev) return null;
      const isWishlisted = prev.wishlist.includes(productId);
      return {
        ...prev,
        wishlist: isWishlisted 
          ? prev.wishlist.filter(id => id !== productId)
          : [...prev.wishlist, productId]
      };
    });
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isModalOpen,
      openModal,
      closeModal,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      logout,
      toggleWishlist
    }}>
      {children}
    </AuthContext.Provider>
  );
};