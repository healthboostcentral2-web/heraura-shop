import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, CartItem, User, Order } from '../types';
import { MOCK_PRODUCTS } from '../constants';

interface StoreContextType {
  products: Product[];
  cart: CartItem[];
  user: User | null;
  orders: Order[];
  isCartOpen: boolean;
  wishlist: string[];
  addProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  addToCart: (product: Product, quantity: number, size?: string, color?: string) => void;
  removeFromCart: (cartId: string) => void;
  updateCartQuantity: (cartId: string, quantity: number) => void;
  toggleCart: () => void;
  login: (email: string, role?: 'admin' | 'customer') => void;
  logout: () => void;
  placeOrder: (address: any) => void;
  toggleWishlist: (productId: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider = ({ children }: { children?: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);

  // Initialize Data
  useEffect(() => {
    const storedProducts = localStorage.getItem('heraura_products');
    const storedOrders = localStorage.getItem('heraura_orders');
    const storedCart = localStorage.getItem('heraura_cart');
    const storedUser = localStorage.getItem('heraura_user');
    const storedWishlist = localStorage.getItem('heraura_wishlist');

    if (storedProducts) {
      setProducts(JSON.parse(storedProducts));
    } else {
      setProducts(MOCK_PRODUCTS);
      localStorage.setItem('heraura_products', JSON.stringify(MOCK_PRODUCTS));
    }

    if (storedOrders) setOrders(JSON.parse(storedOrders));
    if (storedCart) setCart(JSON.parse(storedCart));
    if (storedUser) setUser(JSON.parse(storedUser));
    if (storedWishlist) setWishlist(JSON.parse(storedWishlist));
  }, []);

  // Sync to LocalStorage
  useEffect(() => {
    if (products.length > 0) localStorage.setItem('heraura_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('heraura_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('heraura_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    if (user) localStorage.setItem('heraura_user', JSON.stringify(user));
    else localStorage.removeItem('heraura_user');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('heraura_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const addProduct = (product: Product) => {
    setProducts(prev => [product, ...prev]);
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const addToCart = (product: Product, quantity: number, size?: string, color?: string) => {
    setCart(prev => {
      const existing = prev.find(item => 
        item.id === product.id && item.selectedSize === size && item.selectedColor === color
      );
      if (existing) {
        return prev.map(item => 
          item.cartId === existing.cartId 
            ? { ...item, quantity: item.quantity + quantity } 
            : item
        );
      }
      return [...prev, { ...product, cartId: Date.now().toString(), quantity, selectedSize: size, selectedColor: color }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (cartId: string) => {
    setCart(prev => prev.filter(item => item.cartId !== cartId));
  };

  const updateCartQuantity = (cartId: string, quantity: number) => {
    if (quantity < 1) return;
    setCart(prev => prev.map(item => item.cartId === cartId ? { ...item, quantity } : item));
  };

  const toggleCart = () => setIsCartOpen(!isCartOpen);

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
    setCart([]);
  };

  const placeOrder = (address: any) => {
    const newOrder: Order = {
      id: Date.now().toString(),
      userId: user?.id || 'guest',
      items: cart,
      total: cart.reduce((acc, item) => acc + (item.price * item.quantity), 0),
      status: 'pending',
      date: new Date().toISOString(),
      address
    };
    setOrders(prev => [newOrder, ...prev]);
    setCart([]);
    return newOrder.id;
  };

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId) 
        : [...prev, productId]
    );
  };

  return (
    <StoreContext.Provider value={{
      products, cart, user, orders, isCartOpen, wishlist,
      addProduct, deleteProduct, addToCart, removeFromCart, updateCartQuantity,
      toggleCart, login, logout, placeOrder, toggleWishlist
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};