import React, { useState, useEffect } from 'react';
import { useApp, MallPayCardType } from '../context/AppContext';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Wifi,
  Send,
  CheckCircle2,
  MessageCircle,
  ExternalLink,
  Smartphone,
  Building2,
  CreditCard,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { LiveOrderTracker } from '../components/LiveOrderTracker';
import { ThermalReceipt } from '../components/ThermalReceipt';
import { PayCardShowcase3D } from '../components/PayCardShowcase3D';
import { PaymentBrandBadge } from '../components/PaymentBrandLogos';

const MALL_WHATSAPP_NUMBER = '923001234567';

interface CardMeta {
  id: MallPayCardType;
  title: string;
  shortTitle: string;
  subtitle: string;
  listSub: string;
  badge: string;
  maskedDigits: string;
  footerAction: string;
  gradientClass: string;
  glowColor: string;
  accentText: string;
  inputLabel: string;
  inputPlaceholder: string;
  receiverHint: string;
}

const CARD_CONFIGS: Record<MallPayCardType, CardMeta> = {
  jazzcash: {
    id: 'jazzcash',
    title: 'JazzCash',
    shortTitle: 'JAZZCASH',
    subtitle: 'Instant Wallet • +92 300 1234567',
    listSub: 'Instant Wallet • +92 300 1234567',
    badge: 'MOBILE WALLET',
    maskedDigits: '•••• •••• •••• 7390',
    footerAction: 'Tap to Pay →',
    gradientClass: 'from-[#5C0B17] via-[#9D172B] to-[#3B060E]',
    glowColor: 'rgba(225, 29, 72, 0.38)',
    accentText: 'text-rose-200',
    inputLabel: 'JAZZCASH MOBILE NO *',
    inputPlaceholder: '0300 1234567',
    receiverHint: 'Al-Quresh Mall JazzCash Merchant: +92 300 1234567',
  },
  easypaisa: {
    id: 'easypaisa',
    title: 'Easypaisa',
    shortTitle: 'EASYPAISA',
    subtitle: 'Instant Wallet • +92 300 1234567',
    listSub: 'Instant Wallet • +92 300 1234567',
    badge: 'EASYPAISA WALLET',
    maskedDigits: '•••• •••• •••• 4821',
    footerAction: 'Tap to Pay →',
    gradientClass: 'from-[#064E3B] via-[#047857] to-[#022C22]',
    glowColor: 'rgba(16, 185, 129, 0.42)',
    accentText: 'text-emerald-200',
    inputLabel: 'EASYPAISA MOBILE NO *',
    inputPlaceholder: '0345 0726485',
    receiverHint: 'Al-Quresh Mall Easypaisa Wallet: +92 300 1234567',
  },
  bank: {
    id: 'bank',
    title: 'Bank Transfer (IBFT)',
    shortTitle: 'BANK TRANSFER',
    subtitle: 'All Pakistan & US Banks • Instant IBFT',
    listSub: 'All Pakistan & US Banks • Instant IBFT',
    badge: 'MEEZAN / US WIRE',
    maskedDigits: 'PK42 MEZN •••• 1234',
    footerAction: 'Choose Bank →',
    gradientClass: 'from-[#0F172A] via-[#1E3A8A] to-[#091229]',
    glowColor: 'rgba(59, 130, 246, 0.38)',
    accentText: 'text-sky-200',
    inputLabel: 'SENDER BANK / ACCOUNT NO *',
    inputPlaceholder: 'HBL / Meezan / Chase • Account / IBAN',
    receiverHint: 'PAK IBAN: PK42MEZN0002140108991234 • USA Routing: 021000021',
  },
  card: {
    id: 'card',
    title: 'Pay Card (Debit / Credit)',
    shortTitle: 'BANK CARD',
    subtitle: 'Visa / Mastercard / PayPal',
    listSub: 'Visa / Mastercard / PayPal',
    badge: 'VISA • MC • PAYPAL',
    maskedDigits: '1234 5678 9000 ••••',
    footerAction: 'Visa • MC • PayPal →',
    gradientClass: 'from-[#171717] via-[#2C2511] to-[#09090B]',
    glowColor: 'rgba(255, 213, 0, 0.32)',
    accentText: 'text-[#FFD500]',
    inputLabel: 'CARD NUMBER (OR PAYPAL EMAIL) *',
    inputPlaceholder: '4242 4242 4242 4242',
    receiverHint: '256-Bit Encrypted Worldwide Gateway (PKR & USD Supported)',
  },
};

const EmvChip: React.FC = () => (
  <div className="w-10 h-7 rounded-md bg-gradient-to-br from-[#FDE68A] via-[#D97706] to-[#B45309] border border-amber-200/60 shadow-inner relative overflow-hidden">
    <div className="absolute inset-x-0 top-1/2 h-[1px] bg-amber-950/35" />
    <div className="absolute inset-y-0 left-1/3 w-[1px] bg-amber-950/35" />
    <div className="absolute inset-y-0 right-1/3 w-[1px] bg-amber-950/35" />
  </div>
);

export const MallPayPage: React.FC = () => {
  const {
    cart,
    cartTotal,
    appliedPromo,
    discountAmount,
    shippingSpeed,
    shippingFeeUsd,
    finalCartTotal,
    currency,
    country,
    setRegionMode,
    formatPrice,
    addOrder,
    orders,
    setCurrentPage,
    openCartDrawer,
    selectedPayCard,
    setSelectedPayCard,
    showToast,
  } = useApp();

  const savedInfo = (() => {
    try {
      return JSON.parse(localStorage.getItem('alquresh_checkout_info') || '{}');
    } catch {
      return {};
    }
  })();

  const [subStep, setSubStep] = useState<1 | 2>(1);
  const [isShowcasing, setIsShowcasing] = useState(false);
  const [fullName, setFullName] = useState<string>(savedInfo.fullName || '');
  const [accountNumber, setAccountNumber] = useState<string>(savedInfo.phone || '');
  const [tidRef, setTidRef] = useState('');
  const [city, setCity] = useState<string>(
    savedInfo.city || (country === 'United States' ? 'New York, NY' : 'Faisalabad')
  );
  const [confirmedOrderNum, setConfirmedOrderNum] = useState<string | null>(null);
  const [waUrl, setWaUrl] = useState('');

  const activeMeta = CARD_CONFIGS[selectedPayCard] || CARD_CONFIGS.easypaisa;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectCard = (cardId: MallPayCardType) => {
    setSelectedPayCard(cardId);
    setIsShowcasing(true);
  };

  useEffect(() => {
    if (!isShowcasing) return;
    const timer = setTimeout(() => {
      setIsShowcasing(false);
      setSubStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 3750);
    return () => clearTimeout(timer);
  }, [isShowcasing]);

  const handleSubmitPayOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Your shopping bag is empty.', 'error');
      return;
    }
    if (fullName.trim().length < 2) {
      showToast('Please enter your full name.', 'error');
      return;
    }
    if (accountNumber.trim().length < 4) {
      showToast(`Please enter your ${activeMeta.title} number / reference.`, 'error');
      return;
    }

    localStorage.setItem(
      'alquresh_checkout_info',
      JSON.stringify({
        ...savedInfo,
        fullName: fullName.trim(),
        phone: accountNumber.trim(),
        city: city.trim(),
      })
    );

    const isCafe = cart.some(
      (i) => i.product.attributes?.Department === 'cafe' || i.product.storeId === 's_cafe'
    );
    const regionCode = country === 'United States' ? 'USA' : 'PAK';
    const trackingNumber = `TRK-PAY-${regionCode}-${Math.floor(100000 + Math.random() * 900000)}`;
    const addressLine = savedInfo.address || city.trim() || 'Faisalabad';

    const orderNum = addOrder({
      customerName: fullName.trim(),
      customerEmail: savedInfo.email || 'pay@alqureshmall.com',
      items: [...cart],
      totalAmount: finalCartTotal,
      subtotalAmount: cartTotal,
      discountAmount,
      shippingFee: shippingFeeUsd,
      shippingSpeed,
      promoCode: appliedPromo?.code,
      courierPartner: isCafe
        ? 'Munchers Express Rider'
        : country === 'United States'
        ? 'FedEx / UPS International'
        : 'TCS / Leopards Courier',
      orderNotes: tidRef.trim() ? `TID: ${tidRef.trim()}` : undefined,
      currency,
      status: 'Confirmed',
      paymentMethod: activeMeta.title,
      paymentStatus: 'Paid',
      fulfillmentType: 'Delivery',
      orderType: isCafe ? 'cafe' : 'mall',
      department: cart[0]?.product.category || 'Al-Quresh Mall',
      shippingAddress: {
        fullName: fullName.trim(),
        address: addressLine,
        city: city.trim() || 'Faisalabad',
        country,
        postalCode: savedInfo.postalCode || (country === 'United States' ? '10001' : '38000'),
        phone: savedInfo.phone || accountNumber.trim(),
      },
      trackingNumber,
    });

    const itemsSummary = cart
      .map((i) => `${i.product.name} (x${i.quantity})`)
      .join(', ');

    const waMessage = [
      `Assalam-o-Alaikum Al-Quresh Mall Online Order *${orderNum}*`,
      `Confirmed Payment Method: *${activeMeta.title}* (${accountNumber.trim()})`,
      ...(tidRef.trim() ? [`TID / Reference: ${tidRef.trim()}`] : []),
      `Customer Name: ${fullName.trim()}`,
      `Account / Phone: ${accountNumber.trim()}`,
      `City: ${city.trim()} (${country})`,
      `Items: ${itemsSummary}`,
      `Total Payable: *${formatPrice(finalCartTotal)}*`,
    ].join('\n');

    const url = `https://wa.me/${MALL_WHATSAPP_NUMBER}?text=${encodeURIComponent(waMessage)}`;
    setWaUrl(url);
    setConfirmedOrderNum(orderNum);

    try {
      await navigator.clipboard.writeText(waMessage);
    } catch {
      // ignore
    }

    // Launch WhatsApp safely via anchor click (no window.open)
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmedOrder = confirmedOrderNum
    ? orders.find((o) => o.orderNumber === confirmedOrderNum)
    : undefined;

  const billSummaryText =
    cart.length === 0
      ? 'No items in bag'
      : cart.length === 1
      ? `${cart[0].product.name} x${cart[0].quantity}`
      : `${cart[0].product.name} x${cart[0].quantity} (+${cart.length - 1} more)`;

  // Formatted display number for the live preview card
  const liveCardNumberDisplay =
    accountNumber.trim() || activeMeta.maskedDigits;

  return (
    <div className="min-h-[82vh] bg-[#FAFBF9] py-6 sm:py-8 px-4">
      {/* FULLSCREEN 3D SPINNING & GLOWING CARD SHOWCASE */}
      {isShowcasing && (
        <PayCardShowcase3D
          cardType={selectedPayCard}
          customerName={fullName.trim() || undefined}
          onContinue={() => {
            setIsShowcasing(false);
            setSubStep(2);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      <div className="max-w-5xl mx-auto space-y-5">
        {/* Top Gateway Bar */}
        <div className="bg-white border border-gray-200 rounded-2xl px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/auth_logo_emblem.png"
              alt="Al-Quresh Mall Pay"
              className="w-9 h-9 rounded-xl object-contain bg-[#FAF6EA] border border-[#D4AF37]/50"
            />
            <div>
              <h1 className="font-black text-sm sm:text-base text-[#0D381E] leading-tight">
                Al-Quresh Mall Pay
              </h1>
              <p className="text-[11px] text-gray-500 flex items-center gap-1">
                <Lock className="w-3 h-3 text-[#0F6832]" />
                <span>Encrypted Online Order &amp; Instant Send</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* PAK / USA Currency Toggle */}
            <div className="flex items-center bg-gray-100 p-0.5 rounded-lg border border-gray-200 text-[10px]">
              <button
                type="button"
                onClick={() => setRegionMode('PAK')}
                className={`px-2 py-1 rounded-md font-black cursor-pointer ${
                  currency === 'PKR' ? 'bg-[#0F6832] text-white' : 'text-gray-600'
                }`}
              >
                PAK Rs.
              </button>
              <button
                type="button"
                onClick={() => setRegionMode('USA')}
                className={`px-2 py-1 rounded-md font-black cursor-pointer ${
                  currency === 'USD' ? 'bg-[#0F6832] text-white' : 'text-gray-600'
                }`}
              >
                USA $
              </button>
            </div>

            <button
              type="button"
              onClick={() => openCartDrawer('bag')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-xs font-bold text-gray-700 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Cart</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCurrentPage('categories');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0D381E] hover:bg-[#0F6832] text-white text-xs font-black cursor-pointer"
            >
              <Store className="w-3.5 h-3.5 text-[#FFD500]" />
              <span>Browse Store</span>
            </button>
          </div>
        </div>

        {/* Bill Bar */}
        {!confirmedOrder && (
          <div className="bg-white border border-gray-200 rounded-2xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs shadow-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-gray-500 font-semibold shrink-0">Your bill:</span>
              <span className="font-black text-[#171717] truncate">{billSummaryText}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-gray-500 font-medium">
                {shippingFeeUsd === 0 ? 'Free Shipping' : `Incl. Shipping ${formatPrice(shippingFeeUsd)}`}
              </span>
              <span className="text-gray-300">|</span>
              <span className="font-black text-sm text-[#0D381E] tabular-nums">
                Total: {formatPrice(finalCartTotal)}
              </span>
            </div>
          </div>
        )}

        {/* CONFIRMED ORDER VIEW */}
        {confirmedOrder ? (
          <div className="space-y-6">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#0F6832] text-white flex items-center justify-center shrink-0 shadow">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFD500] text-[#171717] text-[10px] font-black uppercase mb-1">
                    Payment &amp; Order Recorded
                  </span>
                  <h2 className="font-black text-lg text-[#0D381E]">
                    Order {confirmedOrder.orderNumber} Confirmed via {confirmedOrder.paymentMethod}!
                  </h2>
                  <p className="text-xs text-gray-600">
                    Your order summary has been prepared for WhatsApp &amp; saved to your Orders history.
                  </p>
                </div>
              </div>

              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-black text-xs shadow-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Open WhatsApp Chat</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <LiveOrderTracker order={confirmedOrder} />
            <ThermalReceipt order={confirmedOrder} />

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrderNum(null);
                  setCurrentPage('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex-1 min-w-[180px] py-3.5 rounded-xl bg-[#0D381E] hover:bg-[#0F6832] text-white font-black text-xs cursor-pointer"
              >
                Continue Shopping
              </button>
              <button
                type="button"
                onClick={() => openCartDrawer('orders')}
                className="flex-1 min-w-[180px] py-3.5 rounded-xl bg-[#FFD500] hover:bg-[#ffc200] text-[#171717] font-black text-xs cursor-pointer"
              >
                View All Orders
              </button>
            </div>
          </div>
        ) : subStep === 1 ? (
          /* STEP 1 OF 2: CHOOSE PAYMENT CARD (matches 00:10–00:12 of Karar Matab video) */
          <div className="bg-white border border-gray-200 rounded-3xl p-5 sm:p-8 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Method Selector List */}
              <div className="lg:col-span-5 space-y-5">
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#0F6832]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0F6832]" />
                    Step 1 of 2 &bull; Choose Payment Card
                  </span>
                  <h2 className="font-black text-2xl sm:text-3xl text-[#0D381E] leading-tight">
                    Select a payment card
                  </h2>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Tap any card below to launch secure payment and open your checkout page inside the store.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {(Object.keys(CARD_CONFIGS) as MallPayCardType[]).map((key) => {
                    const cfg = CARD_CONFIGS[key];
                    const isActive = selectedPayCard === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleSelectCard(key)}
                        className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer group ${
                          isActive
                            ? 'bg-[#EAF7EE] border-[#0F6832] shadow-xs'
                            : 'bg-white border-gray-200 hover:border-[#0F6832] hover:bg-emerald-50/40'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <PaymentBrandBadge type={key} size="md" />
                          <div className="min-w-0">
                            <p className="font-black text-xs text-[#0D381E] truncate">{cfg.title}</p>
                            <p className="text-[11px] text-gray-500 truncate">{cfg.listSub}</p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-[#0F6832] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: 2x2 Grid of Interactive 3D Metallic Payment Cards */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(Object.keys(CARD_CONFIGS) as MallPayCardType[]).map((key) => {
                  const cfg = CARD_CONFIGS[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleSelectCard(key)}
                      className={`group relative text-left rounded-2xl p-5 text-white bg-gradient-to-br ${cfg.gradientClass} shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer aspect-[1.62/1] flex flex-col justify-between border border-white/15`}
                    >
                      <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/10 blur-xl pointer-events-none" />
                      <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-2">
                          <PaymentBrandBadge type={key} size="sm" />
                          <span className="font-black text-xs tracking-wider uppercase">
                            {cfg.shortTitle}
                          </span>
                        </div>
                        <Wifi className="w-4 h-4 text-white/70 rotate-90" />
                      </div>

                      <div className="relative z-10 my-1">
                        <EmvChip />
                      </div>

                      <div className="relative z-10 space-y-1.5">
                        <p className="font-mono text-xs tracking-[0.16em] text-white/90 font-bold">
                          {cfg.maskedDigits}
                        </p>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className={`font-black uppercase tracking-wider ${cfg.accentText}`}>
                            {cfg.badge}
                          </span>
                          <span className="font-black text-white/90 group-hover:translate-x-0.5 transition-transform">
                            {cfg.footerAction}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* STEP 2 OF 2: COMPLETE PAYMENT WITH LIVE CARD PREVIEW (matches 00:16–00:18) */
          <div className="bg-white border border-gray-200 rounded-3xl p-5 sm:p-8 shadow-sm space-y-6">
            {/* Step 2 Header & Quick Card Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSubStep(1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change Card</span>
                </button>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#0F6832] block">
                    Step 2 of 2 &bull; Complete Payment
                  </span>
                  <h2 className="font-black text-lg sm:text-xl text-[#0D381E] leading-tight">
                    {activeMeta.title} Checkout
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(CARD_CONFIGS) as MallPayCardType[]).map((key) => {
                  const cfg = CARD_CONFIGS[key];
                  const active = selectedPayCard === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedPayCard(key)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-black border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0D381E] text-[#FFD500] border-[#0D381E] shadow-xs'
                          : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-[#0F6832]'
                      }`}
                    >
                      <PaymentBrandBadge type={key} size="sm" />
                      <span>{cfg.title.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={handleSubmitPayOrder}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              {/* Left Column: Live-Updating Interactive 3D Card */}
              <div className="lg:col-span-5 space-y-4">
                <div
                  className={`rounded-3xl p-6 text-white bg-gradient-to-br ${activeMeta.gradientClass} shadow-2xl border border-white/15 aspect-[1.58/1] flex flex-col justify-between relative overflow-hidden`}
                >
                  <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-2">
                      <PaymentBrandBadge type={selectedPayCard} size="sm" />
                      <span className="font-black text-xs uppercase tracking-widest">
                        {activeMeta.badge}
                      </span>
                    </div>
                    <Wifi className="w-4 h-4 text-white/75 rotate-90" />
                  </div>

                  <div className="relative z-10 space-y-3">
                    <EmvChip />
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-white/60">
                        Sender Account / Mobile Number
                      </p>
                      <p className="font-mono text-base sm:text-lg font-black tracking-[0.12em] text-white mt-0.5 truncate">
                        {liveCardNumberDisplay}
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 flex items-end justify-between text-[11px] pt-2 border-t border-white/15">
                    <div className="min-w-0 pr-2">
                      <p className="text-[9px] text-white/60 uppercase tracking-wider">Account Holder</p>
                      <p className="font-black uppercase truncate">
                        {fullName.trim() || 'YOUR FULL NAME'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[9px] text-white/60 uppercase tracking-wider">City</p>
                      <p className="font-black uppercase">{city.trim() || 'FSD'}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-[#F6FAF7] border border-emerald-200 rounded-2xl p-3.5 text-xs space-y-1">
                  <p className="font-black text-[#0D381E] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#0F6832]" />
                    <span>Merchant Account Details</span>
                  </p>
                  <p className="text-[11px] text-gray-600">{activeMeta.receiverHint}</p>
                </div>
              </div>

              {/* Right Column: Payment Form */}
              <div className="lg:col-span-7 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-600">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ayesha Khan"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 font-semibold text-[#171717] focus:outline-none focus:border-[#0F6832]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-600">
                      {activeMeta.inputLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder={activeMeta.inputPlaceholder}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 font-semibold text-[#171717] focus:outline-none focus:border-[#0F6832]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-600">
                      TID / Reference (Optional)
                    </label>
                    <input
                      type="text"
                      value={tidRef}
                      onChange={(e) => setTidRef(e.target.value)}
                      placeholder="e.g. 1315642"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 font-semibold text-[#171717] focus:outline-none focus:border-[#0F6832]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-600">
                      City
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={currency === 'PKR' ? 'Faisalabad / Lahore' : 'New York, NY'}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 font-semibold text-[#171717] focus:outline-none focus:border-[#0F6832]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 rounded-2xl bg-[#0F6832] hover:bg-[#0D381E] text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#FFD500]" />
                  <span>Send Order Now ({formatPrice(finalCartTotal)})</span>
                </button>

                <p className="text-[11px] text-center text-gray-500">
                  Order is saved instantly to your store receipt &amp; confirmation opens in WhatsApp.
                </p>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
