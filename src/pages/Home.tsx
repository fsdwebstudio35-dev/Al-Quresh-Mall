import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { MOCK_CATEGORIES, MOCK_STORES, MOCK_PRODUCTS, MOCK_OFFERS, MOCK_REVIEWS } from '../mockData';
import { ProductCard } from '../components/ProductCard';
import { StoreCard } from '../components/StoreCard';
import { MallDirectorySections } from '../components/MallDirectorySections';
import { ScrollReveal } from '../components/ScrollReveal';
import { KineticTextReveal } from '../components/KineticMotion';
import { 
  Sparkles, ArrowRight, ShieldCheck, Crown, Star, 
  ChevronRight, ChevronLeft, Award, Globe, ShoppingBag,
  Truck, RefreshCw, Headphones, ArrowUp, MessageCircle
} from 'lucide-react';

export const Home: React.FC = () => {
  const { setCurrentPage, setSelectedCategory, setSelectedStoreId } = useApp();
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategoryClick = (catName: string) => {
    setSelectedCategory(catName === 'More' ? null : catName);
    setCurrentPage('categories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 10 categories with ultra-HD isolated studio icons and crisp HTML labels
  const categoriesIsland = [
    { name: 'Cafe', image: '/assets/aistudio/cat_hd_01_cafe.png', alt: 'Cafe' },
    { name: 'Toys', image: '/assets/aistudio/cat_hd_02_toys.png', alt: 'Toys' },
    { name: 'Clothes', image: '/assets/aistudio/cat_hd_03_clothes.png', alt: 'Clothes' },
    { name: 'Fashion', image: '/assets/aistudio/cat_hd_04_fashion.png', alt: 'Fashion' },
    { name: 'Electronics', image: '/assets/aistudio/cat_hd_05_electronics.png', alt: 'Electronics' },
    { name: 'Home & Living', image: '/assets/aistudio/cat_hd_06_homeliving.png', alt: 'Home & Living' },
    { name: 'Beauty & Care', image: '/assets/aistudio/cat_hd_07_beautycare.png', alt: 'Beauty & Care' },
    { name: 'Sports', image: '/assets/aistudio/cat_hd_08_sports.png', alt: 'Sports' },
    { name: 'Accessories', image: '/assets/aistudio/cat_hd_09_accessories.png', alt: 'Accessories' },
    { name: 'More', image: '/assets/aistudio/cat_hd_10_more.png', alt: 'More' }
  ];

  // Best sellers: watch, shoes, hoodie, teddy, handbag, headphones
  const bestSellers = MOCK_PRODUCTS.slice(0, 6);

  return (
    <div className="bg-[#FAF8F5] min-h-screen text-[#171717] pb-16 relative overflow-x-hidden">
      
      {/* 1. Hero Banner: Exactly matching Al-Quresh Mall Plaza Mockup */}
      <section className="relative w-full overflow-hidden bg-[#0A2A16]">
        <div className="relative w-full max-h-[460px] md:max-h-[500px] flex items-center justify-center">
          <img
            src="/assets/aistudio/hero_banner_clean.png"
            alt="Welcome to Al-Quresh Mall Plaza"
            data-no-reveal="true"
            className="w-full h-auto max-h-[500px] object-cover object-center hidden sm:block select-none"
          />

          {/* Interactive Clickable Overlay on the Shop Now button of the banner */}
          <div className="absolute inset-0 max-w-7xl mx-auto px-4 pointer-events-none hidden sm:flex flex-col justify-end pb-8 md:pb-12 lg:pb-16">
            <div className="w-1/2 pointer-events-auto pl-2 md:pl-6 lg:pl-10">
              <button
                onClick={() => {
                  setCurrentPage('categories');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="bg-[#FFD500] hover:bg-[#ffc800] text-black font-extrabold px-6 py-2.5 rounded-full text-xs md:text-sm inline-flex items-center gap-2 shadow-2xl transition-all transform hover:scale-105"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mobile Optimized Hero View (when screen width is small) */}
          <div className="sm:hidden w-full bg-gradient-to-b from-[#0D381E] via-[#0F6832] to-[#0A2A16] text-white p-6 space-y-4">
            <span className="text-xs italic text-[#FFD500] font-serif">Welcome to</span>
            <h1 className="text-3xl font-black text-[#FFD500] tracking-tight leading-none">
              AL-QURESH <span className="bg-[#0F6832] text-white text-lg px-2 py-0.5 rounded ml-1">MALL</span>
            </h1>
            <p className="text-xs text-gray-200 italic font-medium">Shop More... Pay Less...</p>
            <div className="flex flex-wrap gap-2 text-[10px] text-gray-300">
              <span>🏅 Best Quality</span>
              <span>•</span>
              <span>🛡️ Secure Shopping</span>
              <span>•</span>
              <span>🚚 Fast Delivery</span>
            </div>
            <div>
              <button
                onClick={() => {
                  setCurrentPage('categories');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="bg-[#FFD500] text-black font-black px-5 py-2 rounded-full text-xs shadow-lg inline-flex items-center gap-1.5"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Floating Category Island: 10 Ultra-HD Categories */}
      <section className="max-w-7xl mx-auto px-4 -mt-4 sm:-mt-8 md:-mt-10 relative z-30">
        <div className="bg-white rounded-2xl shadow-lg border border-[#EFE7D6] p-2.5 sm:p-3 overflow-x-auto scrollbar-none">
          <div className="flex lg:grid lg:grid-cols-10 items-stretch min-w-[880px] lg:min-w-0 gap-2 sm:gap-2.5">
            {categoriesIsland.map((cat, idx) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => handleCategoryClick(cat.name)}
                style={{ '--dock-delay': `${idx * 45}ms` } as React.CSSProperties}
                className="animorio-dock-item group flex-1 flex flex-col items-center justify-between gap-1.5 py-2.5 px-1.5 rounded-xl bg-[#FBF7EF] hover:bg-[#F3E9D2] border border-[#EFE4CB] hover:border-[#0F6832] transition-all duration-200 hover:-translate-y-1.5 hover:shadow-md active:scale-95 cursor-pointer text-center"
              >
                <div className="w-14 h-12 sm:w-16 sm:h-14 flex items-center justify-center">
                  <img
                    src={cat.image}
                    alt={cat.alt}
                    data-no-reveal="true"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-115 group-hover:-rotate-2 select-none"
                  />
                </div>
                <span className="text-[11px] sm:text-xs font-extrabold text-[#171717] group-hover:text-[#0F6832] tracking-tight whitespace-nowrap leading-tight">
                  {cat.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Three Promotional Banners (Cafe, Toys, Clothes) */}
      <section className="max-w-7xl mx-auto px-4 mt-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
          
          {/* Banner 1: Cafe */}
          <ScrollReveal variant="curtain" delay={0}>
            <div 
              onClick={() => handleCategoryClick('Cafe')}
              className="rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer group transform hover:-translate-y-1 relative"
            >
              <img
                src="/assets/aistudio/banner_cafe_perfect.png"
                alt="Delicious Food at Our Cafe"
                className="w-full h-auto object-cover"
              />
            </div>
          </ScrollReveal>

          {/* Banner 2: Toys */}
          <ScrollReveal variant="curtain" delay={120}>
            <div 
              onClick={() => handleCategoryClick('Toys')}
              className="rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer group transform hover:-translate-y-1 relative"
            >
              <img
                src="/assets/aistudio/banner_toys_perfect.png"
                alt="Amazing Toys for Kids"
                className="w-full h-auto object-cover"
              />
            </div>
          </ScrollReveal>

          {/* Banner 3: Clothes */}
          <ScrollReveal variant="curtain" delay={240}>
            <div 
              onClick={() => handleCategoryClick('Clothes')}
              className="rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer group transform hover:-translate-y-1 relative"
            >
              <img
                src="/assets/aistudio/banner_clothes_perfect.png"
                alt="Trendy Clothes for Everyone"
                className="w-full h-auto object-cover"
              />
            </div>
          </ScrollReveal>

        </div>
      </section>

      {/* 4. Trust Features Strip */}
      <section className="max-w-7xl mx-auto px-4 my-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 py-3.5 px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-bold text-gray-800">
            
            <div className="flex items-center gap-2">
              <span className="text-[#0D381E] text-base">👑</span>
              <span>Premium Quality</span>
            </div>

            <div className="hidden sm:block text-gray-300">|</div>

            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0F6832]" />
              <span>Secure Shopping</span>
            </div>

            <div className="hidden sm:block text-gray-300">|</div>

            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#0F6832]" />
              <span>Free Delivery</span>
            </div>

            <div className="hidden sm:block text-gray-300">|</div>

            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-[#0F6832]" />
              <span>Easy Returns</span>
            </div>

            <div className="hidden sm:block text-gray-300">|</div>

            <div className="flex items-center gap-2">
              <Headphones className="w-4 h-4 text-[#0D381E]" />
              <span>24/7 Support</span>
            </div>

          </div>
        </div>
      </section>

      {/* 5. Best Sellers Section */}
      <section className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-[#0F6832] text-white rounded-lg flex items-center justify-center shadow-sm">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <KineticTextReveal
              text="Best Sellers"
              as="h2"
              className="text-xl sm:text-2xl font-black text-[#0D381E] tracking-tight"
            />
          </div>

          <button
            onClick={() => {
              setCurrentPage('categories');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-1.5 text-xs font-bold text-[#0F6832] hover:text-[#0D381E] bg-white border border-gray-200 hover:border-[#0F6832] px-3.5 py-1.5 rounded-full transition-all shadow-sm active:scale-95"
          >
            <span>View All Products</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 6 Best Seller Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {bestSellers.map((prod, idx) => (
            <ScrollReveal key={prod.id} variant="tilt" delay={idx * 70} className="h-full">
              <ProductCard product={prod} />
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 6. Featured Stores Hub */}
      <section className="max-w-7xl mx-auto px-4 mt-14">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F6832]">
              Al-Quresh Plaza Multi-Vendor Hub
            </span>
            <KineticTextReveal
              text="Featured Flagship Stores"
              as="h2"
              className="text-2xl font-black text-[#0D381E]"
            />
          </div>
          <button
            onClick={() => { setCurrentPage('stores'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center gap-1 text-xs font-bold text-[#0F6832] hover:underline"
          >
            <span>Browse All Stores</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MOCK_STORES.slice(0, 3).map((store, idx) => (
            <ScrollReveal key={store.id} variant="tilt" delay={idx * 100} className="h-full">
              <StoreCard store={store} />
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 7. Special Offers Banner */}
      <section className="max-w-7xl mx-auto px-4 mt-14">
        <ScrollReveal variant="wipe">
        <div className="bg-gradient-to-r from-[#0D381E] to-[#0F6832] rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl">
          <div className="relative z-10 max-w-xl space-y-3">
            <span className="bg-[#FFD500] text-black text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
              Limited Time Deals
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight">
              Mall-Wide Special Vouchers & Discounts
            </h3>
            <p className="text-xs sm:text-sm text-emerald-100 font-medium">
              Save up to 30% on cafe specials, luxury streetwear hoodies, kid's toys, and genuine leather goods.
            </p>
            <div className="pt-2">
              <button
                onClick={() => { setCurrentPage('offers'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="bg-[#FFD500] hover:bg-[#ffc800] text-black font-extrabold px-6 py-2.5 rounded-xl text-xs transition-all shadow-md inline-flex items-center gap-2"
              >
                <span>View Special Offers</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        </ScrollReveal>
      </section>

      {/* Complete Mall Departments, Grocery, Munchers Cafe, New Arrivals, Brands, Reviews & Newsletter */}
      <MallDirectorySections />

      {/* 8. Floating Buttons (WhatsApp & Scroll to Top) */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-center gap-3">
        {/* Scroll To Top Button */}
        {showScrollTop && (
          <button
            onClick={scrollToTop}
            className="w-10 h-10 rounded-full bg-[#0F6832] hover:bg-[#0D381E] text-white flex items-center justify-center shadow-xl transition-all transform hover:scale-110"
            title="Scroll to Top"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
        )}

        {/* WhatsApp Green Floating Button */}
        <a
          href="https://wa.me/923001234567"
          target="_blank"
          rel="noreferrer"
          className="w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white flex items-center justify-center shadow-2xl transition-all transform hover:scale-110 cursor-pointer"
          title="Chat with Al-Quresh Mall VIP Concierge"
        >
          <MessageCircle className="w-6 h-6 fill-current" />
        </a>
      </div>

    </div>
  );
};
