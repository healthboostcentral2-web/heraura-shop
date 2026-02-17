import React, { useState } from 'react';
import { useProducts } from '../../context/ProductContext';
import { Product } from '../../types';
import { ProductForm } from '../../components/admin/ProductForm';
import { Plus, Trash2, Edit, X, Search, Filter } from 'lucide-react';
import { CATEGORIES } from '../../constants';

export const AdminProducts = () => {
  const { products, addProduct, updateProduct, deleteProduct, loading } = useProducts();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter ? p.category === categoryFilter : true;
    return matchesSearch && matchesCategory;
  });

  const handleAddClick = () => {
    setEditingProduct(undefined);
    setIsModalOpen(true);
  };

  const handleEditClick = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      await deleteProduct(id);
    }
  };

  const handleFormSubmit = async (data: Omit<Product, 'id'>) => {
    setIsSubmitting(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, data);
      } else {
        await addProduct(data);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving product:", error);
      alert("Failed to save product. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-stone-500">Loading inventory...</div>;
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-serif text-dark">Inventory</h1>
        <button 
          onClick={handleAddClick}
          className="bg-primary text-white px-6 py-2.5 rounded hover:bg-amber-600 flex items-center gap-2 shadow-sm transition-transform hover:-translate-y-0.5"
        >
          <Plus size={20} /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-lg shadow-sm border border-stone-100">
        <div className="flex-1 relative">
           <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
           <input 
             placeholder="Search products..." 
             className="w-full pl-10 pr-4 py-2 border border-stone-200 rounded focus:outline-none focus:border-primary"
             value={searchQuery}
             onChange={e => setSearchQuery(e.target.value)}
           />
        </div>
        <div className="w-full sm:w-64">
           <select 
             className="w-full px-4 py-2 border border-stone-200 rounded focus:outline-none focus:border-primary bg-white"
             value={categoryFilter}
             onChange={e => setCategoryFilter(e.target.value)}
           >
             <option value="">All Categories</option>
             {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
           </select>
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
         {filteredProducts.map(product => (
           <div key={product.id} className="bg-white rounded-lg shadow-sm overflow-hidden border border-stone-100 group hover:shadow-md transition-shadow">
             <div className="aspect-[3/4] bg-stone-100 relative">
               <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
               
               {/* Overlay Actions */}
               <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                 <button 
                   onClick={() => handleEditClick(product)}
                   className="p-3 bg-white rounded-full text-stone-700 hover:text-primary hover:scale-110 transition-all"
                   title="Edit"
                 >
                   <Edit size={18} />
                 </button>
                 <button 
                   onClick={() => handleDeleteClick(product.id)}
                   className="p-3 bg-white rounded-full text-stone-700 hover:text-red-500 hover:scale-110 transition-all"
                   title="Delete"
                 >
                   <Trash2 size={18} />
                 </button>
               </div>

               {/* Status Badges */}
               <div className="absolute top-2 left-2 flex flex-col gap-1">
                 {!product.inStock && (
                   <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Out of Stock</span>
                 )}
               </div>
             </div>
             
             <div className="p-4">
               <div className="flex justify-between items-start mb-1">
                 <h3 className="font-medium text-stone-800 truncate pr-2" title={product.name}>{product.name}</h3>
                 <span className="font-serif text-dark whitespace-nowrap">₹{product.price.toLocaleString()}</span>
               </div>
               <p className="text-xs text-stone-500 mb-3">{product.category}</p>
               
               <div className="flex flex-wrap gap-2 text-[10px]">
                 {product.sizes?.slice(0, 3).map(s => (
                   <span key={s} className="bg-stone-100 px-1.5 py-0.5 rounded text-stone-600">{s}</span>
                 ))}
                 {(product.sizes?.length || 0) > 3 && <span className="text-stone-400">+{product.sizes!.length - 3}</span>}
               </div>
             </div>
           </div>
         ))}
         
         {filteredProducts.length === 0 && (
           <div className="col-span-full py-20 text-center text-stone-500 bg-white rounded-lg border border-dashed border-stone-300">
             <p className="mb-2">No products found matching your criteria.</p>
             <button onClick={() => { setSearchQuery(''); setCategoryFilter(''); }} className="text-primary hover:underline">Clear filters</button>
           </div>
         )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative z-10 animate-fade-in-up">
             <div className="sticky top-0 bg-white border-b border-stone-100 p-6 flex justify-between items-center z-10">
               <h2 className="text-2xl font-serif text-dark">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
               <button onClick={() => setIsModalOpen(false)} className="text-stone-400 hover:text-dark transition-colors"><X /></button>
             </div>
             
             <div className="p-6">
               <ProductForm 
                 initialData={editingProduct} 
                 onSubmit={handleFormSubmit} 
                 onCancel={() => setIsModalOpen(false)}
                 isLoading={isSubmitting}
               />
             </div>
          </div>
        </div>
      )}
    </div>
  );
};