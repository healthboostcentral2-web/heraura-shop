import React from 'react';
import { useOrders } from '../../context/OrderContext';
import { useProducts } from '../../context/ProductContext';
import { useUser } from '../../context/UserContext';
import { DollarSign, ShoppingBag, Users, TrendingUp } from 'lucide-react';

export const AdminDashboard = () => {
  const { orders } = useOrders();
  const { products } = useProducts();
  const { user } = useUser();

  // Safety fallback for arrays
  const safeOrders = orders || [];
  const safeProducts = products || [];

  const totalSales = safeOrders.reduce((sum, order) => sum + order.total, 0);
  const totalOrders = safeOrders.length;
  // Mock users count + admin
  const totalUsers = 12 + (user ? 1 : 0); 

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-serif text-dark">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Revenue" value={`₹${totalSales.toLocaleString()}`} icon={<DollarSign size={24} />} color="bg-emerald-100 text-emerald-600" />
        <StatCard title="Total Orders" value={totalOrders} icon={<ShoppingBag size={24} />} color="bg-blue-100 text-blue-600" />
        <StatCard title="Active Products" value={safeProducts.length} icon={<TrendingUp size={24} />} color="bg-purple-100 text-purple-600" />
        <StatCard title="Total Users" value={totalUsers} icon={<Users size={24} />} color="bg-orange-100 text-orange-600" />
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-100">
        <h2 className="text-xl font-serif mb-4">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-stone-50 text-stone-600 uppercase text-xs">
              <tr>
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Status</th>
                <th className="p-4">Total</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {safeOrders.length === 0 ? (
                <tr><td colSpan={5} className="p-4 text-center text-stone-400">No orders yet</td></tr>
              ) : (
                safeOrders.slice(0, 5).map(order => (
                  <tr key={order.id} className="hover:bg-stone-50">
                    <td className="p-4 text-sm font-mono text-stone-500">#{order.id.slice(-6)}</td>
                    <td className="p-4 font-medium">{order.address.street} (Guest)</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4">₹{order.total.toLocaleString()}</td>
                    <td className="p-4 text-sm text-stone-500">{new Date(order.date).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-100 flex items-center gap-4">
     <div className={`p-4 rounded-full ${color}`}>{icon}</div>
     <div>
       <p className="text-stone-500 text-sm font-medium uppercase tracking-wide">{title}</p>
       <h3 className="text-2xl font-bold text-dark mt-1">{value}</h3>
     </div>
  </div>
);
