import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Loader } from 'lucide-react';
import { Address } from '../types';

export const Checkout = () => {
  const { cart, clearCart } = useCart();
  const { placeOrder } = useOrders();
  const { user, openModal } = useAuth();
  const navigate = useNavigate();
  
  const [step, setStep] = useState(1);
  const [address, setAddress] = useState<Address>({ 
    fullName: '', 
    street: '', 
    city: '', 
    state: '', 
    zip: '', 
    country: 'India' 
  });
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setAddress(prev => ({ ...prev, fullName: user.name }));
    }
  }, [user]);

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal > 2999 ? 0 : 150;
  const total = subtotal + shipping;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const id = await placeOrder(address, cart, total);
      if (id) {
        setOrderId(id);
        clearCart(); 
        setStep(3); 
      } else {
        alert("Failed to place order. Please try again.");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0 && step !== 3) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <h2 className="font-serif text-2xl">Your cart is empty</h2>
        <button onClick={() => navigate('/shop')} className="text-primary hover:underline">Continue Shopping</button>
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center animate-fade-in-up">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle size={40} className="text-green-600" />
        </div>
        <h1 className="font-serif text-4xl text-dark mb-4">Order Confirmed!</h1>
        <p className="text-stone-600 mb-2">Thank you for shopping with HerAura.</p>
        <p className="text-stone-500 mb-8">Order ID: #{orderId}</p>
        <div className="flex gap-4">
           {user && (
             <button 
               onClick={() => navigate('/orders')} 
               className="border border-dark text-dark px-8 py-3 rounded hover:bg-stone-50 transition-colors"
             >
               View My Orders
             </button>
           )}
           <button 
             onClick={() => navigate('/')} 
             className="bg-dark text-white px-8 py-3 rounded hover:bg-primary transition-colors"
           >
             Return Home
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-stone-50 min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* Left Col: Form */}
        <div>
           <div className="bg-white p-8 rounded-xl shadow-sm">
             <div className="flex justify-between items-center mb-6">
                <h2 className="font-serif text-2xl">Shipping Address</h2>
                {!user && (
                  <button onClick={openModal} className="text-sm text-primary underline">
                    Login for faster checkout
                  </button>
                )}
             </div>
             <form onSubmit={handleSubmit} className="space-y-4">
               <div>
                 <label className="block text-sm text-stone-600 mb-1">Full Name</label>
                 <input 
                   type="text" 
                   className="w-full border border-stone-200 p-3 rounded focus:outline-none focus:border-primary" 
                   required 
                   value={address.fullName} 
                   onChange={e => setAddress({...address, fullName: e.target.value})} 
                  />
               </div>
               <div>
                 <label className="block text-sm text-stone-600 mb-1">Street Address</label>
                 <input type="text" className="w-full border border-stone-200 p-3 rounded focus:outline-none focus:border-primary" required 
                   value={address.street} onChange={e => setAddress({...address, street: e.target.value})} />
               </div>
               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-sm text-stone-600 mb-1">City</label>
                   <input type="text" className="w-full border border-stone-200 p-3 rounded focus:outline-none focus:border-primary" required 
                     value={address.city} onChange={e => setAddress({...address, city: e.target.value})} />
                 </div>
                 <div>
                   <label className="block text-sm text-stone-600 mb-1">State</label>
                   <input type="text" className="w-full border border-stone-200 p-3 rounded focus:outline-none focus:border-primary" required 
                     value={address.state} onChange={e => setAddress({...address, state: e.target.value})} />
                 </div>
               </div>
               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-sm text-stone-600 mb-1">ZIP Code</label>
                   <input type="text" className="w-full border border-stone-200 p-3 rounded focus:outline-none focus:border-primary" required 
                     value={address.zip} onChange={e => setAddress({...address, zip: e.target.value})} />
                 </div>
                 <div>
                   <label className="block text-sm text-stone-600 mb-1">Country</label>
                   <input type="text" className="w-full border border-stone-200 p-3 rounded focus:outline-none focus:border-primary" readOnly value="India" />
                 </div>
               </div>

               <div className="pt-6">
                 <h2 className="font-serif text-2xl mb-4">Payment Method</h2>
                 <div className="p-4 border border-primary/30 bg-primary/5 rounded flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-primary"></div>
                    <span className="font-medium text-dark">Cash on Delivery</span>
                 </div>
                 <p className="text-xs text-stone-500 mt-2">Currently we only support Cash on Delivery for new customers.</p>
               </div>

               <button 
                 type="submit" 
                 disabled={loading}
                 className="w-full mt-8 bg-dark text-white py-4 font-bold tracking-wider hover:bg-primary transition-colors disabled:bg-stone-400 flex justify-center items-center gap-2"
               >
                 {loading ? <><Loader className="animate-spin" size={20} /> PROCESSING...</> : `PLACE ORDER • ₹${total.toLocaleString()}`}
               </button>
             </form>
           </div>
        </div>

        {/* Right Col: Summary */}
        <div>
           <div className="bg-white p-8 rounded-xl shadow-sm sticky top-24">
              <h2 className="font-serif text-2xl mb-6">Order Summary</h2>
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                {cart.map(item => (
                  <div key={item.cartId} className="flex gap-4 items-center">
                    <div className="w-16 h-20 bg-stone-100 rounded overflow-hidden">
                       <img src={item.images[0]} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                       <h4 className="font-medium line-clamp-1">{item.name}</h4>
                       <p className="text-sm text-stone-500">{item.selectedSize ? `Size: ${item.selectedSize}` : ''} x {item.quantity}</p>
                    </div>
                    <div className="font-medium">₹{(item.price * item.quantity).toLocaleString()}</div>
                  </div>
                ))}
              </div>
              
              <div className="border-t border-stone-100 mt-6 pt-4 space-y-2 text-stone-600">
                 <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toLocaleString()}</span>
                 </div>
                 <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
                 </div>
                 <div className="flex justify-between font-bold text-dark text-lg pt-2 border-t border-stone-100 mt-2">
                    <span>Total</span>
                    <span>₹{total.toLocaleString()}</span>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
