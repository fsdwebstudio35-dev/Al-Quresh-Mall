import React, { useState } from 'react';
import { 
  Mail, Lock, Eye, EyeOff, LogIn, Loader2, Home, HelpCircle, 
  ShieldCheck, Globe, Headphones, Award, Truck, User, UserPlus 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export const CustomerLoginPage: React.FC = () => {
  const { loginCustomer, googleConfigured } = useAuth();
  const { setCurrentPage, setUserRole, showToast } = useApp();

  const [identifier, setIdentifier] = useState(() => localStorage.getItem('alquresh_remembered_login') || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem('alquresh_remembered_login')));
  const [error, setError] = useState('');
  const [googleNotice, setGoogleNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setGoogleNotice('');

    if (!identifier.trim() || !password) {
      setError('Please enter your email/username and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await loginCustomer(identifier.trim(), password, rememberMe);
      setUserRole(user.role === 'shopkeeper' ? 'seller' : 'customer');
      showToast(`Welcome back, ${user.fullName}!`, 'success');
      setCurrentPage(user.role === 'shopkeeper' ? 'seller-dashboard' : 'customer-dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(err?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = () => {
    setError('');
    if (!googleConfigured) {
      setGoogleNotice(
        'Google Sign-In is not configured on the server yet. Please sign in with your email and password or add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.'
      );
      return;
    }
    showToast('Redirecting to Google Sign-In...', 'info');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#03200D] text-[#111827] font-sans selection:bg-[#FFD500] selection:text-[#171717] p-0 md:p-4 lg:p-6 overflow-x-hidden">
      
      {/* =========================================================================
          DESKTOP & TABLET VIEW (Seamless Unified Canvas - ZERO DIV CUTTING BOXES)
          ========================================================================= */}
      <div className="hidden md:block w-full max-w-[1180px] aspect-[960/635] relative shadow-[0_30px_70px_rgba(0,0,0,0.6)] rounded-2xl overflow-hidden border border-[#D4AF37]/40 bg-[#073215]">
        
        {/* The Seamless Original Composition Background */}
        <img
          src="/assets/aistudio/customer_login_bg_canvas.jpg"
          alt="AL-QURESH MALL Customer Login"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        />

        {/* Hotspots: Top Logo & Navigation */}
        <button
          type="button"
          onClick={() => { setCurrentPage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className="absolute top-[1.5%] left-[1.5%] w-[22%] h-[15%] z-20 cursor-pointer"
          title="AL-QURESH MALL Home"
          aria-label="AL-QURESH MALL Home"
        />
        <button
          type="button"
          onClick={() => { setCurrentPage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className="absolute top-[4.2%] left-[76.8%] w-[8.6%] h-[6.8%] z-20 cursor-pointer hover:bg-white/10 rounded-lg transition-colors"
          title="Home"
          aria-label="Home"
        />
        <button
          type="button"
          onClick={() => { setCurrentPage('faq'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className="absolute top-[4.2%] left-[86.2%] w-[6.6%] h-[6.8%] z-20 cursor-pointer hover:bg-white/10 rounded-lg transition-colors"
          title="Help"
          aria-label="Help"
        />
        <button
          type="button"
          onClick={() => { setCurrentPage('contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className="absolute top-[4.2%] left-[93.5%] w-[5.5%] h-[6.8%] z-20 cursor-pointer hover:bg-white/10 rounded-lg transition-colors"
          title="Contact"
          aria-label="Contact"
        />

        {/* Interactive Form inside the Center Card Canvas */}
        <div className="absolute left-[32.6%] top-[45.2%] w-[34.8%] h-[40.4%] z-20 flex flex-col justify-between py-0.5 px-0.5">
          <form onSubmit={handleSubmit} className="h-full flex flex-col justify-between">
            
            {/* Error or Notice Alert */}
            {error && (
              <p className="text-[10px] lg:text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-2 py-0.5 text-center leading-tight">
                {error}
              </p>
            )}
            {googleNotice && !error && (
              <p className="text-[9px] lg:text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-0.5 text-center leading-tight">
                {googleNotice}
              </p>
            )}

            {/* Email Address or Username */}
            <div className="relative">
              <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500 pointer-events-none" />
              <input
                type="text"
                autoComplete="username"
                placeholder="Email Address or Username"
                aria-label="Email Address or Username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full bg-white border border-gray-300 focus:border-[#0E6A23] focus:ring-1 focus:ring-[#0E6A23]/30 text-[#111827] placeholder-gray-400 pl-8 pr-2.5 py-1 md:py-1.5 text-[11px] lg:text-xs font-medium rounded-lg outline-none transition-all shadow-sm"
                required
              />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Password"
                aria-label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-gray-300 focus:border-[#0E6A23] focus:ring-1 focus:ring-[#0E6A23]/30 text-[#111827] placeholder-gray-400 pl-8 pr-8 py-1 md:py-1.5 text-[11px] lg:text-xs font-medium rounded-lg outline-none transition-all shadow-sm"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#0E6A23]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-[10px] lg:text-[11px] font-semibold text-gray-700 px-0.5">
              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3 h-3 lg:w-3.5 lg:h-3.5 rounded border-gray-300 accent-[#0E6A23]"
                />
                <span>Remember Me</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setCurrentPage('forgot-password');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-[#0E6A23] hover:underline flex items-center gap-0.5 font-bold"
              >
                <Lock className="w-2.5 h-2.5 text-[#0E6A23]" />
                <span>Forgot Password?</span>
              </button>
            </div>

            {/* Glossy Green Login Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-1.5 lg:py-2 bg-gradient-to-b from-[#189632] via-[#0E7326] to-[#075317] hover:from-[#15872C] hover:to-[#064713] disabled:opacity-70 text-white font-black text-xs lg:text-sm rounded-lg shadow-[0_4px_12px_rgba(10,95,30,0.35)] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <LogIn className="w-3.5 h-3.5" />
              )}
              <span>Login</span>
            </button>

            {/* OR Divider */}
            <div className="flex items-center gap-2 text-[9px] lg:text-[10px] font-bold text-gray-400 my-0">
              <div className="flex-1 h-px bg-gray-200" />
              <span>OR</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            {/* Continue with Google */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full py-1 lg:py-1.5 bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 font-bold text-[10px] lg:text-[11px] rounded-lg shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Don't have an account? Register Now */}
            <div className="text-center text-[10px] lg:text-[11px] text-gray-700 font-medium">
              <span>Don&apos;t have an account? </span>
              <button
                type="button"
                onClick={() => {
                  setCurrentPage('register');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-[#0E6A23] font-black hover:underline inline-flex items-center gap-0.5"
              >
                <UserPlus className="w-3 h-3 text-[#0E6A23]" />
                <span>Register Now</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* =========================================================================
          MOBILE VIEW (Fully Responsive & Clean - ZERO CUT BOX ARTIFACTS)
          ========================================================================= */}
      <div className="md:hidden w-full flex flex-col min-h-screen bg-[#073215]">
        
        {/* Mobile Header */}
        <header className="bg-gradient-to-r from-[#03230C] via-[#073F19] to-[#03230C] text-white pt-2 pb-3 px-3 shadow-md">
          <div className="flex items-center justify-between gap-2">
            <div 
              onClick={() => { setCurrentPage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="cursor-pointer"
            >
              <img
                src="/assets/aistudio/customer_login_top_logo_full.png"
                alt="AL-QURESH MALL"
                className="h-11 w-auto object-contain"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => { setCurrentPage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="p-1.5 bg-[#0A4D20] text-white rounded-lg border border-white/20"
                title="Home"
              >
                <Home className="w-3.5 h-3.5 text-[#FFD500]" />
              </button>
              <button
                type="button"
                onClick={() => { setCurrentPage('faq'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="p-1.5 bg-[#0A4D20] text-white rounded-lg border border-white/20"
                title="Help"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#FFD500]" />
              </button>
              <button
                type="button"
                onClick={() => { setCurrentPage('contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="p-1.5 bg-[#0A4D20] text-white rounded-lg border border-white/20"
                title="Contact"
              >
                <Mail className="w-3.5 h-3.5 text-[#FFD500]" />
              </button>
            </div>
          </div>
          <p className="font-serif italic text-white/90 text-xs text-center mt-1">
            Shop Global • Shop Safe • Shop Smart
          </p>
          <div className="h-1 bg-gradient-to-r from-[#D4AF37] via-[#FFD700] to-[#D4AF37] mt-2 rounded-full" />
        </header>

        {/* Mobile Form Card */}
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl border-2 border-[#E7C64C]/70 shadow-2xl p-6">
            
            {/* Logo Emblem */}
            <div className="flex flex-col items-center text-center mb-3">
              <img
                src="/assets/aistudio/auth_logo_emblem.png"
                alt="AL-QURESH MALL"
                className="h-16 w-auto object-contain"
              />
              <span className="text-[9px] font-black tracking-widest text-[#111827] uppercase mt-1">
                INTERNATIONAL ONLINE SHOPPING MALL
              </span>
            </div>

            {/* Green Header Pill */}
            <div className="bg-[#05441A] text-white rounded-xl py-2 px-4 flex items-center justify-center gap-2 font-black text-sm shadow-sm mb-4">
              <User className="w-4 h-4 text-white fill-white" />
              <span>Customer Login</span>
            </div>

            {/* Mobile Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {error && (
                <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 text-center">
                  {error}
                </p>
              )}
              {googleNotice && !error && (
                <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-center">
                  {googleNotice}
                </p>
              )}

              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                <input
                  type="text"
                  autoComplete="username"
                  placeholder="Email Address or Username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full bg-white border border-gray-300 focus:border-[#0E6A23] focus:ring-2 focus:ring-[#0E6A23]/20 text-[#111827] placeholder-gray-400 pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium outline-none"
                  required
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border border-gray-300 focus:border-[#0E6A23] focus:ring-2 focus:ring-[#0E6A23]/20 text-[#111827] placeholder-gray-400 pl-10 pr-10 py-2.5 rounded-xl text-xs font-medium outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#0E6A23]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex items-center justify-between text-xs font-semibold pt-0.5">
                <label className="flex items-center gap-1.5 text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 accent-[#0E6A23]"
                  />
                  <span>Remember Me</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage('forgot-password');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-[#0E6A23] hover:underline flex items-center gap-1 font-bold"
                >
                  <Lock className="w-3 h-3 text-[#0E6A23]" />
                  <span>Forgot Password?</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-gradient-to-b from-[#189632] via-[#0E7326] to-[#075317] hover:from-[#15872C] hover:to-[#064713] text-white font-black text-sm rounded-xl shadow-md flex items-center justify-center gap-2"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                <span>Login</span>
              </button>

              <div className="flex items-center gap-2 text-xs font-bold text-gray-400 my-1">
                <div className="flex-1 h-px bg-gray-200" />
                <span>OR</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full py-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="text-center text-xs text-gray-700 font-medium pt-1">
                <span>Don&apos;t have an account? </span>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage('register');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-[#0E6A23] font-black hover:underline inline-flex items-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5 text-[#0E6A23]" />
                  <span>Register Now</span>
                </button>
              </div>
            </form>
          </div>
        </main>

        {/* Mobile Trust Bar */}
        <section className="bg-gradient-to-r from-[#03230C] via-[#073F19] to-[#03230C] text-white border-t border-[#E5C24C]/60 py-2 px-3 text-[10px] font-bold">
          <div className="flex items-center justify-around gap-2 text-center">
            <div className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#FFD500]" />
              <span>Secure</span>
            </div>
            <div className="flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-[#FFD500]" />
              <span>Global</span>
            </div>
            <div className="flex items-center gap-1">
              <Headphones className="w-3.5 h-3.5 text-[#FFD500]" />
              <span>24/7</span>
            </div>
            <div className="flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-[#FFD500]" />
              <span>Best Price</span>
            </div>
            <div className="flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-[#FFD500]" />
              <span>Fast Ship</span>
            </div>
          </div>
        </section>

        {/* Mobile Copyright */}
        <footer className="bg-[#021808] text-gray-400 text-[9px] py-1.5 px-3 text-center border-t border-emerald-950">
          &copy; 2026 AL-QURESH MALL. All Rights Reserved.
        </footer>

      </div>

    </div>
  );
};
