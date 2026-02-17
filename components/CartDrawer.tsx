import React from 'react';
import { X, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';

export const CartDrawer = () => {
  const { isCartOpen, toggleCart, cart, updateCartQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckout = () => {
    toggleCart();
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity" onClick={toggleCart}></div>
      
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="p-6 border-b border-stone-100 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-3">
            <ShoppingBag size={20} className="text-primary" />
            <h2 className="font-serif text-xl text-dark">Your Bag ({cart.length})</h2>
          </div>
          <button onClick={toggleCart} className="text-stone-400 hover:text-dark transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
              <ShoppingBag size={48} className="text-stone-300" />
              <p className="text-stone-500">Your bag is empty.</p>
              <button onClick={toggleCart} className="text-primary hover:underline underline-offset-4">Continue Shopping</button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.cartId} className="flex gap-4 group">
                <div className="w-24 h-32 flex-shrink-0 bg-stone-100 rounded-md overflow-hidden">
                  <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-stone-800 line-clamp-1">{item.name}</h3>
                    <p className="text-xs text-stone-500 mt-1">
                      {item.selectedSize && `Size: ${item.selectedSize}`} 
                      {item.selectedSize && item.selectedColor && ' | '} 
                      {item.selectedColor && `Color: ${item.selectedColor}`}
                    </p>
                    <p className="text-sm font-medium text-dark mt-2">₹{item.price.toLocaleString()}</p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-stone-200 rounded">
                      <button 
                        onClick={() => updateCartQuantity(item.cartId, item.quantity - 1)}
                        className="p-1 hover:bg-stone-50 text-stone-500"
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-2 text-sm text-stone-700 font-medium w-8 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateCartQuantity(item.cartId, item.quantity + 1)}
                        className="p-1 hover:bg-stone-50 text-stone-500"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.cartId)}
                      className="text-xs text-stone-400 hover:text-red-500 underline decoration-stone-300 hover:decoration-red-200"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 bg-stone-50 border-t border-stone-100">
            <div className="flex justify-between items-center mb-4 text-stone-600">
              <span>Subtotal</span>
              <span className="font-serif text-lg text-dark font-medium">₹{subtotal.toLocaleString()}</span>
            </div>
            <p className="text-xs text-stone-500 mb-6 text-center">Shipping and taxes calculated at checkout.</p>
            <button 
              onClick={handleCheckout}
              className="w-full bg-dark text-white py-4 font-medium tracking-wider hover:bg-primary transition-colors flex items-center justify-center gap-2 group"
            >
              CHECKOUT <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
