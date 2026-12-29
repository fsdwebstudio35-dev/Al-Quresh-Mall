import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  ShoppingBag,
  Bookmark,
  ClipboardList,
  Truck,
  Zap,
  Tag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  MessageCircle,
  CheckCircle2,
  PackageSearch,
  Heart,
  Globe,
} from 'lucide-react';
import { WhatsAppOrderModal } from './WhatsAppOrderModal';

const QUICK_PROMOS = [
  { code: 'GOLD15', label: '15% OFF' },
  { code: 'MALL10', label: '10% OFF' },
  { code: 'PAK10', label: 'PAK 10%' },
  { code: 'USA10', label: 'USA 10%' },
];

export const CartDrawer: React.FC = () => {
  const {
    isCartDrawerOpen,
    cartDrawerTab,
    openCartDrawer,
    closeCartDrawer,
    cart,
    cartItemCount,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
    wishlist,
    toggleWishlist,
    isInWishlist,
    addToCart,
    orders,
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
    openTrackOrderModal,
    openCheckoutModal,
  } = useApp();

  const [promoInput, setPromoInput] = useState('');
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);

  const remainingForFreeUsd = Math.max(0, freeShippingThresholdUsd - cartTotal);
  const freeProgressPct = Math.min(100, Math.round((cartTotal / freeShippingThresholdUsd) * 100));

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    if (applyPromoCode(promoInput)) {
      setPromoInput('');
    }
  };

  const handleGoCheckout = () => {
    openCheckoutModal();
  };

  const handleOpenProduct = (productId: string) => {
    closeCartDrawer();
    setSelectedProductId(productId);
    setCurrentPage('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[60] bg-black/50 backdrop-blur-[2px] transition-opacity duration-300 ${
          isCartDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeCartDrawer}
        aria-hidden="true"
      />

      {/* Slide-Over Panel */}
      <aside
        aria-label="Shopping Bag Drawer"
        className={`fixed top-0 right-0 z-[65] h-full w-full max-w-[430px] bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          isCartDrawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Top Forest Green Header */}
        <div className="bg-[#0D381E] text-white px-4 pt-4 pb-3 space-y-3 border-b border-emerald-900">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#FFD500] text-[#171717] flex items-center justify-center shadow">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-black text-sm tracking-tight leading-none">
                  AL-QURESH <span className="text-[#FFD500]">BAG</span>
                </h2>
                <p className="text-[10px] text-emerald-200 mt-0.5">
                  Fast Checkout &bull; Live Order Tracking
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* PAK / USA Switcher inside drawer */}
              <div className="flex items-center bg-[#082413] p-0.5 rounded-lg border border-emerald-700/60">
                <button
                  type="button"
                  onClick={() => setRegionMode('PAK')}
                  className={`px-2 py-0.5 rounded text-[10px] font-black cursor-pointer ${
                    currency === 'PKR' ? 'bg-[#FFD500] text-[#171717]' : 'text-emerald-100'
                  }`}
                >
                  PAK
                </button>
                <button
                  type="button"
                  onClick={() => setRegionMode('USA')}
                  className={`px-2 py-0.5 rounded text-[10px] font-black cursor-pointer ${
                    currency === 'USD' ? 'bg-[#FFD500] text-[#171717]' : 'text-emerald-100'
                  }`}
                >
                  USA
                </button>
              </div>

              <button
                type="button"
                onClick={closeCartDrawer}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                aria-label="Close bag drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3 Karar-Matab-Style Tabs: Bag / Saved / Orders */}
          <div className="grid grid-cols-3 gap-1.5 bg-[#082413] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => openCartDrawer('bag')}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                cartDrawerTab === 'bag'
                  ? 'bg-[#FFD500] text-[#171717] shadow-sm'
                  : 'text-emerald-100 hover:text-white'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Bag ({cartItemCount})</span>
            </button>
            <button
              type="button"
              onClick={() => openCartDrawer('saved')}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                cartDrawerTab === 'saved'
                  ? 'bg-[#FFD500] text-[#171717] shadow-sm'
                  : 'text-emerald-100 hover:text-white'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Saved ({wishlist.length})</span>
            </button>
            <button
              type="button"
              onClick={() => openCartDrawer('orders')}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                cartDrawerTab === 'orders'
                  ? 'bg-[#FFD500] text-[#171717] shadow-sm'
                  : 'text-emerald-100 hover:text-white'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>Orders ({orders.length})</span>
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/70">
          {cartDrawerTab === 'bag' && (
            <>
              {cart.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#FFD500]/20 text-[#0D381E] flex items-center justify-center mx-auto">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-black text-base text-[#171717]">Your Bag is Empty</h3>
                    <p className="text-xs text-gray-500 max-w-xs mx-auto">
                      Add fashion, electronics, groceries, or Munchers Cafe treats to start your order.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      closeCartDrawer();
                      setCurrentPage('categories');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-6 py-2.5 rounded-xl bg-[#0F6832] hover:bg-[#0D381E] text-white font-black text-xs shadow cursor-pointer"
                  >
                    Browse Products
                  </button>
                </div>
              ) : (
                <>
                  {/* Free Delivery Progress Bar */}
                  <div className="bg-white border border-emerald-200/80 rounded-2xl p-3 space-y-2 shadow-xs">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="flex items-center gap-1.5 text-[#0D381E]">
                        <Truck className="w-3.5 h-3.5 text-[#0F6832]" />
                        {remainingForFreeUsd > 0 ? (
                          <span>
                            Add <span className="text-[#0F6832] font-black">{formatPrice(remainingForFreeUsd)}</span> for{' '}
                            <span className="underline">FREE delivery</span>
                          </span>
                        ) : (
                          <span className="text-[#0F6832] font-black">
                            FREE Standard Delivery Unlocked!
                          </span>
                        )}
                      </span>
                      <span className="text-[10px] font-black text-[#0F6832]">{freeProgressPct}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#0F6832] to-[#36A852] transition-all duration-500 rounded-full"
                        style={{ width: `${freeProgressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Shipping Speed Selector */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setShippingSpeed('standard')}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        shippingSpeed === 'standard'
                          ? 'bg-[#EAF7EE] border-[#0F6832] text-[#0D381E]'
                          : 'bg-white border-gray-200 text-gray-600'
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
                          : 'bg-white border-gray-200 text-gray-600'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-black">
                        <span className="flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5 text-amber-500" />
                          Express
                        </span>
                        <span className="text-amber-700">
                          +{formatPrice(currency === 'PKR' ? 2.5 : 14)}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-500 mt-0.5">Priority next-day</p>
                    </button>
                  </div>

                  {/* Cart Items */}
                  <div className="space-y-2.5">
                    {cart.map((item) => {
                      const saved = isInWishlist(item.product.id);
                      return (
                        <div
                          key={item.product.id}
                          className="bg-white rounded-2xl border border-gray-200/80 p-3 flex gap-3 shadow-xs"
                        >
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            onClick={() => handleOpenProduct(item.product.id)}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = '/assets/aistudio/auth_logo_emblem.png';
                            }}
                            className="w-16 h-16 rounded-xl object-cover border border-gray-100 shrink-0 cursor-pointer bg-gray-50"
                          />
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-[10px] font-bold text-[#0F6832] truncate">
                                  {item.product.storeName}
                                </p>
                                <h4
                                  onClick={() => handleOpenProduct(item.product.id)}
                                  className="text-xs font-bold text-[#171717] line-clamp-1 hover:text-[#0F6832] cursor-pointer"
                                >
                                  {item.product.name}
                                </h4>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.product.id)}
                                className="text-gray-400 hover:text-red-500 p-1 cursor-pointer"
                                title="Remove"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="flex items-center justify-between pt-1">
                              <div className="flex items-center gap-1.5">
                                <div className="inline-flex items-center bg-gray-100 rounded-lg border border-gray-200">
                                  <button
                                    type="button"
                                    onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                                    className="p-1.5 hover:bg-gray-200 rounded-l-lg cursor-pointer"
                                    aria-label="Decrease quantity"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="px-2.5 text-xs font-black tabular-nums">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                                    className="p-1.5 hover:bg-gray-200 rounded-r-lg cursor-pointer"
                                    aria-label="Increase quantity"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => toggleWishlist(item.product)}
                                  className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                    saved
                                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                                      : 'bg-gray-50 border-gray-200 text-gray-500 hover:text-rose-500'
                                  }`}
                                  title={saved ? 'Saved in wishlist' : 'Save for later'}
                                >
                                  <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                                </button>
                              </div>

                              <span className="text-xs font-black text-[#0D381E] tabular-nums">
                                {formatPrice(item.product.price * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Promo Code + Quick Chips */}
                  <div className="bg-white rounded-2xl border border-gray-200/80 p-3 space-y-2.5">
                    <form onSubmit={handleApplyPromo} className="flex gap-1.5">
                      <div className="relative flex-1">
                        <Tag className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder="Promo code (e.g. GOLD15)"
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-8 pr-3 py-2 text-xs font-medium focus:outline-none focus:border-[#0F6832]"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-3.5 py-2 rounded-xl bg-[#171717] text-[#FFD500] text-xs font-black hover:bg-black cursor-pointer"
                      >
                        Apply
                      </button>
                    </form>

                    {appliedPromo ? (
                      <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-[#0F6832] px-2.5 py-1.5 rounded-xl text-[11px] font-bold">
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {appliedPromo.code} ({Math.round(appliedPromo.rate * 100)}% OFF applied)
                        </span>
                        <button
                          type="button"
                          onClick={removePromoCode}
                          className="text-red-500 hover:underline font-bold cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold text-gray-400">Quick apply:</span>
                        {QUICK_PROMOS.map((p) => (
                          <button
                            key={p.code}
                            type="button"
                            onClick={() => applyPromoCode(p.code)}
                            className="px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#0F6832] text-[10px] font-black cursor-pointer"
                          >
                            {p.code} ({p.label})
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </>
          )}

          {/* SAVED / WISHLIST TAB */}
          {cartDrawerTab === 'saved' && (
            <div className="space-y-2.5">
              {wishlist.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-3">
                  <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
                    <Bookmark className="w-7 h-7" />
                  </div>
                  <h3 className="font-black text-sm text-[#171717]">No Saved Items Yet</h3>
                  <p className="text-xs text-gray-500">
                    Tap the heart icon on any product or cart item to save it here for later.
                  </p>
                </div>
              ) : (
                wishlist.map((prod) => (
                  <div
                    key={prod.id}
                    className="bg-white rounded-2xl border border-gray-200/80 p-3 flex items-center gap-3 shadow-xs"
                  >
                    <img
                      src={prod.image}
                      alt={prod.name}
                      onClick={() => handleOpenProduct(prod.id)}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/assets/aistudio/auth_logo_emblem.png';
                      }}
                      className="w-14 h-14 rounded-xl object-cover border border-gray-100 shrink-0 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-[#0F6832] truncate">{prod.storeName}</p>
                      <h4
                        onClick={() => handleOpenProduct(prod.id)}
                        className="text-xs font-bold text-[#171717] truncate cursor-pointer hover:text-[#0F6832]"
                      >
                        {prod.name}
                      </h4>
                      <p className="text-xs font-black text-[#0D381E] mt-0.5">{formatPrice(prod.price)}</p>
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(prod, 1);
                          openCartDrawer('bag');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0F6832] hover:bg-[#0D381E] text-white text-[10px] font-black cursor-pointer"
                      >
                        Move to Bag
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(prod)}
                        className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-600 text-[10px] font-bold cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ORDERS TAB */}
          {cartDrawerTab === 'orders' && (
            <div className="space-y-3">
              {orders.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-3">
                  <div className="w-14 h-14 rounded-full bg-emerald-50 text-[#0F6832] flex items-center justify-center mx-auto">
                    <ClipboardList className="w-7 h-7" />
                  </div>
                  <h3 className="font-black text-sm text-[#171717]">No Orders Yet</h3>
                  <p className="text-xs text-gray-500">
                    Your placed orders, tracking numbers, and printable receipts will appear here.
                  </p>
                </div>
              ) : (
                orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-white rounded-2xl border border-gray-200/80 p-3.5 space-y-2.5 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-black text-xs text-[#0D381E]">{ord.orderNumber}</p>
                        <p className="text-[10px] text-gray-500">
                          {ord.createdAt} &bull; {ord.items.length} items
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                          ord.status === 'Delivered'
                            ? 'bg-emerald-100 text-[#0F6832]'
                            : ord.status === 'Cancelled'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-[#FFD500]/35 text-[#171717]'
                        }`}
                      >
                        {ord.status}
                      </span>
                    </div>

                    <div className="text-[11px] text-gray-600 flex items-center justify-between border-t border-gray-100 pt-2">
                      <span className="truncate max-w-[60%]">
                        {ord.shippingAddress.city} &bull; {ord.paymentMethod}
                      </span>
                      <span className="font-black text-xs text-[#0D381E] tabular-nums">
                        {formatPrice(ord.totalAmount)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openTrackOrderModal(ord.orderNumber)}
                      className="w-full py-2 rounded-xl bg-[#EAF7EE] hover:bg-[#0F6832] text-[#0D381E] hover:text-white font-black text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <PackageSearch className="w-3.5 h-3.5" />
                      <span>Track Order &amp; View Receipt</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Sticky Footer for Bag Tab */}
        {cartDrawerTab === 'bag' && cart.length > 0 && (
          <div className="bg-white border-t border-gray-200 p-4 space-y-3 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
            <div className="space-y-1 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-[#171717] tabular-nums">{formatPrice(cartTotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#0F6832] font-bold">
                  <span>Discount ({appliedPromo?.code})</span>
                  <span className="tabular-nums">-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="flex items-center gap-1">
                  <Globe className="w-3 h-3 text-[#0F6832]" />
                  <span>Shipping ({shippingSpeed === 'express' ? 'Express' : 'Standard'})</span>
                </span>
                <span className="font-bold text-[#0F6832] tabular-nums">
                  {shippingFeeUsd === 0 ? 'FREE' : formatPrice(shippingFeeUsd)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-1.5 border-t border-gray-100 text-sm font-black text-[#0D381E]">
                <span>Total Payable</span>
                <span className="text-base tabular-nums">{formatPrice(finalCartTotal)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleGoCheckout}
                className="w-full py-3 rounded-xl bg-[#FFD500] hover:bg-[#ffc200] text-[#171717] font-black text-xs shadow-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsWhatsAppModalOpen(true)}
                className="w-full py-2.5 rounded-xl bg-[#0F6832] hover:bg-[#0D381E] text-white font-black text-xs shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-[#FFD500]" />
                <span>Order &amp; Send on WhatsApp</span>
              </button>

              <div className="flex items-center justify-between text-[11px] pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    closeCartDrawer();
                    setCurrentPage('cart');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-gray-500 hover:text-[#0F6832] font-bold underline cursor-pointer"
                >
                  Open Full Cart Page
                </button>
                <button
                  type="button"
                  onClick={() => openTrackOrderModal()}
                  className="text-[#0F6832] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                >
                  <PackageSearch className="w-3.5 h-3.5" />
                  <span>Track Existing Order</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Instant WhatsApp Order Modal */}
      <WhatsAppOrderModal
        isOpen={isWhatsAppModalOpen}
        onClose={() => setIsWhatsAppModalOpen(false)}
        onSwitchToCheckout={handleGoCheckout}
      />
    </>
  );
};
