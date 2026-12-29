import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ProductCard } from '../components/ProductCard';
import { Star, ShoppingBag, Heart, ShieldCheck, Truck, RefreshCw, ArrowLeft, Zap } from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
  const { products, selectedProductId, addToCart, toggleWishlist, isInWishlist, formatPrice, setCurrentPage, setSelectedStoreId } = useApp();

  const product = products.find((p) => p.id === selectedProductId) || products[0];
  const isWishlisted = isInWishlist(product.id);
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const relatedProducts = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-16">
      {/* Back Button */}
      <button
        onClick={() => { setCurrentPage('categories'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        className="flex items-center gap-2 text-xs font-bold text-[#171717] hover:text-[#36A852] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Collections</span>
      </button>

      {/* Main Product Showcase */}
      <div className="bg-white rounded-3xl shadow-xl p-6 md:p-10 border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-10">
        
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative h-96 md:h-[450px] bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 shadow-inner">
            <img
              src={product.images[activeImageIndex] || product.image}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/assets/aistudio/auth_logo_emblem.png';
              }}
              className="w-full h-full object-cover"
            />
            {product.discountPercentage && (
              <span className="absolute top-4 left-4 bg-[#36A852] text-white text-xs font-bold px-3 py-1.5 rounded-full shadow">
                {product.discountPercentage}% OFF
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex items-center gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                    idx === activeImageIndex ? 'border-[#36A852] shadow-md scale-105' : 'border-gray-200 opacity-70'
                  }`}
                >
                  <img
                    src={img}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/assets/aistudio/auth_logo_emblem.png';
                    }}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() => {
                  setSelectedStoreId(product.storeId);
                  setCurrentPage('store-detail');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-xs font-bold text-[#36A852] hover:underline"
              >
                Store: {product.storeName}
              </button>
              <div className="flex items-center gap-1 bg-[#D8D9F2] px-2.5 py-1 rounded-full text-xs font-bold text-[#171717]">
                <Star className="w-3.5 h-3.5 text-[#FFD500] fill-current" />
                <span>{product.rating}</span>
                <span className="text-gray-500">({product.reviewCount} reviews)</span>
              </div>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-[#171717] leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-[#171717]">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-gray-400 line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>

            <p className="text-xs md:text-sm text-gray-600 leading-relaxed">
              {product.description}
            </p>

            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-[#36A852] font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>100% Authenticity Guaranteed & Insured Delivery</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Truck className="w-4 h-4 text-[#FFD500]" />
                <span>Armored Express Shipping Worldwide</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <RefreshCw className="w-4 h-4 text-[#171717]" />
                <span>30-Day Hassle-Free Returns</span>
              </div>
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-gray-700">Quantity:</span>
              <div className="flex items-center bg-gray-100 rounded-xl border border-gray-200">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-1.5 font-bold hover:bg-gray-200 rounded-l-xl text-xs"
                >
                  -
                </button>
                <span className="px-4 py-1.5 font-bold text-xs">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3 py-1.5 font-bold hover:bg-gray-200 rounded-r-xl text-xs"
                >
                  +
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => toggleWishlist(product)}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs border transition-all ${
                  isWishlisted
                    ? 'bg-[#FFD500] text-[#171717] border-[#FFD500]'
                    : 'bg-white text-[#171717] border-gray-200 hover:bg-gray-50'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                <span>{isWishlisted ? 'Wishlisted' : 'Wishlist'}</span>
              </button>

              <button
                onClick={() => addToCart(product, quantity)}
                className="flex items-center justify-center gap-2 py-3 px-4 bg-[#FFD500] hover:bg-[#ffc200] text-[#171717] font-bold text-xs rounded-xl shadow transition-all"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                onClick={() => {
                  addToCart(product, quantity);
                  setCurrentPage('checkout');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center justify-center gap-2 py-3 px-4 bg-[#36A852] hover:bg-[#2e9045] text-white font-bold text-xs rounded-xl shadow transition-all"
              >
                <Zap className="w-4 h-4" />
                <span>Buy Now</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div>
          <h2 className="text-2xl font-black text-[#171717] mb-6">Related Luxury Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
