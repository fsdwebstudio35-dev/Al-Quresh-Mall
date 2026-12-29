import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  CAFE_CATEGORIES,
  DEPT_IMAGES,
  MALL_DEPARTMENTS,
} from '../data/mallDepartments';
import { ProductCard } from './ProductCard';
import { ScrollReveal } from './ScrollReveal';
import { KineticTextReveal, ParallaxBox, KineticMarquee } from './KineticMotion';
import {
  ArrowRight,
  Building2,
  Send,
  ShoppingBasket,
  Sparkles,
  Star,
  UtensilsCrossed,
} from 'lucide-react';

export const MallDirectorySections: React.FC = () => {
  const {
    products,
    reviews,
    addReview,
    setCurrentPage,
    setSelectedDepartment,
    setSelectedCategory,
    showToast,
  } = useApp();

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [reviewName, setReviewName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  const openDepartment = (
    deptId: 'ground-floor' | 'first-floor' | 'lifestyle' | 'grocery'
  ) => {
    setSelectedDepartment(deptId);
    setCurrentPage('department');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openJewelry = () => {
    setSelectedCategory('Gold & Luxury Jewelry');
    setCurrentPage('jewelry');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const newArrivals = products
    .filter((p) => p.isNewArrival)
    .slice(0, 4);

  const groundFloor = MALL_DEPARTMENTS[0];
  const firstFloor = MALL_DEPARTMENTS[1];
  const lifestyle = MALL_DEPARTMENTS[2];
  const grocery = MALL_DEPARTMENTS[3];

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewText.trim()) return;
    addReview({
      userName: reviewName.trim(),
      rating: reviewRating,
      comment: reviewText.trim(),
      storeName: 'Al-Quresh Mall',
    });
    setReviewName('');
    setReviewText('');
    setReviewRating(5);
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    showToast('Subscribed to Al-Quresh Mall updates & exclusive deals!', 'success');
    setNewsletterEmail('');
  };

  return (
    <div className="space-y-14 mt-14">
      {/* Shop All Departments */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F6832]">
              Your Complete Shopping Destination
            </span>
            <KineticTextReveal
              text="Shop All Departments"
              as="h2"
              className="text-2xl sm:text-3xl font-black text-[#0D381E]"
            />
          </div>
          <button
            onClick={() => openDepartment('ground-floor')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F6832] hover:underline cursor-pointer"
          >
            <span>Explore Mall Floors</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {MALL_DEPARTMENTS.map((dept, idx) => (
            <ScrollReveal key={dept.id} variant="tilt" delay={idx * 85} className="h-full">
            <div
              onClick={() => openDepartment(dept.id)}
              className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-100 cursor-pointer transition-all duration-300 flex flex-col h-full"
            >
              <div className="relative h-44 overflow-hidden bg-gray-100">
                <img
                  src={dept.bannerImage}
                  alt={dept.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/assets/aistudio/hero_banner_clean.png';
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 bg-[#0D381E]/90 text-[#FFD500] text-[10px] font-black px-2.5 py-1 rounded-full">
                  {dept.floorLabel.split('•')[0].trim()}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="text-lg font-black text-[#0D381E] group-hover:text-[#0F6832] transition-colors">
                    {dept.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                    {dept.tagline}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F6832]">
                  <span>Enter Department</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Ground Floor Categories */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0F6832]">
              <Building2 className="w-4 h-4" />
              <span>Ground Floor • HOME</span>
            </div>
            <KineticTextReveal
              text="Home Essentials & Appliances"
              as="h2"
              className="text-2xl sm:text-3xl font-black text-[#0D381E]"
            />
            <p className="text-xs text-gray-600 leading-relaxed">
              Upgrade your kitchen and home with quality crockery, stainless steel
              cookware, electronics, and reliable appliances.
            </p>
            <div className="flex flex-wrap gap-2">
              {groundFloor.subGroups[0].categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => openDepartment('ground-floor')}
                  className="px-3.5 py-1.5 bg-[#F6FAF7] hover:bg-[#0F6832] hover:text-white border border-[#E2EBE5] rounded-xl text-xs font-bold text-[#0D381E] transition-colors cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>
            <button
              onClick={() => openDepartment('ground-floor')}
              className="inline-flex items-center gap-2 bg-[#0F6832] hover:bg-[#0D381E] text-white font-bold px-5 py-2.5 rounded-xl text-xs transition-all active:scale-95 cursor-pointer"
            >
              <span>Shop Ground Floor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <ScrollReveal variant="right" delay={100} className="lg:col-span-7 rounded-2xl overflow-hidden h-64 sm:h-72 shadow-md">
            <ParallaxBox speed={0.14} className="w-full h-full">
              <img
                src={DEPT_IMAGES.groundFloorHome}
                alt="Ground Floor Home, Crockery, Cookware and Appliances"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/assets/aistudio/banner_clothes_perfect.png';
                }}
                className="w-full h-full object-cover"
              />
            </ParallaxBox>
          </ScrollReveal>
        </div>
      </section>

      {/* First Floor Categories */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F6832]">
                First Floor Collections
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0D381E]">
                Home Decor, Men&rsquo;s &amp; Ladies Fashion
              </h2>
            </div>
            <button
              onClick={() => openDepartment('first-floor')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F6832] hover:underline cursor-pointer"
            >
              <span>Browse First Floor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {firstFloor.subGroups.map((group) => (
              <div
                key={group.title}
                className="bg-[#FAF8F5] rounded-2xl p-5 border border-gray-200/70 space-y-3"
              >
                <h3 className="text-sm font-black text-[#0D381E] tracking-wide border-b border-gray-200 pb-2">
                  {group.title}
                </h3>
                <ul className="space-y-1.5">
                  {group.categories.map((cat) => (
                    <li key={cat}>
                      <button
                        onClick={() => openDepartment('first-floor')}
                        className="w-full text-left text-xs font-semibold text-gray-700 hover:text-[#0F6832] flex items-center justify-between py-1 transition-colors cursor-pointer"
                      >
                        <span>{cat}</span>
                        <ArrowRight className="w-3 h-3 text-gray-400" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lifestyle Collection */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F6832] inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#FFD500]" />
                <span>Lifestyle Department</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0D381E]">
                Beauty, Perfumes, Zarri &amp; Jewellery Palace
              </h2>
            </div>
            <button
              onClick={() => openDepartment('lifestyle')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F6832] hover:underline cursor-pointer"
            >
              <span>Visit Lifestyle Department</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
            {lifestyle.subGroups[0].categories.map((cat) => (
              <button
                key={cat}
                onClick={() =>
                  cat === 'Jewellery Palace'
                    ? openJewelry()
                    : openDepartment('lifestyle')
                }
                className="bg-[#F6FAF7] hover:bg-[#0D381E] hover:text-white border border-[#E2EBE5] rounded-2xl p-3.5 text-center transition-all cursor-pointer text-xs font-bold text-[#0D381E]"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Grocery Store */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <ScrollReveal variant="left" className="lg:col-span-5 relative h-64 sm:h-72 lg:h-full min-h-[260px]">
            <ParallaxBox speed={0.14} className="w-full h-full min-h-[260px]">
              <img
                src={DEPT_IMAGES.groceryFresh}
                alt="Al-Quresh Grocery Store Fresh Produce"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/assets/aistudio/banner_cafe_perfect.png';
                }}
                className="w-full h-full object-cover"
              />
            </ParallaxBox>
          </ScrollReveal>
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-4 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0F6832]">
              <ShoppingBasket className="w-4 h-4" />
              <span>Al-Quresh Cash &amp; Carry</span>
            </div>
            <KineticTextReveal
              text="Grocery Store & Fresh Market"
              as="h2"
              className="text-2xl sm:text-3xl font-black text-[#0D381E]"
            />
            <div className="flex flex-wrap gap-2">
              {grocery.subGroups[0].categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => openDepartment('grocery')}
                  className="px-3 py-1.5 bg-[#FAF8F5] hover:bg-[#0F6832] hover:text-white border border-gray-200 rounded-lg text-[11px] font-bold text-gray-700 transition-colors cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="pt-1">
              <button
                onClick={() => openDepartment('grocery')}
                className="inline-flex items-center gap-2 bg-[#FFD500] hover:bg-[#ffc800] text-[#171717] font-black px-5 py-2.5 rounded-xl text-xs shadow-sm cursor-pointer"
              >
                <span>Shop Grocery Store</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Munchers Cafe Spotlight */}
      <section className="max-w-7xl mx-auto px-4">
        <ScrollReveal variant="curtain">
        <div className="relative rounded-3xl overflow-hidden bg-neutral-900 text-white shadow-xl p-6 sm:p-8">
          <ParallaxBox speed={0.12} className="absolute inset-0 w-full h-full">
            <img
              src={DEPT_IMAGES.munchersHero}
              alt="Munchers Cafe"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/assets/aistudio/banner_cafe_perfect.png';
              }}
              className="w-full h-full object-cover"
            />
          </ParallaxBox>

          <div className="relative z-10 p-6 sm:p-8 space-y-5 max-w-2xl bg-black/45 backdrop-blur-sm border border-white/15 rounded-2xl shadow-2xl">
            <span className="inline-flex items-center gap-1.5 bg-[#FFD500] text-[#171717] text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
              <UtensilsCrossed className="w-3.5 h-3.5" />
              <span>Food Ordering</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-black leading-tight">
              MUNCHERS <span className="text-[#FFD500]">CAFE</span>
            </h2>
            <p className="text-sm font-black tracking-[0.12em] text-[#FFD500] uppercase">
              &ldquo;NOT JUST FOOD, IT&rsquo;S A VIBE&rdquo;
            </p>
            <div className="flex flex-wrap gap-2">
              {CAFE_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setCurrentPage('munchers-cafe');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-[#FFD500] hover:text-[#171717] border border-white/20 text-xs font-bold transition-all cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                setCurrentPage('munchers-cafe');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 bg-[#FFD500] hover:bg-[#ffc800] text-[#171717] font-black px-6 py-3 rounded-xl text-xs shadow-lg cursor-pointer"
            >
              <span>Order Online Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        </ScrollReveal>
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F6832]">
                Fresh Drops Across All Floors
              </span>
              <KineticTextReveal
                text="New Arrivals"
                as="h2"
                className="text-2xl font-black text-[#0D381E]"
              />
            </div>
            <button
              onClick={() => {
                setCurrentPage('categories');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0F6832] hover:underline cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {newArrivals.map((prod, idx) => (
              <ScrollReveal key={prod.id} variant="tilt" delay={idx * 80} className="h-full">
                <ProductCard product={prod} />
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}

      {/* Featured Brands — Animorio Dual-Track Kinetic Marquee */}
      <section className="max-w-7xl mx-auto px-4">
        <ScrollReveal variant="fade-up">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center space-y-4 overflow-hidden">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F6832]">
              Trusted Mall Partners
            </span>
            <KineticTextReveal
              text="Featured Brands & Flagships"
              as="h2"
              className="text-xl sm:text-2xl font-black text-[#0D381E]"
            />
            <KineticMarquee
              items={[
                'Al-Quresh Home',
                'Zarri House',
                'Jewellery Palace',
                'Munchers Cafe',
                'Royal Vogue',
                'Cash & Carry',
              ]}
              secondaryItems={[
                'Ground Floor Appliances',
                'Swiss Horology',
                'Bridal Couture',
                'Organic Tea & Bistro',
                'Artisan Leather',
                'Fresh Bakery & Produce',
              ]}
              onItemClick={(label) => {
                if (label.toLowerCase().includes('cafe') || label.toLowerCase().includes('bistro')) {
                  setCurrentPage('munchers-cafe');
                } else if (label.toLowerCase().includes('jewel')) {
                  openJewelry();
                } else {
                  setCurrentPage('categories');
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        </ScrollReveal>
      </section>

      {/* Customer Reviews + Write a Review */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F6832]">
              Shopper Voices
            </span>
            <KineticTextReveal
              text="Customer Reviews"
              as="h2"
              className="text-2xl font-black text-[#0D381E]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {reviews.slice(0, 4).map((rev) => (
              <div
                key={rev.id}
                className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-3"
              >
                <div className="flex items-center gap-0.5 text-[#FFD500]">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-gray-700 leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
                <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#0D381E]">{rev.userName}</span>
                  <span className="text-[#0F6832] font-semibold">
                    {rev.storeName || 'Al-Quresh Mall'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="lg:col-span-4 bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-3 text-xs"
          >
            <h3 className="font-black text-sm text-[#0D381E]">Share Your Review</h3>
            <input
              type="text"
              required
              placeholder="Your name"
              value={reviewName}
              onChange={(e) => setReviewName(e.target.value)}
              className="w-full bg-[#F6FAF7] border border-gray-200 px-3 py-2 rounded-xl focus:outline-none focus:border-[#0F6832]"
            />
            <select
              value={reviewRating}
              onChange={(e) => setReviewRating(Number(e.target.value))}
              className="w-full bg-[#F6FAF7] border border-gray-200 px-3 py-2 rounded-xl font-semibold focus:outline-none focus:border-[#0F6832]"
            >
              <option value={5}>5 Stars — Excellent</option>
              <option value={4}>4 Stars — Very Good</option>
              <option value={3}>3 Stars — Good</option>
              <option value={2}>2 Stars — Fair</option>
              <option value={1}>1 Star — Poor</option>
            </select>
            <textarea
              required
              rows={3}
              placeholder="Tell us about your shopping or cafe experience..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              className="w-full bg-[#F6FAF7] border border-gray-200 px-3 py-2 rounded-xl focus:outline-none focus:border-[#0F6832]"
            />
            <button
              type="submit"
              className="w-full bg-[#0F6832] hover:bg-[#0D381E] text-white font-bold py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              Post Review
            </button>
          </form>
        </div>
      </section>

      {/* Newsletter Subscription */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-[#0D381E] text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-xl sm:text-2xl font-black">
              Subscribe for Exclusive Mall &amp; Cafe Deals
            </h3>
            <p className="text-xs text-emerald-100/80">
              Be the first to know about floor sales, Munchers Cafe combos, and fresh grocery promotions.
            </p>
          </div>
          <form
            onSubmit={handleNewsletter}
            className="flex items-center gap-2 w-full md:w-auto"
          >
            <input
              type="email"
              required
              placeholder="Enter your email address"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="flex-1 md:w-64 bg-white text-[#171717] placeholder-gray-400 px-4 py-2.5 rounded-xl text-xs font-medium outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-[#FFD500] hover:bg-[#ffc800] text-[#171717] font-black px-5 py-2.5 rounded-xl text-xs shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Subscribe</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
