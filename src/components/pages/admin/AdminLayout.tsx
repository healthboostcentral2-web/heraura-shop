import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Users, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const AdminLink = ({ to, children, end }: { to: string; children?: React.ReactNode; end?: boolean }) => (
  <NavLink 
    to={to}
    end={end}
    className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded transition-colors ${isActive ? 'bg-primary text-white font-medium' : 'hover:bg-stone-800'}`}
  >
    {children}
  </NavLink>
);

export const AdminLayout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="flex h-screen bg-stone-50">
      {/* Sidebar */}
      <aside className="w-64 bg-dark text-stone-300 flex flex-col">
         <div className="h-20 flex items-center justify-center border-b border-stone-700">
            <h1 className="font-display text-2xl text-white">HerAura Admin</h1>
         </div>
         <nav className="flex-1 p-4 space-y-2">
            <AdminLink to="/admin" end><LayoutDashboard size={20} /> Dashboard</AdminLink>
            <AdminLink to="/admin/products"><Package size={20} /> Products</AdminLink>
            <AdminLink to="/admin/orders"><ShoppingCart size={20} /> Orders</AdminLink>
            <AdminLink to="/admin/users"><Users size={20} /> Users</AdminLink>
         </nav>
         <div className="p-4 border-t border-stone-700">
            <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 w-full hover:bg-stone-800 rounded text-red-400 transition-colors">
               <LogOut size={20} /> Logout
            </button>
         </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
         <Outlet />
      </main>
    </div>
  );
};