import React, { useState } from 'react';
import { Store, Mail, Lock, Eye, EyeOff, LogIn, Loader2 } from 'lucide-react';
import { AuthShell } from '../components/AuthShell';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export const ShopkeeperLoginPage: React.FC = () => {
  const { loginShopkeeper } = useAuth();
  const { setCurrentPage, setUserRole, showToast } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const { user, shop } = await loginShopkeeper(email.trim(), password);
      setUserRole('seller');
      showToast(
        shop ? `Signed in to ${shop.shopName} (${shop.status}).` : `Welcome back, ${user.fullName}!`,
        'success'
      );
      setCurrentPage('seller-dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(err?.message || 'Invalid shopkeeper credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      badgeIcon={<Store className="w-8 h-8" />}
      title="Shopkeeper Login"
      subtitle="Login to your shop account"
      activeNav="login"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 text-center">
            {error}
          </p>
        )}

        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#111827]/70 pointer-events-none" />
          <input
            type="email"
            autoComplete="email"
            placeholder="Shop Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] focus:ring-2 focus:ring-[#13802B]/15 text-[#111827] placeholder-gray-500 pl-10 pr-4 py-3 rounded-xl text-sm font-medium outline-none"
            required
          />
        </div>

        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#111827]/70 pointer-events-none" />
          <input
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] focus:ring-2 focus:ring-[#13802B]/15 text-[#111827] placeholder-gray-500 pl-10 pr-11 py-3 rounded-xl text-sm font-medium outline-none"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-[#13802B]"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 bg-gradient-to-b from-[#1D9936] to-[#0C651F] hover:from-[#18862E] hover:to-[#0A5319] text-white font-black text-sm rounded-xl shadow-[0_8px_20px_rgba(12,101,31,0.28)] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
          <span>Shop Login</span>
        </button>

        <div className="text-center space-y-1.5 pt-1 text-xs">
          <button
            type="button"
            onClick={() => {
              setCurrentPage('forgot-password');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-semibold text-[#111827] hover:text-[#13802B] hover:underline"
          >
            Forgot Password?
          </button>
          <p className="text-gray-600">
            Want to open a store?{' '}
            <button
              type="button"
              onClick={() => {
                setCurrentPage('shop-register');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-[#13802B] font-black hover:underline"
            >
              Shop Register &rarr;
            </button>
          </p>
        </div>
      </form>
    </AuthShell>
  );
};
