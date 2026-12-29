import React, { useState } from 'react';
import { UserPlus, User, Mail, Phone, Lock, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import { AuthShell } from '../components/AuthShell';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export const RegisterPage: React.FC = () => {
  const { registerCustomer } = useAuth();
  const { setCurrentPage, setUserRole, showToast } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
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
      setError('Please agree to the Terms & Conditions to continue.');
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await registerCustomer({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        confirmPassword,
        agreeTerms,
      });
      setUserRole('customer');
      showToast(`Account created successfully! Welcome, ${user.fullName}.`, 'success');
      setCurrentPage('customer-dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(err?.message || 'Unable to create your account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      badgeIcon={<UserPlus className="w-8 h-8" />}
      title="Create New Account"
      subtitle="Join AL-QURESH MALL today"
      activeNav="register"
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        {error && (
          <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2 text-center">
            {error}
          </p>
        )}

        {/* Full Name */}
        <div className="relative">
          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#111827]/70 pointer-events-none" />
          <input
            type="text"
            autoComplete="name"
            placeholder="Full Name"
            aria-label="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] focus:ring-2 focus:ring-[#13802B]/15 text-[#111827] placeholder-gray-500 pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium outline-none transition-all"
            required
          />
        </div>

        {/* Email Address */}
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#111827]/70 pointer-events-none" />
          <input
            type="email"
            autoComplete="email"
            placeholder="Email Address"
            aria-label="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] focus:ring-2 focus:ring-[#13802B]/15 text-[#111827] placeholder-gray-500 pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium outline-none transition-all"
            required
          />
        </div>

        {/* Phone Number */}
        <div className="relative">
          <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#111827]/70 pointer-events-none" />
          <input
            type="tel"
            autoComplete="tel"
            placeholder="Phone Number"
            aria-label="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] focus:ring-2 focus:ring-[#13802B]/15 text-[#111827] placeholder-gray-500 pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium outline-none transition-all"
            required
          />
        </div>

        {/* Password */}
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#111827]/70 pointer-events-none" />
          <input
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Password (min. 8 characters)"
            aria-label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] focus:ring-2 focus:ring-[#13802B]/15 text-[#111827] placeholder-gray-500 pl-10 pr-10 py-2.5 rounded-xl text-xs font-medium outline-none transition-all"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-[#13802B]"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Confirm Password */}
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#111827]/70 pointer-events-none" />
          <input
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Confirm Password"
            aria-label="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full bg-white border border-gray-300 focus:border-[#13802B] focus:ring-2 focus:ring-[#13802B]/15 text-[#111827] placeholder-gray-500 pl-10 pr-10 py-2.5 rounded-xl text-xs font-medium outline-none transition-all"
            required
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-[#13802B]"
            aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
          >
            {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Agree to Terms & Conditions */}
        <label className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer select-none pt-0.5">
          <input
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded border-gray-300 accent-[#13802B]"
            required
          />
          <span>
            I agree to the{' '}
            <button
              type="button"
              onClick={() => {
                setCurrentPage('terms');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-[#13802B] font-bold hover:underline"
            >
              Terms &amp; Conditions
            </button>
          </span>
        </label>

        {/* Create Account Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 bg-gradient-to-b from-[#1D9936] to-[#0C651F] hover:from-[#18862E] hover:to-[#0A5319] disabled:opacity-70 text-white font-black text-sm rounded-xl shadow-[0_8px_20px_rgba(12,101,31,0.28)] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
          <span>Create Account</span>
        </button>

        <p className="text-center text-xs text-gray-700 font-medium pt-1">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => {
              setCurrentPage('customer-login');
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
