import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  Lock,
  Truck,
  ArrowLeft,
  Store,
  Smartphone,
  Building2,
  Banknote,
  Globe,
  PackageCheck,
  Zap,
} from 'lucide-react';
import { LiveOrderTracker } from '../components/LiveOrderTracker';
import { ThermalReceipt } from '../components/ThermalReceipt';
import { PaymentBrandBadge } from '../components/PaymentBrandLogos';
import { WORLD_COUNTRIES, findWorldCountry } from '../data/worldCountries';

const PAYMENT_METHODS = [
  {
    id: 'Cash on Delivery',
    label: 'Cash on Delivery (COD)',
    desc: 'Pay cash on delivery or at Al-Quresh Mall pickup counter (Popular in Pakistan).',
    regions: ['PAK', 'ALL'],
  },
  {
    id: 'JazzCash',
    label: 'JazzCash Mobile Wallet',
    desc: 'Instant Pakistan mobile wallet checkout via JazzCash.',
    regions: ['PAK'],
  },
  {
    id: 'Easypaisa',
    label: 'Easypaisa Mobile Wallet',
    desc: 'Fast Pakistan mobile wallet payment via Easypaisa.',
    regions: ['PAK'],
  },
  {
    id: 'Online Payment Gateway',
    label: 'Credit / Debit Card (Visa, Mastercard, Amex)',
    desc: 'Secure international card payment accepted in USA, Pakistan & worldwide.',
    regions: ['USA', 'PAK', 'ALL'],
  },
  {
    id: 'PayPal / Express Checkout',
    label: 'PayPal / US Express Pay',
    desc: 'Fast buyer-protected USD checkout for USA & international shoppers.',
    regions: ['USA'],
  },
  {
    id: 'Bank Transfer',
    label: 'Bank Wire / IBAN Transfer',
    desc: 'Transfer directly to Al-Quresh Mall corporate bank account.',
    regions: ['PAK', 'USA', 'ALL'],
  },
];

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartTotal,
    appliedPromo,
    discountAmount,
    shippingSpeed,
    setShippingSpeed,
    shippingFeeUsd,
    finalCartTotal,
    currency,
    setCountry,
    setCurrency,
    setRegionMode,
    formatPrice,
    addOrder,
    orders,
    setCurrentPage,
    country,
    showToast,
  } = useApp();

  const isUsa = country === 'United States' || currency === 'USD';

  const savedCheckoutInfo = (() => {
    try {
      return JSON.parse(localStorage.getItem('alquresh_checkout_info') || '{}');
    } catch {
      return {};
    }
  })();

  const [shippingRegion, setShippingRegion] = useState<'PAK' | 'USA'>(
    country === 'United States' ? 'USA' : 'PAK'
  );
  const [fullName, setFullName] = useState(savedCheckoutInfo.fullName || 'Fatima Al-Zahra');
  const [email, setEmail] = useState(savedCheckoutInfo.email || 'fatima@example.com');
  const [address, setAddress] = useState(
    savedCheckoutInfo.address ||
      (country === 'United States'
        ? '350 Fifth Avenue, Suite 2100'
        : 'Main Boulevard, Peoples Colony No. 1')
  );
  const [city, setCity] = useState(
    savedCheckoutInfo.city || (country === 'United States' ? 'New York, NY' : 'Faisalabad')
  );
  const [selectedCountry, setSelectedCountry] = useState<string>(country || 'Pakistan');
  const [postalCode, setPostalCode] = useState(
    savedCheckoutInfo.postalCode || (country === 'United States' ? '10118' : '38000')
  );
  const [phone, setPhone] = useState(
    savedCheckoutInfo.phone || (country === 'United States' ? '+1 (212) 555-0194' : '+92 300 1234567')
  );
  const [saveCheckoutInfo, setSaveCheckoutInfo] = useState(true);
  const [fulfillmentType, setFulfillmentType] = useState<'Delivery' | 'Pickup'>(() => {
    const saved = localStorage.getItem('alquresh_fulfillment');
    return saved === 'Pickup' ? 'Pickup' : 'Delivery';
  });
  const [paymentMethod, setPaymentMethod] = useState(
    country === 'United States' ? 'Online Payment Gateway' : 'Cash on Delivery'
  );
  const [walletPhone, setWalletPhone] = useState('');
  const [bankRef, setBankRef] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [orderSuccessData, setOrderSuccessData] = useState<{
    orderNumber: string;
    trackingNumber: string;
    method: string;
    fulfillment: 'Delivery' | 'Pickup';
    totalFormatted: string;
    addressSummary: string;
    itemCount: number;
  } | null>(null);

  useEffect(() => {
    localStorage.setItem('alquresh_fulfillment', fulfillmentType);
  }, [fulfillmentType]);

  const handleRegionSwitch = (region: 'PAK' | 'USA') => {
    setShippingRegion(region);
    setRegionMode(region);
    if (region === 'PAK') {
      setSelectedCountry('Pakistan');
      setCity('Faisalabad');
      setAddress('Main Boulevard, Peoples Colony No. 1');
      setPostalCode('38000');
      setPhone('+92 300 1234567');
      if (paymentMethod === 'PayPal / Express Checkout') {
        setPaymentMethod('Cash on Delivery');
      }
    } else {
      setSelectedCountry('United States');
      setCity('New York, NY');
      setAddress('350 Fifth Avenue, Suite 2100');
      setPostalCode('10118');
      setPhone('+1 (212) 555-0194');
      if (paymentMethod === 'JazzCash' || paymentMethod === 'Easypaisa' || paymentMethod === 'Cash on Delivery') {
        setPaymentMethod('Online Payment Gateway');
      }
    }
  };

  const isCafeOrder = cart.some(
    (item) => item.product.attributes?.Department === 'cafe' || item.product.storeId === 's_cafe'
  );

  const primaryDepartment = isCafeOrder
    ? 'Munchers Cafe'
    : cart[0]?.product.attributes?.Department || cart[0]?.product.category || 'Al-Quresh Mall';

  const visiblePaymentMethods = PAYMENT_METHODS.filter(
    (m) => m.regions.includes('ALL') || m.regions.includes(shippingRegion)
  );

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Your shopping cart is empty.', 'error');
      return;
    }

    if ((paymentMethod === 'Easypaisa' || paymentMethod === 'JazzCash') && walletPhone.trim().length < 7) {
      showToast(`Please enter your ${paymentMethod} mobile account number.`, 'error');
      return;
    }

    if (paymentMethod === 'Online Payment Gateway' && cardLast4.trim().length < 4) {
      showToast('Please enter your card number (last 4 or full test digits).', 'error');
      return;
    }

    const isInstantOnline =
      paymentMethod === 'Easypaisa' ||
      paymentMethod === 'JazzCash' ||
      paymentMethod === 'Online Payment Gateway' ||
      paymentMethod === 'PayPal / Express Checkout';

    const trackingNumber = `TRK-${isCafeOrder ? 'CAFE' : shippingRegion}-${Math.floor(100000 + Math.random() * 900000)}`;
    const snapshotTotalFormatted = formatPrice(finalCartTotal);
    const snapshotItemCount = cart.reduce((s, i) => s + i.quantity, 0);
    const snapshotAddress =
      fulfillmentType === 'Pickup'
        ? 'Al-Quresh Mall Customer Counter, Faisalabad'
        : `${address}, ${city} ${postalCode}, ${selectedCountry}`;

    if (saveCheckoutInfo) {
      localStorage.setItem(
        'alquresh_checkout_info',
        JSON.stringify({ fullName, email, address, city, postalCode, phone })
      );
    }

    const orderNumber = addOrder({
      customerName: fullName,
      customerEmail: email,
      items: [...cart],
      totalAmount: finalCartTotal,
      subtotalAmount: cartTotal,
      discountAmount,
      shippingFee: fulfillmentType === 'Pickup' ? 0 : shippingFeeUsd,
      shippingSpeed,
      promoCode: appliedPromo?.code,
      courierPartner: isCafeOrder
        ? 'Munchers Express Rider'
        : shippingRegion === 'USA'
        ? 'FedEx / UPS International'
        : 'TCS / Leopards Courier',
      currency,
      status: isInstantOnline ? 'Confirmed' : 'Pending',
      paymentMethod,
      paymentStatus: isInstantOnline ? 'Paid' : 'Pending',
      fulfillmentType,
      orderType: isCafeOrder ? 'cafe' : 'mall',
      department: primaryDepartment,
      shippingAddress: {
        fullName,
        address: fulfillmentType === 'Pickup' ? 'Al-Quresh Mall Counter Pickup, FSD' : address,
        city,
        country: selectedCountry,
        postalCode,
        phone,
      },
      trackingNumber,
    });

    setOrderSuccessData({
      orderNumber,
      trackingNumber,
      method: paymentMethod,
      fulfillment: fulfillmentType,
      totalFormatted: snapshotTotalFormatted,
      addressSummary: snapshotAddress,
      itemCount: snapshotItemCount,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmedOrder = orderSuccessData
    ? orders.find((o) => o.orderNumber === orderSuccessData.orderNumber)
    : undefined;

  if (orderSuccessData) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 sm:py-16 space-y-8">
        {/* Progress Bar Complete */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <div className="grid grid-cols-3 gap-2 sm:gap-4 text-xs">
            <div className="flex items-center gap-2 bg-[#EAF7EE] rounded-xl px-3 py-2 text-[#0F6832] font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="truncate">1. Cart</span>
            </div>
            <div className="flex items-center gap-2 bg-[#EAF7EE] rounded-xl px-3 py-2 text-[#0F6832] font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="truncate">2. Shipping &amp; Pay</span>
            </div>
            <div className="flex items-center gap-2 bg-[#0F6832] rounded-xl px-3 py-2 text-white font-black">
              <PackageCheck className="w-4 h-4 shrink-0" />
              <span className="truncate">3. Confirmed</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 sm:p-10 text-center space-y-6">
          <div className="w-20 h-20 bg-[#36A852]/15 rounded-full flex items-center justify-center mx-auto text-[#0F6832]">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <div className="space-y-2">
            <span className="inline-block bg-[#FFD500] text-[#171717] text-[10px] font-black uppercase px-3 py-1 rounded-full">
              Step 3 of 3 &bull; Order Confirmed
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#171717]">
              Order Placed Successfully!
            </h1>
            <p className="text-sm text-gray-600 max-w-lg mx-auto leading-relaxed">
              Thank you for shopping at <span className="font-bold text-[#0F6832]">AL-QURESH MALL</span>. Your order{' '}
              <span className="font-black text-[#0F6832]">{orderSuccessData.orderNumber}</span> is confirmed and queued for dispatch.
            </p>
          </div>

          <div className="bg-[#FAF8F5] p-5 sm:p-6 rounded-2xl border border-gray-200 text-left space-y-2.5 text-xs">
            <p className="font-black text-sm text-[#0D381E] mb-2">Order Summary &amp; Live Tracking</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <p><span className="text-gray-500">Order Number:</span> <span className="font-black text-[#171717]">{orderSuccessData.orderNumber}</span></p>
              <p><span className="text-gray-500">Tracking ID:</span> <span className="font-bold text-[#0F6832]">{orderSuccessData.trackingNumber}</span></p>
              <p><span className="text-gray-500">Recipient:</span> <span className="font-semibold text-[#171717]">{fullName}</span></p>
              <p><span className="text-gray-500">Items &amp; Total:</span> <span className="font-black text-[#0F6832]">{orderSuccessData.itemCount} items &bull; {orderSuccessData.totalFormatted}</span></p>
              <p><span className="text-gray-500">Fulfillment:</span> <span className="font-semibold text-[#171717]">{orderSuccessData.fulfillment}</span></p>
              <p><span className="text-gray-500">Payment Method:</span> <span className="font-semibold text-[#171717]">{orderSuccessData.method}</span></p>
            </div>
            <p className="pt-1 border-t border-gray-200">
              <span className="text-gray-500">{orderSuccessData.fulfillment === 'Pickup' ? 'Pickup Counter:' : 'Destination:'}</span>{' '}
              <span className="font-semibold text-[#171717]">{orderSuccessData.addressSummary}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 print:hidden">
            <button
              type="button"
              onClick={() => {
                setCurrentPage('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-7 py-3.5 bg-[#0F6832] hover:bg-[#0D381E] text-white font-black rounded-2xl shadow transition-all text-xs cursor-pointer"
            >
              Continue Shopping
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrentPage('customer-dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-7 py-3.5 bg-[#FFD500] hover:bg-[#ffc200] text-[#171717] font-black rounded-2xl shadow transition-all text-xs cursor-pointer"
            >
              My Account &amp; Orders
            </button>
          </div>
        </div>

        {confirmedOrder && (
          <div className="space-y-6">
            <LiveOrderTracker order={confirmedOrder} />
            <ThermalReceipt order={confirmedOrder} />
          </div>
        )}
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 bg-[#FFD500]/20 rounded-full flex items-center justify-center mx-auto text-[#171717]">
          <Truck className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <span className="inline-block bg-[#EAF7EE] text-[#0F6832] text-[10px] font-black uppercase px-3 py-1 rounded-full">
            Step 2 of 3 &bull; Checkout
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#171717]">Your Checkout Bag is Empty</h1>
          <p className="text-sm text-gray-500 max-w-md mx-auto">
            Add at least one item from the mall or Munchers Cafe before completing shipping and payment.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setCurrentPage('categories');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-7 py-3.5 bg-[#FFD500] hover:bg-[#ffc200] text-[#171717] font-black rounded-2xl shadow text-xs cursor-pointer"
          >
            Browse Mall Products
          </button>
          <button
            type="button"
            onClick={() => {
              setCurrentPage('cart');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-7 py-3.5 bg-[#0F6832] hover:bg-[#0D381E] text-white font-bold rounded-2xl shadow text-xs cursor-pointer"
          >
            Go to Shopping Cart
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      {/* 3-Step Checkout Progress Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <div className="grid grid-cols-3 gap-2 sm:gap-4 text-xs">
          <button
            type="button"
            onClick={() => {
              setCurrentPage('cart');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 sm:gap-3 bg-[#EAF7EE] hover:bg-[#ddf2e4] rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5 text-[#0F6832] shrink-0" />
            <div className="min-w-0">
              <p className="font-bold text-[#0D381E] truncate">1. Shopping Cart</p>
              <p className="text-[10px] text-[#0F6832] hidden sm:block">Edit items</p>
            </div>
          </button>

          <div className="flex items-center gap-2 sm:gap-3 bg-[#0F6832] text-white rounded-xl px-3 py-2.5 shadow-sm">
            <span className="w-6 h-6 rounded-full bg-[#FFD500] text-[#171717] font-black flex items-center justify-center shrink-0">
              2
            </span>
            <div className="min-w-0">
              <p className="font-black truncate">Shipping &amp; Payment</p>
              <p className="text-[10px] text-emerald-100 hidden sm:block">PAK / USA address</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 opacity-75">
            <span className="w-6 h-6 rounded-full bg-gray-200 text-gray-600 font-black flex items-center justify-center shrink-0">
              3
            </span>
            <div className="min-w-0">
              <p className="font-bold text-gray-600 truncate">Order Confirmed</p>
              <p className="text-[10px] text-gray-500 hidden sm:block">Instant receipt</p>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setCurrentPage('cart');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className="flex items-center gap-2 text-xs font-bold text-[#171717] hover:text-[#0F6832] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Cart (Step 1)</span>
      </button>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#0F6832]">
          Step 2 of 3 &bull; {isCafeOrder ? 'Munchers Cafe & Mall Checkout' : 'PAK & USA Secure Gateway'}
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-[#171717]">Checkout &amp; Payment Details</h1>
      </div>

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Shipping & Payment Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Region & Currency Selector (Pakistan & USA) */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-md border border-gray-100 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
              <Globe className="w-5 h-5 text-[#0F6832]" />
              <h3 className="font-black text-lg text-[#171717]">Select Country &amp; Currency</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleRegionSwitch('PAK')}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  shippingRegion === 'PAK'
                    ? 'border-[#0F6832] bg-[#EAF7EE] text-[#0D381E] shadow-sm'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-black text-sm">Pakistan (PKR - Rs.)</span>
                  {shippingRegion === 'PAK' && (
                    <span className="text-[10px] font-black bg-[#0F6832] text-white px-2 py-0.5 rounded-full">
                      ACTIVE
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-600 mt-1">
                  Pay in Rupees (Rs.) &bull; Cash on Delivery, JazzCash, Easypaisa &amp; Cards
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleRegionSwitch('USA')}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  shippingRegion === 'USA'
                    ? 'border-[#0F6832] bg-[#EAF7EE] text-[#0D381E] shadow-sm'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-black text-sm">United States (USD - $)</span>
                  {shippingRegion === 'USA' && (
                    <span className="text-[10px] font-black bg-[#0F6832] text-white px-2 py-0.5 rounded-full">
                      ACTIVE
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-600 mt-1">
                  Pay in Dollars ($) &bull; Visa, Mastercard, Amex, PayPal &amp; Express Shipping
                </p>
              </button>
            </div>
          </div>

          {/* Fulfillment Type (Delivery vs Pickup) */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-md border border-gray-100 space-y-5">
            <div className="flex items-center gap-2 pb-4 border-b border-gray-100">
              <Store className="w-5 h-5 text-[#0F6832]" />
              <h3 className="font-black text-lg text-[#171717]">Order Option</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <button
                type="button"
                onClick={() => setFulfillmentType('Delivery')}
                className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                  fulfillmentType === 'Delivery'
                    ? 'border-[#0F6832] bg-[#0F6832]/5 text-[#171717]'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <Truck className={`w-5 h-5 shrink-0 mt-0.5 ${fulfillmentType === 'Delivery' ? 'text-[#0F6832]' : 'text-gray-400'}`} />
                <div>
                  <p className="font-black text-sm">Home Delivery</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {shippingRegion === 'USA'
                      ? 'Express tracked doorstep delivery across all 50 US states.'
                      : isCafeOrder
                      ? 'Hot rider delivery in 25-40 mins.'
                      : 'Nationwide cash-on-delivery & courier service across Pakistan.'}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setFulfillmentType('Pickup')}
                className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                  fulfillmentType === 'Pickup'
                    ? 'border-[#0F6832] bg-[#0F6832]/5 text-[#171717]'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <Store className={`w-5 h-5 shrink-0 mt-0.5 ${fulfillmentType === 'Pickup' ? 'text-[#0F6832]' : 'text-gray-400'}`} />
                <div>
                  <p className="font-black text-sm">Self Pickup at Mall</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {isCafeOrder ? 'Pick up fresh at Munchers Cafe counter.' : 'Collect from AL-QURESH MALL desk.'}
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-md border border-gray-100 space-y-6">
            <div className="flex items-center gap-2 pb-4 border-b border-gray-100">
              <Truck className="w-5 h-5 text-[#0F6832]" />
              <h3 className="font-black text-lg text-[#171717]">
                {fulfillmentType === 'Pickup' ? 'Customer Contact Details' : 'Shipping Address'}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium focus:outline-none focus:border-[#0F6832]"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium focus:outline-none focus:border-[#0F6832]"
                  required
                />
              </div>
              {fulfillmentType === 'Delivery' && (
                <>
                  <div className="sm:col-span-2 space-y-1">
                    <label className="font-bold text-gray-700">Street Address</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium focus:outline-none focus:border-[#0F6832]"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">
                      {shippingRegion === 'USA' || isUsa ? 'City & State' : 'City'}
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium focus:outline-none focus:border-[#0F6832]"
                      required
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
                          handleRegionSwitch('PAK');
                        } else if (val === 'United States') {
                          handleRegionSwitch('USA');
                        } else {
                          setCountry(found.name);
                          setCurrency(found.currency);
                        }
                      }}
                      className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium focus:outline-none focus:border-[#0F6832]"
                    >
                      {WORLD_COUNTRIES.map((c) => (
                        <option key={c.code} value={c.name}>
                          {c.name} ({c.currency})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">
                      {shippingRegion === 'USA' ? 'ZIP Code' : 'Postal Code'}
                    </label>
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium focus:outline-none focus:border-[#0F6832]"
                      required
                    />
                  </div>
                </>
              )}
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium focus:outline-none focus:border-[#0F6832]"
                  required
                />
              </div>
              <div className="sm:col-span-2 flex items-center justify-between gap-2 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveCheckoutInfo}
                    onChange={(e) => setSaveCheckoutInfo(e.target.checked)}
                    className="accent-[#0F6832] w-4 h-4 rounded"
                  />
                  <span>Save my shipping details for faster checkout next time</span>
                </label>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-md border border-gray-100 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#FFD500]" />
                <h3 className="font-black text-lg text-[#171717]">Payment Method</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCurrentPage('mall-pay');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0D381E] hover:bg-[#0F6832] text-[#FFD500] text-xs font-black shadow-sm cursor-pointer transition-colors"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Open Al-Quresh Mall Pay Cards &rarr;</span>
              </button>
            </div>

            <div className="space-y-3 text-xs font-bold">
              {visiblePaymentMethods.map((method) => {
                const isSelected = paymentMethod === method.id;
                return (
                  <div
                    key={method.id}
                    className={`rounded-2xl border transition-all ${
                      isSelected ? 'border-[#0F6832] bg-[#0F6832]/5 text-[#171717]' : 'border-gray-200 text-gray-600'
                    }`}
                  >
                    <label
                      onClick={() => setPaymentMethod(method.id)}
                      className="flex items-center justify-between p-4 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        {method.id === 'Cash on Delivery' && <PaymentBrandBadge type="cod" size="md" />}
                        {method.id === 'Bank Transfer' && <PaymentBrandBadge type="bank" size="md" />}
                        {method.id === 'Easypaisa' && <PaymentBrandBadge type="easypaisa" size="md" />}
                        {method.id === 'JazzCash' && <PaymentBrandBadge type="jazzcash" size="md" />}
                        {(method.id === 'Online Payment Gateway' || method.id === 'PayPal / Express Checkout') && (
                          <PaymentBrandBadge type="card" size="md" />
                        )}
                        <div>
                          <span className="block">{method.label}</span>
                          <span className="text-[11px] font-medium text-gray-500">{method.desc}</span>
                        </div>
                      </div>
                      <input
                        type="radio"
                        name="payment"
                        checked={isSelected}
                        onChange={() => setPaymentMethod(method.id)}
                        className="accent-[#0F6832]"
                      />
                    </label>

                    {isSelected && (method.id === 'Easypaisa' || method.id === 'JazzCash') && (
                      <div className="px-4 pb-4 space-y-1.5 font-medium">
                        <label className="text-[11px] font-bold text-gray-700">
                          {method.id} Mobile Number (Pakistan)
                        </label>
                        <input
                          type="text"
                          value={walletPhone}
                          onChange={(e) => setWalletPhone(e.target.value)}
                          placeholder="03XX-XXXXXXX"
                          className="w-full bg-white border border-gray-200 p-2.5 rounded-xl text-xs focus:outline-none focus:border-[#0F6832]"
                        />
                      </div>
                    )}

                    {isSelected && method.id === 'Bank Transfer' && (
                      <div className="px-4 pb-4 space-y-2 font-medium text-[11px]">
                        <div className="bg-white border border-gray-200 rounded-xl p-3 text-gray-600">
                          <p className="font-bold text-[#171717]">Al-Quresh Mall Corporate Account</p>
                          <p>PAK IBAN: PK42MEZN0002140108991234 &bull; USA Routing: 021000021</p>
                        </div>
                        <input
                          type="text"
                          value={bankRef}
                          onChange={(e) => setBankRef(e.target.value)}
                          placeholder="Enter Transaction Reference / Slip ID (optional)"
                          className="w-full bg-white border border-gray-200 p-2.5 rounded-xl text-xs focus:outline-none focus:border-[#0F6832]"
                        />
                      </div>
                    )}

                    {isSelected && method.id === 'Online Payment Gateway' && (
                      <div className="px-4 pb-4 space-y-2 font-medium">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={cardLast4}
                            onChange={(e) => setCardLast4(e.target.value)}
                            placeholder="Card Number (e.g. 4242 4242 4242 4242)"
                            className="w-full bg-white border border-gray-200 p-2.5 rounded-xl text-xs focus:outline-none focus:border-[#0F6832]"
                          />
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="MM / YY"
                            className="w-full bg-white border border-gray-200 p-2.5 rounded-xl text-xs focus:outline-none focus:border-[#0F6832]"
                          />
                        </div>
                        <div className="text-[11px] text-gray-600 flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-[#0F6832] shrink-0" />
                          <span>256-bit SSL encrypted checkout for Visa, Mastercard &amp; Amex in PAK &amp; USA.</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-xl border border-gray-100 space-y-6 h-fit">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-lg text-[#171717]">Order Review</h3>
            <span className="text-[11px] font-black bg-[#EAF7EE] text-[#0F6832] px-2.5 py-1 rounded-full">
              {currency}
            </span>
          </div>

          <div className="space-y-3 max-h-60 overflow-y-auto">
            {cart.map((item) => (
              <div key={item.product.id} className="flex items-center justify-between text-xs gap-2">
                <span className="text-gray-600 line-clamp-1 flex-1">
                  {item.quantity}x {item.product.name}
                </span>
                <span className="font-bold text-[#171717] tabular-nums shrink-0">
                  {formatPrice(item.product.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Shipping Speed Toggle */}
          {fulfillmentType === 'Delivery' && (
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
                <div className="flex items-center gap-1 text-[11px] font-black">
                  <Truck className="w-3.5 h-3.5 text-[#0F6832]" />
                  <span>Standard</span>
                </div>
                <p className="text-[10px] text-gray-500 mt-0.5">2–4 days</p>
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
                <div className="flex items-center gap-1 text-[11px] font-black">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>Express</span>
                </div>
                <p className="text-[10px] text-gray-500 mt-0.5">Next-day priority</p>
              </button>
            </div>
          )}

          <div className="space-y-3 pt-4 border-t border-gray-100 text-xs text-gray-600">
            <div className="flex justify-between">
              <span>Order Type</span>
              <span className="font-bold text-[#171717]">
                {isCafeOrder ? 'Munchers Cafe' : 'Mall Shopping'} &bull; {fulfillmentType}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold text-[#171717] tabular-nums">{formatPrice(cartTotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#0F6832] font-semibold">
                <span>Promo ({appliedPromo?.code})</span>
                <span className="tabular-nums">-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>
                {fulfillmentType === 'Pickup'
                  ? 'Counter Pickup'
                  : `Shipping (${shippingSpeed === 'express' ? 'Express' : 'Standard'})`}
              </span>
              <span className="font-bold text-[#0F6832] tabular-nums">
                {fulfillmentType === 'Pickup' || shippingFeeUsd === 0 ? 'FREE' : formatPrice(shippingFeeUsd)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-gray-100 text-sm font-black text-[#171717]">
              <span>Total Payable</span>
              <span className="text-lg text-[#0F6832] tabular-nums">{formatPrice(finalCartTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={cart.length === 0}
            className="w-full py-4 bg-[#0F6832] hover:bg-[#0D381E] disabled:bg-gray-300 text-white font-black rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>Step 3: Place Secure Order ({formatPrice(finalCartTotal)})</span>
          </button>
        </div>
      </form>
    </div>
  );
};
