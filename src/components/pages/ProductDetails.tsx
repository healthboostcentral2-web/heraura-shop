import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../hooks/useAuth';
import { Star, Heart, Truck, RefreshCw, Minus, Plus } from 'lucide-react';

export const ProductDetails = () => {
  const { id } = useParams();
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { user, toggleWishlist } = useAuth();
  
  const [product, setProduct] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState<string>('');
  const [color, setColor] = useState<string>('');

  useEffect(() => {
    const p = products.find(p => p.id === id);
    if (p) {
      setProduct(p);
      if (p.sizes && p.sizes.length > 0) setSize(p.sizes[0]);
      if (p.colors && p.colors.length > 0) setColor(p.colors[0]);
    }
  }, [id, products]);

  if (!product) return <div className="h-screen flex items-center justify-center text-stone-500 font-serif">Product Loading...</div>;

  const isWishlisted = user?.wishlist?.includes(product.id) || false;

  return (
    <div className="bg-white min-h-screen py-10">
       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
         <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">
            
            {/* Image Gallery */}
            <div className="space-y-4">
               <div className="aspect-[3/4] bg-stone-100 rounded-lg overflow-hidden relative">
                 <img 
                   src={product.images[selectedImage]} 
                   alt={product.name} 
                   className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" 
                 />
                 {product.isNew && <span className="absolute top-4 left-4 bg-white px-3 py-1 text-xs font-bold tracking-widest uppercase">New In</span>}
               </div>
               {product.images.length > 1 && (
                 <div className="grid grid-cols-4 gap-4">
                    {product.images.map((img: string, idx: number) => (
                      <button 
                        key={idx}
                        onClick={() => setSelectedImage(idx)}
                        className={`aspect-[3/4] rounded overflow-hidden border-2 transition-all ${selectedImage === idx ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'}`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                 </div>
               )}
            </div>

            {/* Product Info */}
            <div>
               <div className="flex justify-between items-start">
                 <div>
                    <h2 className="text-sm text-stone-500 uppercase tracking-widest mb-2">{product.category}</h2>
                    <h1 className="font-serif text-4xl text-dark mb-4">{product.name}</h1>
                 </div>
                 <button 
                   onClick={() => toggleWishlist(product.id)}
                   className={`p-3 rounded-full transition-colors ${isWishlisted ? 'bg-rose-50 text-red-500' : 'bg-stone-50 text-stone-600 hover:bg-stone-100'}`}
                 >
                   <Heart size={20} fill={isWishlisted ? "currentColor" : "none"} />
                 </button>
               </div>

               <div className="flex items-center gap-4 mb-6">
                  <span className="text-2xl font-medium text-dark">₹{product.price.toLocaleString()}</span>
                  <div className="flex items-center gap-1 text-yellow-500 text-sm">
                     <Star size={16} fill="currentColor" />
                     <span className="text-stone-600 font-sans ml-1">{product.rating} ({product.reviews} reviews)</span>
                  </div>
               </div>

               <p className="text-stone-600 leading-relaxed mb-8">{product.description}</p>

               {/* Variants */}
               {product.sizes && product.sizes.length > 0 && (
                 <div className="mb-6">
                   <span className="block text-sm font-bold uppercase tracking-wider mb-3">Select Size</span>
                   <div className="flex flex-wrap gap-3">
                     {product.sizes.map((s: string) => (
                       <button
                         key={s}
                         onClick={() => setSize(s)}
                         className={`w-12 h-12 rounded border flex items-center justify-center transition-all ${size === s ? 'border-primary bg-primary text-white' : 'border-stone-200 text-stone-600 hover:border-primary'}`}
                       >
                         {s}
                       </button>
                     ))}
                   </div>
                 </div>
               )}

               {product.colors && product.colors.length > 0 && (
                 <div className="mb-8">
                   <span className="block text-sm font-bold uppercase tracking-wider mb-3">Select Color</span>
                   <div className="flex flex-wrap gap-3">
                     {product.colors.map((c: string) => (
                       <button
                         key={c}
                         onClick={() => setColor(c)}
                         className={`px-4 py-2 rounded-full border text-sm transition-all ${color === c ? 'border-primary bg-primary text-white' : 'border-stone-200 text-stone-600 hover:border-primary'}`}
                       >
                         {c}
                       </button>
                     ))}
                   </div>
                 </div>
               )}

               <div className="border-t border-b border-stone-100 py-6 mb-8 flex items-center gap-6">
                  <div className="flex items-center border border-stone-200 rounded w-32">
                     <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-3 text-stone-500 hover:bg-stone-50 flex-1"><Minus size={16} /></button>
                     <span className="font-medium text-center flex-1">{quantity}</span>
                     <button onClick={() => setQuantity(quantity + 1)} className="p-3 text-stone-500 hover:bg-stone-50 flex-1"><Plus size={16} /></button>
                  </div>
                  <button 
                    onClick={() => addToCart(product, quantity, size, color)}
                    className="flex-1 bg-dark text-white py-3.5 font-medium tracking-wider hover:bg-primary transition-colors shadow-lg"
                  >
                    ADD TO CART
                  </button>
               </div>

               <div className="grid grid-cols-2 gap-4 text-sm text-stone-600">
                  <div className="flex items-center gap-3">
                     <Truck size={20} className="text-primary" />
                     <span>Free delivery on orders over ₹2999</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <RefreshCw size={20} className="text-primary" />
                     <span>Returns valid for 30 days</span>
                  </div>
               </div>
            </div>
         </div>

         {/* Related Products */}
         <div className="mt-24">
            <h3 className="font-serif text-3xl text-dark mb-8 text-center">You May Also Like</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4).map(p => (
                <div key={p.id}>
                  {/* Simplified Card for Related */}
                  <Link to={`/product/${p.id}`} className="block group">
                    <div className="aspect-[3/4] bg-stone-100 rounded overflow-hidden mb-3">
                       <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    </div>
                    <h4 className="font-serif text-lg truncate group-hover:text-primary">{p.name}</h4>
                    <p className="text-stone-600">₹{p.price.toLocaleString()}</p>
                  </Link>
                </div>
              ))}
            </div>
         </div>
       </div>
    </div>
  );
};