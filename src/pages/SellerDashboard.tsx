import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { 
  Store, Package, PlusCircle, BarChart3, 
  Settings, Image, Star, Trash2, ArrowLeft, LogOut
} from 'lucide-react';

export const SellerDashboard: React.FC = () => {
  const { stores, products, addProduct, deleteProduct, formatPrice, setCurrentPage, showToast } = useApp();
  const { user, shop, logout } = useAuth();
  const [activeSection, setActiveSection] = useState<'overview' | 'products' | 'add-product' | 'banner' | 'settings'>('overview');

  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newCategory, setNewCategory] = useState('Gold & Luxury Jewelry');
  const [newImage, setNewImage] = useState('https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80');
  const [newDesc, setNewDesc] = useState('');

  const currentStore = stores[0];
  const storeProducts = products.filter((p) => p.storeId === currentStore.id);

  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPrice) return;

    addProduct({
      storeId: currentStore.id,
      storeName: currentStore.name,
      name: newName,
      slug: newName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category: newCategory,
      price: parseFloat(newPrice),
      originalPrice: parseFloat(newPrice) * 1.2,
      discountPercentage: 15,
      rating: 5.0,
      reviewCount: 1,
      image: newImage,
      images: [newImage],
      description: newDesc || 'Handcrafted luxury item with certified authenticity.',
      inStock: true,
      stockQuantity: 20
    });

    setNewName('');
    setNewPrice('');
    setNewDesc('');
    setActiveSection('products');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#171717] text-white p-8 rounded-3xl shadow-xl">
        <div className="flex items-center gap-4">
          <img
            src={currentStore.logo}
            alt={currentStore.name}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/assets/aistudio/auth_logo_emblem.png';
            }}
            className="w-14 h-14 rounded-2xl object-cover shadow bg-white"
          />
          <div>
            <div className="flex items-center flex-wrap gap-2">
              <span className="bg-[#36A852] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                Shopkeeper Portal
              </span>
              {shop && (
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                    shop.status === 'approved'
                      ? 'bg-[#36A852]/30 text-emerald-200 border border-emerald-500/40'
                      : shop.status === 'suspended'
                      ? 'bg-red-500/20 text-red-200 border border-red-400/40'
                      : 'bg-amber-400/20 text-amber-200 border border-amber-300/40'
                  }`}
                >
                  {shop.status}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-black mt-1">{shop?.shopName || currentStore.name}</h1>
            <p className="text-xs text-gray-300">
              {shop
                ? `${shop.category} • Owner: ${shop.ownerName || user?.fullName || 'Shopkeeper'}`
                : 'Verified Flagship Store • Dubai, UAE'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => { setCurrentPage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Marketplace</span>
          </button>
          <button
            onClick={async () => {
              await logout();
              showToast('Logged out successfully.', 'info');
              setCurrentPage('shopkeeper-login');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 bg-red-600/90 hover:bg-red-600 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {shop && shop.status !== 'approved' && (
        <div
          className={`rounded-2xl border p-4 text-xs font-medium ${
            shop.status === 'pending'
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {shop.status === 'pending'
            ? 'Your shop registration is pending administrator approval. Once approved, your full vendor status will switch to Approved.'
            : 'Your shop is currently suspended. Please contact AL-QURESH MALL administration for assistance.'}
        </div>
      )}

      {/* Section Navigation Tabs */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setActiveSection('overview')}
          className={`px-6 py-3 rounded-2xl font-bold text-xs shrink-0 transition-all shadow-sm flex items-center gap-2 ${
            activeSection === 'overview' ? 'bg-[#36A852] text-white shadow-md' : 'bg-white text-[#171717] hover:bg-gray-50 border border-gray-200'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Overview & Analytics</span>
        </button>

        <button
          onClick={() => setActiveSection('products')}
          className={`px-6 py-3 rounded-2xl font-bold text-xs shrink-0 transition-all shadow-sm flex items-center gap-2 ${
            activeSection === 'products' ? 'bg-[#36A852] text-white shadow-md' : 'bg-white text-[#171717] hover:bg-gray-50 border border-gray-200'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Manage Products ({storeProducts.length})</span>
        </button>

        <button
          onClick={() => setActiveSection('add-product')}
          className={`px-6 py-3 rounded-2xl font-bold text-xs shrink-0 transition-all shadow-sm flex items-center gap-2 ${
            activeSection === 'add-product' ? 'bg-[#36A852] text-white shadow-md' : 'bg-white text-[#171717] hover:bg-gray-50 border border-gray-200'
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Product</span>
        </button>

        <button
          onClick={() => setActiveSection('banner')}
          className={`px-6 py-3 rounded-2xl font-bold text-xs shrink-0 transition-all shadow-sm flex items-center gap-2 ${
            activeSection === 'banner' ? 'bg-[#36A852] text-white shadow-md' : 'bg-white text-[#171717] hover:bg-gray-50 border border-gray-200'
          }`}
        >
          <Image className="w-4 h-4" />
          <span>Banner Designer</span>
        </button>

        <button
          onClick={() => setActiveSection('settings')}
          className={`px-6 py-3 rounded-2xl font-bold text-xs shrink-0 transition-all shadow-sm flex items-center gap-2 ${
            activeSection === 'settings' ? 'bg-[#36A852] text-white shadow-md' : 'bg-white text-[#171717] hover:bg-gray-50 border border-gray-200'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Store Settings</span>
        </button>
      </div>

      {/* Section View Content */}
      <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
        
        {activeSection === 'overview' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-black text-[#171717]">Store Sales & Analytics</h2>
              <p className="text-xs text-gray-500 mt-1">Overview of your flagship boutique performance and revenue.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                <p className="text-xs text-gray-400 font-bold uppercase">Total Earnings</p>
                <p className="text-3xl font-black text-[#FFD500] mt-1 tabular-nums">{formatPrice(currentStore.totalSales)}</p>
              </div>
              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                <p className="text-xs text-gray-400 font-bold uppercase">Active Products</p>
                <p className="text-3xl font-black text-[#171717] mt-1">{storeProducts.length}</p>
              </div>
              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                <p className="text-xs text-gray-400 font-bold uppercase">Store Rating</p>
                <p className="text-3xl font-black text-[#36A852] mt-1 flex items-center gap-1">
                  <span>{currentStore.rating}</span>
                  <Star className="w-5 h-5 fill-current" />
                </p>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'products' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-[#171717]">Manage Store Products</h2>
              <button
                onClick={() => setActiveSection('add-product')}
                className="px-4 py-2 bg-[#36A852] text-white font-bold text-xs rounded-xl shadow"
              >
                + Add Product
              </button>
            </div>

            <div className="space-y-4">
              {storeProducts.map((p) => (
                <div key={p.id} className="bg-gray-50 p-4 rounded-2xl border border-gray-200 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={p.image}
                      alt={p.name}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/assets/aistudio/auth_logo_emblem.png';
                      }}
                      className="w-16 h-16 rounded-xl object-cover bg-white"
                    />
                    <div>
                      <h4 className="font-bold text-xs text-[#171717]">{p.name}</h4>
                      <p className="text-xs font-black text-[#36A852] mt-1 tabular-nums">{formatPrice(p.price)}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteProduct(p.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'add-product' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-[#171717]">Add New Product</h2>
            <form onSubmit={handleAddProductSubmit} className="space-y-4 text-xs max-w-lg">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Product Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Base Price (USD)</label>
                  <input
                    type="number"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium"
                  >
                    <option value="Gold & Luxury Jewelry">Gold & Luxury Jewelry</option>
                    <option value="High-End Electronics">High-End Electronics</option>
                    <option value="Oriental Perfumes & Oud">Oriental Perfumes & Oud</option>
                    <option value="Swiss Timepieces & Watches">Swiss Timepieces & Watches</option>
                    <option value="Royal Fashion & Couture">Royal Fashion & Couture</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Image URL</label>
                <input
                  type="text"
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Description</label>
                <textarea
                  rows={4}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium"
                />
              </div>
              <button
                type="submit"
                className="py-3.5 px-8 bg-[#36A852] text-white font-bold rounded-xl shadow"
              >
                Publish Product to Mall
              </button>
            </form>
          </div>
        )}

        {activeSection === 'banner' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-[#171717]">Store Banner Designer</h2>
            <div className="relative h-48 rounded-2xl overflow-hidden shadow-inner">
              <img src={currentStore.banner} alt="" className="w-full h-full object-cover" />
            </div>
            <button onClick={() => showToast('Banner updated successfully!', 'success')} className="px-6 py-3 bg-[#36A852] text-white font-bold rounded-xl text-xs shadow">Save Banner</button>
          </div>
        )}

        {activeSection === 'settings' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-[#171717]">Store Settings</h2>
            <div className="space-y-4 text-xs max-w-lg">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Store Name</label>
                <input type="text" defaultValue={shop?.shopName || currentStore.name} className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium" />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Support Email</label>
                <input type="email" defaultValue={shop?.email || user?.email || currentStore.email} className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium" />
              </div>
              <button onClick={() => showToast('Store settings updated!', 'success')} className="px-6 py-3 bg-[#36A852] text-white font-bold rounded-xl shadow">Save Settings</button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
