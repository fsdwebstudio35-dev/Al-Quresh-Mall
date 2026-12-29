import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Order } from '../types';
import { X, MessageCircle, CheckCircle2, CreditCard, MapPin, Copy, ExternalLink, Truck } from 'lucide-react';
import { LiveOrderTracker } from './LiveOrderTracker';
import { ThermalReceipt } from './ThermalReceipt';

interface WhatsAppOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToCheckout: () => void;
}

const MALL_WHATSAPP_NUMBER = '923001234567';

export const WhatsAppOrderModal: React.FC<WhatsAppOrderModalProps> = ({
  isOpen,
  onClose,
  onSwitchToCheckout,
}) => {
  const {
    cart,
    cartTotal,
    discountAmount,
    appliedPromo,
    shippingSpeed,
    shippingFeeUsd,
    finalCartTotal,
    currency,
    country,
    setRegionMode,
    formatPrice,
    addOrder,
    orders,
    showToast,
  } = useApp();

  const [fullName, setFullName] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('alquresh_checkout_info') || '{}');
      return saved.fullName || '';
    } catch {
      return '';
    }
  });
  const [phone, setPhone] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('alquresh_checkout_info') || '{}');
      return saved.phone || '';
    } catch {
      return '';
    }
  });
  const [city, setCity] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('alquresh_checkout_info') || '{}');
      return saved.city || (country === 'United States' ? 'New York, NY' : 'Faisalabad');
    } catch {
      return 'Faisalabad';
    }
  });
  const [address, setAddress] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('alquresh_checkout_info') || '{}');
      return saved.address || '';
    } catch {
      return '';
    }
  });
  const [fulfillmentType, setFulfillmentType] = useState<'Delivery' | 'Pickup'>('Delivery');
  const [notes, setNotes] = useState('');
  const [placedOrderNumber, setPlacedOrderNumber] = useState<string | null>(null);
  const [whatsAppUrl, setWhatsAppUrl] = useState<string>('');
  const [plainTextSummary, setPlainTextSummary] = useState<string>('');

  if (!isOpen) return null;

  const placedOrder: Order | undefined = placedOrderNumber
    ? orders.find((o) => o.orderNumber === placedOrderNumber)
    : undefined;

  const buildWhatsAppMessage = (orderNumber: string, trackingNumber: string) => {
    const itemLines = cart
      .map(
        (item, i) =>
          `${i + 1}. ${item.product.name} (x${item.quantity}) - ${formatPrice(
            item.product.price * item.quantity
          )}`
      )
      .join('\n');

    return [
      `*NEW ORDER - AL-QURESH MALL*`,
      `Order ID: *${orderNumber}*`,
      `Tracking: ${trackingNumber}`,
      ``,
      `*Customer Details:*`,
      `Name: ${fullName.trim()}`,
      `Phone: ${phone.trim()}`,
      `Region: ${country} (${currency})`,
      `Option: ${fulfillmentType} (${shippingSpeed === 'express' ? 'Express' : 'Standard'})`,
      fulfillmentType === 'Delivery'
        ? `Address: ${address.trim() || 'Not specified'}, ${city.trim()}`
        : `Pickup: Al-Quresh Mall Customer Counter, Faisalabad`,
      ...(notes.trim() ? [`Notes: ${notes.trim()}`] : []),
      ``,
      `*Order Items:*`,
      itemLines,
      ``,
      `Subtotal: ${formatPrice(cartTotal)}`,
      ...(discountAmount > 0
        ? [`Promo (${appliedPromo?.code}): -${formatPrice(discountAmount)}`]
        : []),
      `Shipping: ${shippingFeeUsd === 0 ? 'FREE' : formatPrice(shippingFeeUsd)}`,
      `*Total Payable: ${formatPrice(finalCartTotal)}*`,
      `Payment: Cash on Delivery / WhatsApp Confirmation`,
    ].join('\n');
  };

  const handleConfirmWhatsAppOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Your shopping bag is empty.', 'error');
      return;
    }
    if (fullName.trim().length < 2) {
      showToast('Please enter your full name.', 'error');
      return;
    }
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 7) {
      showToast('Please enter a valid WhatsApp / mobile number.', 'error');
      return;
    }

    localStorage.setItem(
      'alquresh_checkout_info',
      JSON.stringify({ fullName: fullName.trim(), phone: phone.trim(), city: city.trim(), address: address.trim() })
    );

    const regionCode = country === 'United States' ? 'USA' : 'PAK';
    const trackingNumber = `TRK-WA-${regionCode}-${Math.floor(100000 + Math.random() * 900000)}`;
    const isCafe = cart.some(
      (i) => i.product.attributes?.Department === 'cafe' || i.product.storeId === 's_cafe'
    );

    const orderNum = addOrder({
      customerName: fullName.trim(),
      customerEmail: 'whatsapp-order@alqureshmall.com',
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
        ? 'FedEx / UPS Express'
        : 'TCS / Leopards Express',
      orderNotes: notes.trim() || undefined,
      currency,
      status: 'Pending',
      paymentMethod: 'WhatsApp / COD',
      paymentStatus: 'Pending',
      fulfillmentType,
      orderType: isCafe ? 'cafe' : 'mall',
      department: cart[0]?.product.category || 'Al-Quresh Mall',
      shippingAddress: {
        fullName: fullName.trim(),
        address:
          fulfillmentType === 'Pickup'
            ? 'Al-Quresh Mall Customer Counter, Faisalabad'
            : address.trim() || city.trim(),
        city: city.trim() || (country === 'United States' ? 'New York, NY' : 'Faisalabad'),
        country,
        postalCode: country === 'United States' ? '10001' : '38000',
        phone: phone.trim(),
      },
      trackingNumber,
    });

    const msg = buildWhatsAppMessage(orderNum, trackingNumber);
    const url = `https://wa.me/${MALL_WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    setPlainTextSummary(msg);
    setWhatsAppUrl(url);
    setPlacedOrderNumber(orderNum);

    try {
      await navigator.clipboard.writeText(msg);
    } catch {
      // Clipboard optional in restricted environments
    }

    // Launch via anchor click (safe in iframe without window.open)
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClose = () => {
    setPlacedOrderNumber(null);
    setWhatsAppUrl('');
    setPlainTextSummary('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl shadow-2xl border border-gray-100">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-[#0D381E] text-white px-5 py-4 flex items-center justify-between border-b border-emerald-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#25D366] text-white flex items-center justify-center shadow">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm sm:text-base leading-tight">
                {placedOrder ? 'WhatsApp Order Confirmed' : 'Online Order & Instant WhatsApp Send'}
              </h3>
              <p className="text-[11px] text-emerald-200">
                Quick COD or Pickup confirmation &bull; {country} ({currency})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {placedOrder ? (
            <div className="space-y-5">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#0F6832] shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <p className="font-black text-sm text-[#0D381E]">
                    Order {placedOrder.orderNumber} Saved!
                  </p>
                  <p className="text-gray-700">
                    Your order summary has been copied and prepared for WhatsApp. Click below if WhatsApp did not open automatically.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-black text-xs shadow-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Open WhatsApp Chat</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(plainTextSummary);
                      showToast('Order summary copied!', 'success');
                    } catch {
                      showToast('Unable to copy automatically.', 'info');
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Message</span>
                </button>
              </div>

              <LiveOrderTracker order={placedOrder} />
              <ThermalReceipt order={placedOrder} compact />

              <button
                type="button"
                onClick={handleClose}
                className="w-full py-3 rounded-xl bg-[#0D381E] hover:bg-[#0F6832] text-white font-black text-xs cursor-pointer"
              >
                Done &amp; Continue Shopping
              </button>
            </div>
          ) : (
            <form onSubmit={handleConfirmWhatsAppOrder} className="space-y-4">
              {/* Currency / Region Toggle */}
              <div className="flex items-center justify-between gap-2 bg-[#F6FAF7] border border-emerald-200 rounded-xl p-2.5 text-xs">
                <span className="font-bold text-[#0D381E]">Currency / Region:</span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setRegionMode('PAK');
                      setCity('Faisalabad');
                    }}
                    className={`px-3 py-1 rounded-lg font-black text-[11px] cursor-pointer ${
                      currency === 'PKR' ? 'bg-[#0F6832] text-white' : 'bg-white text-gray-700 border'
                    }`}
                  >
                    Pakistan (Rs.)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRegionMode('USA');
                      setCity('New York, NY');
                    }}
                    className={`px-3 py-1 rounded-lg font-black text-[11px] cursor-pointer ${
                      currency === 'USD' ? 'bg-[#0F6832] text-white' : 'bg-white text-gray-700 border'
                    }`}
                  >
                    USA ($)
                  </button>
                </div>
              </div>

              {/* Delivery vs Pickup */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => setFulfillmentType('Delivery')}
                  className={`p-3 rounded-xl border flex items-center gap-2 font-bold cursor-pointer ${
                    fulfillmentType === 'Delivery'
                      ? 'bg-[#EAF7EE] border-[#0F6832] text-[#0D381E]'
                      : 'bg-white border-gray-200 text-gray-600'
                  }`}
                >
                  <Truck className="w-4 h-4 text-[#0F6832]" />
                  <span>Home Delivery</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillmentType('Pickup')}
                  className={`p-3 rounded-xl border flex items-center gap-2 font-bold cursor-pointer ${
                    fulfillmentType === 'Pickup'
                      ? 'bg-[#EAF7EE] border-[#0F6832] text-[#0D381E]'
                      : 'bg-white border-gray-200 text-gray-600'
                  }`}
                >
                  <MapPin className="w-4 h-4 text-[#0F6832]" />
                  <span>Mall Pickup</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Your Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ayesha Khan"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0F6832]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">WhatsApp / Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={currency === 'PKR' ? '+92 300 1234567' : '+1 (212) 555-0194'}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0F6832]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={currency === 'PKR' ? 'Lahore / Karachi / FSD' : 'New York / Chicago'}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0F6832]"
                  />
                </div>
                {fulfillmentType === 'Delivery' && (
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">Street Address</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House #, Street, Area"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0F6832]"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-1 text-xs">
                <label className="font-bold text-gray-700">Order Notes (Optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Size, preferred delivery time, or special instructions..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0F6832]"
                />
              </div>

              {/* Mini Summary */}
              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-3.5 space-y-2 text-xs">
                <div className="flex justify-between font-bold text-gray-700">
                  <span>Items ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
                  <span>{formatPrice(cartTotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#0F6832] font-bold">
                    <span>Promo ({appliedPromo?.code})</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Delivery ({shippingSpeed === 'express' ? 'Express' : 'Standard'})</span>
                  <span className="font-bold text-[#0F6832]">
                    {shippingFeeUsd === 0 ? 'FREE' : formatPrice(shippingFeeUsd)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-200 font-black text-sm text-[#0D381E]">
                  <span>Total Payable</span>
                  <span>{formatPrice(finalCartTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Confirm &amp; Send Order on WhatsApp ({formatPrice(finalCartTotal)})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onSwitchToCheckout();
                }}
                className="w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-[#171717] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <CreditCard className="w-3.5 h-3.5 text-[#0F6832]" />
                <span>Pay with Card, JazzCash, Easypaisa or PayPal Instead</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
