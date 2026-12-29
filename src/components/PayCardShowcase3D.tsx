import React, { useState, useMemo } from 'react';
import { Wifi, RotateCcw, ArrowRight } from 'lucide-react';
import { MallPayCardType } from '../context/AppContext';
import { PaymentBrandBadge } from './PaymentBrandLogos';

export interface ShowcaseCardTheme {
  id: MallPayCardType;
  brandWordmark: string;
  subtitle: string;
  maskedLast4: string;
  networkLabel: string;
  cardTypeLabel: string;
  frontGradient: string;
  backGradient: string;
  radialBg: string;
  glowHalo: string;
  wordmarkColor: string;
}

const SHOWCASE_THEMES: Record<MallPayCardType, ShowcaseCardTheme> = {
  easypaisa: {
    id: 'easypaisa',
    brandWordmark: 'easypaisa',
    subtitle: 'Instant Wallet Payment • Opening Checkout...',
    maskedLast4: '4821',
    networkLabel: 'VISA',
    cardTypeLabel: 'Debit',
    frontGradient: 'linear-gradient(135deg, #F0FFF6 0%, #8CF0B6 48%, #34D399 100%)',
    backGradient: 'linear-gradient(135deg, #10B981 0%, #047857 60%, #022C22 100%)',
    radialBg: 'radial-gradient(circle at 50% 45%, rgba(16, 185, 129, 0.35) 0%, #02180C 52%, #010804 100%)',
    glowHalo: 'rgba(110, 231, 183, 0.65)',
    wordmarkColor: '#34D399',
  },
  jazzcash: {
    id: 'jazzcash',
    brandWordmark: 'JazzCash',
    subtitle: 'Instant Wallet Payment • Opening Checkout...',
    maskedLast4: '7390',
    networkLabel: 'VISA',
    cardTypeLabel: 'Debit',
    frontGradient: 'linear-gradient(135deg, #FFF1F2 0%, #FDA4AF 42%, #E11D48 100%)',
    backGradient: 'linear-gradient(135deg, #9F1239 0%, #881337 60%, #3B0714 100%)',
    radialBg: 'radial-gradient(circle at 50% 45%, rgba(225, 29, 72, 0.34) 0%, #1F040A 52%, #090103 100%)',
    glowHalo: 'rgba(251, 113, 133, 0.62)',
    wordmarkColor: '#FB7185',
  },
  bank: {
    id: 'bank',
    brandWordmark: 'Bank IBFT',
    subtitle: 'Direct Bank Transfer • Opening Checkout...',
    maskedLast4: '1234',
    networkLabel: 'IBFT',
    cardTypeLabel: 'Meezan / Wire',
    frontGradient: 'linear-gradient(135deg, #EFF6FF 0%, #93C5FD 45%, #2563EB 100%)',
    backGradient: 'linear-gradient(135deg, #1E40AF 0%, #1E3A8A 60%, #0A1437 100%)',
    radialBg: 'radial-gradient(circle at 50% 45%, rgba(59, 130, 246, 0.34) 0%, #040D24 52%, #01040C 100%)',
    glowHalo: 'rgba(147, 197, 253, 0.62)',
    wordmarkColor: '#60A5FA',
  },
  card: {
    id: 'card',
    brandWordmark: 'Al-Quresh Pay',
    subtitle: 'Visa / Mastercard / PayPal • Opening Checkout...',
    maskedLast4: '9000',
    networkLabel: 'VISA',
    cardTypeLabel: 'Platinum',
    frontGradient: 'linear-gradient(135deg, #FFFBEB 0%, #FDE68A 46%, #D97706 100%)',
    backGradient: 'linear-gradient(135deg, #27272A 0%, #18181B 60%, #09090B 100%)',
    radialBg: 'radial-gradient(circle at 50% 45%, rgba(245, 158, 11, 0.30) 0%, #191203 52%, #070501 100%)',
    glowHalo: 'rgba(253, 224, 71, 0.62)',
    wordmarkColor: '#FFD500',
  },
};

interface PayCardShowcase3DProps {
  cardType: MallPayCardType;
  customerName?: string;
  onContinue: () => void;
}

export const PayCardShowcase3D: React.FC<PayCardShowcase3DProps> = ({
  cardType,
  customerName,
  onContinue,
}) => {
  const [animRunKey, setAnimRunKey] = useState(0);
  const theme = SHOWCASE_THEMES[cardType] || SHOWCASE_THEMES.easypaisa;

  const stars = useMemo(
    () =>
      Array.from({ length: 58 }).map((_, idx) => ({
        id: idx,
        left: `${((idx * 37 + 13) % 96) + 2}%`,
        top: `${((idx * 53 + 7) % 94) + 3}%`,
        size: (idx % 3) + 1.5,
        delay: `${(idx % 9) * 0.35}s`,
        duration: `${2.2 + (idx % 5) * 0.55}s`,
      })),
    []
  );

  return (
    <div
      className="fixed inset-0 z-[95] flex flex-col items-center justify-center p-4 overflow-hidden select-none"
      style={{ background: theme.radialBg }}
    >
      {/* Twinkling Starfield Particles */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {stars.map((s) => (
          <span
            key={s.id}
            style={{
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animation: `payStarTwinkle ${s.duration} ease-in-out ${s.delay} infinite`,
            }}
            className="absolute rounded-full bg-white/80 shadow-[0_0_6px_rgba(255,255,255,0.8)]"
          />
        ))}
      </div>

      {/* Top Right Controls: Replay & Skip */}
      <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setAnimRunKey((k) => k + 1)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/50 hover:bg-black/80 text-white border border-white/25 text-xs font-bold backdrop-blur-md transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Replay</span>
        </button>
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/30 text-xs font-black backdrop-blur-md transition-colors cursor-pointer"
        >
          <span>Continue</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Center 3D Spinning Card Stage */}
      <div key={animRunKey} className="relative z-10 flex flex-col items-center">
        <div className="relative flex items-center justify-center">
          {/* Glowing Aura Flash Behind Card */}
          <div
            className="pay-card-backglow absolute w-[320px] sm:w-[400px] h-[200px] sm:h-[250px] rounded-[28px] blur-2xl pointer-events-none"
            style={{ background: theme.glowHalo }}
          />

          {/* 3D Double-Sided Rotating Card */}
          <div
            onClick={onContinue}
            className="pay-card-3d-wrapper relative w-[310px] sm:w-[390px] aspect-[1.586/1] cursor-pointer"
            title="Click to continue to checkout"
          >
            {/* FRONT FACE */}
            <div
              className="pay-card-face absolute inset-0 rounded-2xl sm:rounded-3xl p-5 sm:p-7 flex flex-col justify-between overflow-hidden shadow-[0_30px_70px_rgba(0,0,0,0.75)] border border-white/50"
              style={{ background: theme.frontGradient }}
            >
              {/* Concentric Ripple Arcs on Right */}
              <svg
                viewBox="0 0 200 200"
                className="absolute -right-8 -top-4 w-56 h-56 opacity-25 text-white pointer-events-none"
                fill="none"
              >
                <circle cx="150" cy="100" r="35" stroke="currentColor" strokeWidth="1.2" />
                <circle cx="150" cy="100" r="55" stroke="currentColor" strokeWidth="1.2" />
                <circle cx="150" cy="100" r="75" stroke="currentColor" strokeWidth="1.2" />
                <circle cx="150" cy="100" r="95" stroke="currentColor" strokeWidth="1.2" />
                <circle cx="150" cy="100" r="115" stroke="currentColor" strokeWidth="1.2" />
              </svg>

              {/* Specular Light Sheen Sweep */}
              <div
                className="pay-card-sheen absolute inset-y-0 left-0 w-24 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.85) 50%, transparent 100%)',
                }}
              />

              {/* Top Brand Title & Official Logo */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <PaymentBrandBadge type={cardType} size="md" />
                  <span className="font-black text-xl sm:text-2xl tracking-tight text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.25)]">
                    {theme.brandWordmark}
                  </span>
                </div>
                {customerName && (
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-950/70">
                    {customerName}
                  </span>
                )}
              </div>

              {/* EMV Gold Chip & NFC */}
              <div className="relative z-10 flex items-center gap-3">
                <div className="w-11 h-8 rounded-lg bg-gradient-to-br from-[#FEF3C7] via-[#F59E0B] to-[#B45309] border border-white/60 shadow-inner relative overflow-hidden">
                  <div className="absolute inset-x-0 top-1/2 h-[1px] bg-amber-950/30" />
                  <div className="absolute inset-y-0 left-1/3 w-[1px] bg-amber-950/30" />
                  <div className="absolute inset-y-0 right-1/3 w-[1px] bg-amber-950/30" />
                </div>
                <Wifi className="w-5 h-5 text-white/90 rotate-90 drop-shadow" />
              </div>

              {/* Bottom Digits & VISA Mark */}
              <div className="relative z-10 flex items-end justify-between">
                <div className="font-mono text-sm sm:text-base tracking-[0.22em] font-black text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.2)]">
                  •••• •••• •••• {theme.maskedLast4}
                </div>
                <div className="text-right leading-none">
                  <span className="block text-[10px] font-bold text-white/90 mb-0.5">
                    {theme.cardTypeLabel}
                  </span>
                  <span className="font-black italic text-lg sm:text-xl tracking-tight text-white drop-shadow">
                    {theme.networkLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* BACK FACE (visible during the 360° spin at 00:03–00:05!) */}
            <div
              className="pay-card-face-back absolute inset-0 rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_30px_70px_rgba(0,0,0,0.75)] border border-white/30 flex flex-col justify-between py-5"
              style={{ background: theme.backGradient }}
            >
              {/* Magnetic Stripe */}
              <div className="w-full h-10 sm:h-12 bg-[#09090B]" />

              {/* Signature & CVV Strip */}
              <div className="px-5 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-8 bg-stone-100 rounded flex items-center px-3 font-mono text-xs text-stone-500 italic">
                    Authorized Signature &bull; Al-Quresh Mall
                  </div>
                  <div className="w-14 h-8 bg-white rounded flex items-center justify-center font-mono font-black text-xs text-[#171717]">
                    742
                  </div>
                </div>
              </div>

              <div className="px-5 flex items-center justify-between text-[10px] text-white/75 font-mono">
                <span>AL-QURESH MALL ENCRYPTED PAY</span>
                <span>24/7 SECURE</span>
              </div>
            </div>
          </div>
        </div>

        {/* Soft Pulsing Ellipse Floor Shadow */}
        <div
          className="pay-card-shadow mt-7 w-44 sm:w-52 h-3 rounded-full blur-sm pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.45) 0%, rgba(0,0,0,0.6) 65%, transparent 100%)',
          }}
        />

        {/* Glowing Brand Wordmark Reveal (matches 00:08–00:13!) */}
        <div className="pay-wordmark-reveal mt-5 text-center space-y-1.5">
          <p
            className="text-2xl sm:text-3xl font-black tracking-tight"
            style={{
              color: theme.wordmarkColor,
              textShadow: `0 0 22px ${theme.glowHalo}`,
            }}
          >
            {theme.brandWordmark}
          </p>
          <p className="text-xs font-semibold text-white/75 flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#25D366] animate-ping" />
            <span>{theme.subtitle}</span>
          </p>
        </div>
      </div>
    </div>
  );
};
