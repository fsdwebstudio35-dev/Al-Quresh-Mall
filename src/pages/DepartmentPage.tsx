import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { MALL_DEPARTMENTS } from '../data/mallDepartments';
import { ProductCard } from '../components/ProductCard';
import {
  ArrowRight,
  Building2,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { matchesProductSearch } from '../utils/search';

export const DepartmentPage: React.FC = () => {
  const {
    products,
    selectedDepartment,
    setSelectedDepartment,
    setSelectedCategory,
    setCurrentPage,
  } = useApp();

  const [activeSubGroup, setActiveSubGroup] = useState<string>('ALL');
  const [activeSubCat, setActiveSubCat] = useState<string>('ALL');
  const [localSearch, setLocalSearch] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'rating'>('featured');

  const dept =
    MALL_DEPARTMENTS.find((d) => d.id === selectedDepartment) ||
    MALL_DEPARTMENTS[0];

  useEffect(() => {
    setActiveSubGroup('ALL');
    setActiveSubCat('ALL');
    setLocalSearch('');
  }, [selectedDepartment]);

  const deptProducts = products.filter((p) => {
    if (p.attributes?.Department === dept.id) return true;
    const allDeptCats = dept.subGroups.flatMap((g) => g.categories.map((c) => c.toLowerCase()));
    if (allDeptCats.includes(p.category.toLowerCase())) return true;
    if (dept.id === 'lifestyle' && p.category === 'Gold & Luxury Jewelry') return true;
    if (dept.id === 'grocery' && p.category === 'Grocery') return true;
    if (dept.id === 'ground-floor' && p.category === 'Electronics') return true;
    if (dept.id === 'first-floor' && (p.category === 'Clothes' || p.category === 'Home & Living')) return true;
    return false;
  });

  const filteredProducts = deptProducts
    .filter((p) => {
      const matchesGroup =
        activeSubGroup === 'ALL' ||
        (p.attributes?.SubGroup?.toUpperCase() === activeSubGroup.toUpperCase());
      const matchesSubCat =
        activeSubCat === 'ALL' ||
        p.category.toLowerCase() === activeSubCat.toLowerCase() ||
        p.attributes?.SubCategory?.toLowerCase() === activeSubCat.toLowerCase() ||
        (activeSubCat === 'Jewellery Palace' && p.category === 'Gold & Luxury Jewelry');
      const matchesQuery = matchesProductSearch(p, localSearch);
      return matchesGroup && matchesSubCat && matchesQuery;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0;
    });

  const activeGroupObj =
    activeSubGroup === 'ALL'
      ? null
      : dept.subGroups.find((g) => g.title === activeSubGroup) || null;

  const visibleCategories = activeGroupObj
    ? activeGroupObj.categories
    : dept.subGroups.flatMap((g) => g.categories);

  return (
    <div className="bg-[#FAF8F5] min-h-screen pb-16">
      {/* Department Switcher Tabs */}
      <div className="bg-white border-b border-gray-200 sticky top-[104px] z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-2 overflow-x-auto scrollbar-none">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
            <Building2 className="w-3.5 h-3.5 text-[#0F6832]" />
            <span>Floors:</span>
          </span>
          {MALL_DEPARTMENTS.map((d) => (
            <button
              key={d.id}
              onClick={() => {
                setSelectedDepartment(d.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                d.id === dept.id
                  ? 'bg-[#0F6832] text-white shadow-sm'
                  : 'bg-[#F0F2F5] text-gray-700 hover:bg-emerald-50 hover:text-[#0F6832]'
              }`}
            >
              {d.name}
            </button>
          ))}
          <button
            onClick={() => {
              setCurrentPage('munchers-cafe');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 bg-[#FFD500] text-[#171717] hover:bg-[#ffc800] transition-all flex items-center gap-1.5 cursor-pointer ml-auto"
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>Munchers Cafe</span>
          </button>
        </div>
      </div>

      {/* Department Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 pt-6">
        <div className="relative rounded-3xl overflow-hidden bg-[#0D381E] text-white shadow-xl grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center space-y-3 z-10">
            <span className="inline-flex w-fit items-center gap-1.5 bg-[#FFD500] text-[#171717] text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
              <Store className="w-3 h-3" />
              <span>{dept.floorLabel}</span>
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              {dept.name}
            </h1>
            <p className="text-sm font-semibold text-[#FFD500]">{dept.tagline}</p>
            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-xl leading-relaxed">
              {dept.description}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <span className="text-xs bg-white/10 border border-white/20 px-3.5 py-1.5 rounded-xl font-bold tabular-nums">
                {deptProducts.length} Products Available
              </span>
              {dept.id === 'lifestyle' && (
                <button
                  onClick={() => {
                    setSelectedCategory('Gold & Luxury Jewelry');
                    setCurrentPage('jewelry');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 bg-[#FFD500] hover:bg-[#ffc800] text-[#171717] font-extrabold px-4 py-1.5 rounded-xl text-xs transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Open Jewellery Palace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full">
            <img
              src={dept.bannerImage}
              alt={dept.name}
              data-no-reveal="true"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/assets/aistudio/hero_banner_clean.png';
              }}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Sub-Department Section Groups (e.g. HOME, MEN'S FASHION, LADIES FASHION) */}
      <section className="max-w-7xl mx-auto px-4 pt-8 space-y-4">
        {dept.subGroups.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setActiveSubGroup('ALL');
                setActiveSubCat('ALL');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeSubGroup === 'ALL'
                  ? 'bg-[#0D381E] text-[#FFD500] shadow-sm'
                  : 'bg-white text-gray-700 border border-gray-200 hover:border-[#0F6832]'
              }`}
            >
              All Sections
            </button>
            {dept.subGroups.map((group) => (
              <button
                key={group.title}
                onClick={() => {
                  setActiveSubGroup(group.title);
                  setActiveSubCat('ALL');
                }}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  activeSubGroup === group.title
                    ? 'bg-[#0D381E] text-[#FFD500] shadow-sm'
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-[#0F6832]'
                }`}
              >
                {group.title}
              </button>
            ))}
          </div>
        )}

        {/* Category Filter Bar */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveSubCat('ALL')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeSubCat === 'ALL'
                  ? 'bg-[#0F6832] text-white'
                  : 'bg-gray-50 text-gray-700 border border-gray-200 hover:border-[#0F6832]'
              }`}
            >
              All ({deptProducts.length})
            </button>
            {Array.from(new Set(visibleCategories)).map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  if (cat === 'Jewellery Palace') {
                    setSelectedCategory('Gold & Luxury Jewelry');
                    setCurrentPage('jewelry');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    return;
                  }
                  setActiveSubCat(cat);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeSubCat === cat
                    ? 'bg-[#0F6832] text-white'
                    : 'bg-gray-50 text-gray-700 border border-gray-200 hover:border-[#0F6832] hover:text-[#0F6832]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-gray-100">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={`Search in ${dept.name}...`}
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="w-full bg-[#F0F2F5] pl-9 pr-8 py-2 rounded-xl text-xs font-medium text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#0F6832]"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => setLocalSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label="Clear department search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end text-xs">
              <span className="text-gray-500 font-semibold tabular-nums">
                Showing {filteredProducts.length} items
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-gray-50 border border-gray-200 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 outline-none focus:border-[#0F6832]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Product Listing Grid */}
      <section className="max-w-7xl mx-auto px-4 pt-6">
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm space-y-3">
            <ShoppingBag className="w-10 h-10 text-[#0F6832] mx-auto" />
            <h3 className="text-lg font-black text-[#0D381E]">
              No matching products in this filter
            </h3>
            <p className="text-xs text-gray-500">
              Try clearing your filter to browse everything in {dept.name}.
            </p>
            <button
              onClick={() => {
                setActiveSubGroup('ALL');
                setActiveSubCat('ALL');
                setLocalSearch('');
              }}
              className="px-5 py-2 bg-[#0F6832] text-white font-bold text-xs rounded-xl cursor-pointer"
            >
              Show All {dept.name} Products
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
