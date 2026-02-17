import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product } from '../types';
import { MOCK_PRODUCTS } from '../constants';

interface ProductContextType {
  products: Product[];
  addProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('heraura_products');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Safety check: ensure parsed data is a valid array
        setProducts(Array.isArray(parsed) && parsed.length > 0 ? parsed : MOCK_PRODUCTS);
      } else {
        setProducts(MOCK_PRODUCTS);
      }
    } catch (e) {
      console.error("Failed to load products from local storage", e);
      setProducts(MOCK_PRODUCTS);
    }
  }, []);

  useEffect(() => {
    if (products.length > 0) {
      localStorage.setItem('heraura_products', JSON.stringify(products));
    }
  }, [products]);

  const addProduct = (product: Product) => setProducts(prev => [product, ...prev]);
  const deleteProduct = (id: string) => setProducts(prev => prev.filter(p => p.id !== id));

  return (
    <ProductContext.Provider value={{ products, addProduct, deleteProduct }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) throw new Error('useProducts must be used within ProductProvider');
  return context;
};
