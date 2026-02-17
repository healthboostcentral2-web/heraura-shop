import React, { useState } from 'react';
import { useOrders } from '../context/OrderContext';
import { useAuth } from '../hooks/useAuth';
import { Package, ChevronDown, ChevronUp, ShoppingBag, Truck, CheckCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const OrderStatusTimeline = ({ status }: { status: string }) => {
  const steps = [
    { id: 'pending', label: 'Ordered', icon: Clock },
    { id: 'processing', label: 'Packed', icon: Package },
    { id: 'shipped', label: 'Shipped', icon: Truck },
    { id: 'delivered', label: 'Delivered', icon: CheckCircle },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === status);
  // If status is not found (e.g. cancelled), default to 0
  const activeIndex = currentStepIndex === -1 ? 0 : currentStepIndex;

  return (
    <div className="w-full py-4">
      <div className="relative flex items-center justify-between">
        {/* Progress Line Background */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-stone-200 -z-10"></div>
        {/* Active Progress Line */}
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary transition-all duration-500 -z-10"
          style={{ width: `${(activeIndex / (steps.length - 1)) * 100}%` }}
        ></div>

        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = index <= activeIndex;
          const isCompleted = index < activeIndex;

          return (
            <div key={step.id} className="flex flex-col items-center gap-2 bg-white px-2">
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors duration-300 ${
                  isActive 
                    ? 'border-primary bg-primary text-white' 
                    : 'border-stone-300 bg-white text-stone-300'
                }`}
              >
                <Icon size={14} />
              </div>
              <span className={`text-[10px] md:text-xs font-medium uppercase tracking-wider ${isActive ? 'text-primary' : 'text-stone-400'}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Orders = () => {
  const { orders, loading } = useOrders();
  const { user } = useAuth();
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Package size={48} className="text-stone-300" />
        <h2 className="font-serif text-2xl text-dark">Please login to view your orders</h2>
        <Link to="/" className="text-primary hover:underline">Return Home</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen py-10 max-w-4xl mx-auto px-4">
        <h1 className="font-serif text-3xl mb-8">My Orders</h1>
        <div className="space-y-4">
           {[1, 2, 3].map(i => (
             <div key={i} className="bg-white h-48 rounded-lg shadow-sm animate-pulse"></div>
           ))}
        </div>
      </div>
    );
  }

  const toggleOrder = (id: string) => {
    setExpandedOrder(expandedOrder === id ? null : id);
  };

  return (
    <div className="bg-stone-50 min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <h1 className="font-serif text-3xl text-dark mb-8">My Orders</h1>

        {orders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-stone-100">
            <ShoppingBag size={48} className="mx-auto text-stone-300 mb-4" />
            <h3 className="font-serif text-2xl text-stone-600 mb-2">No orders yet</h3>
            <p className="text-stone-500 mb-6">Looks like you haven't made your first purchase yet.</p>
            <Link 
              to="/shop" 
              className="inline-block bg-dark text-white px-8 py-3 rounded hover:bg-primary transition-colors font-medium tracking-wide"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map(order => (
              <div key={order.id} className="bg-white rounded-xl shadow-sm border border-stone-100 overflow-hidden">
                {/* Header */}
                <div 
                  className="p-6 cursor-pointer hover:bg-stone-50 transition-colors"
                  onClick={() => toggleOrder(order.id)}
                >
                   <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                           <span className="font-mono text-sm text-stone-500">#{order.id.slice(0, 8)}</span>
                           <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                             order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                           }`}>
                             {order.status}
                           </span>
                        </div>
                        <p className="text-sm text-stone-500">{new Date(order.date).toLocaleDateString()} at {new Date(order.date).toLocaleTimeString()}</p>
                      </div>
                      <div className="flex items-center justify-between md:justify-end gap-6">
                         <div className="text-right">
                            <p className="text-xs text-stone-500">Total Amount</p>
                            <p className="font-serif text-lg font-medium">₹{order.total.toLocaleString()}</p>
                         </div>
                         {expandedOrder === order.id ? <ChevronUp size={20} className="text-stone-400" /> : <ChevronDown size={20} className="text-stone-400" />}
                      </div>
                   </div>
                </div>

                {/* Expanded Details */}
                {expandedOrder === order.id && (
                  <div className="px-6 pb-6 pt-0 border-t border-stone-100 animate-fade-in-down">
                     {/* Timeline */}
                     <div className="my-8 px-4">
                        <OrderStatusTimeline status={order.status} />
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                        <div>
                           <h4 className="font-medium text-sm text-stone-900 mb-3 uppercase tracking-wider">Items</h4>
                           <div className="space-y-3">
                              {order.items.map(item => (
                                <div key={item.cartId} className="flex gap-3">
                                   <div className="w-12 h-16 bg-stone-100 rounded overflow-hidden flex-shrink-0">
                                      <img src={item.images[0]} alt="" className="w-full h-full object-cover" />
                                   </div>
                                   <div>
                                      <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                                      <p className="text-xs text-stone-500">Qty: {item.quantity} {item.selectedSize && `| Size: ${item.selectedSize}`}</p>
                                      <p className="text-xs text-stone-600 font-medium mt-1">₹{item.price.toLocaleString()}</p>
                                   </div>
                                </div>
                              ))}
                           </div>
                        </div>
                        <div>
                           <h4 className="font-medium text-sm text-stone-900 mb-3 uppercase tracking-wider">Shipping Details</h4>
                           <div className="text-sm text-stone-600 space-y-1">
                              <p className="font-medium text-dark">{order.address.street}</p>
                              <p>{order.address.city}, {order.address.state}</p>
                              <p>{order.address.zip}</p>
                              <p>{order.address.country}</p>
                           </div>
                        </div>
                     </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
