import React from 'react';
import { Store } from '../types';
import { useApp } from '../context/AppContext';
import { Star, Store as StoreIcon, ArrowRight, ShieldCheck } from 'lucide-react';

interface StoreCardProps {
  store: Store;
}

export const StoreCard: React.FC<StoreCardProps> = ({ store }) => {
  const { setSelectedStoreId, setCurrentPage } = useApp();

  const handleVisitStore = () => {
    setSelectedStoreId(store.id);
    setCurrentPage('store-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="animorio-card-sheen group h-full bg-white rounded-2xl shadow-md hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col">
      {/* Banner */}
      <div className="relative h-36 bg-gray-100 overflow-hidden">
        <img
          src={store.banner}
          alt={store.name}
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/assets/aistudio/hero_banner_clean.png';
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        <div className="absolute top-3 right-3 bg-[#36A852] text-white px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Verified Mall Store</span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 pt-0 relative flex-1 flex flex-col justify-between">
        <div className="flex items-end justify-between -mt-8 mb-3">
          <img
            src={store.logo}
            alt={store.name}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/assets/aistudio/auth_logo_emblem.png';
            }}
            className="w-16 h-16 rounded-2xl object-cover border-4 border-white shadow-lg bg-white"
          />
          <div className="flex items-center gap-1 bg-[#D8D9F2] px-2.5 py-1 rounded-full text-[#171717] font-bold text-xs">
            <Star className="w-3.5 h-3.5 text-[#FFD500] fill-current" />
            <span>{store.rating}</span>
            <span className="text-gray-500 text-[10px]">({store.reviewCount})</span>
          </div>
        </div>

        <div>
          <span className="text-xs font-semibold text-[#36A852] uppercase tracking-wider mb-1 block">
            {store.category}
          </span>
          <h3 className="font-bold text-lg text-[#171717] mb-1.5 line-clamp-1 group-hover:text-[#36A852] transition-colors">
            {store.name}
          </h3>
          <p className="text-xs text-gray-600 line-clamp-2 mb-4">
            {store.description}
          </p>
        </div>

        <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
          <div className="text-xs text-gray-500">
            <span className="font-bold text-[#171717]">{store.productsCount}</span> Products
          </div>
          <button
            onClick={handleVisitStore}
            className="flex items-center gap-1.5 py-2 px-4 bg-[#FFD500] hover:bg-[#ffc200] text-[#171717] font-bold text-xs rounded-xl transition-all shadow-sm hover:shadow"
          >
            <StoreIcon className="w-3.5 h-3.5" />
            <span>Visit Store</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
