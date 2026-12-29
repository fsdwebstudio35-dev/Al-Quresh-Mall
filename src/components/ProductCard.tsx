import React from 'react';
import { Product } from '../types';
import { useApp } from '../context/AppContext';
import { Star, ShoppingBag, Heart, Zap } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, toggleWishlist, isInWishlist, formatPrice, setSelectedProductId, setCurrentPage, openCheckoutModal } = useApp();
  const isWishlisted = isInWishlist(product.id);

  const handleCardClick = () => {
    setSelectedProductId(product.id);
    setCurrentPage('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="animorio-card-sheen group h-full bg-white text-[#171717] rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col relative">
      {/* Red Discount Badge (-20%, -25%, etc.) */}
      {product.discountPercentage && (
        <span className="absolute top-2.5 left-2.5 z-10 bg-[#FF3838] text-white text-[11px] font-black px-2 py-0.5 rounded-full shadow-sm tracking-tight">
          -{product.discountPercentage}%
        </span>
      )}

      {/* Wishlist Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleWishlist(product);
        }}
        className={`absolute top-2.5 right-2.5 z-10 p-1.5 rounded-full transition-all ${
          isWishlisted
            ? 'bg-[#FFD500] text-[#171717] shadow-sm'
            : 'bg-white/80 backdrop-blur-sm text-gray-400 hover:text-red-500 hover:bg-white shadow-sm'
        }`}
        title="Wishlist"
      >
        <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current text-red-500' : ''}`} />
      </button>

      {/* Product Image */}
      <div 
        onClick={handleCardClick}
        className="relative h-52 overflow-hidden bg-[#FBFBFB] flex items-center justify-center p-3 cursor-pointer"
      >
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/assets/aistudio/auth_logo_emblem.png';
          }}
          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      {/* Content */}
      <div className="p-3.5 flex-1 flex flex-col justify-between border-t border-gray-50">
        <div>
          <div className="flex items-center justify-between text-[11px] text-gray-500 mb-1">
            <span className="truncate max-w-[140px] font-medium text-[#0F6832]">
              {product.storeName}
            </span>
            <div className="flex items-center gap-1 text-gray-700 font-semibold">
              <Star className="w-3 h-3 text-[#FFD500] fill-current" />
              <span>{product.rating}</span>
            </div>
          </div>

          <h3 
            onClick={handleCardClick}
            className="font-bold text-xs text-[#171717] line-clamp-2 hover:text-[#0F6832] cursor-pointer transition-colors mb-2 min-h-[32px]"
          >
            {product.name}
          </h3>
        </div>

        <div>
          <div className="flex items-baseline gap-2 mb-2.5">
            <span className="text-base font-black text-[#171717]">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-[11px] text-gray-400 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => addToCart(product)}
              className="flex items-center justify-center gap-1 py-1.5 px-2 bg-[#FFD500] hover:bg-[#ffc200] active:scale-95 text-[#171717] font-bold text-[11px] rounded-lg transition-all shadow-sm cursor-pointer"
            >
              <ShoppingBag className="w-3 h-3" />
              <span>Add</span>
            </button>
            <button
              type="button"
              onClick={() => {
                addToCart(product);
                openCheckoutModal();
              }}
              className="flex items-center justify-center gap-1 py-1.5 px-2 bg-[#0F6832] hover:bg-[#0D381E] active:scale-95 text-white font-bold text-[11px] rounded-lg transition-all shadow-sm cursor-pointer"
            >
              <Zap className="w-3 h-3" />
              <span>Buy</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
