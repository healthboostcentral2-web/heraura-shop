import React, { useState, useEffect } from 'react';
import { getAllOrders, updateOrder } from '../../lib/firebase/db';
import { Order } from '../../types';
import { Search, Filter, Eye, Truck, Check, X, Calendar, User, ShoppingBag } from 'lucide-react';

export const AdminOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal State
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [newStatus, setNewStatus] = useState<Order['status']>('pending');
  const [trackingId, setTrackingId] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await getAllOrders();
      setOrders(data);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrder = async () => {
    if (!selectedOrder) return;
    setUpdateLoading(true);
    try {
      await updateOrder(selectedOrder.id, {
        status: newStatus,
        trackingId: trackingId
      });
      // Refresh local data
      setOrders(prev => prev.map(o => o.id === selectedOrder.id ? { ...o, status: newStatus, trackingId } : o));
      setSelectedOrder(null);
    } catch (error) {
      console.error("Failed to update order:", error);
      alert("Failed to update order");
    } finally {
      setUpdateLoading(false);
    }
  };

  const openModal = (order: Order) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setTrackingId(order.trackingId || '');
  };

  const filteredOrders = orders.filter(order => {
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      order.id.toLowerCase().includes(searchLower) ||
      order.address.fullName.toLowerCase().includes(searchLower) ||
      order.address.city.toLowerCase().includes(searchLower);
    
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'delivered': return 'bg-green-100 text-green-700 border-green-200';
      case 'shipped': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'processing': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-amber-100 text-amber-700 border-amber-200';
    }
  };

  if (loading) return <div className="p-8 text-center text-stone-500">Loading orders...</div>;

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <h1 className="text-3xl font-serif text-dark">Order Management</h1>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-lg shadow-sm border border-stone-100">
        <div className="flex-1 relative">
           <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
           <input 
             placeholder="Search by Order ID, Customer Name or City..." 
             className="w-full pl-10 pr-4 py-2 border border-stone-200 rounded focus:outline-none focus:border-primary"
             value={searchQuery}
             onChange={e => setSearchQuery(e.target.value)}
           />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0">
          {['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-full text-sm font-medium capitalize whitespace-nowrap transition-colors ${
                filterStatus === status 
                  ? 'bg-dark text-white' 
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg shadow-sm border border-stone-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-stone-50 text-stone-600 uppercase text-xs">
              <tr>
                <th className="p-4 font-semibold">Order ID</th>
                <th className="p-4 font-semibold">Date</th>
                <th className="p-4 font-semibold">Customer</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Total</th>
                <th className="p-4 font-semibold">Items</th>
                <th className="p-4 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredOrders.length === 0 ? (
                <tr><td colSpan={7} className="p-8 text-center text-stone-500">No orders found.</td></tr>
              ) : (
                filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-stone-50 transition-colors">
                    <td className="p-4 font-mono text-xs text-stone-500">#{order.id.slice(0, 8)}...</td>
                    <td className="p-4 text-sm text-stone-500">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} />
                        {new Date(order.date).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-dark text-sm">{order.address.fullName}</span>
                        <span className="text-xs text-stone-400">{order.address.city}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 font-medium text-sm">₹{order.total.toLocaleString()}</td>
                    <td className="p-4 text-sm text-stone-500">{order.items.reduce((acc, item) => acc + item.quantity, 0)} items</td>
                    <td className="p-4">
                      <button 
                        onClick={() => openModal(order)}
                        className="p-2 hover:bg-stone-200 rounded-full text-stone-600 transition-colors"
                        title="View & Edit"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedOrder(null)}></div>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto relative z-10 animate-fade-in-up">
            
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-stone-100 p-6 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-serif text-dark flex items-center gap-2">
                  Order #{selectedOrder.id}
                  <span className={`ml-2 px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${getStatusColor(selectedOrder.status)}`}>
                    {selectedOrder.status}
                  </span>
                </h2>
                <p className="text-xs text-stone-500 mt-1">Placed on {new Date(selectedOrder.date).toLocaleString()}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-stone-400 hover:text-dark"><X /></button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Order Items */}
              <div>
                <h3 className="font-medium text-stone-900 mb-4 flex items-center gap-2"><ShoppingBag size={18} /> Order Items</h3>
                <div className="space-y-4 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                  {selectedOrder.items.map(item => (
                    <div key={item.cartId} className="flex gap-3 bg-stone-50 p-2 rounded-lg">
                       <div className="w-12 h-16 bg-white rounded overflow-hidden flex-shrink-0 border border-stone-100">
                          <img src={item.images[0]} alt="" className="w-full h-full object-cover" />
                       </div>
                       <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item.name}</p>
                          <p className="text-xs text-stone-500">Qty: {item.quantity} {item.selectedSize && `| Size: ${item.selectedSize}`}</p>
                          <p className="text-xs font-medium mt-1">₹{item.price.toLocaleString()}</p>
                       </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-stone-100 flex justify-between font-bold text-dark">
                  <span>Total Amount</span>
                  <span>₹{selectedOrder.total.toLocaleString()}</span>
                </div>
              </div>

              {/* Customer & Tracking */}
              <div className="space-y-6">
                 
                 <div>
                   <h3 className="font-medium text-stone-900 mb-3 flex items-center gap-2"><User size={18} /> Shipping Details</h3>
                   <div className="bg-stone-50 p-4 rounded-lg text-sm text-stone-600 space-y-1 border border-stone-100">
                     <p className="font-bold text-dark">{selectedOrder.address.fullName}</p>
                     <p>{selectedOrder.address.street}</p>
                     <p>{selectedOrder.address.city}, {selectedOrder.address.state}</p>
                     <p>{selectedOrder.address.zip}</p>
                     <p>{selectedOrder.address.country}</p>
                   </div>
                 </div>

                 <div>
                   <h3 className="font-medium text-stone-900 mb-3 flex items-center gap-2"><Truck size={18} /> Update Status</h3>
                   <div className="space-y-4">
                     <div>
                       <label className="block text-xs font-medium text-stone-500 mb-1">Order Status</label>
                       <select 
                         value={newStatus} 
                         onChange={(e) => setNewStatus(e.target.value as any)}
                         className="w-full p-2 border border-stone-200 rounded-lg focus:outline-none focus:border-primary bg-white text-sm"
                       >
                         <option value="pending">Pending</option>
                         <option value="processing">Processing</option>
                         <option value="shipped">Shipped</option>
                         <option value="delivered">Delivered</option>
                         <option value="cancelled">Cancelled</option>
                       </select>
                     </div>
                     
                     <div>
                       <label className="block text-xs font-medium text-stone-500 mb-1">Tracking ID / Notes</label>
                       <input 
                         type="text" 
                         value={trackingId}
                         onChange={(e) => setTrackingId(e.target.value)}
                         placeholder="e.g. AWB123456789"
                         className="w-full p-2 border border-stone-200 rounded-lg focus:outline-none focus:border-primary text-sm"
                       />
                     </div>
                   </div>
                 </div>

              </div>
            </div>

            <div className="p-6 bg-stone-50 border-t border-stone-100 flex justify-end gap-3">
              <button 
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 text-stone-600 hover:bg-stone-200 rounded-lg transition-colors text-sm font-medium"
                disabled={updateLoading}
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdateOrder}
                className="px-6 py-2 bg-dark text-white rounded-lg hover:bg-primary transition-colors text-sm font-medium flex items-center gap-2"
                disabled={updateLoading}
              >
                {updateLoading ? 'Updating...' : <><Check size={16} /> Update Order</>}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};