import React, { useState } from 'react';
import { Crown, Mail, Lock, Eye, EyeOff, LogIn, Loader2 } from 'lucide-react';
import { AuthShell } from '../components/AuthShell';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export const AdminLoginPage: React.FC = () => {
  const { loginAdmin, adminSetupRequired } = useAuth();
  const { setCurrentPage, setUserRole, showToast } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your admin email address and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { setupCompleted } = await loginAdmin(email.trim(), password);
      setUserRole('admin');
      showToast(
        setupCompleted
          ? 'Administrator account configured and signed in!'
          : 'Welcome back, Administrator!',
        'success'
      );
      setCurrentPage('admin-dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(err?.message || 'Invalid administrator credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      badgeIcon={<Crown className="w-8 h-8 fill-current" />}
      title="Admin Login"
      subtitle="Access your admin panel"
      activeNav="none"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {adminSetupRequired && (
          <p className="text-[11px] font-semibold text-[#0E6421] bg-[#EAF7EE] border border-[#13802B]/25 rounded-xl px-3.5 py-2 text-center">
            First-time setup: enter your admin email and choose a password (8+ characters).
          </p>
        )}

        {error && (
          <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 text-center">
            {error}
          </p>
        )}

        {/* 1. Admin Email Address */}
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#111827]/70 pointer-events-none" />
          <input
            type="email"
            autoComplete="email"
            placeholder="Admin Email Address"
            aria-label="Admin Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] focus:ring-2 focus:ring-[#13802B]/15 text-[#111827] placeholder-gray-500 pl-10 pr-4 py-3 rounded-xl text-sm font-medium outline-none transition-all"
            required
          />
        </div>

        {/* 2. Password with Show/Hide */}
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#111827]/70 pointer-events-none" />
          <input
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Password"
            aria-label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] focus:ring-2 focus:ring-[#13802B]/15 text-[#111827] placeholder-gray-500 pl-10 pr-11 py-3 rounded-xl text-sm font-medium outline-none transition-all"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-[#13802B] transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {/* 3. Admin Login Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 bg-gradient-to-b from-[#1D9936] to-[#0C651F] hover:from-[#18862E] hover:to-[#0A5319] disabled:opacity-70 text-white font-black text-sm rounded-xl shadow-[0_8px_20px_rgba(12,101,31,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <LogIn className="w-4 h-4" />
          )}
          <span>{adminSetupRequired ? 'Set Up & Login' : 'Admin Login'}</span>
        </button>
      </form>
    </AuthShell>
  );
};
