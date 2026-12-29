import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Crown, Send, ShieldCheck, Truck, Headphones, RefreshCw, MapPin, Phone, Mail } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setCurrentPage, showToast, openTrackOrderModal, openCartDrawer } = useApp();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      showToast('Thank you for subscribing to Al-Quresh Mall updates!', 'success');
      setNewsletterEmail('');
    }
  };

  const logoUrl = '/assets/aistudio/auth_logo_emblem.png';

  return (
    <footer className="bg-[#0A2A16] text-white border-t border-emerald-900/60">
      {/* Perks Banner */}
      <div className="bg-[#0D381E] border-b border-emerald-800/40 py-6 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FFD500]/10 text-[#FFD500] rounded-xl flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs text-white">Express Delivery</h4>
              <p className="text-[11px] text-emerald-200/80">Free shipping on orders above Rs. 3000</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#0F6832]/30 text-[#FFD500] rounded-xl flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs text-white">100% Authentic Products</h4>
              <p className="text-[11px] text-emerald-200/80">Verified brands & quality guaranteed</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FFD500]/10 text-[#FFD500] rounded-xl flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs text-white">24/7 Customer Care</h4>
              <p className="text-[11px] text-emerald-200/80">Live WhatsApp and phone support</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#0F6832]/30 text-[#FFD500] rounded-xl flex items-center justify-center shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs text-white">Easy Returns & Exchanges</h4>
              <p className="text-[11px] text-emerald-200/80">7-day doorstep return policy</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Brand Column */}
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <img
              src={logoUrl}
              alt="Al-Quresh Mall Logo"
              className="w-10 h-10 rounded-xl object-cover shadow-sm border border-emerald-700"
            />
            <div>
              <h3 className="font-black text-base text-white tracking-tight">
                AL-QURESH <span className="text-[#FFD500]">MALL</span>
              </h3>
              <p className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider">Under One Roof!</p>
            </div>
          </div>
          <p className="text-xs text-emerald-100/70 leading-relaxed">
            A complete shopping destination bringing together Munchers Cafe, Al-Quresh Cash & Carry, fashion apparel, toys, and electronics.
          </p>
          <div className="pt-1 space-y-1 text-xs text-emerald-200/90 font-medium">
            <p className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#FFD500]" />
              <span>Faisalabad (FSD), Pakistan</span>
            </p>
            <p className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#FFD500]" />
              <span>+92 300 1234567</span>
            </p>
            <p className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#FFD500]" />
              <span>info@alqureshmall.com</span>
            </p>
          </div>
        </div>

        {/* Categories Navigation */}
        <div>
          <h4 className="font-bold text-xs text-[#FFD500] uppercase tracking-wider mb-3">Popular Categories</h4>
          <ul className="space-y-2 text-xs text-emerald-100/80 font-medium">
            <li><button onClick={() => { setCurrentPage('categories'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">☕ Munchers Cafe</button></li>
            <li><button onClick={() => { setCurrentPage('categories'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">🧸 Toys & Kids</button></li>
            <li><button onClick={() => { setCurrentPage('categories'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">👔 Trendy Clothes & Hoodies</button></li>
            <li><button onClick={() => { setCurrentPage('categories'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">👟 Fashion & Footwear</button></li>
            <li><button onClick={() => { setCurrentPage('categories'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">📱 Electronics & Smart Watches</button></li>
            <li><button onClick={() => { setCurrentPage('categories'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">🛋️ Home & Living</button></li>
          </ul>
        </div>

        {/* Quick Links & Policies */}
        <div>
          <h4 className="font-bold text-xs text-[#FFD500] uppercase tracking-wider mb-3">Information</h4>
          <ul className="space-y-2 text-xs text-emerald-100/80 font-medium">
            <li><button onClick={() => { setCurrentPage('about'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">About Al-Quresh Mall</button></li>
            <li><button onClick={() => { setCurrentPage('stores'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">Mall Stores Directory</button></li>
            <li><button onClick={() => { setCurrentPage('faq'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">Frequently Asked Questions</button></li>
            <li><button onClick={() => { setCurrentPage('shipping'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">Shipping & Delivery Info</button></li>
            <li><button onClick={() => { setCurrentPage('returns'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">Return & Refund Policy</button></li>
            <li><button type="button" onClick={() => openTrackOrderModal()} className="hover:text-[#FFD500] text-[#FFD500] font-bold transition-colors cursor-pointer">Track Your Order</button></li>
            <li><button type="button" onClick={() => openCartDrawer('orders')} className="hover:text-white transition-colors cursor-pointer">My Orders &amp; Receipts</button></li>
            <li><button onClick={() => { setCurrentPage('contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">Contact Us</button></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h4 className="font-bold text-xs text-[#FFD500] uppercase tracking-wider mb-3">Stay Updated</h4>
          <p className="text-xs text-emerald-100/70 mb-3">
            Subscribe to get flash sale notifications, cafe deals, and exclusive mall discounts.
          </p>
          <form onSubmit={handleNewsletterSubmit} className="flex flex-col gap-2">
            <input
              type="email"
              placeholder="Enter your email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="bg-[#0D381E] border border-emerald-700/60 text-white placeholder-emerald-300/50 px-3.5 py-2 rounded-xl text-xs focus:outline-none focus:border-[#FFD500]"
              required
            />
            <button
              type="submit"
              className="flex items-center justify-center gap-1.5 bg-[#FFD500] hover:bg-[#ffc800] text-black font-extrabold py-2 px-4 rounded-xl text-xs transition-all shadow"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Subscribe</span>
            </button>
          </form>
        </div>

      </div>

      {/* Bottom Bar */}
      <div className="bg-[#071D0F] py-4 px-4 border-t border-emerald-950 text-center text-xs text-emerald-300/60">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>&copy; {new Date().getFullYear()} AL-QURESH MALL. All rights reserved.</p>
          <div className="flex items-center gap-4 text-[11px]">
            <span>Fast Delivery</span>
            <span>•</span>
            <span>Secure Shopping</span>
            <span>•</span>
            <span className="text-[#FFD500] font-semibold">Under One Roof!</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
