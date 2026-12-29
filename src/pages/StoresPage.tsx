import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { StoreCard } from '../components/StoreCard';
import { Store, Search, Crown, ShieldCheck, X } from 'lucide-react';
import { matchesStoreSearch } from '../utils/search';

export const StoresPage: React.FC = () => {
  const { stores } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');

  const filteredStores = stores.filter((store) => {
    const matchesSearch = matchesStoreSearch(store, searchTerm);
    const matchesCategory = selectedCategoryFilter === 'all' || store.category === selectedCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-10">
      {/* Header */}
      <div className="bg-[#171717] text-white p-8 md:p-12 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#36A852]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-3 z-10">
          <span className="bg-[#FFD500] text-[#171717] text-xs font-bold px-3 py-1 rounded-full uppercase">
            Multi-Vendor Hub
          </span>
          <h1 className="text-3xl md:text-5xl font-black">
            Al-Quresh Mall Flagship Stores
          </h1>
          <p className="text-sm text-gray-300 max-w-xl">
            Explore world-renowned boutiques, master jewelers, luxury watchmakers, and tech flagships under one magnificent roof.
          </p>
        </div>
        <div className="z-10 bg-[#151515] p-4 rounded-2xl border border-gray-800 text-center">
          <p className="text-2xl font-black text-[#36A852]">{stores.length}</p>
          <p className="text-xs text-gray-400 font-semibold uppercase">Verified Stores</p>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="bg-white p-6 rounded-3xl shadow-md border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="w-full md:w-96 relative">
          <input
            type="text"
            placeholder="Search flagship stores, categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-50 text-[#171717] pl-10 pr-9 py-2.5 rounded-xl text-xs font-medium border border-gray-200 focus:outline-none focus:border-[#36A852]"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
              aria-label="Clear store search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <span className="text-xs font-bold text-gray-500">Category:</span>
          <select
            value={selectedCategoryFilter}
            onChange={(e) => setSelectedCategoryFilter(e.target.value)}
            className="bg-gray-50 border border-gray-200 text-[#171717] text-xs font-semibold px-3 py-2 rounded-xl outline-none"
          >
            <option value="all">All Categories</option>
            <option value="Gold & Luxury Jewelry">Gold & Luxury Jewelry</option>
            <option value="High-End Electronics">High-End Electronics</option>
            <option value="Oriental Perfumes & Oud">Oriental Perfumes & Oud</option>
            <option value="Swiss Timepieces & Watches">Swiss Timepieces & Watches</option>
            <option value="Royal Fashion & Couture">Royal Fashion & Couture</option>
          </select>
        </div>
      </div>

      {/* Stores Grid */}
      {filteredStores.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredStores.map((store) => (
            <StoreCard key={store.id} store={store} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center shadow border border-gray-100 space-y-3">
          <Store className="w-10 h-10 text-[#36A852] mx-auto" />
          <h3 className="font-bold text-lg text-[#171717]">No matching stores found</h3>
          <p className="text-xs text-gray-500">Try a different search keyword or reset your category filter.</p>
          <button
            type="button"
            onClick={() => { setSearchTerm(''); setSelectedCategoryFilter('all'); }}
            className="px-5 py-2 bg-[#FFD500] text-[#171717] font-bold text-xs rounded-xl shadow cursor-pointer"
          >
            Show All Stores
          </button>
        </div>
      )}
    </div>
  );
};
