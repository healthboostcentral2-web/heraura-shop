import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Twitter, Mail } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-stone-900 text-stone-400 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-stone-800 pb-12">
        <div className="space-y-6">
          <h2 className="font-display text-3xl text-white">HerAura</h2>
          <p className="text-sm leading-relaxed">
            Redefining elegance for the modern woman. Curated collections that speak to your soul and enhance your natural aura.
          </p>
          <div className="flex gap-4">
            <SocialIcon icon={<Instagram size={20} />} />
            <SocialIcon icon={<Facebook size={20} />} />
            <SocialIcon icon={<Twitter size={20} />} />
          </div>
        </div>

        <div>
          <h3 className="text-white font-serif text-lg mb-6">Shop</h3>
          <ul className="space-y-3 text-sm">
            <li><Link to="/shop?sort=new" className="hover:text-primary transition-colors">New Arrivals</Link></li>
            <li><Link to="/shop?cat=Saree" className="hover:text-primary transition-colors">Sarees</Link></li>
            <li><Link to="/shop?cat=Jewelry" className="hover:text-primary transition-colors">Jewelry</Link></li>
            <li><Link to="/shop" className="hover:text-primary transition-colors">View All</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white font-serif text-lg mb-6">Customer Care</h3>
          <ul className="space-y-3 text-sm">
            <li><Link to="#" className="hover:text-primary transition-colors">Track Order</Link></li>
            <li><Link to="#" className="hover:text-primary transition-colors">Shipping & Returns</Link></li>
            <li><Link to="#" className="hover:text-primary transition-colors">Size Guide</Link></li>
            <li><Link to="#" className="hover:text-primary transition-colors">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white font-serif text-lg mb-6">Contact</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2"><Mail size={16} /> support@heraura.com</li>
            <li>Mumbai, Maharashtra, India</li>
            <li>+91 98765 43210</li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 pt-8 flex flex-col md:flex-row justify-between items-center text-xs">
        <p>&copy; 2024 HerAura. All rights reserved.</p>
        <p>Designed with elegance.</p>
      </div>
    </footer>
  );
};

const SocialIcon = ({ icon }: { icon: React.ReactNode }) => (
  <a href="#" className="w-10 h-10 rounded-full bg-stone-800 flex items-center justify-center hover:bg-primary hover:text-white transition-all">
    {icon}
  </a>
);
