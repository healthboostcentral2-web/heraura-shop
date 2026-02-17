import React, { useState, useEffect } from 'react';
import { Product } from '../../types';
import { CATEGORIES } from '../../constants';
import { Upload, X, Loader, Plus } from 'lucide-react';
import { uploadImage } from '../../lib/firebase/storage';

interface ProductFormProps {
  initialData?: Product;
  onSubmit: (data: Omit<Product, 'id'>) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export const ProductForm = ({ initialData, onSubmit, onCancel, isLoading = false }: ProductFormProps) => {
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    category: 'Clothing',
    images: [],
    sizes: [],
    colors: [],
    isNew: false,
    isTrending: false,
    inStock: true,
    rating: 5,
    reviews: 0,
  });

  const [uploading, setUploading] = useState(false);
  const [newColor, setNewColor] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (name === 'price') {
      setFormData(prev => ({ ...prev, [name]: Number(value) }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploading(true);
      const file = e.target.files[0];
      const path = `products/${Date.now()}_${file.name}`;
      
      try {
        const url = await uploadImage(file, path);
        if (url) {
          setFormData(prev => ({ ...prev, images: [...(prev.images || []), url] }));
        }
      } catch (error) {
        console.error("Upload failed", error);
        alert("Failed to upload image");
      } finally {
        setUploading(false);
      }
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images?.filter((_, i) => i !== index)
    }));
  };

  const toggleSize = (size: string) => {
    setFormData(prev => {
      const currentSizes = prev.sizes || [];
      const newSizes = currentSizes.includes(size)
        ? currentSizes.filter(s => s !== size)
        : [...currentSizes, size];
      return { ...prev, sizes: newSizes };
    });
  };

  const addColor = () => {
    if (newColor && !formData.colors?.includes(newColor)) {
      setFormData(prev => ({ ...prev, colors: [...(prev.colors || []), newColor] }));
      setNewColor('');
    }
  };

  const removeColor = (color: string) => {
    setFormData(prev => ({ ...prev, colors: prev.colors?.filter(c => c !== color) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || (formData.images?.length || 0) === 0) {
      alert("Please fill in required fields (Name, Price, and at least one Image)");
      return;
    }
    
    await onSubmit(formData as Omit<Product, 'id'>);
  };

  const AVAILABLE_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      
      {/* Basic Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-stone-600 mb-1">Product Name</label>
          <input 
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full p-3 border border-stone-200 rounded-lg focus:outline-none focus:border-primary"
            placeholder="e.g. Silk Banarasi Saree"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-600 mb-1">Price (₹)</label>
          <input 
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            className="w-full p-3 border border-stone-200 rounded-lg focus:outline-none focus:border-primary"
            required
            min="0"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-600 mb-1">Category</label>
        <select 
          name="category"
          value={formData.category}
          onChange={handleChange}
          className="w-full p-3 border border-stone-200 rounded-lg focus:outline-none focus:border-primary bg-white"
        >
          {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-600 mb-1">Description</label>
        <textarea 
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={4}
          className="w-full p-3 border border-stone-200 rounded-lg focus:outline-none focus:border-primary"
          placeholder="Describe the product details, fabric, etc."
          required
        />
      </div>

      {/* Images */}
      <div>
        <label className="block text-sm font-medium text-stone-600 mb-3">Product Images</label>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
          {formData.images?.map((url, idx) => (
            <div key={idx} className="relative aspect-[3/4] bg-stone-100 rounded-lg overflow-hidden group">
              <img src={url} alt="" className="w-full h-full object-cover" />
              <button 
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-1 right-1 bg-white/80 p-1 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={14} />
              </button>
            </div>
          ))}
          
          <label className="border-2 border-dashed border-stone-300 rounded-lg flex flex-col items-center justify-center aspect-[3/4] cursor-pointer hover:border-primary hover:bg-stone-50 transition-colors">
            {uploading ? (
              <Loader className="animate-spin text-stone-400" />
            ) : (
              <>
                <Upload className="text-stone-400 mb-2" />
                <span className="text-xs text-stone-500 font-medium">Add Image</span>
              </>
            )}
            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
          </label>
        </div>
      </div>

      {/* Variants */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Sizes */}
        <div>
          <label className="block text-sm font-medium text-stone-600 mb-3">Available Sizes</label>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_SIZES.map(size => (
              <button
                type="button"
                key={size}
                onClick={() => toggleSize(size)}
                className={`px-3 py-1.5 rounded border text-sm transition-colors ${
                  formData.sizes?.includes(size)
                    ? 'bg-dark text-white border-dark'
                    : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Colors */}
        <div>
          <label className="block text-sm font-medium text-stone-600 mb-3">Colors</label>
          <div className="flex gap-2 mb-3">
            <input 
              value={newColor}
              onChange={e => setNewColor(e.target.value)}
              placeholder="Add a color..."
              className="flex-1 p-2 border border-stone-200 rounded text-sm focus:outline-none focus:border-primary"
              onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addColor())}
            />
            <button 
              type="button" 
              onClick={addColor}
              className="bg-stone-100 text-stone-600 px-3 rounded hover:bg-stone-200"
            >
              <Plus size={18} />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.colors?.map(color => (
              <span key={color} className="inline-flex items-center gap-1 bg-stone-100 px-2 py-1 rounded text-xs text-stone-700">
                {color}
                <button type="button" onClick={() => removeColor(color)} className="hover:text-red-500"><X size={12} /></button>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Toggles */}
      <div className="flex flex-wrap gap-6 pt-4 border-t border-stone-100">
        <label className="flex items-center gap-2 cursor-pointer">
          <input 
            type="checkbox" 
            name="inStock" 
            checked={formData.inStock} 
            onChange={handleChange}
            className="w-4 h-4 accent-primary"
          />
          <span className="text-sm font-medium text-stone-700">In Stock</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input 
            type="checkbox" 
            name="isNew" 
            checked={formData.isNew} 
            onChange={handleChange}
            className="w-4 h-4 accent-primary"
          />
          <span className="text-sm font-medium text-stone-700">New Arrival</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input 
            type="checkbox" 
            name="isTrending" 
            checked={formData.isTrending} 
            onChange={handleChange}
            className="w-4 h-4 accent-primary"
          />
          <span className="text-sm font-medium text-stone-700">Trending</span>
        </label>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-4 pt-6">
        <button 
          type="button" 
          onClick={onCancel}
          className="px-6 py-2 border border-stone-200 text-stone-600 rounded hover:bg-stone-50"
          disabled={isLoading}
        >
          Cancel
        </button>
        <button 
          type="submit"
          className="px-8 py-2 bg-dark text-white rounded hover:bg-primary transition-colors flex items-center gap-2"
          disabled={isLoading}
        >
          {isLoading && <Loader size={16} className="animate-spin" />}
          {initialData ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  );
};