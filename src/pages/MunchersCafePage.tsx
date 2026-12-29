import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  CAFE_CATEGORIES,
  CAFE_DEALS,
  DEPT_IMAGES,
} from '../data/mallDepartments';
import {
  ArrowRight,
  Clock,
  Flame,
  Package,
  Search,
  ShoppingBag,
  Star,
  Truck,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { Product } from '../types';
import { ScrollReveal } from '../components/ScrollReveal';
import { matchesProductSearch } from '../utils/search';

export const MunchersCafePage: React.FC = () => {
  const {
    products,
    addToCart,
    orders,
    formatPrice,
    setCurrentPage,
    setSelectedProductId,
    showToast,
  } = useApp();

  const [selectedFoodCat, setSelectedFoodCat] = useState<string>('All');
  const [cafeSearch, setCafeSearch] = useState<string>('');
  const [fulfillment, setFulfillment] = useState<'Delivery' | 'Pickup'>('Delivery');

  const cafeProducts = products.filter(
    (p) => p.attributes?.Department === 'cafe' || p.storeName === 'Munchers Cafe'
  );

  const filteredMenu = cafeProducts.filter((item) => {
    const matchesCat =
      selectedFoodCat === 'All' ||
      item.category.toLowerCase() === selectedFoodCat.toLowerCase() ||
      item.attributes?.FoodCategory?.toLowerCase() === selectedFoodCat.toLowerCase();
    return matchesCat && matchesProductSearch(item, cafeSearch);
  });

  const cafeOrders = orders.filter(
    (o) =>
      o.orderType === 'cafe' ||
      o.items.some((i) => i.product.storeName === 'Munchers Cafe')
  );

  const handleAddDeal = (deal: (typeof CAFE_DEALS)[number]) => {
    const dealProduct: Product = {
      id: deal.id,
      storeId: 's_cafe',
      storeName: 'Munchers Cafe',
      name: deal.title,
      slug: deal.id,
      category: 'Hot Corner',
      price: deal.price,
      originalPrice: deal.originalPrice,
      discountPercentage: Math.round(
        ((deal.originalPrice - deal.price) / deal.originalPrice) * 100
      ),
      rating: 5.0,
      reviewCount: 98,
      image: deal.image,
      images: [deal.image],
      description: deal.subtitle,
      inStock: true,
      stockQuantity: 50,
      attributes: { Department: 'cafe', Fulfillment: fulfillment },
    };
    addToCart(dealProduct, 1);
  };

  const handleFulfillmentToggle = (mode: 'Delivery' | 'Pickup') => {
    setFulfillment(mode);
    localStorage.setItem('alquresh_fulfillment', mode);
    showToast(`Munchers Cafe order mode set to ${mode}.`, 'info');
  };

  return (
    <div className="bg-[#FAF8F5] min-h-screen pb-16">
      {/* 1. Munchers Cafe Hero Banner */}
      <section className="relative bg-neutral-900 text-white overflow-hidden">
        <img
          src={DEPT_IMAGES.munchersHero}
          alt="Munchers Cafe Feast"
          data-no-reveal="true"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/assets/aistudio/hero_banner_clean.png';
          }}
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-14 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-xl space-y-4 bg-black/45 backdrop-blur-sm border border-white/15 rounded-3xl p-6 sm:p-7 shadow-2xl">
            <span className="inline-flex items-center gap-1.5 bg-[#FFD500] text-[#171717] text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow">
              <UtensilsCrossed className="w-3.5 h-3.5" />
              <span>Al-Quresh Mall Food Brand</span>
            </span>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none drop-shadow-sm">
              MUNCHERS <span className="text-[#FFD500]">CAFE</span>
            </h1>

            <p className="text-base sm:text-lg font-extrabold tracking-[0.14em] text-[#FFD500] uppercase">
              &ldquo;NOT JUST FOOD, IT&rsquo;S A VIBE&rdquo;
            </p>

            <p className="text-xs sm:text-sm text-gray-100 max-w-lg leading-relaxed">
              Fresh wood-fired pizza, double smash burgers, creamy pasta, crispy
              wraps, donner sandwiches, loaded fries, hot brews, and chilled drinks
              crafted fresh to order.
            </p>

            {/* Delivery / Pickup Selector */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="inline-flex bg-black/40 border border-white/25 p-1 rounded-xl">
                <button
                  onClick={() => handleFulfillmentToggle('Delivery')}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    fulfillment === 'Delivery'
                      ? 'bg-[#FFD500] text-[#171717] shadow'
                      : 'text-white hover:bg-white/15'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Delivery</span>
                </button>
                <button
                  onClick={() => handleFulfillmentToggle('Pickup')}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    fulfillment === 'Pickup'
                      ? 'bg-[#FFD500] text-[#171717] shadow'
                      : 'text-white hover:bg-white/15'
                  }`}
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>Pickup</span>
                </button>
              </div>

              <button
                onClick={() => {
                  setCurrentPage('checkout');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 bg-[#0F6832] hover:bg-[#0D381E] border border-emerald-400/30 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition-all cursor-pointer shadow-lg"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-black/50 backdrop-blur-md border border-white/25 rounded-2xl p-5 min-w-[220px] space-y-2 text-xs shadow-2xl">
            <p className="font-black text-[#FFD500] uppercase tracking-wider text-[10px]">
              Service Mode
            </p>
            <p className="font-bold text-base text-white">
              {fulfillment === 'Delivery' ? 'Express Hot Delivery' : 'In-Mall Counter Pickup'}
            </p>
            <p className="text-gray-100 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#FFD500]" />
              <span>{fulfillment === 'Delivery' ? '25–35 mins to door' : '12–15 mins ready'}</span>
            </p>
          </div>
        </div>
      </section>

      {/* 2. Special Deals & Combo Offers */}
      <section className="max-w-7xl mx-auto px-4 pt-10">
        <div className="flex items-center justify-between mb-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F6832]">
              Limited Time Combos
            </span>
            <h2 className="text-2xl font-black text-[#0D381E] flex items-center gap-2">
              <Flame className="w-5 h-5 text-[#FF3838]" />
              <span>Special Deals &amp; Combo Offers</span>
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CAFE_DEALS.map((deal, idx) => (
            <ScrollReveal key={deal.id} variant={idx % 2 === 0 ? 'left' : 'right'} delay={idx * 90}>
            <div
              className="bg-white rounded-3xl overflow-hidden shadow-md border border-gray-100 grid grid-cols-1 sm:grid-cols-12 items-stretch group h-full"
            >
              <div className="sm:col-span-5 relative min-h-[180px] overflow-hidden">
                <img
                  src={deal.image}
                  alt={deal.title}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/assets/aistudio/cat_hd_01_cafe.png';
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 bg-[#FF3838] text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow">
                  {deal.badge}
                </span>
              </div>
              <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h3 className="font-black text-lg text-[#0D381E]">
                    {deal.title}
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {deal.subtitle}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="text-xl font-black text-[#0F6832]">
                      {formatPrice(deal.price)}
                    </span>
                    <span className="text-xs text-gray-400 line-through">
                      {formatPrice(deal.originalPrice)}
                    </span>
                  </div>
                  <button
                    onClick={() => handleAddDeal(deal)}
                    className="inline-flex items-center gap-1.5 bg-[#FFD500] hover:bg-[#ffc800] text-[#171717] font-black px-4 py-2 rounded-xl text-xs shadow-sm cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Add Combo</span>
                  </button>
                </div>
              </div>
            </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 3. Full Food Menu Categories */}
      <section className="max-w-7xl mx-auto px-4 pt-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F6832]">
              Fresh Made To Order
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0D381E]">
              Munchers Cafe Menu
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {CAFE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedFoodCat(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  selectedFoodCat === cat
                    ? 'bg-[#0F6832] text-white shadow-sm'
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-[#0F6832]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Cafe Menu Search Bar */}
        <div className="bg-white border border-gray-100 rounded-2xl p-3.5 mb-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search burgers, pizza, pasta, drinks..."
              value={cafeSearch}
              onChange={(e) => setCafeSearch(e.target.value)}
              className="w-full bg-[#F6FAF7] border border-gray-200 pl-9 pr-9 py-2 rounded-xl text-xs font-medium text-[#171717] focus:outline-none focus:border-[#0F6832]"
            />
            {cafeSearch && (
              <button
                type="button"
                onClick={() => setCafeSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                aria-label="Clear cafe search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <span className="text-xs font-semibold text-gray-500">
            Showing {filteredMenu.length} delicious items
          </span>
        </div>

        {/* Food Cards Grid */}
        {filteredMenu.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-gray-100 shadow-sm space-y-3">
            <UtensilsCrossed className="w-9 h-9 text-[#0F6832] mx-auto" />
            <h3 className="font-black text-base text-[#0D381E]">No menu items match your search</h3>
            <p className="text-xs text-gray-500">Try searching for pizza, burger, fries, pasta, or drinks.</p>
            <button
              type="button"
              onClick={() => { setCafeSearch(''); setSelectedFoodCat('All'); }}
              className="px-5 py-2 bg-[#FFD500] text-[#171717] font-black text-xs rounded-xl shadow cursor-pointer"
            >
              Show Full Menu
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredMenu.map((item) => (
            <div
              key={item.id}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-100 flex flex-col transition-all duration-300"
            >
              <div
                onClick={() => {
                  setSelectedProductId(item.id);
                  setCurrentPage('product-detail');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="relative h-44 overflow-hidden cursor-pointer bg-gray-100"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/assets/aistudio/cat_hd_01_cafe.png';
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {item.discountPercentage && (
                  <span className="absolute top-2.5 left-2.5 bg-[#FF3838] text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                    -{item.discountPercentage}%
                  </span>
                )}
                <span className="absolute bottom-2.5 left-2.5 bg-[#0D381E]/90 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#FFD500]" />
                  {item.attributes?.PrepTime || '15 mins'}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-[#0F6832]">{item.category}</span>
                    <span className="flex items-center gap-1 font-bold text-gray-700">
                      <Star className="w-3 h-3 text-[#FFD500] fill-current" />
                      {item.rating}
                    </span>
                  </div>
                  <h3 className="font-black text-sm text-[#171717] line-clamp-1">
                    {item.name}
                  </h3>
                  <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <div className="flex items-baseline gap-1.5 tabular-nums">
                    <span className="text-base font-black text-[#0D381E]">
                      {formatPrice(item.price)}
                    </span>
                    {item.originalPrice && (
                      <span className="text-[11px] text-gray-400 line-through">
                        {formatPrice(item.originalPrice)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => addToCart(item, 1)}
                      className="bg-[#FFD500] hover:bg-[#ffc800] text-[#171717] font-black text-[11px] px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => {
                        addToCart(item, 1);
                        setCurrentPage('checkout');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="bg-[#0F6832] hover:bg-[#0D381E] text-white font-bold text-[11px] px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                    >
                      Order
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </section>

      {/* 4. Cafe Order Tracking */}
      <section className="max-w-7xl mx-auto px-4 pt-12">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-black text-[#0D381E]">
                Live Food Order Tracking
              </h3>
              <p className="text-xs text-gray-500">
                Track active Munchers Cafe delivery and pickup orders.
              </p>
            </div>
            <button
              onClick={() => {
                setCurrentPage('customer-dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-xs font-bold text-[#0F6832] hover:underline cursor-pointer"
            >
              View All Orders
            </button>
          </div>

          {cafeOrders.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cafeOrders.slice(0, 4).map((ord) => (
                <div
                  key={ord.id}
                  className="bg-[#F6FAF7] border border-[#E2EBE5] rounded-2xl p-4 flex items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1">
                    <p className="font-black text-[#0D381E]">{ord.orderNumber}</p>
                    <p className="text-gray-600">
                      {ord.fulfillmentType || 'Delivery'} &bull; {ord.items.length} items
                    </p>
                    <p className="text-[11px] text-[#0F6832] font-semibold">
                      Tracking: {ord.trackingNumber}
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <span className="inline-block bg-[#FFD500] text-[#171717] text-[10px] font-black px-2.5 py-0.5 rounded-full">
                      {ord.status}
                    </span>
                    <p className="font-black text-[#0D381E] tabular-nums">
                      {formatPrice(ord.totalAmount)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#F6FAF7] rounded-2xl p-6 text-center text-xs text-gray-600">
              No active cafe orders yet. Add any menu item or combo above to place your first Munchers Cafe order!
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
