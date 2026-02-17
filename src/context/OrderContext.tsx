import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Order, CartItem } from '../types';
import { createOrder, getUserOrders } from '../lib/firebase/db';
import { useAuth } from '../hooks/useAuth';

interface OrderContextType {
  orders: Order[];
  loading: boolean;
  placeOrder: (address: any, cartItems: CartItem[], total: number) => Promise<string | null>;
  refreshOrders: () => Promise<void>;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch orders when user changes
  useEffect(() => {
    if (user) {
      fetchUserOrders(user.id);
    } else {
      setOrders([]);
    }
  }, [user]);

  const fetchUserOrders = async (userId: string) => {
    setLoading(true);
    try {
      const fetchedOrders = await getUserOrders(userId);
      setOrders(fetchedOrders);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const placeOrder = async (address: any, cartItems: CartItem[], total: number): Promise<string | null> => {
    setLoading(true);
    try {
      const userId = user ? user.id : 'guest';
      
      const orderData: Omit<Order, 'id'> = {
        userId,
        items: cartItems,
        total,
        status: 'pending',
        date: new Date().toISOString(),
        address
      };

      const orderId = await createOrder(orderData);
      
      // If user is logged in, refresh their order list
      if (user) {
        await fetchUserOrders(user.id);
      }

      return orderId;
    } catch (error) {
      console.error("Failed to place order:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const refreshOrders = async () => {
    if (user) {
      await fetchUserOrders(user.id);
    }
  };

  return (
    <OrderContext.Provider value={{ orders, loading, placeOrder, refreshOrders }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) throw new Error('useOrders must be used within OrderProvider');
  return context;
};
