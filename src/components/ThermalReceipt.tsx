import React, { useState } from 'react';
import { Order } from '../types';
import { useApp } from '../context/AppContext';
import { Printer, Copy, Check, Receipt } from 'lucide-react';

interface ThermalReceiptProps {
  order: Order;
  compact?: boolean;
}

export const ThermalReceipt: React.FC<ThermalReceiptProps> = ({ order, compact = false }) => {
  const { formatPrice, showToast } = useApp();
  const [copied, setCopied] = useState(false);

  const subtotal =
    typeof order.subtotalAmount === 'number'
      ? order.subtotalAmount
      : order.items.reduce((sum, it) => sum + it.product.price * it.quantity, 0);
  const discount = typeof order.discountAmount === 'number' ? order.discountAmount : 0;
  const shipping = typeof order.shippingFee === 'number' ? order.shippingFee : 0;

  const handlePrint = () => {
    window.print();
  };

  const handleCopySummary = async () => {
    const lines = [
      `AL-QURESH MALL - ORDER RECEIPT`,
      `Order: ${order.orderNumber}`,
      `Date: ${order.createdAt}`,
      `Customer: ${order.shippingAddress.fullName || order.customerName}`,
      `Phone: ${order.shippingAddress.phone}`,
      `Address: ${order.shippingAddress.address}, ${order.shippingAddress.city}, ${order.shippingAddress.country}`,
      `--- ITEMS ---`,
      ...order.items.map(
        (i) => `${i.quantity}x ${i.product.name} - ${formatPrice(i.product.price * i.quantity)}`
      ),
      `Subtotal: ${formatPrice(subtotal)}`,
      ...(discount > 0 ? [`Discount${order.promoCode ? ` (${order.promoCode})` : ''}: -${formatPrice(discount)}`] : []),
      `Shipping: ${shipping === 0 ? 'FREE' : formatPrice(shipping)}`,
      `TOTAL: ${formatPrice(order.totalAmount)}`,
      `Payment: ${order.paymentMethod} (${order.paymentStatus})`,
      `Tracking: ${order.trackingNumber}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      showToast('Receipt copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast('Receipt ready to print.', 'info');
    }
  };

  // Deterministic barcode pattern from orderNumber
  const bars = Array.from({ length: 38 }).map((_, idx) => {
    const code = order.orderNumber.charCodeAt(idx % order.orderNumber.length) + idx * 7;
    const width = (code % 3) + 1;
    const gap = ((code >> 1) % 2) + 1;
    return { width, gap, key: idx };
  });

  return (
    <div className="space-y-3">
      {/* Action Bar */}
      <div className="flex items-center justify-between gap-2 print:hidden">
        <div className="flex items-center gap-1.5 text-xs font-black text-[#0D381E]">
          <Receipt className="w-4 h-4 text-[#0F6832]" />
          <span>Official Digital Receipt</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-[11px] font-bold transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#0F6832]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D381E] hover:bg-[#0F6832] text-[#FFD500] text-[11px] font-black transition-colors shadow-sm cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>

      {/* Thermal Paper Slip */}
      <div className="relative mx-auto max-w-md bg-[#FFFDF7] text-[#171717] border border-stone-200 rounded-t-2xl shadow-md overflow-hidden font-mono">
        <div className={compact ? 'p-4 space-y-3 text-[11px]' : 'p-5 sm:p-6 space-y-4 text-xs'}>
          {/* Header */}
          <div className="text-center border-b border-dashed border-stone-300 pb-3 space-y-1">
            <p className="font-black text-sm tracking-widest text-[#0D381E]">AL-QURESH MALL</p>
            <p className="text-[10px] text-stone-500 uppercase tracking-wider">
              Under One Roof &bull; PAK &amp; USA Storefront
            </p>
            <div className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#0F6832] text-[10px] font-sans font-black">
              <span>{order.orderNumber}</span>
              <span>&bull;</span>
              <span>{order.status.toUpperCase()}</span>
            </div>
          </div>

          {/* Customer & Order Meta */}
          <div className="space-y-1 border-b border-dashed border-stone-300 pb-3 text-[11px]">
            <div className="flex justify-between gap-2">
              <span className="text-stone-500">DATE:</span>
              <span className="font-bold text-right">{order.createdAt}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-500">CUSTOMER:</span>
              <span className="font-bold text-right truncate max-w-[65%]">
                {order.shippingAddress.fullName || order.customerName}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-500">PHONE:</span>
              <span className="font-bold text-right">{order.shippingAddress.phone}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-500">CITY:</span>
              <span className="font-bold text-right">
                {order.shippingAddress.city}, {order.shippingAddress.country}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-500">METHOD:</span>
              <span className="font-bold text-right">
                {order.paymentMethod} ({order.paymentStatus})
              </span>
            </div>
          </div>

          {/* Items */}
          <div className="space-y-2 border-b border-dashed border-stone-300 pb-3">
            <div className="flex justify-between text-[10px] font-bold text-stone-500 uppercase">
              <span>QTY &times; ITEM</span>
              <span>AMOUNT</span>
            </div>
            {order.items.map((item, idx) => (
              <div key={`${item.product.id}-${idx}`} className="flex justify-between items-start gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-snug break-words">
                    {item.quantity}x {item.product.name}
                  </p>
                  <p className="text-[10px] text-stone-500">{item.product.storeName}</p>
                </div>
                <span className="font-bold tabular-nums shrink-0">
                  {formatPrice(item.product.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Totals Breakdown */}
          <div className="space-y-1.5 text-[11px]">
            <div className="flex justify-between">
              <span className="text-stone-600">SUBTOTAL</span>
              <span className="font-bold tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#0F6832] font-bold">
                <span>PROMO{order.promoCode ? ` (${order.promoCode})` : ''}</span>
                <span className="tabular-nums">-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-stone-600">
                SHIPPING ({order.shippingSpeed === 'express' ? 'EXPRESS' : order.fulfillmentType || 'STANDARD'})
              </span>
              <span className="font-bold tabular-nums text-[#0F6832]">
                {shipping === 0 ? 'FREE' : formatPrice(shipping)}
              </span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-stone-300 text-sm font-black text-[#0D381E]">
              <span>TOTAL PAID / DUE</span>
              <span className="tabular-nums">{formatPrice(order.totalAmount)}</span>
            </div>
          </div>

          {/* Barcode & Tracking */}
          <div className="pt-2 border-t border-dashed border-stone-300 text-center space-y-1.5">
            <div className="flex items-center justify-center gap-[1.5px] h-9 px-2" aria-hidden="true">
              {bars.map((b) => (
                <span
                  key={b.key}
                  style={{ width: `${b.width}px`, marginRight: `${b.gap}px` }}
                  className="h-full bg-[#171717] inline-block"
                />
              ))}
            </div>
            <p className="text-[10px] tracking-widest text-stone-600 font-bold">
              TRK: {order.trackingNumber}
            </p>
            <p className="text-[10px] text-stone-500 font-sans">
              Thank you for shopping with Al-Quresh Mall!
            </p>
          </div>
        </div>

        {/* Serrated Bottom Paper Edge */}
        <svg
          viewBox="0 0 360 12"
          preserveAspectRatio="none"
          className="w-full h-3 block text-gray-100 print:hidden"
          aria-hidden="true"
        >
          <path
            d="M0,12 L10,2 L20,12 L30,2 L40,12 L50,2 L60,12 L70,2 L80,12 L90,2 L100,12 L110,2 L120,12 L130,2 L140,12 L150,2 L160,12 L170,2 L180,12 L190,2 L200,12 L210,2 L220,12 L230,2 L240,12 L250,2 L260,12 L270,2 L280,12 L290,2 L300,12 L310,2 L320,12 L330,2 L340,12 L350,2 L360,12 Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </div>
  );
};
