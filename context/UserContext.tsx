import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';

interface UserContextType {
  user: User | null;
  wishlist: string[];
  login: (email: string, role?: 'admin' | 'customer') => void;
  logout: () => void;
  toggleWishlist: (productId: string) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('heraura_user');
      const storedWishlist = localStorage.getItem('heraura_wishlist');
      
      if (storedUser) setUser(JSON.parse(storedUser));
      if (storedWishlist) {
        const parsed = JSON.parse(storedWishlist);
        if (Array.isArray(parsed)) setWishlist(parsed);
      }
    } catch(e) { 
      console.error("Failed to load user data", e);
    }
  }, []);

  useEffect(() => {
    if (user) localStorage.setItem('heraura_user', JSON.stringify(user));
    else localStorage.removeItem('heraura_user');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('heraura_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const login = (email: string, role: 'admin' | 'customer' = 'customer') => {
    setUser({
      id: Date.now().toString(),
      name: email.split('@')[0],
      email,
      role,
      wishlist: []
    });
  };

  const logout = () => {
    setUser(null);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId) 
        : [...prev, productId]
    );
  };

  return (
    <UserContext.Provider value={{ user, wishlist, login, logout, toggleWishlist }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within UserProvider');
  return context;
};
