import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MOCK_OFFERS } from '../mockData';
import { Sparkles, ArrowRight, Tag, Copy, Search, X } from 'lucide-react';
import { matchesTextSearch } from '../utils/search';

export const OffersPage: React.FC = () => {
  const { setCurrentPage, showToast } = useApp();
  const [offerQuery, setOfferQuery] = useState('');

  const filteredOffers = MOCK_OFFERS.filter((offer) =>
    matchesTextSearch([offer.title, offer.description, offer.category, offer.discountCode, offer.discountValue], offerQuery)
  );

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    showToast(`Discount code "${code}" copied to clipboard!`, 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
      {/* Header Banner */}
      <div className="bg-[#171717] text-white p-8 md:p-12 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#FFD500]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-3 z-10">
          <span className="bg-[#36A852] text-white text-xs font-bold px-3 py-1 rounded-full uppercase">
            Exclusive Vouchers
          </span>
          <h1 className="text-3xl md:text-5xl font-black">
            Mall-Wide Special Offers & Deals
          </h1>
          <p className="text-sm text-gray-300 max-w-xl">
            Redeem verified discount codes across all flagship stores for gold, electronics, and royal fashion collections.
          </p>
        </div>
        <div className="z-10 bg-[#151515] p-4 rounded-2xl border border-gray-800 text-center">
          <p className="text-2xl font-black text-[#FFD500]">{MOCK_OFFERS.length}</p>
          <p className="text-xs text-gray-400 font-semibold uppercase">Active Offers</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search offers, categories, or promo codes..."
            value={offerQuery}
            onChange={(e) => setOfferQuery(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 pl-10 pr-9 py-2.5 rounded-xl text-xs font-medium text-[#171717] focus:outline-none focus:border-[#36A852]"
          />
          {offerQuery && (
            <button
              type="button"
              onClick={() => setOfferQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
              aria-label="Clear offer search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <span className="text-xs font-semibold text-gray-500">
          Showing {filteredOffers.length} of {MOCK_OFFERS.length} offers
        </span>
      </div>

      {/* Offers Grid */}
      {filteredOffers.length > 0 ? (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {filteredOffers.map((offer) => (
          <div 
            key={offer.id}
            className="bg-white rounded-3xl overflow-hidden shadow-xl border border-gray-200 flex flex-col justify-between group"
          >
            <div className="relative h-56 overflow-hidden bg-gray-100">
              <img
                src={offer.image}
                alt={offer.title}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/assets/aistudio/hero_banner_clean.png';
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-3 left-3 bg-[#36A852] text-white font-black text-xs px-3 py-1 rounded-full shadow flex items-center gap-1">
                <Tag className="w-3.5 h-3.5" />
                <span>{offer.discountValue}</span>
              </div>
            </div>
            
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-xs font-bold text-[#36A852] uppercase tracking-wider block mb-1">
                  {offer.category}
                </span>
                <h3 className="text-xl font-bold text-[#171717] mb-2">
                  {offer.title}
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed mb-4">
                  {offer.description}
                </p>
                <p className="text-[11px] text-gray-400">
                  Valid until: <span className="font-semibold text-[#171717]">{offer.validUntil}</span>
                </p>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
                <div 
                  onClick={() => handleCopyCode(offer.discountCode)}
                  className="flex-1 bg-[#171717] text-[#FFD500] px-4 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center justify-between cursor-pointer hover:bg-black transition-colors"
                  title="Click to Copy"
                >
                  <span>{offer.discountCode}</span>
                  <Copy className="w-3.5 h-3.5" />
                </div>
                <button
                  onClick={() => { setCurrentPage('categories'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="bg-[#36A852] hover:bg-[#2e9045] text-white font-bold text-xs py-3 px-5 rounded-xl transition-all shadow shrink-0 flex items-center gap-1"
                >
                  <span>Shop</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center shadow border border-gray-100 space-y-3">
          <Tag className="w-10 h-10 text-[#36A852] mx-auto" />
          <h3 className="font-bold text-lg text-[#171717]">No matching offers found</h3>
          <p className="text-xs text-gray-500">Try another keyword or clear your search.</p>
          <button
            type="button"
            onClick={() => setOfferQuery('')}
            className="px-5 py-2 bg-[#FFD500] text-[#171717] font-bold text-xs rounded-xl shadow cursor-pointer"
          >
            Show All Offers
          </button>
        </div>
      )}
    </div>
  );
};
