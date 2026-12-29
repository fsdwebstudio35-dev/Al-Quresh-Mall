import React from 'react';
import { useApp } from '../context/AppContext';
import { ProductCard } from '../components/ProductCard';
import { Star, ShieldCheck, Phone, Mail, User, Store as StoreIcon, ArrowLeft } from 'lucide-react';

export const StoreDetailPage: React.FC = () => {
  const { stores, products, selectedStoreId, setCurrentPage, setSelectedStoreId } = useApp();

  const store = stores.find((s) => s.id === selectedStoreId) || stores[0];
  const storeProducts = products.filter((p) => p.storeId === store.id);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
      {/* Back Button */}
      <button
        onClick={() => { setCurrentPage('stores'); setSelectedStoreId(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        className="flex items-center gap-2 text-xs font-bold text-[#171717] hover:text-[#36A852] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Mall Stores</span>
      </button>

      {/* Store Banner & Profile Header */}
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
        <div className="relative h-64 md:h-80 bg-gray-900">
          <img
            src={store.banner}
            alt={store.name}
            className="w-full h-full object-cover"
          />
          
          <div className="absolute top-4 right-4 bg-[#36A852] text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow">
            <ShieldCheck className="w-4 h-4" />
            <span>Verified Flagship Store</span>
          </div>
        </div>

        <div className="px-8 pb-8 pt-0 relative">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between -mt-16 mb-6 gap-6">
            <div className="flex items-end gap-6">
              <img
                src={store.logo}
                alt={store.name}
                className="w-28 h-28 rounded-3xl object-cover border-4 border-white shadow-2xl bg-white"
              />
              <div className="space-y-1">
                <span className="bg-[#D8D9F2] text-[#171717] px-3 py-1 rounded-full text-xs font-bold">
                  {store.category}
                </span>
                <h1 className="text-2xl md:text-3xl font-black text-[#171717]">
                  {store.name}
                </h1>
                <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                  <div className="flex items-center gap-1 bg-[#FFD500]/20 text-[#171717] px-2 py-0.5 rounded font-bold">
                    <Star className="w-3.5 h-3.5 text-[#FFD500] fill-current" />
                    <span>{store.rating}</span>
                  </div>
                  <span>({store.reviewCount} Reviews)</span>
                  <span>&bull;</span>
                  <span>{store.productsCount} Products</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-gray-50 px-4 py-2.5 rounded-2xl border border-gray-200 text-xs">
                <p className="text-gray-400 font-semibold">Store Owner</p>
                <p className="font-bold text-[#171717]">{store.ownerName}</p>
              </div>
            </div>
          </div>

          <p className="text-sm text-gray-600 leading-relaxed max-w-3xl mb-6">
            {store.description}
          </p>

          <div className="flex flex-wrap items-center gap-6 pt-6 border-t border-gray-100 text-xs text-gray-600">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#36A852]" />
              <span>{store.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#FFD500]" />
              <span>{store.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <StoreIcon className="w-4 h-4 text-[#171717]" />
              <span>Member Since {store.joinedDate}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Store Products */}
      <div>
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#36A852]">Boutique Inventory</span>
            <h2 className="text-3xl font-black text-[#171717]">Products from {store.name}</h2>
          </div>
        </div>

        {storeProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {storeProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-16 text-center shadow border border-gray-100">
            <p className="text-sm text-gray-500">No products currently listed for this store.</p>
          </div>
        )}
      </div>
    </div>
  );
};
