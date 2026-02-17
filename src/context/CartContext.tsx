import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CartItem, Product } from '../types';
import { useAuth } from '../hooks/useAuth';
import { updateCloudCart, subscribeToCart, mergeCart } from '../lib/firebase/db';

interface CartContextType {
  cart: CartItem[];
  isCartOpen: boolean;
  addToCart: (product: Product, quantity: number, size?: string, color?: string) => void;
  removeFromCart: (cartId: string) => void;
  updateCartQuantity: (cartId: string, quantity: number) => void;
  toggleCart: () => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load local cart for guest users
  useEffect(() => {
    if (!authLoading && !user) {
      const stored = localStorage.getItem('heraura_cart');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) setCart(parsed);
        } catch (e) {
          console.error("Failed to load local cart", e);
        }
      } else {
        setCart([]);
      }
    }
  }, [authLoading, user]);

  // Sync with Firestore when logged in
  useEffect(() => {
    if (user) {
      // 1. Merge Local Cart if exists
      const stored = localStorage.getItem('heraura_cart');
      if (stored) {
        try {
          const localItems = JSON.parse(stored);
          if (Array.isArray(localItems) && localItems.length > 0) {
            mergeCart(user.id, localItems).then(() => {
              localStorage.removeItem('heraura_cart');
            }).catch(err => console.error("Error merging carts", err));
          } else {
            localStorage.removeItem('heraura_cart');
          }
        } catch (e) {
          localStorage.removeItem('heraura_cart');
        }
      }

      // 2. Subscribe to Cloud Cart
      const unsubscribe = subscribeToCart(user.id, (cloudCart) => {
        setCart(cloudCart);
      });
      return () => unsubscribe();
    }
  }, [user]);

  // Persist to localStorage if guest
  useEffect(() => {
    if (!user && !authLoading) {
      localStorage.setItem('heraura_cart', JSON.stringify(cart));
    }
  }, [cart, user, authLoading]);

  const addToCart = (product: Product, quantity: number, size?: string, color?: string) => {
    const newItem: CartItem = {
      ...product,
      cartId: `${product.id}-${size || 'def'}-${color || 'def'}-${Date.now()}`,
      quantity,
      selectedSize: size,
      selectedColor: color
    };

    let newCart = [...cart];
    const existingIndex = newCart.findIndex(item => 
      item.id === product.id && item.selectedSize === size && item.selectedColor === color
    );

    if (existingIndex > -1) {
      newCart[existingIndex].quantity += quantity;
    } else {
      newCart.push(newItem);
    }

    setCart(newCart); // Optimistic UI update
    
    if (user) {
      updateCloudCart(user.id, newCart);
    }
    
    setIsCartOpen(true);
  };

  const removeFromCart = (cartId: string) => {
    const newCart = cart.filter(item => item.cartId !== cartId);
    setCart(newCart);
    if (user) {
      updateCloudCart(user.id, newCart);
    }
  };

  const updateCartQuantity = (cartId: string, quantity: number) => {
    if (quantity < 1) return;
    const newCart = cart.map(item => item.cartId === cartId ? { ...item, quantity } : item);
    setCart(newCart);
    if (user) {
      updateCloudCart(user.id, newCart);
    }
  };

  const toggleCart = () => setIsCartOpen(!isCartOpen);
  
  const clearCart = () => {
    setCart([]);
    if (user) {
      updateCloudCart(user.id, []);
    } else {
      localStorage.removeItem('heraura_cart');
    }
  };

  return (
    <CartContext.Provider value={{ cart, isCartOpen, addToCart, removeFromCart, updateCartQuantity, toggleCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
