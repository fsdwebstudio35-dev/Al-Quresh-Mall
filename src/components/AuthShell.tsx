import React from 'react';
import { Phone, Mail, MapPin, LogIn, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import authMallBg from '../assets/images/auth_mall_bg_clean_1798106847732.jpg';

interface AuthShellProps {
  badgeIcon: React.ReactNode;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  activeNav?: 'login' | 'register' | 'none';
}

export const AuthShell: React.FC<AuthShellProps> = ({
  badgeIcon,
  title,
  subtitle,
  children,
  activeNav = 'none',
}) => {
  const { setCurrentPage } = useApp();

  const navigate = (page: string) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF7E9] text-[#111827] font-sans overflow-x-hidden">
      {/* Shared Top Emerald Contact Bar */}
      <div className="bg-gradient-to-r from-[#0A541C] via-[#127428] to-[#0A541C] text-white text-[11px] font-medium px-4 py-1.5 border-b border-[#E5C24C]/40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-emerald-50">
            <a href="tel:+923001234567" className="flex items-center gap-1 hover:text-[#FFD500] transition-colors">
              <Phone className="w-3 h-3 text-[#FFD500]" />
              <span>+92 300 1234567</span>
            </a>
            <span className="text-white/30">|</span>
            <a href="mailto:info@alqureshmall.com" className="flex items-center gap-1 hover:text-[#FFD500] transition-colors">
              <Mail className="w-3 h-3 text-[#FFD500]" />
              <span>info@alqureshmall.com</span>
            </a>
            <span className="hidden md:inline text-white/30">|</span>
            <span className="hidden md:flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#FFD500]" />
              <span>Faisalabad, Pakistan</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11px]">
            <span className="text-emerald-100 font-semibold">Follow Us:</span>
            <div className="flex items-center gap-1.5">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="w-4 h-4 rounded-full bg-white text-[#0D5C21] flex items-center justify-center text-[9px] font-black hover:bg-[#FFD500] transition-colors"
                aria-label="Facebook"
              >
                f
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-4 h-4 rounded-full bg-white text-[#0D5C21] flex items-center justify-center text-[9px] font-black hover:bg-[#FFD500] transition-colors"
                aria-label="Instagram"
              >
                ◎
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-4 h-4 rounded-full bg-white text-[#0D5C21] flex items-center justify-center text-[9px] font-black hover:bg-[#FFD500] transition-colors"
                aria-label="Twitter"
              >
                𝕏
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-4 h-4 rounded-full bg-white text-[#0D5C21] flex items-center justify-center text-[8px] font-black hover:bg-[#FFD500] transition-colors"
                aria-label="YouTube"
              >
                ▶
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Shared White & Gold Navigation Header */}
      <header className="bg-white border-b-2 border-[#E7C64C]/50 shadow-sm px-4 py-2.5 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2 shrink-0 group"
          >
            <img
              src="/assets/aistudio/aq_logo_hq.png"
              alt="AL-QURESH MALL"
              className="h-9 sm:h-10 w-auto object-contain group-hover:scale-[1.02] transition-transform"
            />
          </button>

          <nav className="hidden md:flex items-center gap-1 lg:gap-2 text-xs font-bold text-[#111827]">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-3.5 py-1.5 rounded-full bg-[#13802B] text-white shadow-sm hover:bg-[#0E6421] transition-colors"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigate('stores')}
              className="px-3 py-1.5 rounded-full hover:bg-emerald-50 hover:text-[#13802B] transition-colors"
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => navigate('categories')}
              className="px-3 py-1.5 rounded-full hover:bg-emerald-50 hover:text-[#13802B] transition-colors"
            >
              Categories
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="px-3 py-1.5 rounded-full hover:bg-emerald-50 hover:text-[#13802B] transition-colors"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="px-3 py-1.5 rounded-full hover:bg-emerald-50 hover:text-[#13802B] transition-colors"
            >
              Contact
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('customer-login')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm ${
                activeNav === 'login'
                  ? 'bg-[#0C5E1F] text-white ring-2 ring-[#FFD500]'
                  : 'bg-[#13802B] hover:bg-[#0E6421] text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Login</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('register')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                activeNav === 'register'
                  ? 'bg-[#FFF8DB] border-[#D4AF37] text-[#0E6421]'
                  : 'bg-white border-gray-300 text-[#111827] hover:border-[#13802B] hover:text-[#13802B]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Register</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Luxury Shopping Mall Background & Two-Column Content */}
      <main className="flex-1 relative flex items-center justify-center px-4 py-8 sm:py-12 overflow-hidden">
        {/* Real Luxury Shopping Mall Atrium Background Image */}
        <img
          src={authMallBg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01] pointer-events-none select-none"
        />

        {/* Soft luminous veil so the mall architecture stays clearly visible while keeping text crisp */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(120deg, rgba(255,255,255,0.38) 0%, rgba(251,247,233,0.42) 48%, rgba(255,255,255,0.28) 100%)',
          }}
        />

        {/* Subtle emerald & gold curved wave ribbons framing the outer corners matching reference design */}
        <svg
          className="absolute top-0 right-0 w-64 sm:w-80 h-64 sm:h-80 pointer-events-none opacity-90"
          viewBox="0 0 320 320"
          fill="none"
          aria-hidden="true"
        >
          <path d="M120 0 H320 V220 C250 185 170 110 120 0 Z" fill="#13802B" fillOpacity="0.22" />
          <path d="M185 0 H320 V155 C265 130 220 75 185 0 Z" fill="#D4AF37" fillOpacity="0.28" />
        </svg>
        <svg
          className="absolute bottom-0 left-0 w-64 sm:w-80 h-56 sm:h-72 pointer-events-none opacity-90"
          viewBox="0 0 320 280"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 80 C85 135 165 190 250 280 H0 Z" fill="#13802B" fillOpacity="0.24" />
          <path d="M0 150 C60 190 120 230 180 280 H0 Z" fill="#FFD500" fillOpacity="0.22" />
        </svg>

        {/* Crisp outer gold frame hairline */}
        <div className="hidden sm:block absolute inset-3 rounded-[28px] border border-[#D4AF37]/45 pointer-events-none" />

        <div className="relative z-10 w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Authentic AL-QURESH MALL Branding & Logo (Ultra-HD Razor Sharp) */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center text-center">
            <div className="relative w-full max-w-[340px] sm:max-w-[410px] rounded-[32px] p-3 bg-white/90 backdrop-blur-md border-2 border-[#E7C64C]/80 shadow-[0_22px_55px_rgba(13,92,33,0.25)]">
              <div className="rounded-[24px] overflow-hidden bg-[#FAF6EA]">
                <img
                  src="/assets/aistudio/auth_brand_panel.png"
                  alt="AL-QURESH MALL — International Online Shopping Mall — Shop Smart, Live Better!"
                  className="w-full h-auto object-cover block shadow-sm"
                  loading="eager"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Rounded White Card */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-[430px] bg-white/95 backdrop-blur-md rounded-[28px] border-2 border-[#E6C24C]/60 shadow-[0_22px_55px_rgba(11,94,32,0.24)] px-6 sm:px-8 pt-12 pb-8 mt-6 lg:mt-0">
              {/* Floating Emerald Circular Badge Icon */}
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full bg-gradient-to-b from-[#1EA038] to-[#0E6A23] text-white border-4 border-white shadow-[0_8px_20px_rgba(14,106,35,0.38)] flex items-center justify-center">
                {badgeIcon}
              </div>

              <div className="text-center mb-6">
                <h1 className="text-2xl sm:text-[26px] font-black text-[#111827] tracking-tight leading-tight">
                  {title}
                </h1>
                <p className="text-xs sm:text-[13px] text-gray-500 font-medium mt-1">
                  {subtitle}
                </p>
              </div>

              {children}
            </div>
          </div>
        </div>
      </main>

      {/* Shared Deep Emerald Footer */}
      <footer className="bg-gradient-to-r from-[#0A4E1A] via-[#0F6924] to-[#0A4E1A] text-white text-[11px] px-4 py-3 border-t-2 border-[#E5C24C]/60">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-emerald-50">
            <span className="font-semibold">&copy; 2026 AL-QURESH MALL. All Rights Reserved.</span>
            <span className="text-white/30">|</span>
            <button type="button" onClick={() => navigate('terms')} className="hover:text-[#FFD500] transition-colors">
              Terms &amp; Conditions
            </button>
            <span className="text-white/30">|</span>
            <button type="button" onClick={() => navigate('privacy')} className="hover:text-[#FFD500] transition-colors">
              Privacy Policy
            </button>
            <span className="text-white/30">|</span>
            <button type="button" onClick={() => navigate('faq')} className="hover:text-[#FFD500] transition-colors">
              Help Center
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-emerald-100 font-semibold">Stay Connected:</span>
            <div className="flex items-center gap-1.5">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="w-5 h-5 rounded-full bg-white text-[#0D5C21] flex items-center justify-center text-[10px] font-black hover:bg-[#FFD500] transition-colors"
                aria-label="Facebook"
              >
                f
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-5 h-5 rounded-full bg-white text-[#0D5C21] flex items-center justify-center text-[10px] font-black hover:bg-[#FFD500] transition-colors"
                aria-label="Instagram"
              >
                ◎
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-5 h-5 rounded-full bg-white text-[#0D5C21] flex items-center justify-center text-[10px] font-black hover:bg-[#FFD500] transition-colors"
                aria-label="Twitter"
              >
                𝕏
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-5 h-5 rounded-full bg-white text-[#0D5C21] flex items-center justify-center text-[9px] font-black hover:bg-[#FFD500] transition-colors"
                aria-label="YouTube"
              >
                ▶
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
