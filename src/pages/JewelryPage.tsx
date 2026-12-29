import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { ScrollReveal } from '../components/ScrollReveal';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Search,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import { matchesProductSearch } from '../utils/search';

interface JewelryCategoryCard {
  name: string;
  image: string;
}

const JEWELRY_CATEGORIES: JewelryCategoryCard[] = [
  { name: 'Rings', image: '/assets/aistudio/jcat_rings_img.png' },
  { name: 'Earrings', image: '/assets/aistudio/jcat_earrings_img.png' },
  { name: 'Necklaces', image: '/assets/aistudio/jcat_necklaces_img.png' },
  { name: 'Bracelets', image: '/assets/aistudio/jcat_bracelets_img.png' },
  { name: 'Bangles', image: '/assets/aistudio/jcat_bangles_img.png' },
  { name: 'Jewelry Sets', image: '/assets/aistudio/jcat_sets_img.png' },
];

const TESTIMONIALS = [
  {
    name: 'Ayesha K.',
    quote: 'Absolutely love the quality and elegance. Highly recommended!',
    avatar: '/assets/aistudio/javatar_ayesha.png',
    rating: 5,
  },
  {
    name: 'Sara M.',
    quote: 'A perfect blend of luxury and affordability.',
    avatar: '/assets/aistudio/javatar_sara.png',
    rating: 5,
  },
  {
    name: 'Hina R.',
    quote: 'Stunning collection and superb customer service.',
    avatar: '/assets/aistudio/javatar_hina.png',
    rating: 5,
  },
  {
    name: 'Fatima Z.',
    quote: 'My bridal jewelry set arrived beautifully boxed and sparkling.',
    avatar: '/assets/aistudio/javatar_ayesha.png',
    rating: 5,
  },
  {
    name: 'Zainab A.',
    quote: 'The gold bangles look even richer in person. Will shop again!',
    avatar: '/assets/aistudio/javatar_sara.png',
    rating: 5,
  },
  {
    name: 'Mariam S.',
    quote: 'Fast insured delivery and authentic hallmark certification.',
    avatar: '/assets/aistudio/javatar_hina.png',
    rating: 5,
  },
];

const SectionHeading: React.FC<{ title: string; subtitle?: string }> = ({
  title,
  subtitle,
}) => (
  <div className="text-center mb-8 px-4">
    <div className="flex items-center justify-center gap-4 max-w-3xl mx-auto">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#2F6F3E]/55 to-[#2F6F3E]" />
      <h2 className="font-serif-luxury text-2xl sm:text-3xl md:text-[34px] font-bold text-[#102014] tracking-tight whitespace-nowrap">
        {title}
      </h2>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#2F6F3E]/55 to-[#2F6F3E]" />
    </div>
    {subtitle && (
      <p className="text-xs sm:text-sm text-[#3A4D3E] mt-1 font-medium">
        {subtitle}
      </p>
    )}
  </div>
);

export const JewelryPage: React.FC = () => {
  const {
    products,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setSelectedProductId,
    setCurrentPage,
    formatPrice,
    showToast,
  } = useApp();

  const [activeSubcategory, setActiveSubcategory] = useState<string>('All');
  const [jewelrySearch, setJewelrySearch] = useState('');
  const [onlySale, setOnlySale] = useState(false);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const collectionRef = useRef<HTMLElement>(null);

  const jewelryProducts = products.filter(
    (p) => p.category === 'Gold & Luxury Jewelry'
  );

  const displayedProducts = jewelryProducts.filter((p) => {
    const matchesSub =
      activeSubcategory === 'All' ||
      p.attributes?.Subcategory?.toLowerCase() ===
        activeSubcategory.toLowerCase();
    const matchesSale =
      !onlySale ||
      p.attributes?.Badge === 'Sale' ||
      Boolean(p.discountPercentage);
    return matchesSub && matchesSale && matchesProductSearch(p, jewelrySearch);
  });

  // Show the 4 iconic hero products first when viewing "All" without sale filter
  const orderedProducts =
    activeSubcategory === 'All' && !onlySale && !jewelrySearch.trim()
      ? [
          ...jewelryProducts.filter((p) =>
            [
              'j_ring_sparkle',
              'j_necklace_teardrop',
              'j_earrings_floral',
              'j_bangles_classic',
            ].includes(p.id)
          ),
          ...jewelryProducts.filter(
            (p) =>
              ![
                'j_ring_sparkle',
                'j_necklace_teardrop',
                'j_earrings_floral',
                'j_bangles_classic',
              ].includes(p.id)
          ),
        ]
      : displayedProducts;

  const scrollToCollection = () => {
    collectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCategorySelect = (catName: string) => {
    setOnlySale(false);
    setActiveSubcategory((prev) => (prev === catName ? 'All' : catName));
    scrollToCollection();
  };

  const handleShopSale = () => {
    setActiveSubcategory('All');
    setOnlySale(true);
    scrollToCollection();
  };

  const handleProductClick = (product: Product) => {
    setSelectedProductId(product.id);
    setCurrentPage('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    showToast(
      'Thank you for joining the Al-Quresh Gold & Jewelry circle!',
      'success'
    );
    setNewsletterEmail('');
  };

  const visibleTestimonials = [0, 1, 2].map(
    (offset) => TESTIMONIALS[(testimonialIndex + offset) % TESTIMONIALS.length]
  );

  const prevTestimonials = () => {
    setTestimonialIndex(
      (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
    );
  };

  const nextTestimonials = () => {
    setTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  return (
    <div className="bg-white text-[#102014] min-h-screen overflow-x-hidden">
      {/* 1. Luxury Emerald & White Hero Section */}
      <section className="relative bg-gradient-to-br from-[#F4FAF5] via-[#EEF7F0] to-[#DCECE0] overflow-hidden">
        {/* Left Delicate White Floral Accent */}
        <img
          src="/assets/aistudio/jhero_flowers_clean.png"
          alt=""
          aria-hidden="true"
          data-no-reveal="true"
          className="hidden md:block absolute left-0 top-0 h-full w-auto object-cover pointer-events-none select-none opacity-95 mix-blend-multiply"
        />

        {/* Right Model Portrait cleanly framed */}
        <div className="hidden md:block absolute right-0 top-0 bottom-0 w-[50%] lg:w-[48%] pointer-events-none select-none">
          <img
            src="/assets/aistudio/jhero_model.png"
            alt="Luxury diamond necklace, earrings, ring and bracelet"
            data-no-reveal="true"
            className="w-full h-full object-cover object-right-top"
          />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 md:px-14 pt-12 pb-20 md:pt-16 md:pb-24">
          <div className="max-w-lg space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.22em] text-[#17281B] uppercase">
                Timeless Elegance
              </span>
              <span className="h-px w-20 bg-gradient-to-r from-[#2E6E3B] to-transparent" />
            </div>

            <h1 className="font-serif-luxury text-4xl sm:text-5xl lg:text-[58px] font-bold leading-[1.06] text-[#0E1E12]">
              Luxury Jewelry
              <span className="block italic font-semibold text-[#064A1D] mt-1">
                for Every You
              </span>
            </h1>

            <p className="text-sm sm:text-[15px] text-[#2B3E2F] max-w-sm leading-relaxed font-medium">
              Discover exquisite designs crafted with elegance and love.
            </p>

            <div className="pt-2">
              <button
                onClick={() => {
                  setActiveSubcategory('All');
                  setOnlySale(false);
                  scrollToCollection();
                }}
                className="inline-flex items-center gap-2.5 bg-[#033F16] hover:bg-[#055820] text-white text-sm font-semibold px-7 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer"
              >
                <span>Shop the Collection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mobile Hero Portrait */}
          <div className="md:hidden mt-8 rounded-2xl overflow-hidden shadow-md border border-white/60">
            <img
              src="/assets/aistudio/jhero_model.png"
              alt="Luxury diamond jewelry showcase"
              className="w-full h-56 object-cover object-center"
            />
          </div>
        </div>

        {/* Soft white arched bottom transition */}
        <svg
          viewBox="0 0 1440 72"
          className="w-full h-10 sm:h-14 md:h-[64px] block absolute bottom-0 left-0 right-0 pointer-events-none"
          preserveAspectRatio="none"
        >
          <path
            d="M0,72 L0,20 Q720,-28 1440,20 L1440,72 Z"
            fill="#FFFFFF"
          />
        </svg>
      </section>

      {/* 2. Shop by Category */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-12">
        <SectionHeading
          title="Shop by Category"
          subtitle="Find Your Perfect Piece"
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {JEWELRY_CATEGORIES.map((cat) => {
            const isActive = activeSubcategory === cat.name && !onlySale;
            return (
              <button
                key={cat.name}
                onClick={() => handleCategorySelect(cat.name)}
                className={`group rounded-2xl bg-[#F4F6F4] p-3 pt-4 pb-3.5 text-center transition-all duration-200 cursor-pointer border ${
                  isActive
                    ? 'border-[#064A1D] ring-2 ring-[#064A1D]/15 bg-[#EDF5EE] shadow-md'
                    : 'border-transparent hover:border-[#C9DEC9] hover:shadow-md hover:-translate-y-0.5'
                }`}
              >
                <div className="h-24 flex items-center justify-center overflow-hidden mb-2">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <span
                  className={`text-xs sm:text-[13px] font-semibold block ${
                    isActive ? 'text-[#064A1D]' : 'text-[#152418]'
                  }`}
                >
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Collection */}
      <section
        ref={collectionRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 py-4 scroll-mt-28"
      >
        <SectionHeading
          title="Featured Collection"
          subtitle="Elegance in Every Detail"
        />

        {/* Jewelry Search Bar */}
        <div className="max-w-md mx-auto mb-6 relative">
          <Search className="w-4 h-4 text-[#064A1D]/60 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search rings, necklaces, bangles, bridal sets..."
            value={jewelrySearch}
            onChange={(e) => setJewelrySearch(e.target.value)}
            className="w-full bg-[#F4F8F4] border border-[#C9DEC9] pl-10 pr-9 py-2.5 rounded-full text-xs font-medium text-[#102014] placeholder-[#3A4D3E]/60 focus:outline-none focus:border-[#064A1D]"
          />
          {jewelrySearch && (
            <button
              type="button"
              onClick={() => setJewelrySearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3A4D3E] hover:text-[#064A1D]"
              aria-label="Clear jewelry search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Active filter bar */}
        {(activeSubcategory !== 'All' || onlySale || jewelrySearch.trim()) && (
          <div className="flex items-center justify-center gap-3 mb-6 text-xs">
            <span className="text-[#3A4D3E] font-medium">
              Showing:{' '}
              <strong className="text-[#064A1D]">
                {jewelrySearch.trim()
                  ? `"${jewelrySearch.trim()}"`
                  : onlySale
                  ? 'Sale Collection'
                  : activeSubcategory}
              </strong>{' '}
              ({orderedProducts.length})
            </span>
            <button
              onClick={() => {
                setActiveSubcategory('All');
                setOnlySale(false);
                setJewelrySearch('');
              }}
              className="text-[#064A1D] underline font-semibold hover:text-[#033F16] cursor-pointer"
            >
              Show All
            </button>
          </div>
        )}

        {orderedProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {orderedProducts.map((product) => {
              const badge =
                product.attributes?.Badge ||
                (product.discountPercentage ? 'Sale' : product.isNewArrival ? 'New' : undefined);
              const wishlisted = isInWishlist(product.id);

              return (
                <div
                  key={product.id}
                  className="group relative bg-[#F4F6F4] rounded-2xl p-4 flex flex-col justify-between border border-transparent hover:border-[#C9DEC9] hover:shadow-lg transition-all duration-200"
                >
                  {/* Top-left New / Sale badge */}
                  {badge && (
                    <span className="absolute top-3.5 left-3.5 z-10 bg-[#05471C] text-white text-[11px] font-bold px-3 py-0.5 rounded-full shadow-sm">
                      {badge}
                    </span>
                  )}

                  {/* Top-right Wishlist Heart */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product);
                    }}
                    className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-white/80 hover:bg-white text-[#142317] transition-all cursor-pointer shadow-xs"
                    title={
                      wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'
                    }
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        wishlisted
                          ? 'fill-[#064A1D] text-[#064A1D]'
                          : 'text-[#142317]'
                      }`}
                    />
                  </button>

                  {/* Product Studio Image */}
                  <div
                    onClick={() => handleProductClick(product)}
                    className="h-44 sm:h-48 flex items-center justify-center cursor-pointer overflow-hidden my-2"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="pt-2 space-y-1.5">
                    <h3
                      onClick={() => handleProductClick(product)}
                      className="font-semibold text-[15px] text-[#111E14] leading-snug cursor-pointer hover:text-[#064A1D] transition-colors line-clamp-1"
                    >
                      {product.name}
                    </h3>

                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="font-bold text-[15px] text-[#111E14]">
                        {formatPrice(product.price)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-xs text-[#7D8A7F] line-through">
                          {formatPrice(product.originalPrice)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-0.5">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, idx) => (
                          <Star
                            key={idx}
                            className="w-3.5 h-3.5 text-[#F5B92A] fill-[#F5B92A]"
                          />
                        ))}
                        <span className="text-[11px] text-[#4C5C50] font-medium ml-1 tabular-nums">
                          ({product.rating.toFixed(1)})
                        </span>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(product);
                        }}
                        className="inline-flex items-center gap-1 bg-[#033F16] hover:bg-[#055820] text-white text-[11px] font-semibold px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                        title="Add to Cart"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#F4F6F4] rounded-2xl p-12 text-center space-y-3">
            <p className="text-sm font-semibold text-[#152418]">
              No pieces found matching this selection.
            </p>
            <button
              onClick={() => {
                setActiveSubcategory('All');
                setOnlySale(false);
                setJewelrySearch('');
              }}
              className="bg-[#033F16] text-white text-xs font-semibold px-5 py-2 rounded-full cursor-pointer"
            >
              View Entire Collection
            </button>
          </div>
        )}
      </section>

      {/* 4. Limited Time Offer Velvet Banner */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 my-12">
        <ScrollReveal variant="curtain">
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#022A0E] via-[#044118] to-[#05531E] min-h-[168px] flex items-center shadow-lg">
          {/* Right Diamond Ring on Velvet */}
          <div className="hidden sm:block absolute right-0 top-0 bottom-0 w-[44%] lg:w-[40%] pointer-events-none select-none">
            <img
              src="/assets/aistudio/joffer_ring_clean.png"
              alt="Diamond halo gold ring on emerald velvet"
              className="w-full h-full object-cover object-center"
            />
          </div>

          <div className="relative z-10 w-full px-6 sm:px-10 py-8 flex flex-col md:flex-row md:items-end gap-6 md:gap-12">
            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <span className="font-serif-luxury text-sm sm:text-base text-white/95 font-medium">
                  Limited Time Offer
                </span>
                <span className="h-px w-20 bg-[#66B853]/70" />
              </div>

              <h3 className="font-serif-luxury text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-tight">
                Up to{' '}
                <span className="text-[#96F54C]">50% OFF</span>
              </h3>

              <p className="text-xs sm:text-sm text-emerald-100/90 font-medium">
                Add a touch of luxury to your collection!
              </p>
            </div>

            <div className="shrink-0">
              <button
                onClick={handleShopSale}
                className="inline-flex items-center gap-2 bg-[#96F54C] hover:bg-[#82E03A] text-[#05290F] font-bold text-xs sm:text-sm px-6 py-2.5 rounded-full shadow-md transition-all cursor-pointer"
              >
                <span>Shop Sale</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        </ScrollReveal>
      </section>

      {/* 5. Our Trusted Brands */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-2 pb-10">
        <SectionHeading title="Our Trusted Brands" />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 items-center gap-y-6 divide-x-0 lg:divide-x divide-[#D3DDD5]">
          <div className="flex flex-col items-center justify-center px-3 py-1 text-[#111812]">
            <svg
              viewBox="0 0 28 22"
              className="w-6 h-5 mb-0.5 fill-current"
              aria-hidden="true"
            >
              <path d="M18.5 2c-2 0-3.3 1.4-3.6 3.5-.3 1.8.4 3.4-.8 4.8-1.1 1.2-3.2 1.2-4.7 1-1.9-.2-4.4-.5-5.6 1.5 2-.5 3.6.3 5.2 1.3 1.8 1.2 4.1 2.2 6.8 1.6 3.2-.7 6.2-3.6 6.2-7.8 0-3.4-1.5-5.9-3.5-5.9zM6 17.5c2.2 1.4 5.8 2.2 9.4 1.5 3.2-.6 5.9-2.4 7.1-4.8-2.3 1.9-5.4 3-8.6 3-3 0-5.8-.7-7.9-2z" />
            </svg>
            <span className="font-serif-luxury text-xs tracking-[0.14em] font-semibold">
              SWAROVSKI
            </span>
          </div>

          <div className="flex items-center justify-center px-3 py-1 text-[#111812]">
            <span className="text-sm sm:text-[15px] tracking-[0.18em] font-semibold uppercase">
              Pand<span className="relative">ö</span>ra
            </span>
          </div>

          <div className="flex items-center justify-center px-3 py-1 text-[#111812]">
            <span className="font-script-luxury text-3xl sm:text-[34px] leading-none">
              Cartier
            </span>
          </div>

          <div className="flex items-center justify-center px-3 py-1 text-[#111812]">
            <span className="font-serif-luxury text-sm sm:text-[15px] tracking-[0.06em] font-semibold">
              TIFFANY &amp; CO.
            </span>
          </div>

          <div className="flex flex-col items-center justify-center px-3 py-1 text-[#111812]">
            <svg
              viewBox="0 0 28 18"
              className="w-5 h-3.5 mb-0.5 fill-current"
              aria-hidden="true"
            >
              <path d="M5 15L2 5l6 4 6-7 6 7 6-4-3 10H5zm0 2h18v1H5v-1z" />
            </svg>
            <span className="font-serif-luxury text-xs tracking-[0.22em] font-bold">
              ROLEX
            </span>
          </div>

          <div className="flex items-center justify-center px-3 py-1 text-[#111812]">
            <span className="font-serif-luxury text-sm sm:text-[15px] tracking-[0.22em] font-semibold">
              BVLGARI
            </span>
          </div>
        </div>
      </section>

      {/* 6. What Our Customers Say */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-2 pb-14">
        <SectionHeading title="What Our Customers Say" />

        <div className="relative flex items-center gap-2 sm:gap-4">
          <button
            onClick={prevTestimonials}
            aria-label="Previous reviews"
            className="w-9 h-9 rounded-full border border-[#B8C4BA] bg-white hover:bg-[#EDF5EE] text-[#1C2E20] flex items-center justify-center shrink-0 transition-colors cursor-pointer shadow-xs"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
            {visibleTestimonials.map((item) => (
              <div
                key={item.name}
                className="bg-[#F4F6F4] rounded-2xl p-4 sm:p-5 flex items-center gap-4 border border-transparent hover:border-[#D4E2D6] transition-colors"
              >
                <img
                  src={item.avatar}
                  alt={item.name}
                  className="w-16 h-16 rounded-full object-cover shrink-0 border-2 border-white shadow-sm"
                />
                <div className="space-y-1 min-w-0">
                  <p className="text-xs text-[#1E2E21] leading-relaxed font-medium">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <p className="text-xs font-bold text-[#0F1E12]">
                    {item.name}
                  </p>
                  <div className="flex items-center gap-0.5 pt-0.5">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5 text-[#F5B92A] fill-[#F5B92A]"
                      />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={nextTestimonials}
            aria-label="Next reviews"
            className="w-9 h-9 rounded-full border border-[#B8C4BA] bg-white hover:bg-[#EDF5EE] text-[#1C2E20] flex items-center justify-center shrink-0 transition-colors cursor-pointer shadow-xs"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 7. Join Our Newsletter Emerald Velvet Strip */}
      <section className="relative bg-gradient-to-r from-[#022A0E] via-[#044118] to-[#022A0E] overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-6 px-4 sm:px-6 lg:pr-10 py-6 lg:py-0 lg:min-h-[116px]">
          {/* Left Emerald Gift Box */}
          <div className="hidden lg:block w-60 h-[116px] shrink-0 overflow-hidden -ml-6">
            <img
              src="/assets/aistudio/jnews_gift_clean.png"
              alt="Luxury emerald gift box"
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Copy */}
          <div className="text-center lg:text-left">
            <h3 className="font-serif-luxury text-xl sm:text-2xl font-bold text-white">
              Join Our Newsletter
            </h3>
            <p className="text-xs text-emerald-100/85 mt-0.5">
              Get exclusive offers, new arrivals and style inspiration.
            </p>
          </div>

          {/* Email Pill Form */}
          <form
            onSubmit={handleNewsletterSubmit}
            className="flex items-center bg-white rounded-full p-1 pl-4 w-full max-w-md shadow-md"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 bg-transparent text-xs sm:text-sm text-[#102014] placeholder-gray-400 outline-none min-w-0"
            />
            <button
              type="submit"
              className="bg-[#96F54C] hover:bg-[#82E03A] text-[#05290F] font-bold text-xs sm:text-sm px-6 py-2 rounded-full shrink-0 transition-colors cursor-pointer"
            >
              Subscribe
            </button>
          </form>

          {/* Right Script Accent */}
          <div className="hidden xl:flex flex-col items-center text-white/95 shrink-0 pr-2 -rotate-6 select-none">
            <span className="font-script-luxury text-3xl leading-none">
              Stay Stylish
            </span>
            <Heart className="w-5 h-5 mt-0.5 text-white/85" strokeWidth={1.6} />
          </div>
        </div>
      </section>
    </div>
  );
};
