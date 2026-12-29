import React, { useState } from 'react';
import { Lock, Mail, Send, ArrowLeft, KeyRound, Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react';
import { AuthShell } from '../components/AuthShell';
import { authApi } from '../services/authApi';
import { useApp } from '../context/AppContext';

export const ForgotPasswordPage: React.FC = () => {
  const { setCurrentPage, showToast } = useApp();

  const [mode, setMode] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setSuccessMessage(res.message);
      showToast('Password reset request submitted.', 'success');
    } catch (err: any) {
      setError(err?.message || 'Unable to send reset link right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApplyReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!token.trim()) {
      setError('Please enter your reset token.');
      return;
    }
    if (password.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authApi.resetPassword({
        token: token.trim(),
        password,
        confirmPassword,
      });
      setSuccessMessage(res.message);
      showToast('Password updated successfully!', 'success');
      setToken('');
      setPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setError(err?.message || 'Invalid or expired reset token.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      badgeIcon={<Lock className="w-8 h-8" />}
      title="Forgot Password?"
      subtitle={mode === 'request' ? 'Enter your email to reset password' : 'Enter your token & new password'}
      activeNav="none"
    >
      {mode === 'request' ? (
        <form onSubmit={handleRequestReset} className="space-y-4">
          {error && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 text-center">
              {error}
            </p>
          )}

          {successMessage && (
            <div className="text-xs font-semibold text-[#0E6421] bg-[#EAF7EE] border border-[#13802B]/30 rounded-xl px-3.5 py-3 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#13802B]" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Registered Email Address */}
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#111827]/70 pointer-events-none" />
            <input
              type="email"
              autoComplete="email"
              placeholder="Registered Email Address"
              aria-label="Registered Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-gray-300 focus:border-[#13802B] focus:ring-2 focus:ring-[#13802B]/15 text-[#111827] placeholder-gray-500 pl-10 pr-4 py-3 rounded-xl text-sm font-medium outline-none transition-all"
              required
            />
          </div>

          {/* Send Reset Link Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-gradient-to-b from-[#1D9936] to-[#0C651F] hover:from-[#18862E] hover:to-[#0A5319] disabled:opacity-70 text-white font-black text-sm rounded-xl shadow-[0_8px_20px_rgba(12,101,31,0.28)] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Send Reset Link</span>
          </button>

          {/* OR Divider */}
          <div className="flex items-center gap-3 text-[11px] font-bold text-gray-500">
            <div className="flex-1 h-px bg-gray-200" />
            <span>OR</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <button
            type="button"
            onClick={() => {
              setCurrentPage('customer-login');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="w-full py-2.5 text-[#111827] hover:text-[#13802B] font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Login</span>
          </button>

          <p className="text-center text-[11px] text-gray-500 pt-1">
            Already have a reset token?{' '}
            <button
              type="button"
              onClick={() => {
                setError('');
                setSuccessMessage('');
                setMode('reset');
              }}
              className="text-[#13802B] font-bold hover:underline"
            >
              Reset Password
            </button>
          </p>
        </form>
      ) : (
        <form onSubmit={handleApplyReset} className="space-y-3.5">
          {error && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 text-center">
              {error}
            </p>
          )}
          {successMessage && (
            <div className="text-xs font-semibold text-[#0E6421] bg-[#EAF7EE] border border-[#13802B]/30 rounded-xl px-3.5 py-3 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#13802B]" />
              <span>{successMessage}</span>
            </div>
          )}

          <div className="relative">
            <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#111827]/70 pointer-events-none" />
            <input
              type="text"
              placeholder="Paste Reset Token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full bg-white border border-gray-300 focus:border-[#13802B] text-[#111827] placeholder-gray-500 pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium outline-none"
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#111827]/70 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="New Password (min. 8 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white border border-gray-300 focus:border-[#13802B] text-[#111827] placeholder-gray-500 pl-10 pr-10 py-2.5 rounded-xl text-xs font-medium outline-none"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#111827]/70 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-white border border-gray-300 focus:border-[#13802B] text-[#111827] placeholder-gray-500 pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-gradient-to-b from-[#1D9936] to-[#0C651F] text-white font-black text-sm rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            <span>Update Password</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentPage('customer-login')}
            className="w-full py-2 text-[#111827] hover:text-[#13802B] font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Login</span>
          </button>
        </form>
      )}
    </AuthShell>
  );
};
