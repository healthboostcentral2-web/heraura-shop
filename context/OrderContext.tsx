import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Order, CartItem } from '../types';

interface OrderContextType {
  orders: Order[];
  placeOrder: (address: any, cartItems: CartItem[], total: number, userId: string) => string;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider = ({ children }: { children: ReactNode }) => {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('heraura_orders');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) setOrders(parsed);
      }
    } catch(e) { 
      console.error("Failed to load orders", e);
      setOrders([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('heraura_orders', JSON.stringify(orders));
  }, [orders]);

  const placeOrder = (address: any, cartItems: CartItem[], total: number, userId: string) => {
    const newOrder: Order = {
      id: Date.now().toString(),
      userId: userId || 'guest',
      items: cartItems,
      total: total,
      status: 'pending',
      date: new Date().toISOString(),
      address
    };
    setOrders(prev => [newOrder, ...prev]);
    return newOrder.id;
  };

  return (
    <OrderContext.Provider value={{ orders, placeOrder }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) throw new Error('useOrders must be used within OrderProvider');
  return context;
};
