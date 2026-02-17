import React, { useState } from 'react';
import { useProducts } from '../../context/ProductContext';
import { Product } from '../../types';
import { CATEGORIES } from '../../constants';
import { Plus, Trash2, Edit, X } from 'lucide-react';

export const AdminProducts = () => {
  const { products, addProduct, deleteProduct } = useProducts();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    price: 0,
    category: 'Clothing',
    description: '',
    images: [],
    sizes: [],
    colors: []
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newProduct: Product = {
      id: Date.now().toString(),
      name: formData.name!,
      price: Number(formData.price),
      category: formData.category!,
      description: formData.description!,
      images: ['https://picsum.photos/800/1200?random=' + Date.now()], // Placeholder
      rating: 0,
      reviews: 0,
      isNew: true
    };
    addProduct(newProduct);
    setIsModalOpen(false);
    setFormData({ name: '', price: 0, category: 'Clothing', description: '' });
  };

  const safeProducts = products || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-serif text-dark">Products</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-primary text-white px-4 py-2 rounded hover:bg-amber-600 flex items-center gap-2"
        >
          <Plus size={20} /> Add Product
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
         {safeProducts.map(product => (
           <div key={product.id} className="bg-white rounded-lg shadow-sm overflow-hidden border border-stone-100 group">
             <div className="aspect-[3/4] bg-stone-100 relative">
               <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
               <button 
                 onClick={() => deleteProduct(product.id)}
                 className="absolute top-2 right-2 bg-white/80 p-2 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
               >
                 <Trash2 size={18} />
               </button>
             </div>
             <div className="p-4">
               <h3 className="font-medium truncate">{product.name}</h3>
               <div className="flex justify-between items-center mt-2 text-sm text-stone-500">
                 <span>{product.category}</span>
                 <span className="text-dark font-medium">₹{product.price.toLocaleString()}</span>
               </div>
             </div>
           </div>
         ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg relative z-10 p-6 animate-fade-in-up">
             <div className="flex justify-between items-center mb-6">
               <h2 className="text-xl font-serif">Add New Product</h2>
               <button onClick={() => setIsModalOpen(false)}><X /></button>
             </div>
             <form onSubmit={handleSubmit} className="space-y-4">
               <div>
                 <label className="block text-sm font-medium mb-1">Product Name</label>
                 <input className="w-full border p-2 rounded" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
               </div>
               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-sm font-medium mb-1">Price (₹)</label>
                   <input type="number" className="w-full border p-2 rounded" required value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} />
                 </div>
                 <div>
                   <label className="block text-sm font-medium mb-1">Category</label>
                   <select className="w-full border p-2 rounded" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                     {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                   </select>
                 </div>
               </div>
               <div>
                 <label className="block text-sm font-medium mb-1">Description</label>
                 <textarea className="w-full border p-2 rounded" rows={3} required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
               </div>
               <button className="w-full bg-dark text-white py-3 rounded hover:bg-primary transition-colors">Save Product</button>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};
