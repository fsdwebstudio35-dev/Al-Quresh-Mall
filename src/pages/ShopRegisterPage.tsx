import React, { useState } from 'react';
import { Store, User, Mail, Phone, MapPin, Tag, Lock, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import { AuthShell } from '../components/AuthShell';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

const SHOP_CATEGORIES = [
  'Fashion & Apparel',
  'Gold & Luxury Jewelry',
  'Home & Living',
  'Electronics & Appliances',
  'Perfumes & Beauty Studio',
  'Grocery & Cash & Carry',
  'Munchers Cafe & Food',
  'Kids & Toys',
  'Lifestyle & Accessories',
];

export const ShopRegisterPage: React.FC = () => {
  const { registerShop } = useAuth();
  const { setCurrentPage, setUserRole, showToast } = useApp();

  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!category) {
      setError('Please select a shop category.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!agreeTerms) {
      setError('Please agree to the Terms & Conditions.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { shop } = await registerShop({
        shopName: shopName.trim(),
        ownerName: ownerName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        category,
        password,
        confirmPassword,
        agreeTerms,
      });
      setUserRole('seller');
      showToast(
        `${shop?.shopName || 'Shop'} application submitted! Pending administrator approval.`,
        'success'
      );
      setCurrentPage('seller-dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(err?.message || 'Unable to register shop.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      badgeIcon={<Store className="w-8 h-8" />}
      title="Shop Register"
      subtitle="Register your shop on AL-QURESH MALL"
      activeNav="register"
    >
      <form onSubmit={handleSubmit} className="space-y-2.5">
        {error && (
          <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 text-center">
            {error}
          </p>
        )}

        <div className="relative">
          <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#111827]/70 pointer-events-none" />
          <input
            type="text"
            placeholder="Shop Name"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] text-[#111827] placeholder-gray-500 pl-9 pr-3 py-2 rounded-xl text-xs font-medium outline-none"
            required
          />
        </div>

        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#111827]/70 pointer-events-none" />
          <input
            type="text"
            placeholder="Owner Name"
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] text-[#111827] placeholder-gray-500 pl-9 pr-3 py-2 rounded-xl text-xs font-medium outline-none"
            required
          />
        </div>

        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#111827]/70 pointer-events-none" />
          <input
            type="email"
            placeholder="Shop Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] text-[#111827] placeholder-gray-500 pl-9 pr-3 py-2 rounded-xl text-xs font-medium outline-none"
            required
          />
        </div>

        <div className="relative">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#111827]/70 pointer-events-none" />
          <input
            type="tel"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] text-[#111827] placeholder-gray-500 pl-9 pr-3 py-2 rounded-xl text-xs font-medium outline-none"
            required
          />
        </div>

        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#111827]/70 pointer-events-none" />
          <input
            type="text"
            placeholder="Shop Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] text-[#111827] placeholder-gray-500 pl-9 pr-3 py-2 rounded-xl text-xs font-medium outline-none"
            required
          />
        </div>

        <div className="relative">
          <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#111827]/70 pointer-events-none" />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] text-[#111827] pl-9 pr-3 py-2 rounded-xl text-xs font-medium outline-none"
            required
          >
            <option value="">Shop Category</option>
            {SHOP_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#111827]/70 pointer-events-none" />
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Password (min. 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] text-[#111827] placeholder-gray-500 pl-9 pr-9 py-2 rounded-xl text-xs font-medium outline-none"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600"
          >
            {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#111827]/70 pointer-events-none" />
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] text-[#111827] placeholder-gray-500 pl-9 pr-3 py-2 rounded-xl text-xs font-medium outline-none"
            required
          />
        </div>

        <label className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer select-none pt-0.5">
          <input
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded border-gray-300 accent-[#13802B]"
            required
          />
          <span>I agree to the Terms &amp; Conditions</span>
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 bg-gradient-to-b from-[#1D9936] to-[#0C651F] hover:from-[#18862E] hover:to-[#0A5319] text-white font-black text-sm rounded-xl shadow-[0_8px_20px_rgba(12,101,31,0.28)] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
          <span>Register Shop</span>
        </button>

        <p className="text-center text-xs text-gray-700 font-medium pt-0.5">
          Already have a shop?{' '}
          <button
            type="button"
            onClick={() => {
              setCurrentPage('shopkeeper-login');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-[#13802B] font-black hover:underline"
          >
            Login Now &rarr;
          </button>
        </p>
      </form>
    </AuthShell>
  );
};
