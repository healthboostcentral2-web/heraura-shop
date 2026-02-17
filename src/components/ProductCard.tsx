import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { Heart, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../hooks/useAuth';

export const ProductCard = ({ product }: { product: Product; key?: any }) => {
  const { user, toggleWishlist } = useAuth();
  const { addToCart } = useCart();
  const isWishlisted = user?.wishlist?.includes(product.id) || false;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
  };

  return (
    <div className="group relative bg-white rounded-none md:rounded-lg overflow-hidden transition-all duration-500 hover:shadow-xl hover:-translate-y-1">
      <Link to={`/product/${product.id}`} className="block relative aspect-[3/4] overflow-hidden bg-stone-100">
        <img 
          src={product.images[0]} 
          alt={product.name} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />
        {product.isNew && (
          <span className="absolute top-3 left-3 bg-white/90 backdrop-blur text-[10px] font-bold tracking-widest px-2 py-1 uppercase">New In</span>
        )}
        {product.isTrending && !product.isNew && (
          <span className="absolute top-3 left-3 bg-secondary/90 backdrop-blur text-dark text-[10px] font-bold tracking-widest px-2 py-1 uppercase">Trending</span>
        )}
        
        {/* Quick Actions Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-gradient-to-t from-black/50 to-transparent flex justify-center pb-6 md:pb-4">
           <button 
             onClick={handleQuickAdd}
             className="bg-white text-dark hover:bg-primary hover:text-white px-6 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition-colors shadow-lg flex items-center gap-2"
           >
             <Plus size={14} /> Quick Add
           </button>
        </div>
      </Link>

      <div className="p-4 text-center">
        <div className="text-[10px] text-stone-500 uppercase tracking-widest mb-1">{product.category}</div>
        <Link to={`/product/${product.id}`}>
          <h3 className="font-serif text-lg text-dark truncate group-hover:text-primary transition-colors">{product.name}</h3>
        </Link>
        <div className="mt-2 flex items-center justify-center space-x-2">
          <span className="font-medium text-stone-800">₹{product.price.toLocaleString()}</span>
        </div>
      </div>

      <button 
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist(product.id);
        }}
        className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-all duration-300 ${isWishlisted ? 'bg-rose-50 text-red-500' : 'bg-white/50 text-stone-600 hover:bg-white hover:text-red-500'}`}
      >
        <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} />
      </button>
    </div>
  );
};