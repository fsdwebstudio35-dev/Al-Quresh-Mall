import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { 
  Search, ShoppingCart, Heart, User, MapPin, Globe, Menu, X, 
  Crown, Store, ShieldCheck, Sparkles, Phone, Mail, Truck, 
  Coffee, Shirt, Smile, Info, ChevronDown, Lock, CheckCircle, LogOut, UserPlus, PackageSearch
} from 'lucide-react';
import { matchesProductSearch, matchesStoreSearch } from '../utils/search';
import { CountryCurrencySelector } from './CountryCurrencySelector';

export const Navbar: React.FC = () => {
  const { 
    currentPage, setCurrentPage, cartItemCount, wishlist, 
    currency, formatPrice,
    openCartDrawer, openTrackOrderModal,
    searchQuery, setSearchQuery, products, stores, setSelectedCategory, setSelectedDepartment, setSelectedProductId, setSelectedStoreId
  } = useApp();

  const { user, isAuthenticated, isShopkeeper, logout } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isShopDropdownOpen, setIsShopDropdownOpen] = useState(false);
  const [isLoginDropdownOpen, setIsLoginDropdownOpen] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const logoUrl = '/assets/aistudio/auth_logo_emblem.png';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSelectedCategory(null);
    setShowSearchDropdown(false);
    setIsMobileMenuOpen(false);
    setCurrentPage('categories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategoryNav = (catName: string) => {
    setSelectedCategory(catName);
    setCurrentPage('categories');
    setIsShopDropdownOpen(false);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToPage = (page: string) => {
    setIsLoginDropdownOpen(false);
    setIsShopDropdownOpen(false);
    setIsMobileMenuOpen(false);
    setShowSearchDropdown(false);
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogoutClick = async () => {
    setIsLoginDropdownOpen(false);
    setIsMobileMenuOpen(false);
    await logout();
    setCurrentPage('customer-login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const trimmedSearch = searchQuery.trim();
  const allMatchingProducts = trimmedSearch
    ? products.filter((p) => matchesProductSearch(p, trimmedSearch))
    : [];
  const searchResults = allMatchingProducts.slice(0, 6);
  const matchingStores = trimmedSearch
    ? stores.filter((s) => matchesStoreSearch(s, trimmedSearch)).slice(0, 3)
    : [];

  return (
    <header className="sticky top-0 z-50 shadow-sm bg-white">
      {/* 1. Deep Forest Green Announcement Bar */}
      <div className="bg-[#0D381E] text-white text-[11px] font-medium py-1.5 px-4 border-b border-[#0F6832]/30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2">
          
          {/* Left contact info */}
          <div className="flex items-center flex-wrap gap-4 text-emerald-100">
            <span className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer">
              <MapPin className="w-3.5 h-3.5 text-[#FFD500]" />
              <span>FSD, Pakistan</span>
            </span>
            <span className="hidden sm:inline text-white/30">•</span>
            <a href="tel:+923001234567" className="flex items-center gap-1.5 hover:text-white transition-colors">
              <Phone className="w-3.5 h-3.5 text-[#FFD500]" />
              <span>+92 300 1234567</span>
            </a>
            <span className="hidden sm:inline text-white/30">•</span>
            <a href="mailto:info@alqureshmall.com" className="flex items-center gap-1.5 hover:text-white transition-colors">
              <Mail className="w-3.5 h-3.5 text-[#FFD500]" />
              <span>info@alqureshmall.com</span>
            </a>
          </div>

          {/* Right info, PAK/USA currency switcher & social links */}
          <div className="flex items-center flex-wrap justify-center gap-3 text-emerald-100">
            <div className="flex items-center gap-1.5 text-white font-semibold">
              <Truck className="w-3.5 h-3.5 text-[#FFD500]" />
              <span>
                {currency === 'PKR'
                  ? 'Free Delivery in PAK Above Rs. 3,000'
                  : 'Free Express Delivery in USA Above $75'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => openTrackOrderModal()}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#0F6832] hover:bg-[#148340] text-[#FFD500] font-black text-[10px] transition-colors cursor-pointer"
            >
              <PackageSearch className="w-3 h-3" />
              <span>Track Order</span>
            </button>

            {/* Single Country & Currency Dropdown Button (with Flags) */}
            <CountryCurrencySelector variant="topbar" />

            {/* Social Icons */}
            <div className="hidden xl:flex items-center gap-2 pl-2 border-l border-emerald-800">
              {/* Facebook */}
              <a 
                href="https://facebook.com" 
                target="_blank" 
                rel="noreferrer"
                className="w-5 h-5 rounded-full bg-[#1877F2] text-white flex items-center justify-center text-[10px] font-black hover:opacity-80 transition-opacity"
                title="Facebook"
              >
                f
              </a>
              {/* YouTube */}
              <a 
                href="https://youtube.com" 
                target="_blank" 
                rel="noreferrer"
                className="w-5 h-5 rounded-full bg-[#FF0000] text-white flex items-center justify-center text-[10px] font-black hover:opacity-80 transition-opacity"
                title="YouTube"
              >
                ▶
              </a>
              {/* TikTok */}
              <a 
                href="https://tiktok.com" 
                target="_blank" 
                rel="noreferrer"
                className="w-5 h-5 rounded-full bg-black text-white flex items-center justify-center text-[10px] font-black border border-white/20 hover:opacity-80 transition-opacity"
                title="TikTok"
              >
                ♪
              </a>
              {/* Instagram */}
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noreferrer"
                className="w-5 h-5 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white flex items-center justify-center text-[10px] font-black hover:opacity-80 transition-opacity"
                title="Instagram"
              >
                ◎
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main White Navbar */}
      <nav className="bg-white text-[#171717] py-2.5 px-3 sm:px-4 shadow-sm border-b border-gray-100 relative w-full">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 xl:gap-4 min-w-0">
          
          {/* Logo with Brand Crown and Shopping Bag */}
          <div 
            onClick={() => { setCurrentPage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center gap-2 cursor-pointer group shrink-0"
          >
            <img
              src={logoUrl}
              alt="Al-Quresh Mall Logo"
              className="w-10 h-10 xl:w-11 xl:h-11 rounded-xl object-contain bg-[#FAF6EA] p-0.5 shadow-sm border border-[#D4AF37]/50 group-hover:scale-105 transition-transform"
            />
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="font-black text-base xl:text-lg tracking-tight text-[#0D381E] leading-none whitespace-nowrap">
                  AL-QURESH
                </span>
                <span className="bg-[#0F6832] text-white text-[9px] xl:text-[10px] font-black px-1.5 py-0.5 rounded tracking-wide leading-none">
                  MALL
                </span>
              </div>
              <span className="text-[8px] xl:text-[9px] font-bold text-gray-500 tracking-wider uppercase mt-0.5 whitespace-nowrap">
                Under One Roof!
              </span>
            </div>
          </div>

          {/* Center Navigation Links (Compact at lg, spacious at xl so zero overflow) */}
          <div className="hidden lg:flex items-center gap-0.5 xl:gap-1 text-[11px] xl:text-xs font-semibold text-gray-700 min-w-0">
            {/* Home Pill */}
            <button 
              onClick={() => { setCurrentPage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className={`flex items-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-lg transition-all whitespace-nowrap shrink-0 ${
                currentPage === 'home' 
                  ? 'bg-[#0F6832] text-white shadow-sm font-bold' 
                  : 'text-gray-700 hover:bg-gray-100 hover:text-[#0F6832]'
              }`}
            >
              <span className="hidden xl:inline">🏠</span>
              <span>Home</span>
            </button>

            {/* Shop with Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setIsShopDropdownOpen(!isShopDropdownOpen)}
                className={`flex items-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-lg transition-all whitespace-nowrap shrink-0 ${
                  currentPage === 'categories' && !isShopDropdownOpen
                    ? 'text-[#0F6832] font-bold bg-emerald-50' 
                    : 'text-gray-700 hover:bg-gray-100 hover:text-[#0F6832]'
                }`}
              >
                <span className="hidden xl:inline">🛒</span>
                <span>Shop</span>
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </button>

              {isShopDropdownOpen && (
                <div 
                  className="absolute top-full left-0 mt-1 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-1"
                  onMouseLeave={() => setIsShopDropdownOpen(false)}
                >
                  <button
                    onClick={() => { setCurrentPage('categories'); setIsShopDropdownOpen(false); }}
                    className="w-full text-left px-4 py-2 text-xs font-bold text-[#0F6832] hover:bg-emerald-50 border-b border-gray-100"
                  >
                    All Products & Stores
                  </button>
                  <button
                    onClick={() => {
                      setSelectedDepartment('ground-floor');
                      setCurrentPage('department');
                      setIsShopDropdownOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full text-left px-4 py-1.5 text-xs font-semibold text-gray-800 hover:bg-emerald-50 hover:text-[#0F6832]"
                  >
                    Ground Floor (Home &amp; Electronics)
                  </button>
                  <button
                    onClick={() => {
                      setSelectedDepartment('first-floor');
                      setCurrentPage('department');
                      setIsShopDropdownOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full text-left px-4 py-1.5 text-xs font-semibold text-gray-800 hover:bg-emerald-50 hover:text-[#0F6832]"
                  >
                    First Floor (Fashion &amp; Home)
                  </button>
                  <button
                    onClick={() => {
                      setSelectedDepartment('lifestyle');
                      setCurrentPage('department');
                      setIsShopDropdownOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full text-left px-4 py-1.5 text-xs font-semibold text-gray-800 hover:bg-emerald-50 hover:text-[#0F6832]"
                  >
                    Lifestyle Department
                  </button>
                  <button
                    onClick={() => {
                      setSelectedDepartment('grocery');
                      setCurrentPage('department');
                      setIsShopDropdownOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full text-left px-4 py-1.5 text-xs font-semibold text-gray-800 hover:bg-emerald-50 hover:text-[#0F6832]"
                  >
                    Grocery Store (Cash &amp; Carry)
                  </button>
                  <button
                    onClick={() => {
                      setCurrentPage('munchers-cafe');
                      setIsShopDropdownOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full text-left px-4 py-1.5 text-xs font-semibold text-gray-800 hover:bg-emerald-50 hover:text-[#0F6832] border-b border-gray-100"
                  >
                    Munchers Cafe
                  </button>
                  <button
                    onClick={() => {
                      setSelectedCategory('Gold & Luxury Jewelry');
                      setCurrentPage('jewelry');
                      setIsShopDropdownOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full text-left px-4 py-1.5 text-xs font-semibold text-[#064A1D] hover:bg-emerald-50"
                  >
                    Gold &amp; Luxury Jewelry
                  </button>
                  {['Cafe', 'Toys', 'Clothes', 'Fashion', 'Electronics', 'Home & Living', 'Beauty & Care', 'Sports', 'Accessories'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => handleCategoryNav(cat)}
                      className="w-full text-left px-4 py-1.5 text-xs text-gray-600 hover:bg-gray-50 hover:text-[#0F6832]"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Cafe */}
            <button 
              onClick={() => { setCurrentPage('munchers-cafe'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className={`flex items-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                currentPage === 'munchers-cafe'
                  ? 'bg-[#0F6832] text-white shadow-sm font-bold'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-[#0F6832]'
              }`}
            >
              <span className="hidden xl:inline">☕</span>
              <span>Cafe</span>
            </button>

            {/* Toys */}
            <button 
              onClick={() => handleCategoryNav('Toys')}
              className="flex items-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-lg text-gray-700 hover:bg-gray-100 hover:text-[#0F6832] transition-colors whitespace-nowrap shrink-0"
            >
              <span className="hidden xl:inline">🧸</span>
              <span>Toys</span>
            </button>

            {/* Clothes */}
            <button 
              onClick={() => handleCategoryNav('Clothes')}
              className="flex items-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-lg text-gray-700 hover:bg-gray-100 hover:text-[#0F6832] transition-colors whitespace-nowrap shrink-0"
            >
              <span className="hidden xl:inline">👔</span>
              <span>Clothes</span>
            </button>

            {/* Gold & Luxury Jewelry */}
            <button 
              onClick={() => {
                setSelectedCategory('Gold & Luxury Jewelry');
                setCurrentPage('jewelry');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex items-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                currentPage === 'jewelry'
                  ? 'bg-[#0F6832] text-white shadow-sm font-bold'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-[#0F6832]'
              }`}
            >
              <span className="hidden xl:inline">💎</span>
              <span>Jewelry</span>
            </button>

            {/* About */}
            <button 
              onClick={() => { setCurrentPage('about'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className={`flex items-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                currentPage === 'about' ? 'text-[#0F6832] font-bold bg-emerald-50' : 'text-gray-700 hover:bg-gray-100 hover:text-[#0F6832]'
              }`}
            >
              <Info className="w-3.5 h-3.5 text-[#0F6832] hidden xl:inline" />
              <span>About</span>
            </button>

            {/* Contact */}
            <button 
              onClick={() => { setCurrentPage('contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className={`flex items-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                currentPage === 'contact' ? 'text-[#0F6832] font-bold bg-emerald-50' : 'text-gray-700 hover:bg-gray-100 hover:text-[#0F6832]'
              }`}
            >
              <Mail className="w-3.5 h-3.5 text-[#0F6832] hidden xl:inline" />
              <span>Contact</span>
            </button>
          </div>

          {/* Right Section: Search Bar + Divider + Login + Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            
            {/* Search Input Bar (rounded gray input with green round button) */}
            <div ref={searchContainerRef} className="relative flex items-center">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <input
                  type="text"
                  placeholder="Search products, suits..."
                  value={searchQuery}
                  onFocus={() => setShowSearchDropdown(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSearchDropdown(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setShowSearchDropdown(false);
                  }}
                  className="bg-[#F0F2F5] text-gray-800 placeholder-gray-400 pl-3 pr-12 py-1.5 rounded-full text-xs font-medium w-32 sm:w-44 lg:w-36 xl:w-52 focus:outline-none focus:ring-1 focus:ring-[#0F6832] border border-gray-200 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setShowSearchDropdown(false);
                    }}
                    className="absolute right-8 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-0.5"
                    aria-label="Clear search"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
                <button
                  type="submit"
                  className="absolute right-1 top-1/2 -translate-y-1/2 bg-[#0F6832] hover:bg-[#0D381E] text-white w-6 h-6 rounded-full flex items-center justify-center transition-all shadow-sm cursor-pointer"
                  title="Search"
                >
                  <Search className="w-3 h-3" />
                </button>
              </form>

              {/* Instant Search Suggestions */}
              {showSearchDropdown && trimmedSearch && (
                <div className="absolute top-full mt-2 right-0 w-72 sm:w-80 bg-white text-[#171717] rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                  {matchingStores.length > 0 && (
                    <div className="bg-[#F6FAF7] border-b border-gray-100 px-3 py-2 space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-wider text-[#0F6832]">
                        Matching Stores
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {matchingStores.map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => {
                              setSelectedStoreId(st.id);
                              setShowSearchDropdown(false);
                              setCurrentPage('store-detail');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="inline-flex items-center gap-1 bg-white hover:bg-emerald-100 border border-emerald-200 text-[#0D381E] text-[10px] font-bold px-2 py-1 rounded-lg cursor-pointer transition-colors"
                          >
                            <Store className="w-3 h-3 text-[#0F6832]" />
                            <span className="truncate max-w-[160px]">{st.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {searchResults.length > 0 ? (
                    <>
                      <div className="max-h-72 overflow-y-auto divide-y divide-gray-100">
                        {searchResults.map((prod) => (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => {
                              setSelectedProductId(prod.id);
                              setShowSearchDropdown(false);
                              setCurrentPage('product-detail');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="w-full text-left px-3 py-2.5 hover:bg-emerald-50 cursor-pointer flex items-center gap-2.5 text-xs transition-colors"
                          >
                            <img
                              src={prod.image}
                              alt={prod.name}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = '/assets/aistudio/auth_logo_emblem.png';
                              }}
                              className="w-9 h-9 rounded-lg object-cover border border-gray-100 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-gray-800 truncate">{prod.name}</p>
                              <p className="text-[10px] text-gray-500 truncate">{prod.category} • {prod.storeName}</p>
                            </div>
                            <span className="text-[#0F6832] font-black shrink-0">{formatPrice(prod.price)}</span>
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory(null);
                          setShowSearchDropdown(false);
                          setCurrentPage('categories');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="w-full px-3.5 py-2.5 bg-[#F6FAF7] hover:bg-emerald-100 text-[#0F6832] text-xs font-black text-center border-t border-gray-100 cursor-pointer"
                      >
                        View all {allMatchingProducts.length} results for &ldquo;{trimmedSearch}&rdquo; →
                      </button>
                    </>
                  ) : matchingStores.length === 0 ? (
                    <div className="px-4 py-4 text-center text-xs text-gray-500">
                      No matching products found for &ldquo;{trimmedSearch}&rdquo;.
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            {/* Vertical Divider */}
            <div className="hidden sm:block h-5 w-[1px] bg-gray-200" />

            {/* Login Menu Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsLoginDropdownOpen(!isLoginDropdownOpen)}
                className="flex items-center gap-1 text-xs font-semibold text-gray-800 hover:text-[#0F6832] py-1.5 px-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <User className="w-4 h-4 text-gray-700" />
                <span className="hidden sm:inline max-w-[100px] truncate">
                  {isAuthenticated && user ? user.fullName.split(' ')[0] : 'Login'}
                </span>
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </button>

              {isLoginDropdownOpen && (
                <div 
                  className="absolute right-0 top-full mt-1 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50"
                  onMouseLeave={() => setIsLoginDropdownOpen(false)}
                >
                  {isAuthenticated && user ? (
                    <>
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-xs font-bold text-[#0D381E] truncate">{user.fullName}</p>
                        <p className="text-[10px] text-gray-500 uppercase font-semibold">{user.role}</p>
                      </div>
                      <button
                        onClick={() =>
                          navigateToPage(
                            isShopkeeper ? 'seller-dashboard' : 'customer-dashboard'
                          )
                        }
                        className="w-full text-left px-4 py-2 text-xs font-bold text-gray-800 hover:bg-emerald-50 hover:text-[#0F6832] flex items-center gap-2"
                      >
                        <User className="w-4 h-4 text-[#0F6832]" />
                        <span>
                          {isShopkeeper ? 'Shopkeeper Dashboard' : 'My Dashboard'}
                        </span>
                      </button>
                      <button
                        onClick={() => navigateToPage('customer-dashboard')}
                        className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-emerald-50 hover:text-[#0F6832] flex items-center gap-2"
                      >
                        <Heart className="w-4 h-4 text-[#FFD500]" />
                        <span>My Wishlist & Orders</span>
                      </button>
                      <div className="border-t border-gray-100 my-1" />
                      <button
                        onClick={handleLogoutClick}
                        className="w-full text-left px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Logout</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => navigateToPage('customer-login')}
                        className="w-full text-left px-4 py-2 text-xs font-bold text-gray-800 hover:bg-emerald-50 hover:text-[#0F6832] flex items-center gap-2"
                      >
                        <User className="w-4 h-4 text-[#0F6832]" />
                        <span>Customer Login</span>
                      </button>
                      <button
                        onClick={() => navigateToPage('register')}
                        className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-emerald-50 hover:text-[#0F6832] flex items-center gap-2"
                      >
                        <UserPlus className="w-4 h-4 text-[#0F6832]" />
                        <span>Create Customer Account</span>
                      </button>
                      <div className="border-t border-gray-100 my-1" />
                      <button
                        onClick={() => navigateToPage('shopkeeper-login')}
                        className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-emerald-50 hover:text-[#0F6832] flex items-center gap-2"
                      >
                        <Store className="w-4 h-4 text-[#0F6832]" />
                        <span>Shopkeeper Login</span>
                      </button>
                      <button
                        onClick={() => navigateToPage('shop-register')}
                        className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-emerald-50 hover:text-[#0F6832] flex items-center gap-2"
                      >
                        <Store className="w-4 h-4 text-[#FFD500]" />
                        <span>Register Your Shop</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Cart with Red Count Badge - Opens Slide-Over Bag Drawer */}
            <button
              type="button"
              onClick={() => openCartDrawer('bag')}
              className="relative flex items-center gap-1.5 text-xs font-semibold text-gray-800 hover:text-[#0F6832] py-1.5 px-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
              title="Open Shopping Bag"
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5 text-gray-700" />
                {cartItemCount > 0 ? (
                  <span className="absolute -top-2 -right-2 bg-[#FF3838] text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                    {cartItemCount}
                  </span>
                ) : (
                  <span className="absolute -top-2 -right-2 bg-[#FF3838] text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                    0
                  </span>
                )}
              </div>
              <span className="hidden sm:inline font-bold">Bag</span>
              <ChevronDown className="w-3 h-3 text-gray-400 hidden sm:inline" />
            </button>

            {/* Mobile Hamburger Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-1.5 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden mt-3 pt-3 border-t border-gray-100 space-y-2 pb-2">
            <div className="space-y-1.5 mb-2">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <input
                  type="text"
                  placeholder="Search products, suits, watches..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#F0F2F5] text-gray-800 placeholder-gray-400 pl-3.5 pr-16 py-2 rounded-xl text-xs font-medium border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#0F6832]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-10 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1"
                    aria-label="Clear mobile search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-[#0F6832] text-white w-7 h-7 rounded-lg flex items-center justify-center"
                  aria-label="Search mobile"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              </form>
              {trimmedSearch && (
                <div className="bg-white border border-gray-200 rounded-xl shadow-md overflow-hidden divide-y divide-gray-100">
                  {searchResults.length > 0 ? (
                    <>
                      {searchResults.slice(0, 4).map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => {
                            setSelectedProductId(prod.id);
                            setIsMobileMenuOpen(false);
                            setCurrentPage('product-detail');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full text-left px-3 py-2 flex items-center gap-2.5 text-xs hover:bg-emerald-50"
                        >
                          <img
                            src={prod.image}
                            alt={prod.name}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = '/assets/aistudio/auth_logo_emblem.png';
                            }}
                            className="w-8 h-8 rounded-lg object-cover border border-gray-100 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-gray-800 truncate">{prod.name}</p>
                            <p className="text-[10px] text-gray-500 truncate">{prod.category}</p>
                          </div>
                          <span className="text-[#0F6832] font-black shrink-0">{formatPrice(prod.price)}</span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        className="w-full px-3 py-2 bg-[#F6FAF7] text-[#0F6832] text-xs font-black text-center"
                      >
                        View all {allMatchingProducts.length} results →
                      </button>
                    </>
                  ) : (
                    <div className="px-3 py-2.5 text-center text-[11px] text-gray-500">
                      No matching products found for &ldquo;{trimmedSearch}&rdquo;.
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 bg-[#F6FAF7] border border-emerald-200 rounded-xl px-3 py-2">
              <span className="text-[11px] font-bold text-[#0D381E]">Country &amp; Currency:</span>
              <CountryCurrencySelector variant="mobile" />
            </div>
            <button 
              onClick={() => { setCurrentPage('home'); setIsMobileMenuOpen(false); }}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-2 ${
                currentPage === 'home' ? 'bg-[#0F6832] text-white' : 'text-gray-800 hover:bg-gray-100'
              }`}
            >
              <span>🏠</span>
              <span>Home</span>
            </button>
            <button 
              onClick={() => { setCurrentPage('categories'); setIsMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-gray-800 hover:bg-gray-100 flex items-center gap-2"
            >
              <span>🛒</span>
              <span>All Products & Shop</span>
            </button>
            <button 
              onClick={() => {
                setSelectedDepartment('ground-floor');
                setCurrentPage('department');
                setIsMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-gray-800 hover:bg-gray-100 flex items-center gap-2"
            >
              <span>Ground Floor (Home &amp; Electronics)</span>
            </button>
            <button 
              onClick={() => {
                setSelectedDepartment('first-floor');
                setCurrentPage('department');
                setIsMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-gray-800 hover:bg-gray-100 flex items-center gap-2"
            >
              <span>First Floor (Fashion &amp; Home)</span>
            </button>
            <button 
              onClick={() => {
                setSelectedDepartment('lifestyle');
                setCurrentPage('department');
                setIsMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-gray-800 hover:bg-gray-100 flex items-center gap-2"
            >
              <span>Lifestyle Department</span>
            </button>
            <button 
              onClick={() => {
                setSelectedDepartment('grocery');
                setCurrentPage('department');
                setIsMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-gray-800 hover:bg-gray-100 flex items-center gap-2"
            >
              <span>Grocery Store (Cash &amp; Carry)</span>
            </button>
            <button 
              onClick={() => {
                setCurrentPage('munchers-cafe');
                setIsMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 ${
                currentPage === 'munchers-cafe' ? 'bg-[#0F6832] text-white font-bold' : 'text-gray-800 hover:bg-gray-100'
              }`}
            >
              <span>☕</span>
              <span>Munchers Cafe</span>
            </button>
            <button 
              onClick={() => handleCategoryNav('Toys')}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-gray-800 hover:bg-gray-100 flex items-center gap-2"
            >
              <span>🧸</span>
              <span>Toys</span>
            </button>
            <button 
              onClick={() => handleCategoryNav('Clothes')}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-gray-800 hover:bg-gray-100 flex items-center gap-2"
            >
              <span>👔</span>
              <span>Clothes</span>
            </button>
            <button 
              onClick={() => {
                setSelectedCategory('Gold & Luxury Jewelry');
                setCurrentPage('jewelry');
                setIsMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 ${
                currentPage === 'jewelry' ? 'bg-[#0F6832] text-white font-bold' : 'text-gray-800 hover:bg-gray-100'
              }`}
            >
              <span>💎</span>
              <span>Gold &amp; Luxury Jewelry</span>
            </button>
            <button 
              onClick={() => { setCurrentPage('about'); setIsMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-gray-800 hover:bg-gray-100 flex items-center gap-2"
            >
              <Info className="w-4 h-4 text-[#0F6832]" />
              <span>About</span>
            </button>
            <button 
              onClick={() => { setCurrentPage('contact'); setIsMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-gray-800 hover:bg-gray-100 flex items-center gap-2"
            >
              <Mail className="w-4 h-4 text-[#0F6832]" />
              <span>Contact</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                openTrackOrderModal();
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-[#0D381E] bg-[#EAF7EE] hover:bg-emerald-100 flex items-center gap-2"
            >
              <PackageSearch className="w-4 h-4 text-[#0F6832]" />
              <span>Track Your Order &amp; Receipt</span>
            </button>
            {isAuthenticated && user ? (
              <>
                <button
                  onClick={() =>
                    navigateToPage(
                      isShopkeeper ? 'seller-dashboard' : 'customer-dashboard'
                    )
                  }
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-[#0D381E] bg-emerald-50 flex items-center gap-2"
                >
                  <User className="w-4 h-4 text-[#0F6832]" />
                  <span>{user.fullName}</span>
                </button>
                <button
                  onClick={handleLogoutClick}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => navigateToPage('customer-login')}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-gray-800 hover:bg-gray-100 flex items-center gap-2"
                >
                  <User className="w-4 h-4 text-[#0F6832]" />
                  <span>Customer Login</span>
                </button>
                <button
                  onClick={() => navigateToPage('register')}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-gray-800 hover:bg-gray-100 flex items-center gap-2"
                >
                  <UserPlus className="w-4 h-4 text-[#0F6832]" />
                  <span>Register Account</span>
                </button>
                <button
                  onClick={() => navigateToPage('shopkeeper-login')}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-gray-800 hover:bg-gray-100 flex items-center gap-2"
                >
                  <Store className="w-4 h-4 text-[#0F6832]" />
                  <span>Shopkeeper Login</span>
                </button>
                <button
                  onClick={() => navigateToPage('shop-register')}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-gray-800 hover:bg-gray-100 flex items-center gap-2"
                >
                  <Store className="w-4 h-4 text-[#FFD500]" />
                  <span>Register Your Shop</span>
                </button>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
};
