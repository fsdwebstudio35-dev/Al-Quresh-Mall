import React, { useState, useEffect } from 'react';
import { useApp, MallPayCardType } from '../context/AppContext';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  X,
  Truck,
  Zap,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Building2,
  Banknote,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import { LiveOrderTracker } from './LiveOrderTracker';
import { ThermalReceipt } from './ThermalReceipt';
import { PaymentBrandBadge } from './PaymentBrandLogos';
import { WORLD_COUNTRIES, findWorldCountry } from '../data/worldCountries';

type CheckoutStep = 1 | 2 | 3;
type CheckoutPayChoice = 'cod' | 'wallet' | 'bank' | 'card';

const MALL_WHATSAPP_NUMBER = '923001234567';

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutModalOpen,
    closeCheckoutModal,
    openCartDrawer,
    cart,
    cartTotal,
    appliedPromo,
    discountAmount,
    shippingSpeed,
    setShippingSpeed,
    freeShippingThresholdUsd,
    shippingFeeUsd,
    finalCartTotal,
    currency,
    country,
    setCountry,
    setCurrency,
    setRegionMode,
    formatPrice,
    addOrder,
    orders,
    setCurrentPage,
    setSelectedPayCard,
    showToast,
  } = useApp();

  const [step, setStep] = useState<CheckoutStep>(1);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [address1, setAddress1] = useState('');
  const [address2, setAddress2] = useState('');
  const [city, setCity] = useState('');
  const [stateProvince, setStateProvince] = useState('Punjab');
  const [postalCode, setPostalCode] = useState('38000');
  const [selectedCountry, setSelectedCountry] = useState<string>(country || 'Pakistan');
  const [sameBilling, setSameBilling] = useState(true);
  const [saveInfo, setSaveInfo] = useState(true);
  const [payChoice, setPayChoice] = useState<CheckoutPayChoice>('cod');
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState<string | null>(null);
  const [waLink, setWaLink] = useState('');

  // Load saved checkout profile whenever modal opens
  useEffect(() => {
    if (!isCheckoutModalOpen) return;
    setStep(1);
    setConfirmedOrderNumber(null);
    setWaLink('');
    try {
      const saved = JSON.parse(localStorage.getItem('alquresh_checkout_info') || '{}');
      if (saved.email) setEmail(saved.email);
      if (saved.phone) setPhone(saved.phone);
      if (saved.fullName) setFullName(saved.fullName);
      if (saved.address) setAddress1(saved.address);
      if (saved.address2) setAddress2(saved.address2);
      if (saved.city) setCity(saved.city);
      if (saved.stateProvince) setStateProvince(saved.stateProvince);
      if (saved.postalCode) setPostalCode(saved.postalCode);
      if (saved.country) setSelectedCountry(saved.country);
    } catch {
      // ignore parse errors
    }
  }, [isCheckoutModalOpen]);

  if (!isCheckoutModalOpen) return null;

  const persistCheckoutProfile = () => {
    if (saveInfo) {
      localStorage.setItem(
        'alquresh_checkout_info',
        JSON.stringify({
          email: email.trim(),
          phone: phone.trim(),
          fullName: fullName.trim(),
          address: address1.trim(),
          address2: address2.trim(),
          city: city.trim(),
          stateProvince: stateProvince.trim(),
          postalCode: postalCode.trim(),
          country: selectedCountry,
        })
      );
    }
  };

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.replace(/\D/g, '').length < 7) {
      showToast('Please enter a valid mobile or WhatsApp number.', 'error');
      return;
    }
    if (fullName.trim().length < 2) {
      showToast('Please enter your full name.', 'error');
      return;
    }
    if (address1.trim().length < 4) {
      showToast('Please enter your street address.', 'error');
      return;
    }
    if (city.trim().length < 2) {
      showToast('Please enter your city.', 'error');
      return;
    }
    persistCheckoutProfile();
    setStep(2);
  };

  const launchMallPayPage = (cardType: MallPayCardType) => {
    persistCheckoutProfile();
    setSelectedPayCard(cardType);
    closeCheckoutModal();
    setCurrentPage('mall-pay');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStep2Continue = () => {
    if (payChoice === 'wallet') {
      launchMallPayPage('easypaisa');
      return;
    }
    if (payChoice === 'bank') {
      launchMallPayPage('bank');
      return;
    }
    if (payChoice === 'card') {
      launchMallPayPage('card');
      return;
    }
    setStep(3);
  };

  const handlePlaceCodOrder = () => {
    if (cart.length === 0) {
      showToast('Your shopping bag is empty.', 'error');
      return;
    }
    persistCheckoutProfile();
    const isCafe = cart.some(
      (i) => i.product.attributes?.Department === 'cafe' || i.product.storeId === 's_cafe'
    );
    const regionCode = selectedCountry === 'United States' ? 'USA' : 'PAK';
    const trackingNumber = `TRK-COD-${regionCode}-${Math.floor(100000 + Math.random() * 900000)}`;
    const fullAddr = address2.trim() ? `${address1.trim()}, ${address2.trim()}` : address1.trim();

    const orderNum = addOrder({
      customerName: fullName.trim(),
      customerEmail: email.trim() || 'guest@alqureshmall.com',
      items: [...cart],
      totalAmount: finalCartTotal,
      subtotalAmount: cartTotal,
      discountAmount,
      shippingFee: shippingFeeUsd,
      shippingSpeed,
      promoCode: appliedPromo?.code,
      courierPartner: isCafe
        ? 'Munchers Express Rider'
        : selectedCountry === 'United States'
        ? 'FedEx / UPS International'
        : 'TCS / Leopards Courier',
      currency,
      status: 'Pending',
      paymentMethod: 'Cash on Delivery (COD)',
      paymentStatus: 'Pending',
      fulfillmentType: 'Delivery',
      orderType: isCafe ? 'cafe' : 'mall',
      department: cart[0]?.product.category || 'Al-Quresh Mall',
      shippingAddress: {
        fullName: fullName.trim(),
        address: fullAddr,
        city: city.trim(),
        country: selectedCountry,
        postalCode: postalCode.trim(),
        phone: phone.trim(),
      },
      trackingNumber,
    });

    const waText = [
      `Assalam-o-Alaikum Al-Quresh Mall Order *${orderNum}*`,
      `Payment: Cash on Delivery (COD)`,
      `Customer: ${fullName.trim()} (${phone.trim()})`,
      `Address: ${fullAddr}, ${city.trim()}, ${selectedCountry}`,
      `Total: ${formatPrice(finalCartTotal)}`,
    ].join('\n');
    const url = `https://wa.me/${MALL_WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;
    setWaLink(url);
    setConfirmedOrderNumber(orderNum);
  };

  const confirmedOrder = confirmedOrderNumber
    ? orders.find((o) => o.orderNumber === confirmedOrderNumber)
    : undefined;

  return (
    <div className="fixed inset-0 z-[72] flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#FAFBF9] w-full max-w-5xl max-h-[94vh] overflow-y-auto rounded-2xl sm:rounded-3xl shadow-2xl border border-gray-200 flex flex-col">
        {/* Top White Brand Bar (matches Karar Matab Checkout modal header) */}
        <div className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              closeCheckoutModal();
              openCartDrawer('bag');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-700 hover:text-[#0D381E] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Cart</span>
          </button>

          <div className="flex items-center gap-2">
            <img
              src="/assets/aistudio/auth_logo_emblem.png"
              alt="Al-Quresh Mall"
              className="w-7 h-7 rounded-lg object-contain bg-[#FAF6EA] border border-[#D4AF37]/40"
            />
            <span className="font-black text-sm tracking-tight text-[#0D381E] uppercase">
              AL-QURESH <span className="text-[#0F6832]">MALL</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-gray-500">
              <Lock className="w-3.5 h-3.5 text-[#0F6832]" />
              <span>Secure Checkout</span>
            </span>
            <button
              type="button"
              onClick={closeCheckoutModal}
              className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-800 cursor-pointer"
              aria-label="Close checkout"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-bar: Checkout Title + Guest Badge + Region */}
        <div className="px-4 sm:px-8 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-black text-xl sm:text-2xl text-[#0D381E]">
            {confirmedOrder ? 'Order Confirmed' : 'Checkout'}
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-white border border-gray-200 rounded-xl p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setRegionMode('PAK');
                  setSelectedCountry('Pakistan');
                  setStateProvince('Punjab');
                  setPostalCode('38000');
                }}
                className={`px-2.5 py-1 rounded-lg font-black cursor-pointer ${
                  currency === 'PKR' ? 'bg-[#0F6832] text-white' : 'text-gray-600'
                }`}
              >
                PAK Rs.
              </button>
              <button
                type="button"
                onClick={() => {
                  setRegionMode('USA');
                  setSelectedCountry('United States');
                  setStateProvince('New York');
                  setPostalCode('10118');
                }}
                className={`px-2.5 py-1 rounded-lg font-black cursor-pointer ${
                  currency === 'USD' ? 'bg-[#0F6832] text-white' : 'text-gray-600'
                }`}
              >
                USA $
              </button>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#0F6832] text-[11px] font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Guest Checkout (No Account Needed)</span>
            </span>
          </div>
        </div>

        {/* Confirmed Order State */}
        {confirmedOrder ? (
          <div className="px-4 sm:px-8 pb-8 space-y-5">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#0F6832] text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-black text-base text-[#0D381E]">
                    Order {confirmedOrder.orderNumber} Placed Successfully!
                  </p>
                  <p className="text-xs text-gray-600">
                    Saved to your order history. Track live status or print your receipt below.
                  </p>
                </div>
              </div>

              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-black text-xs shadow"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send on WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <LiveOrderTracker order={confirmedOrder} />
            <ThermalReceipt order={confirmedOrder} />

            <button
              type="button"
              onClick={closeCheckoutModal}
              className="w-full py-3.5 rounded-xl bg-[#0D381E] hover:bg-[#0F6832] text-white font-black text-xs cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          /* Main 2-Column Checkout Grid */
          <div className="px-4 sm:px-8 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: 3-Step Flow */}
            <div className="lg:col-span-7 space-y-5">
              {/* Stepper Bar */}
              <div className="flex items-center justify-between gap-2 bg-white border border-gray-200 rounded-2xl px-4 py-3 text-xs">
                {[
                  { num: 1 as CheckoutStep, label: 'Shipping' },
                  { num: 2 as CheckoutStep, label: 'Payment' },
                  { num: 3 as CheckoutStep, label: 'Review' },
                ].map((s, idx) => {
                  const active = step === s.num;
                  const done = step > s.num;
                  return (
                    <React.Fragment key={s.num}>
                      <button
                        type="button"
                        disabled={!done}
                        onClick={() => done && setStep(s.num)}
                        className={`flex items-center gap-2 font-black ${
                          done ? 'cursor-pointer text-[#0F6832]' : active ? 'text-[#0D381E]' : 'text-gray-400'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black ${
                            active || done
                              ? 'bg-[#0F6832] text-white'
                              : 'bg-gray-200 text-gray-500'
                          }`}
                        >
                          {done ? '✓' : s.num}
                        </span>
                        <span>{s.label}</span>
                      </button>
                      {idx < 2 && <div className="flex-1 h-[1.5px] bg-gray-200 mx-1" />}
                    </React.Fragment>
                  );
                })}
              </div>

              {/* STEP 1: SHIPPING */}
              {step === 1 && (
                <form
                  onSubmit={handleStep1Next}
                  className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 space-y-5 shadow-xs"
                >
                  {/* Contact Info */}
                  <div className="space-y-3">
                    <h3 className="font-black text-sm text-[#0D381E]">Contact Information</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="space-y-1">
                        <label className="font-bold text-gray-700">Email address (optional)</label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0F6832]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-gray-700">Mobile / WhatsApp *</label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder={currency === 'PKR' ? '0300 1234567' : '+1 212 555 0194'}
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0F6832]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Shipping Address */}
                  <div className="space-y-3 pt-2 border-t border-gray-100">
                    <h3 className="font-black text-sm text-[#0D381E]">Shipping Address</h3>
                    <div className="space-y-3 text-xs">
                      <div className="space-y-1">
                        <label className="font-bold text-gray-700">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Enter your full name"
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0F6832]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-gray-700">Address Line 1 *</label>
                        <input
                          type="text"
                          required
                          value={address1}
                          onChange={(e) => setAddress1(e.target.value)}
                          placeholder="House #, Street, Sector / Avenue"
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0F6832]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-gray-700">Address Line 2 (Optional)</label>
                        <input
                          type="text"
                          value={address2}
                          onChange={(e) => setAddress2(e.target.value)}
                          placeholder="Apartment, Suite, Nearby Landmark"
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0F6832]"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="font-bold text-gray-700">City *</label>
                          <input
                            type="text"
                            required
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder={currency === 'PKR' ? 'Faisalabad / Lahore' : 'New York, NY'}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0F6832]"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-bold text-gray-700">State / Province</label>
                          <input
                            type="text"
                            value={stateProvince}
                            onChange={(e) => setStateProvince(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0F6832]"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-bold text-gray-700">ZIP / Postal Code</label>
                          <input
                            type="text"
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0F6832]"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-bold text-gray-700">Country</label>
                          <select
                            value={selectedCountry}
                            onChange={(e) => {
                              const val = e.target.value;
                              setSelectedCountry(val);
                              const found = findWorldCountry(val);
                              if (val === 'Pakistan') {
                                setRegionMode('PAK');
                                setStateProvince('Punjab');
                                setPostalCode('38000');
                              } else if (val === 'United States') {
                                setRegionMode('USA');
                                setStateProvince('New York');
                                setPostalCode('10118');
                              } else {
                                setCountry(found.name);
                                setCurrency(found.currency);
                              }
                            }}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0F6832]"
                          >
                            {WORLD_COUNTRIES.map((c) => (
                              <option key={c.code} value={c.name}>
                                {c.name} ({c.currency})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Shipping Method */}
                  <div className="space-y-2.5 pt-2 border-t border-gray-100">
                    <h3 className="font-black text-sm text-[#0D381E]">Shipping Method</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => setShippingSpeed('standard')}
                        className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                          shippingSpeed === 'standard'
                            ? 'bg-[#EAF7EE] border-[#0F6832] text-[#0D381E]'
                            : 'bg-white border-gray-200 text-gray-600'
                        }`}
                      >
                        <div>
                          <p className="font-black flex items-center gap-1.5">
                            <Truck className="w-3.5 h-3.5 text-[#0F6832]" />
                            <span>Standard Courier (2–4 Days)</span>
                          </p>
                        </div>
                        <span className="font-black text-[#0F6832]">
                          {cartTotal >= freeShippingThresholdUsd
                            ? 'FREE'
                            : formatPrice(selectedCountry === 'United States' ? 8 : 1.5)}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShippingSpeed('express')}
                        className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                          shippingSpeed === 'express'
                            ? 'bg-[#FFFBEA] border-[#D4AF37] text-[#0D381E]'
                            : 'bg-white border-gray-200 text-gray-600'
                        }`}
                      >
                        <div>
                          <p className="font-black flex items-center gap-1.5">
                            <Zap className="w-3.5 h-3.5 text-amber-500" />
                            <span>Express Next-Day Dispatch</span>
                          </p>
                        </div>
                        <span className="font-black text-amber-700">
                          {formatPrice(
                            (cartTotal >= freeShippingThresholdUsd
                              ? 0
                              : selectedCountry === 'United States'
                              ? 8
                              : 1.5) + (selectedCountry === 'United States' ? 14 : 2.5)
                          )}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Checkboxes */}
                  <div className="space-y-2 text-xs text-gray-700">
                    <label className="flex items-center gap-2 cursor-pointer font-semibold">
                      <input
                        type="checkbox"
                        checked={sameBilling}
                        onChange={(e) => setSameBilling(e.target.checked)}
                        className="accent-[#0F6832] w-4 h-4 rounded"
                      />
                      <span>Billing address is the same as shipping address</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer font-semibold">
                      <input
                        type="checkbox"
                        checked={saveInfo}
                        onChange={(e) => setSaveInfo(e.target.checked)}
                        className="accent-[#0F6832] w-4 h-4 rounded"
                      />
                      <span>Save this information for next time</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-[#0D381E] hover:bg-[#0F6832] text-white font-black text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <span>Continue to Payment</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              {/* STEP 2: PAYMENT METHOD (with Next Page -> cards matching Karar Matab video!) */}
              {step === 2 && (
                <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 space-y-4 shadow-xs">
                  <h3 className="font-black text-base text-[#0D381E]">Select Payment Method</h3>

                  <div className="space-y-2.5 text-xs">
                    {/* COD */}
                    <button
                      type="button"
                      onClick={() => setPayChoice('cod')}
                      className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                        payChoice === 'cod'
                          ? 'bg-[#EAF7EE] border-[#0F6832] ring-1 ring-[#0F6832]'
                          : 'bg-white border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          payChoice === 'cod' ? 'border-[#0F6832]' : 'border-gray-300'
                        }`}
                      >
                        {payChoice === 'cod' && <span className="w-2 h-2 rounded-full bg-[#0F6832]" />}
                      </span>
                      <PaymentBrandBadge type="cod" size="md" />
                      <div className="flex-1 min-w-0">
                        <p className="font-black text-sm text-[#0D381E]">Cash on Delivery (COD)</p>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Pay in cash upon parcel arrival anywhere in Pakistan or at US counter.
                        </p>
                      </div>
                    </button>

                    {/* JazzCash / Easypaisa */}
                    <button
                      type="button"
                      onClick={() => setPayChoice('wallet')}
                      className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                        payChoice === 'wallet'
                          ? 'bg-[#EAF7EE] border-[#0F6832] ring-1 ring-[#0F6832]'
                          : 'bg-white border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          payChoice === 'wallet' ? 'border-[#0F6832]' : 'border-gray-300'
                        }`}
                      >
                        {payChoice === 'wallet' && <span className="w-2 h-2 rounded-full bg-[#0F6832]" />}
                      </span>
                      <div className="flex items-center -space-x-2 shrink-0">
                        <PaymentBrandBadge type="jazzcash" size="md" />
                        <PaymentBrandBadge type="easypaisa" size="md" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-black text-sm text-[#0D381E]">JazzCash / Easypaisa</p>
                          <span className="text-[11px] font-black text-[#0F6832] shrink-0">Next Page &rarr;</span>
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Instant mobile wallet &amp; send order details on our dedicated payment card page.
                        </p>
                      </div>
                    </button>

                    {/* Direct Bank Transfer (IBFT) */}
                    <button
                      type="button"
                      onClick={() => setPayChoice('bank')}
                      className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                        payChoice === 'bank'
                          ? 'bg-[#EAF7EE] border-[#0F6832] ring-1 ring-[#0F6832]'
                          : 'bg-white border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          payChoice === 'bank' ? 'border-[#0F6832]' : 'border-gray-300'
                        }`}
                      >
                        {payChoice === 'bank' && <span className="w-2 h-2 rounded-full bg-[#0F6832]" />}
                      </span>
                      <PaymentBrandBadge type="bank" size="md" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-black text-sm text-[#0D381E]">Direct Bank Transfer (IBFT)</p>
                          <span className="text-[11px] font-black text-[#0F6832] shrink-0">Next Page &rarr;</span>
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Meezan Bank IBAN / US Bank Wire — open bank card checkout on next page.
                        </p>
                      </div>
                    </button>

                    {/* Pay Card (Debit / Credit) */}
                    <button
                      type="button"
                      onClick={() => setPayChoice('card')}
                      className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                        payChoice === 'card'
                          ? 'bg-[#EAF7EE] border-[#0F6832] ring-1 ring-[#0F6832]'
                          : 'bg-white border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          payChoice === 'card' ? 'border-[#0F6832]' : 'border-gray-300'
                        }`}
                      >
                        {payChoice === 'card' && <span className="w-2 h-2 rounded-full bg-[#0F6832]" />}
                      </span>
                      <PaymentBrandBadge type="card" size="md" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-black text-sm text-[#0D381E]">Pay Card (Debit / Credit / PayPal)</p>
                          <span className="text-[11px] font-black text-[#0F6832] shrink-0">Next Page &rarr;</span>
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Visa / Mastercard / PayPal — open interactive card checkout on next page.
                        </p>
                      </div>
                    </button>
                  </div>

                  <div className="grid grid-cols-12 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="col-span-4 py-3.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-black text-xs cursor-pointer"
                    >
                      &larr; Back
                    </button>
                    <button
                      type="button"
                      onClick={handleStep2Continue}
                      className="col-span-8 py-3.5 rounded-xl bg-[#0D381E] hover:bg-[#0F6832] text-white font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>
                        {payChoice === 'cod' ? 'Continue to Review' : 'Open Al-Quresh Mall Pay'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: REVIEW (COD) */}
              {step === 3 && (
                <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 space-y-4 shadow-xs text-xs">
                  <h3 className="font-black text-base text-[#0D381E]">Review &amp; Confirm Order</h3>

                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Recipient:</span>
                      <span className="font-black text-[#171717]">{fullName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Mobile / WhatsApp:</span>
                      <span className="font-bold text-[#171717]">{phone}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-500 shrink-0">Delivery Address:</span>
                      <span className="font-semibold text-right text-[#171717]">
                        {address1}, {city}, {selectedCountry}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Payment Method:</span>
                      <span className="font-black text-[#0F6832]">Cash on Delivery (COD)</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="col-span-4 py-3.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-black text-xs cursor-pointer"
                    >
                      &larr; Back
                    </button>
                    <button
                      type="button"
                      onClick={handlePlaceCodOrder}
                      className="col-span-8 py-3.5 rounded-xl bg-[#0F6832] hover:bg-[#0D381E] text-white font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#FFD500]" />
                      <span>Confirm &amp; Place Order ({formatPrice(finalCartTotal)})</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: Pinned Order Summary Card */}
            <div className="lg:col-span-5 bg-white border border-gray-200 rounded-2xl p-5 space-y-4 shadow-xs">
              <h3 className="font-black text-base text-[#0D381E]">Order Summary</h3>

              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/assets/aistudio/auth_logo_emblem.png';
                        }}
                        className="w-11 h-11 rounded-lg object-cover border border-gray-100 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-[#171717] truncate">{item.product.name}</p>
                        <p className="text-[11px] text-gray-500">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-black text-[#171717] tabular-nums shrink-0">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-3 border-t border-gray-100 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-[#171717] tabular-nums">{formatPrice(cartTotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#0F6832] font-bold">
                    <span>Promo ({appliedPromo?.code})</span>
                    <span className="tabular-nums">-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping ({shippingSpeed === 'express' ? 'Express' : 'Standard'})</span>
                  <span className="font-bold text-[#0F6832] tabular-nums">
                    {shippingFeeUsd === 0 ? 'FREE' : formatPrice(shippingFeeUsd)}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2.5 border-t border-gray-100 text-base font-black text-[#0D381E]">
                  <span>Total</span>
                  <span className="text-xl tabular-nums">{formatPrice(finalCartTotal)}</span>
                </div>
              </div>

              {/* Trust Icons Row (matches video bottom-right) */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-gray-100 text-center text-[10px] font-bold text-gray-500">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-[#0F6832]" />
                  <span>Secure Checkout</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Truck className="w-4 h-4 text-[#0F6832]" />
                  <span>Fast Shipping</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <RotateCcw className="w-4 h-4 text-[#0F6832]" />
                  <span>Easy Returns</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
