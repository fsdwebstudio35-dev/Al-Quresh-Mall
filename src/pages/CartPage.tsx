import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShoppingCart,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Tag,
  CheckCircle2,
  Truck,
  Globe,
  X,
  Zap,
  Heart,
  MessageCircle,
  PackageSearch,
} from 'lucide-react';
import { WhatsAppOrderModal } from '../components/WhatsAppOrderModal';

export const CartPage: React.FC = () => {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    appliedPromo,
    applyPromoCode,
    removePromoCode,
    discountAmount,
    shippingSpeed,
    setShippingSpeed,
    freeShippingThresholdUsd,
    shippingFeeUsd,
    finalCartTotal,
    currency,
    setRegionMode,
    formatPrice,
    setCurrentPage,
    setSelectedProductId,
    toggleWishlist,
    isInWishlist,
    openTrackOrderModal,
    openCheckoutModal,
  } = useApp();

  const [promoCode, setPromoCode] = useState('');
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);

  const remainingForFreeUsd = Math.max(0, freeShippingThresholdUsd - cartTotal);
  const freeProgressPct = Math.min(100, Math.round((cartTotal / freeShippingThresholdUsd) * 100));

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim()) return;
    if (applyPromoCode(promoCode)) {
      setPromoCode('');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-24 h-24 bg-[#FFD500]/20 rounded-full flex items-center justify-center mx-auto text-[#171717]">
          <ShoppingCart className="w-12 h-12" />
        </div>
        <h2 className="text-3xl font-black text-[#171717]">Your Shopping Cart is Empty</h2>
        <p className="text-sm text-gray-500 max-w-md mx-auto">
          Explore our collections across Fashion, Electronics, Home &amp; Living, Jewelry, and Munchers Cafe—ready to shop in both Pakistan (PKR) and USA (USD).
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setCurrentPage('categories');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-8 py-3.5 bg-[#FFD500] hover:bg-[#ffc200] text-[#171717] font-black rounded-2xl shadow-lg transition-all cursor-pointer"
          >
            Explore Mall Collections
          </button>
          <button
            type="button"
            onClick={() => {
              setCurrentPage('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-8 py-3.5 bg-[#0F6832] hover:bg-[#0D381E] text-white font-bold rounded-2xl shadow transition-all cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      {/* 3-Step Add to Cart -> Checkout Progress Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <div className="grid grid-cols-3 gap-2 sm:gap-4 text-xs">
          <div className="flex items-center gap-2 sm:gap-3 bg-[#EAF7EE] border border-[#0F6832]/30 rounded-xl px-3 py-2.5">
            <span className="w-6 h-6 rounded-full bg-[#0F6832] text-white font-black flex items-center justify-center shrink-0">
              1
            </span>
            <div className="min-w-0">
              <p className="font-black text-[#0D381E] truncate">Shopping Cart</p>
              <p className="text-[10px] text-[#0F6832] hidden sm:block">Review items &amp; currency</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setCurrentPage('checkout');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 sm:gap-3 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer"
          >
            <span className="w-6 h-6 rounded-full bg-gray-300 text-gray-700 font-black flex items-center justify-center shrink-0">
              2
            </span>
            <div className="min-w-0">
              <p className="font-bold text-gray-700 truncate">Shipping &amp; Payment</p>
              <p className="text-[10px] text-gray-500 hidden sm:block">PAK / USA address &amp; pay</p>
            </div>
          </button>

          <div className="flex items-center gap-2 sm:gap-3 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 opacity-75">
            <span className="w-6 h-6 rounded-full bg-gray-200 text-gray-600 font-black flex items-center justify-center shrink-0">
              3
            </span>
            <div className="min-w-0">
              <p className="font-bold text-gray-600 truncate">Order Confirmed</p>
              <p className="text-[10px] text-gray-500 hidden sm:block">Instant receipt &amp; tracking</p>
            </div>
          </div>
        </div>
      </div>

      {/* Title & Clear */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0F6832]">
            Step 1 of 3 &bull; Secure Checkout Bag
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#171717]">
            Shopping Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)} Items)
          </h1>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-bold text-red-500 hover:underline flex items-center gap-1 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>Clear Cart</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div
              key={item.product.id}
              className="bg-white p-4 sm:p-6 rounded-3xl shadow-md border border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6"
            >
              <div className="flex items-center gap-4 w-full sm:w-auto min-w-0">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/assets/aistudio/auth_logo_emblem.png';
                  }}
                  onClick={() => {
                    setSelectedProductId(item.product.id);
                    setCurrentPage('product-detail');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-20 h-20 rounded-2xl object-cover border bg-gray-50 shrink-0 cursor-pointer"
                />
                <div className="min-w-0">
                  <span className="text-[11px] font-bold text-[#0F6832] block truncate">
                    {item.product.storeName}
                  </span>
                  <h3
                    onClick={() => {
                      setSelectedProductId(item.product.id);
                      setCurrentPage('product-detail');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="font-bold text-sm text-[#171717] line-clamp-1 hover:text-[#0F6832] cursor-pointer"
                  >
                    {item.product.name}
                  </h3>
                  <p className="text-sm font-black text-[#171717] mt-1">
                    {formatPrice(item.product.price)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between w-full sm:w-auto gap-4 sm:gap-6 shrink-0">
                <div className="flex items-center bg-gray-100 rounded-xl border border-gray-200">
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                    className="px-3 py-1.5 font-bold text-xs hover:bg-gray-200 rounded-l-xl cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="px-4 py-1.5 font-bold text-xs tabular-nums">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                    className="px-3 py-1.5 font-bold text-xs hover:bg-gray-200 rounded-r-xl cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <span className="font-black text-sm text-[#171717] tabular-nums">
                  {formatPrice(item.product.price * item.quantity)}
                </span>

                <button
                  type="button"
                  onClick={() => toggleWishlist(item.product)}
                  className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                    isInWishlist(item.product.id)
                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                      : 'bg-gray-50 border-gray-200 text-gray-500 hover:text-rose-500'
                  }`}
                  title={isInWishlist(item.product.id) ? 'Saved in wishlist' : 'Save for later'}
                >
                  <Heart className={`w-4 h-4 ${isInWishlist(item.product.id) ? 'fill-current' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.product.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                  title="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-xl border border-gray-100 space-y-5 h-fit">
          <h3 className="font-black text-lg text-[#171717]">Order Summary</h3>

          {/* PAK / USA Region Selector */}
          <div className="bg-[#F6FAF7] border border-emerald-200 rounded-2xl p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0D381E]">
              <Globe className="w-3.5 h-3.5 text-[#0F6832]" />
              <span>Select Region &amp; Currency (PAK / USA)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRegionMode('PAK')}
                className={`py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                  currency === 'PKR'
                    ? 'bg-[#0F6832] text-white border-[#0F6832] shadow-sm'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-[#0F6832]'
                }`}
              >
                Pakistan (PKR Rs.)
              </button>
              <button
                type="button"
                onClick={() => setRegionMode('USA')}
                className={`py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                  currency === 'USD'
                    ? 'bg-[#0F6832] text-white border-[#0F6832] shadow-sm'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-[#0F6832]'
                }`}
              >
                USA (USD $)
              </button>
            </div>
          </div>

          {/* Free Delivery Progress Bar */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-[#0D381E]">
                {remainingForFreeUsd > 0 ? (
                  <>
                    Add <span className="text-[#0F6832] font-black">{formatPrice(remainingForFreeUsd)}</span> for FREE Delivery
                  </>
                ) : (
                  <span className="text-[#0F6832] font-black">FREE Standard Delivery Unlocked!</span>
                )}
              </span>
              <span className="text-[#0F6832] font-black">{freeProgressPct}%</span>
            </div>
            <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-emerald-100">
              <div
                className="h-full bg-gradient-to-r from-[#0F6832] to-[#36A852] transition-all duration-500 rounded-full"
                style={{ width: `${freeProgressPct}%` }}
              />
            </div>
          </div>

          {/* Shipping Speed Toggle */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setShippingSpeed('standard')}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                shippingSpeed === 'standard'
                  ? 'bg-[#EAF7EE] border-[#0F6832] text-[#0D381E]'
                  : 'bg-gray-50 border-gray-200 text-gray-600'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-black">
                <span className="flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#0F6832]" />
                  Standard
                </span>
                <span className="text-[#0F6832]">
                  {cartTotal >= freeShippingThresholdUsd ? 'FREE' : formatPrice(currency === 'PKR' ? 1.5 : 8)}
                </span>
              </div>
              <p className="text-[10px] text-gray-500 mt-0.5">2–4 business days</p>
            </button>
            <button
              type="button"
              onClick={() => setShippingSpeed('express')}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                shippingSpeed === 'express'
                  ? 'bg-[#FFFBEA] border-[#D4AF37] text-[#0D381E]'
                  : 'bg-gray-50 border-gray-200 text-gray-600'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-black">
                <span className="flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  Express
                </span>
                <span className="text-amber-700">+{formatPrice(currency === 'PKR' ? 2.5 : 14)}</span>
              </div>
              <p className="text-[10px] text-gray-500 mt-0.5">Priority next-day</p>
            </button>
          </div>

          <form onSubmit={handleApplyPromo} className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Promo (GOLD15 or MALL10)"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                className="w-full bg-gray-50 text-[#171717] pl-9 pr-3 py-2.5 rounded-xl text-xs font-medium border border-gray-200 focus:outline-none focus:border-[#0F6832]"
              />
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            </div>
            <button
              type="submit"
              className="bg-[#171717] text-[#FFD500] font-bold px-4 py-2.5 rounded-xl text-xs shadow hover:bg-black cursor-pointer"
            >
              Apply
            </button>
          </form>

          {!appliedPromo && (
            <div className="flex flex-wrap items-center gap-1.5">
              {['GOLD15', 'MALL10', 'PAK10', 'USA10'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => applyPromoCode(code)}
                  className="px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#0F6832] text-[10px] font-black cursor-pointer"
                >
                  {code}
                </button>
              ))}
            </div>
          )}

          {appliedPromo && (
            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-[#0F6832] px-3 py-2 rounded-xl text-xs font-bold">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Code {appliedPromo.code} ({Math.round(appliedPromo.rate * 100)}% OFF)
              </span>
              <button
                type="button"
                onClick={removePromoCode}
                className="text-red-500 hover:text-red-700 cursor-pointer"
                aria-label="Remove promo code"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="space-y-3 pt-4 border-t border-gray-100 text-xs text-gray-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold text-[#171717] tabular-nums">{formatPrice(cartTotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#0F6832] font-semibold">
                <span>Discount ({Math.round((appliedPromo?.rate || 0) * 100)}%)</span>
                <span className="tabular-nums">-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#0F6832]" />
                <span>Insured Shipping ({shippingSpeed === 'express' ? 'Express' : 'Standard'})</span>
              </span>
              <span className="font-bold text-[#0F6832] tabular-nums">
                {shippingFeeUsd === 0 ? 'FREE' : formatPrice(shippingFeeUsd)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-gray-100 text-sm font-black text-[#171717]">
              <span>Total Amount</span>
              <span className="text-lg text-[#0F6832] tabular-nums">{formatPrice(finalCartTotal)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openCheckoutModal()}
            className="w-full py-4 bg-[#FFD500] hover:bg-[#ffc200] text-[#171717] font-black rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
          >
            <span>Step 2: Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsWhatsAppModalOpen(true)}
            className="w-full py-3.5 bg-[#0F6832] hover:bg-[#0D381E] text-white font-black rounded-2xl shadow transition-all flex items-center justify-center gap-2 text-xs cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-[#FFD500]" />
            <span>Order &amp; Send on WhatsApp</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setCurrentPage('categories');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-[#171717] font-bold rounded-xl transition-all text-xs cursor-pointer"
            >
              Continue Shopping
            </button>
            <button
              type="button"
              onClick={() => openTrackOrderModal()}
              className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-[#0F6832] font-bold rounded-xl transition-all text-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <PackageSearch className="w-3.5 h-3.5" />
              <span>Track Order</span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 text-[11px] text-gray-400 pt-1">
            <ShieldCheck className="w-4 h-4 text-[#0F6832]" />
            <span>Encrypted &amp; Secure 256-Bit SSL Checkout (PAK &amp; USA)</span>
          </div>
        </div>
      </div>

      <WhatsAppOrderModal
        isOpen={isWhatsAppModalOpen}
        onClose={() => setIsWhatsAppModalOpen(false)}
        onSwitchToCheckout={() => openCheckoutModal()}
      />
    </div>
  );
};
