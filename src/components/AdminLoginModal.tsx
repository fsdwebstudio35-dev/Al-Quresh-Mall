import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Crown, Lock, Mail, Eye, EyeOff, LogIn, X, Loader2 } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { showToast } = useApp();
  const { loginAdmin, adminSetupRequired } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await loginAdmin(email.trim(), password);
      showToast('Administrator authentication successful!', 'success');
      setPassword('');
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Invalid administrator credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white text-[#111827] rounded-[28px] max-w-md w-full p-8 shadow-2xl border-2 border-[#E6C24C]/45 space-y-5 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-gray-700"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-gradient-to-b from-[#1EA038] to-[#0E6A23] rounded-full flex items-center justify-center text-white mx-auto shadow-lg">
            <Crown className="w-7 h-7 fill-current" />
          </div>
          <h2 className="text-2xl font-black text-[#111827]">Admin Login</h2>
          <p className="text-xs text-gray-500">Access your admin panel</p>
        </div>

        <form onSubmit={handleAdminLogin} className="space-y-4">
          {adminSetupRequired && (
            <p className="text-[11px] font-semibold text-[#0E6421] bg-[#EAF7EE] border border-[#13802B]/25 rounded-xl px-3 py-2 text-center">
              First-time setup: enter your admin email and choose a password (8+ characters).
            </p>
          )}

          {error && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 text-center">
              {error}
            </p>
          )}

          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="email"
              placeholder="Admin Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-gray-300 text-[#111827] pl-10 pr-4 py-3 rounded-xl text-sm font-medium focus:outline-none focus:border-[#13802B]"
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white border border-gray-300 text-[#111827] pl-10 pr-11 py-3 rounded-xl text-sm font-medium focus:outline-none focus:border-[#13802B]"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#13802B]"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-gradient-to-b from-[#1D9936] to-[#0C651F] hover:from-[#18862E] hover:to-[#0A5319] text-white font-black rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
            <span>{adminSetupRequired ? 'Set Up & Login' : 'Admin Login'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
