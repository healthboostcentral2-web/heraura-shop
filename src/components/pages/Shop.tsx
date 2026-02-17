import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { ProductCard } from '../components/ProductCard';
import { ProductSkeleton } from '../components/ProductSkeleton';
import { CATEGORIES } from '../constants';
import { Filter, X, Search } from 'lucide-react';

export const Shop = () => {
  const { products, loading } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filteredProducts, setFilteredProducts] = useState(products);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const categoryFilter = searchParams.get('cat');
  const sortFilter = searchParams.get('sort');
  const searchQuery = searchParams.get('q');

  // Filters State
  const [priceRange, setPriceRange] = useState<number>(50000);
  const [selectedCats, setSelectedCats] = useState<string[]>(categoryFilter ? [categoryFilter] : []);

  useEffect(() => {
    // If context is still loading, do nothing yet
    if (loading) return;

    let result = products || [];

    // Category Filter
    if (selectedCats.length > 0) {
      result = result.filter(p => selectedCats.includes(p.category));
    }

    // Search Filter
    if (searchQuery) {
      const lowerQ = searchQuery.toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(lowerQ) || p.description.toLowerCase().includes(lowerQ));
    }

    // Price Filter
    result = result.filter(p => p.price <= priceRange);

    // Sort
    if (sortFilter === 'low-high') {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortFilter === 'high-low') {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (sortFilter === 'new') {
      result = result.filter(p => p.isNew);
    }

    setFilteredProducts(result);
  }, [products, selectedCats, priceRange, sortFilter, searchQuery, loading]);

  const toggleCategory = (cat: string) => {
    setSelectedCats(prev => 
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  return (
    <div className="bg-white min-h-screen pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-8 border-b border-stone-100 pb-6">
          <div className="w-full md:w-auto">
             <h1 className="font-serif text-4xl text-dark mb-2">Shop Collection</h1>
             <p className="text-stone-500">
                {loading ? 'Updating...' : `Showing ${filteredProducts.length} results`}
             </p>
          </div>
          
          <div className="flex gap-4 mt-4 md:mt-0 w-full md:w-auto">
             <button 
               onClick={() => setIsMobileFilterOpen(true)}
               className="md:hidden flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-stone-200 text-stone-600 rounded hover:border-primary"
             >
               <Filter size={18} /> Filter
             </button>

             <select 
               className="flex-1 md:flex-none px-4 py-2 border border-stone-200 rounded text-stone-600 bg-white focus:outline-none focus:border-primary cursor-pointer"
               value={sortFilter || ''}
               onChange={(e) => setSearchParams(prev => {
                 prev.set('sort', e.target.value);
                 return prev;
               })}
             >
               <option value="">Sort By</option>
               <option value="new">New Arrivals</option>
               <option value="low-high">Price: Low to High</option>
               <option value="high-low">Price: High to Low</option>
             </select>
          </div>
        </div>

        <div className="flex gap-12">
          
          {/* Desktop Sidebar */}
          <div className="hidden md:block w-64 flex-shrink-0 space-y-8">
             <div>
                <h3 className="font-serif text-lg mb-4 border-b border-stone-100 pb-2">Categories</h3>
                <div className="space-y-2 h-96 overflow-y-auto pr-2 custom-scrollbar">
                  {CATEGORIES.map(cat => (
                    <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-4 h-4 border rounded flex items-center justify-center transition-colors ${selectedCats.includes(cat) ? 'bg-primary border-primary' : 'border-stone-300 group-hover:border-primary'}`}>
                        {selectedCats.includes(cat) && <div className="w-2 h-2 bg-white rounded-full"></div>}
                      </div>
                      <input 
                        type="checkbox" 
                        className="hidden"
                        checked={selectedCats.includes(cat)}
                        onChange={() => toggleCategory(cat)}
                      />
                      <span className={`text-sm ${selectedCats.includes(cat) ? 'text-primary font-medium' : 'text-stone-600 group-hover:text-primary'}`}>{cat}</span>
                    </label>
                  ))}
                </div>
             </div>

             <div>
                <h3 className="font-serif text-lg mb-4 border-b border-stone-100 pb-2">Price Range</h3>
                <input 
                  type="range" 
                  min="0" 
                  max="50000" 
                  step="1000"
                  value={priceRange} 
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full accent-primary h-1 bg-stone-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between mt-2 text-sm text-stone-600">
                  <span>₹0</span>
                  <span>₹{priceRange.toLocaleString()}+</span>
                </div>
             </div>
          </div>

          {/* Product Grid */}
          <div className="flex-1">
             {loading ? (
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                 {Array.from({ length: 6 }).map((_, i) => <ProductSkeleton key={i} />)}
               </div>
             ) : filteredProducts.length > 0 ? (
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                 {filteredProducts.map(product => (
                   <ProductCard key={product.id} product={product} />
                 ))}
               </div>
             ) : (
               <div className="py-20 text-center bg-stone-50 rounded-lg">
                 <Search size={48} className="mx-auto text-stone-300 mb-4" />
                 <h3 className="font-serif text-2xl text-stone-600 mb-2">No products found</h3>
                 <p className="text-stone-500">We couldn't find any products matching your criteria.</p>
                 <button 
                   onClick={() => { setSelectedCats([]); setPriceRange(50000); setSearchParams({}); }}
                   className="mt-6 text-primary underline underline-offset-4 hover:text-dark font-medium"
                 >
                   Clear all filters
                 </button>
               </div>
             )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
           <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsMobileFilterOpen(false)}></div>
           <div className="relative w-full sm:max-w-md bg-white h-[85vh] sm:h-auto sm:rounded-xl shadow-2xl flex flex-col animate-slide-in-bottom sm:animate-fade-in-up">
              <div className="p-4 border-b border-stone-100 flex justify-between items-center">
                <h3 className="font-serif text-xl">Filters</h3>
                <button onClick={() => setIsMobileFilterOpen(false)}><X size={24} /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                <div>
                  <h4 className="font-medium mb-3">Categories</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORIES.map(cat => (
                      <button 
                        key={cat} 
                        onClick={() => toggleCategory(cat)}
                        className={`px-3 py-2 text-sm border rounded-lg text-left transition-colors ${selectedCats.includes(cat) ? 'border-primary bg-primary/5 text-primary' : 'border-stone-200 text-stone-600'}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                   <h4 className="font-medium mb-3">Max Price: ₹{priceRange.toLocaleString()}</h4>
                   <input 
                      type="range" 
                      min="0" 
                      max="50000" 
                      step="1000"
                      value={priceRange} 
                      onChange={(e) => setPriceRange(Number(e.target.value))}
                      className="w-full accent-primary h-2 bg-stone-200 rounded-lg appearance-none"
                    />
                </div>
              </div>
              <div className="p-4 border-t border-stone-100 bg-stone-50">
                <button 
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="w-full bg-dark text-white py-3 rounded font-medium"
                >
                  Show Results
                </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
