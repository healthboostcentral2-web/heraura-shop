import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, User, Search, Menu, X, LogOut, LayoutDashboard, Package } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../hooks/useAuth';

const NavLink = ({ to, children, active }: { to: string; children?: React.ReactNode; active: boolean }) => (
  <Link 
    to={to} 
    className={`text-sm tracking-wide transition-colors duration-300 relative group ${active ? 'text-primary font-medium' : 'text-stone-600 hover:text-primary'}`}
  >
    {children}
    <span className={`absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full ${active ? 'w-full' : ''}`}></span>
  </Link>
);

const MobileLink = ({ to, children, onClick }: { to: string; children?: React.ReactNode; onClick: () => void }) => (
  <Link to={to} onClick={onClick} className="text-base font-medium text-stone-700 hover:text-primary block">
    {children}
  </Link>
);

export const Navbar = () => {
  const { cart, toggleCart } = useCart();
  const { user, openModal, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin';

  return (
    <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-stone-100 transition-all duration-300">
      {/* Top Banner */}
      <div className="bg-secondary text-dark text-xs text-center py-2 font-medium tracking-wide">
        FREE SHIPPING ON ALL ORDERS OVER ₹2999 | EASY RETURNS
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Mobile Menu Button */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-stone-600 hover:text-primary transition-colors"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Logo */}
          <Link to="/" className="flex-shrink-0 flex items-center justify-center md:justify-start flex-1 md:flex-none">
            <h1 className="font-display text-3xl text-dark tracking-wider">HerAura</h1>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8 items-center justify-center flex-1">
            <NavLink to="/" active={location.pathname === "/"}>Home</NavLink>
            <NavLink to="/shop" active={location.pathname === "/shop"}>Shop</NavLink>
            <NavLink to="/shop?sort=new" active={location.search.includes('new')}>New Arrivals</NavLink>
            <NavLink to="/shop?cat=Saree" active={location.search.includes('Saree')}>Sarees</NavLink>
            {isAdmin && <NavLink to="/admin" active={location.pathname.includes('admin')}>Admin Panel</NavLink>}
          </div>

          {/* Icons */}
          <div className="flex items-center space-x-4 sm:space-x-6 text-stone-600">
            <Link to="/shop" className="hover:text-primary transition-colors">
              <Search size={22} strokeWidth={1.5} />
            </Link>
            
            {/* User Profile / Login */}
            <div className="relative hidden sm:block">
              {user ? (
                <button 
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="hover:text-primary transition-colors flex items-center gap-1"
                >
                   <User size={22} strokeWidth={1.5} />
                </button>
              ) : (
                <button onClick={openModal} className="hover:text-primary transition-colors">
                   <User size={22} strokeWidth={1.5} />
                </button>
              )}

              {/* Profile Dropdown */}
              {isProfileOpen && user && (
                <div 
                  className="absolute top-full right-0 mt-2 w-52 bg-white rounded-lg shadow-xl border border-stone-100 py-2 animate-fade-in-up"
                  onMouseLeave={() => setIsProfileOpen(false)}
                >
                   <div className="px-4 py-3 border-b border-stone-100">
                     <p className="text-sm font-medium text-dark">{user.name}</p>
                     <p className="text-xs text-stone-500 truncate">{user.email}</p>
                   </div>
                   {isAdmin && (
                     <Link to="/admin" className="block px-4 py-2 text-sm text-stone-600 hover:bg-stone-50 hover:text-primary flex items-center gap-2">
                       <LayoutDashboard size={16} /> Admin Panel
                     </Link>
                   )}
                   <Link to="/wishlist" className="block px-4 py-2 text-sm text-stone-600 hover:bg-stone-50 hover:text-primary flex items-center gap-2">
                      <Heart size={16} /> Wishlist
                   </Link>
                   <Link to="/orders" className="block px-4 py-2 text-sm text-stone-600 hover:bg-stone-50 hover:text-primary flex items-center gap-2">
                      <Package size={16} /> My Orders
                   </Link>
                   <button 
                     onClick={() => { logout(); setIsProfileOpen(false); }}
                     className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2"
                   >
                     <LogOut size={16} /> Logout
                   </button>
                </div>
              )}
            </div>

            <Link to="/wishlist" className="hover:text-primary transition-colors relative">
              <Heart size={22} strokeWidth={1.5} />
              {user?.wishlist?.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {user.wishlist.length}
                </span>
              )}
            </Link>

            <button onClick={toggleCart} className="hover:text-primary transition-colors relative">
              <ShoppingBag size={22} strokeWidth={1.5} />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-white border-b border-stone-100 shadow-lg py-4 px-6 flex flex-col space-y-4 animate-fade-in-down">
          <MobileLink to="/" onClick={() => setIsMobileMenuOpen(false)}>Home</MobileLink>
          <MobileLink to="/shop" onClick={() => setIsMobileMenuOpen(false)}>Shop All</MobileLink>
          <MobileLink to="/shop?sort=new" onClick={() => setIsMobileMenuOpen(false)}>New Arrivals</MobileLink>
          <MobileLink to="/shop?cat=Saree" onClick={() => setIsMobileMenuOpen(false)}>Sarees</MobileLink>
          {isAdmin && <MobileLink to="/admin" onClick={() => setIsMobileMenuOpen(false)}>Admin Dashboard</MobileLink>}
          <div className="pt-4 border-t border-stone-100">
             {user ? (
               <div className="space-y-3">
                 <div className="flex items-center space-x-2 text-stone-500 font-medium">
                   <User size={16} /> <span>{user.name}</span>
                 </div>
                 <Link to="/wishlist" className="flex items-center space-x-2 text-stone-500 font-medium" onClick={() => setIsMobileMenuOpen(false)}>
                   <Heart size={16} /> <span>Wishlist</span>
                 </Link>
                 <Link to="/orders" className="flex items-center space-x-2 text-stone-500 font-medium" onClick={() => setIsMobileMenuOpen(false)}>
                   <Package size={16} /> <span>My Orders</span>
                 </Link>
                 <button onClick={logout} className="text-red-500 text-sm">Logout</button>
               </div>
             ) : (
               <button onClick={() => { openModal(); setIsMobileMenuOpen(false); }} className="text-dark font-medium hover:text-primary">
                 Login / Register
               </button>
             )}
          </div>
        </div>
      )}
    </nav>
  );
};