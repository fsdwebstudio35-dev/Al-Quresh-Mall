import React from 'react';
import { MallPayCardType } from '../context/AppContext';

export const EASYPAISA_LOGO_SRC = '/assets/aistudio/image_ce5af26b.png';
export const JAZZCASH_LOGO_SRC = '/assets/aistudio/image_ec12b9a5.png';

interface PaymentBrandBadgeProps {
  type: MallPayCardType | 'cod';
  size?: 'sm' | 'md' | 'lg';
}

export const PaymentBrandBadge: React.FC<PaymentBrandBadgeProps> = ({ type, size = 'md' }) => {
  const boxClass =
    size === 'sm'
      ? 'w-7 h-7 rounded-lg p-1'
      : size === 'lg'
      ? 'w-12 h-12 rounded-2xl p-1.5'
      : 'w-10 h-10 rounded-xl p-1';

  if (type === 'jazzcash') {
    return (
      <div
        className={`${boxClass} bg-white border border-rose-200 flex items-center justify-center shrink-0 shadow-xs overflow-hidden`}
      >
        <img
          src={JAZZCASH_LOGO_SRC}
          alt="JazzCash Logo"
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  if (type === 'easypaisa') {
    return (
      <div
        className={`${boxClass} bg-white border border-emerald-200 flex items-center justify-center shrink-0 shadow-xs overflow-hidden`}
      >
        <img
          src={EASYPAISA_LOGO_SRC}
          alt="Easypaisa Logo"
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  if (type === 'bank') {
    return (
      <div
        className={`${boxClass} bg-gradient-to-br from-[#0F172A] to-[#1E3A8A] border border-blue-400/40 flex items-center justify-center shrink-0 shadow-xs`}
      >
        <svg viewBox="0 0 36 36" className="w-full h-full" aria-label="Bank IBFT Logo">
          <path d="M18 5L5 12h26L18 5z" fill="#FFD500" />
          <rect x="8" y="14" width="3.5" height="11" rx="1" fill="#FFFFFF" />
          <rect x="16.25" y="14" width="3.5" height="11" rx="1" fill="#FFFFFF" />
          <rect x="24.5" y="14" width="3.5" height="11" rx="1" fill="#FFFFFF" />
          <rect x="5" y="27" width="26" height="3.5" rx="1.5" fill="#93C5FD" />
        </svg>
      </div>
    );
  }

  if (type === 'card') {
    return (
      <div
        className={`${boxClass} bg-[#171717] border border-amber-400/40 flex items-center justify-center shrink-0 shadow-xs`}
      >
        <svg viewBox="0 0 40 28" className="w-full h-full" aria-label="Visa & Mastercard Logo">
          <circle cx="15" cy="14" r="8.5" fill="#EB001B" fillOpacity="0.95" />
          <circle cx="25" cy="14" r="8.5" fill="#F79E1B" fillOpacity="0.9" />
          <text
            x="20"
            y="26.5"
            textAnchor="middle"
            fill="#FFD500"
            fontSize="6.5"
            fontWeight="900"
            fontFamily="sans-serif"
            letterSpacing="0.8"
          >
            VISA
          </text>
        </svg>
      </div>
    );
  }

  // COD
  return (
    <div
      className={`${boxClass} bg-[#EAF7EE] border border-emerald-300 flex items-center justify-center shrink-0 shadow-xs`}
    >
      <svg viewBox="0 0 36 36" className="w-full h-full" aria-label="Cash on Delivery Logo">
        <rect x="4" y="9" width="28" height="18" rx="3.5" fill="#0F6832" />
        <rect x="7" y="12" width="22" height="12" rx="2" fill="#22C55E" fillOpacity="0.35" />
        <circle cx="18" cy="18" r="4.5" fill="#FFD500" />
      </svg>
    </div>
  );
};
