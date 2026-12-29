import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MOCK_CATEGORIES } from '../mockData';
import { ProductCard } from '../components/ProductCard';
import { JewelryPage } from './JewelryPage';
import { Filter, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { matchesProductSearch } from '../utils/search';

export const CategoriesPage: React.FC = () => {
  const { products, selectedCategory, setSelectedCategory, searchQuery, setSearchQuery } = useApp();
  const [selectedStoreFilter, setSelectedStoreFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'rating'>('featured');

  if (selectedCategory === 'Gold & Luxury Jewelry' && !searchQuery.trim()) {
    return <JewelryPage />;
  }

  const storeOptions = Array.from(
    new Map(products.map((p) => [p.storeId, p.storeName])).entries()
  );

  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory ? p.category.toLowerCase() === selectedCategory.toLowerCase() : true;
    const matchesStore = selectedStoreFilter === 'all' || p.storeId === selectedStoreFilter;
    const matchesSearch = matchesProductSearch(p, searchQuery);
    return matchesCategory && matchesStore && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-10">
      {/* Header Banner */}
      <div className="bg-[#0D381E] text-white p-8 md:p-12 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#FFD500]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-3 z-10">
          <span className="bg-[#0F6832] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Al-Quresh Mall Collections
          </span>
          <h1 className="text-3xl md:text-5xl font-black">
            {searchQuery.trim()
              ? `Search: "${searchQuery.trim()}"`
              : selectedCategory
              ? selectedCategory
              : 'All Mall Collections'}
          </h1>
          <p className="text-sm text-emerald-100 max-w-xl">
            Explore Munchers Cafe treats, toys, trendy clothes, Pakistani stitched &amp; unstitched suits, beauty kits, home bedding, and electronics under one roof.
          </p>
        </div>
        <div className="z-10 bg-[#0A2A16] p-4 rounded-2xl border border-emerald-800 text-center">
          <p className="text-2xl font-black text-[#FFD500]">{filteredProducts.length}</p>
          <p className="text-xs text-emerald-300 font-semibold uppercase">Products Available</p>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-4 py-2 rounded-xl font-bold text-xs shrink-0 transition-all shadow-sm ${
            !selectedCategory
              ? 'bg-[#0F6832] text-white shadow-md'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          All Categories
        </button>
        <button
          onClick={() => setSelectedCategory('Gold & Luxury Jewelry')}
          className="px-4 py-2 rounded-xl font-bold text-xs shrink-0 transition-all shadow-sm bg-emerald-50 text-[#064A1D] hover:bg-[#064A1D] hover:text-white border border-emerald-200"
        >
          Gold &amp; Luxury Jewelry
        </button>
        {MOCK_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.name)}
            className={`px-4 py-2 rounded-xl font-bold text-xs shrink-0 transition-all shadow-sm ${
              selectedCategory === cat.name
                ? 'bg-[#0F6832] text-white shadow-md'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-6 rounded-3xl shadow-md border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="w-full md:w-96 relative flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search products, brands, suits, watches..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 text-[#171717] pl-10 pr-9 py-2.5 rounded-xl text-xs font-medium border border-gray-200 focus:outline-none focus:border-[#36A852]"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto justify-end">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-500">Store:</span>
            <select
              value={selectedStoreFilter}
              onChange={(e) => setSelectedStoreFilter(e.target.value)}
              className="bg-gray-50 border border-gray-200 text-[#171717] text-xs font-semibold px-3 py-2 rounded-xl outline-none"
            >
              <option value="all">All Stores</option>
              {storeOptions.map(([id, name]) => (
                <option key={id} value={id}>{name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-500">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-gray-50 border border-gray-200 text-[#171717] text-xs font-semibold px-3 py-2 rounded-xl outline-none"
            >
              <option value="featured">Featured / Default</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-16 text-center shadow border border-gray-100 space-y-4">
          <Sparkles className="w-12 h-12 text-[#FFD500] mx-auto" />
          <h3 className="font-bold text-xl text-[#171717]">No products found</h3>
          <p className="text-xs text-gray-500">Try adjusting your search criteria or category filter.</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {(selectedCategory || selectedStoreFilter !== 'all') && searchQuery.trim() && (
              <button
                onClick={() => { setSelectedCategory(null); setSelectedStoreFilter('all'); }}
                className="px-6 py-2.5 bg-[#0F6832] text-white font-bold text-xs rounded-xl shadow cursor-pointer"
              >
                Search &ldquo;{searchQuery.trim()}&rdquo; in All Categories
              </button>
            )}
            <button
              onClick={() => { setSelectedCategory(null); setSearchQuery(''); setSelectedStoreFilter('all'); }}
              className="px-6 py-2.5 bg-[#FFD500] text-[#171717] font-bold text-xs rounded-xl shadow cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
