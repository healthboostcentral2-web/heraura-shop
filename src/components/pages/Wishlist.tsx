import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { useProducts } from '../context/ProductContext';
import { ProductCard } from '../components/ProductCard';
import { ProductSkeleton } from '../components/ProductSkeleton';
import { Heart, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Wishlist = () => {
  const { user, loading: authLoading } = useAuth();
  const { products, loading: productsLoading } = useProducts();

  if (authLoading || (productsLoading && products.length === 0)) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-serif text-3xl text-dark mb-8">My Wishlist</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Heart size={48} className="text-stone-300" />
        <h2 className="font-serif text-2xl text-dark">Please login to view your wishlist</h2>
        <p className="text-stone-500">Save your favorite items to access them later.</p>
      </div>
    );
  }

  const wishlistProducts = products.filter(product => user.wishlist?.includes(product.id));

  return (
    <div className="bg-white min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-8">
          <Heart className="text-primary" size={28} fill="currentColor" />
          <h1 className="font-serif text-3xl text-dark">My Wishlist ({wishlistProducts.length})</h1>
        </div>

        {wishlistProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            {wishlistProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-stone-50 rounded-xl border border-stone-100">
            <ShoppingBag size={48} className="text-stone-300 mb-4" />
            <h3 className="font-serif text-2xl text-stone-600 mb-2">Your wishlist is empty</h3>
            <p className="text-stone-500 mb-6">Browse our collections and find something you love.</p>
            <Link 
              to="/shop" 
              className="bg-dark text-white px-8 py-3 rounded hover:bg-primary transition-colors font-medium tracking-wide"
            >
              Start Shopping
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};