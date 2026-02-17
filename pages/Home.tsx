import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, ShieldCheck, RefreshCw } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { Product } from '../types';

// STATIC DEMO DATA FOR RENDER TEST MODE
const STATIC_PRODUCTS: Product[] = [
  {
    id: 'demo-1',
    name: 'Silk Banarasi Saree',
    description: 'Handwoven crimson red Banarasi silk saree with intricate gold zari work.',
    price: 12999,
    category: 'Saree',
    images: ['https://picsum.photos/800/1200?random=1'],
    rating: 4.8,
    reviews: 124,
    isTrending: true,
    isNew: false,
  },
  {
    id: 'demo-2',
    name: 'Rose Gold Pendant',
    description: 'Minimalist 18k rose gold pendant with a solitary diamond.',
    price: 15999,
    category: 'Jewelry',
    images: ['https://picsum.photos/800/1200?random=3'],
    isTrending: true,
    rating: 4.9,
    reviews: 89,
    isNew: true,
  },
  {
    id: 'demo-3',
    name: 'Leather Tote Bag',
    description: 'Premium vegan leather tote bag in warm beige.',
    price: 4500,
    category: 'Bags',
    images: ['https://picsum.photos/800/1200?random=4'],
    rating: 4.6,
    reviews: 210,
    isTrending: true,
  },
  {
    id: 'demo-4',
    name: 'Velvet Evening Gown',
    description: 'Luxurious deep maroon velvet gown with an off-shoulder neckline.',
    price: 5999,
    category: 'Western',
    images: ['https://picsum.photos/800/1200?random=7'],
    rating: 4.9,
    reviews: 42,
    isTrending: true,
  }
];

export const Home = () => {
  return (
    <div className="space-y-16 md:space-y-24 pb-12">
      
      {/* Hero Section */}
      <div className="relative h-[85vh] w-full bg-stone-200 overflow-hidden">
        <img 
          src="https://picsum.photos/1920/1080?random=100" 
          alt="HerAura Collection" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-4">
          <div className="max-w-3xl space-y-6 animate-fade-in-up">
            <span className="text-white tracking-[0.3em] text-sm md:text-base uppercase font-medium">New Collection 2024</span>
            <h1 className="font-display text-5xl md:text-7xl lg:text-8xl text-white leading-tight">
              Elegance is an <br/><span className="italic font-serif text-primary">Attitude</span>
            </h1>
            <p className="text-stone-100 text-lg md:text-xl font-light max-w-xl mx-auto">
              Discover timeless pieces crafted for the modern woman who embraces her aura.
            </p>
            <div className="pt-8">
              <Link 
                to="/shop" 
                className="inline-block bg-white text-dark px-10 py-4 font-medium tracking-widest hover:bg-primary hover:text-white transition-all duration-300 transform hover:-translate-y-1 shadow-lg"
              >
                SHOP NOW
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Brands / Values */}
      <div className="bg-white py-12 border-b border-stone-100">
         <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center space-y-3">
               <Truck size={32} strokeWidth={1} className="text-primary" />
               <h3 className="font-serif text-lg">Free Worldwide Shipping</h3>
               <p className="text-stone-500 text-sm">On all orders over ₹2999</p>
            </div>
            <div className="flex flex-col items-center space-y-3">
               <ShieldCheck size={32} strokeWidth={1} className="text-primary" />
               <h3 className="font-serif text-lg">Secure Payments</h3>
               <p className="text-stone-500 text-sm">100% secure payment gateway</p>
            </div>
            <div className="flex flex-col items-center space-y-3">
               <RefreshCw size={32} strokeWidth={1} className="text-primary" />
               <h3 className="font-serif text-lg">Easy Returns</h3>
               <p className="text-stone-500 text-sm">30-day return policy</p>
            </div>
         </div>
      </div>

      {/* Shop by Category */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
           <span className="text-primary text-sm uppercase tracking-widest font-bold">Collections</span>
           <h2 className="font-serif text-4xl text-dark mt-2">Shop by Category</h2>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
           {['Saree', 'Jewelry', 'Bags', 'Dress', 'Footwear', 'Skincare'].map((cat, idx) => (
             <Link key={cat} to={`/shop?cat=${cat}`} className="group relative aspect-[3/4] overflow-hidden rounded-lg">
                <img 
                  src={`https://picsum.photos/400/600?random=${200+idx}`} 
                  alt={cat} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                <div className="absolute inset-0 flex items-center justify-center">
                   <h3 className="text-white font-serif text-xl md:text-2xl tracking-wide border-b border-transparent group-hover:border-white transition-all pb-1">{cat}</h3>
                </div>
             </Link>
           ))}
        </div>
      </div>

      {/* Trending Now - STATIC RENDER MODE */}
      <div className="bg-stone-50 py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="font-serif text-4xl text-dark mb-2">Trending Now</h2>
              <p className="text-stone-500">Curated picks just for you.</p>
            </div>
            <Link to="/shop" className="hidden md:flex items-center gap-2 text-dark hover:text-primary transition-colors font-medium border-b border-dark hover:border-primary pb-1">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            {STATIC_PRODUCTS.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-12 text-center md:hidden">
             <Link to="/shop" className="inline-flex items-center gap-2 text-dark font-medium border-b border-dark pb-1">
               View All <ArrowRight size={16} />
             </Link>
          </div>
        </div>
      </div>

      {/* Brand Story */}
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="order-2 md:order-1 relative h-[500px] rounded-2xl overflow-hidden">
           <img src="https://picsum.photos/800/1000?random=88" alt="Brand Story" className="absolute inset-0 w-full h-full object-cover" />
        </div>
        <div className="order-1 md:order-2 space-y-6">
           <h2 className="font-display text-4xl md:text-5xl text-dark">Our Story</h2>
           <div className="w-20 h-1 bg-primary"></div>
           <p className="text-stone-600 leading-relaxed text-lg">
             HerAura was born from a desire to celebrate the multifaceted nature of women. We believe that fashion is not just about clothing, but an extension of one's aura.
           </p>
           <p className="text-stone-600 leading-relaxed text-lg">
             Every piece in our collection is handpicked to ensure it meets our standards of elegance, quality, and timeless beauty. From the loom to your wardrobe, we ensure a journey of grace.
           </p>
           <Link to="/shop" className="inline-block mt-4 text-primary font-serif italic text-xl hover:underline decoration-1 underline-offset-4">
             Read our full journey &rarr;
           </Link>
        </div>
      </div>

      {/* Newsletter */}
      <div className="bg-secondary/20 py-20">
         <div className="max-w-3xl mx-auto px-6 text-center space-y-8">
            <h2 className="font-serif text-3xl md:text-4xl text-dark">Join the Inner Circle</h2>
            <p className="text-stone-600">Subscribe to receive updates, access to exclusive deals, and more.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
               <input 
                 type="email" 
                 placeholder="Enter your email address" 
                 className="px-6 py-3 w-full sm:w-80 bg-white border border-stone-200 focus:outline-none focus:border-primary placeholder-stone-400"
               />
               <button className="bg-dark text-white px-8 py-3 hover:bg-primary transition-colors tracking-wide font-medium">
                 SUBSCRIBE
               </button>
            </div>
         </div>
      </div>
    </div>
  );
};