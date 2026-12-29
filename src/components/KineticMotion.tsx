import React, { useEffect, useRef, useState } from 'react';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Animorio-inspired top viewport scroll progress bar.
 */
export const ScrollProgressBar: React.FC = () => {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3.5px] z-[95] pointer-events-none bg-transparent"
    >
      <div
        ref={barRef}
        style={{ transform: 'scaleX(0)' }}
        className="h-full w-full origin-left bg-gradient-to-r from-[#0F6832] via-[#FFD500] to-[#0F6832] transition-opacity duration-200 shadow-sm"
      />
    </div>
  );
};

interface KineticTextRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  staggerMs?: number;
  baseDelayMs?: number;
}

export const KineticTextReveal: React.FC<KineticTextRevealProps> = ({
  text,
  as: Tag = 'h2',
  className = '',
  staggerMs = 45,
  baseDelayMs = 0,
}) => {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(() => prefersReducedMotion());

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(el);

    const rect = el.getBoundingClientRect();
    const viewHeight = window.innerHeight || document.documentElement.clientHeight;
    if (rect.top < viewHeight * 0.92 && rect.bottom > 0) {
      requestAnimationFrame(() => setVisible(true));
    }

    return () => observer.disconnect();
  }, [text]);

  const words = text.split(' ');

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      className={`${visible ? 'kinetic-text-visible' : ''} ${className}`}
    >
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span className="kinetic-word-mask">
            <span
              className="kinetic-word-inner"
              style={
                {
                  '--word-delay': `${baseDelayMs + idx * staggerMs}ms`,
                } as React.CSSProperties
              }
            >
              {word}
            </span>
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </Tag>
  );
};

interface ParallaxBoxProps {
  children: React.ReactNode;
  speed?: number;
  maxShiftPx?: number;
  className?: string;
}

export const ParallaxBox: React.FC<ParallaxBoxProps> = ({
  children,
  speed = 0.14,
  maxShiftPx = 28,
  className = '',
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const wrap = wrapRef.current;
      const inner = innerRef.current;
      if (!wrap || !inner) return;

      const rect = wrap.getBoundingClientRect();
      const viewH = window.innerHeight || document.documentElement.clientHeight;
      if (rect.bottom < -80 || rect.top > viewH + 80) return;

      const centerOffset = rect.top + rect.height / 2 - viewH / 2;
      const shift = Math.max(Math.min(centerOffset * speed * -1, maxShiftPx), -maxShiftPx);
      inner.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.06)`;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [speed, maxShiftPx]);

  return (
    <div ref={wrapRef} className={`overflow-hidden ${className}`}>
      <div
        ref={innerRef}
        className="w-full h-full will-change-transform"
        style={{ transform: 'translate3d(0, 0, 0) scale(1.06)' }}
      >
        {children}
      </div>
    </div>
  );
};

interface KineticMarqueeProps {
  items: string[];
  secondaryItems?: string[];
  onItemClick?: (label: string) => void;
}

export const KineticMarquee: React.FC<KineticMarqueeProps> = ({
  items,
  secondaryItems,
  onItemClick,
}) => {
  const rowA = [...items, ...items];
  const rowB = secondaryItems ? [...secondaryItems, ...secondaryItems] : null;

  return (
    <div className="animorio-marquee-wrap overflow-hidden space-y-2.5 select-none">
      <div className="animorio-marquee-track-left flex items-center gap-4">
        {rowA.map((label, idx) => (
          <button
            key={`a-${label}-${idx}`}
            type="button"
            onClick={() => onItemClick?.(label)}
            className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-[#FBF7EF] hover:bg-[#0F6832] text-[#0D381E] hover:text-white border border-[#EFE4CB] hover:border-[#0F6832] text-xs font-black tracking-wider uppercase whitespace-nowrap transition-colors duration-200 cursor-pointer shrink-0 shadow-xs"
          >
            <span>{label}</span>
            <span className="text-[#FFD500] text-[10px]" aria-hidden="true">
              ◆
            </span>
          </button>
        ))}
      </div>

      {rowB && (
        <div className="animorio-marquee-track-right flex items-center gap-4">
          {rowB.map((label, idx) => (
            <button
              key={`b-${label}-${idx}`}
              type="button"
              onClick={() => onItemClick?.(label)}
              className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-[#F6FAF7] hover:bg-[#0D381E] text-[#0F6832] hover:text-[#FFD500] border border-[#E2EBE5] text-xs font-bold tracking-wide whitespace-nowrap transition-colors duration-200 cursor-pointer shrink-0 shadow-xs"
            >
              <span>{label}</span>
              <span className="text-emerald-400 text-[10px]" aria-hidden="true">
                •
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  as?: 'button' | 'a';
  href?: string;
  title?: string;
}

/**
 * Animorio Magnetic Button: smoothly pulls towards cursor on hover.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  onClick,
  className = '',
  as = 'button',
  href,
  title,
}) => {
  const btnRef = useRef<HTMLButtonElement & HTMLAnchorElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion()) return;
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distanceX = (e.clientX - centerX) * 0.35;
    const distanceY = (e.clientY - centerY) * 0.35;
    setOffset({ x: distanceX, y: distanceY });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const style = {
    transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
    transition: offset.x === 0 && offset.y === 0 ? 'transform 500ms cubic-bezier(0.16, 1, 0.3, 1)' : 'transform 80ms ease-out',
  };

  if (as === 'a' && href) {
    return (
      <a
        ref={btnRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        title={title}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={style}
        className={`inline-block will-change-transform ${className}`}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={btnRef as React.RefObject<HTMLButtonElement>}
      type="button"
      onClick={onClick}
      title={title}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={style}
      className={`inline-block will-change-transform cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
};

interface TiltCard3DProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Animorio 3D Tilt Card: tracks mouse position and tilts in 3D perspective space.
 */
export const TiltCard3D: React.FC<TiltCard3DProps> = ({ children, className = '' }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [transformStyle, setTransformStyle] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
  const [glareStyle, setGlareStyle] = useState({ opacity: 0, x: '50%', y: '50%' });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion()) return;
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const xc = rect.width / 2;
    const yc = rect.height / 2;

    const dx = x - xc;
    const dy = y - yc;

    const rotX = (-dy / yc) * 8; // max 8 deg tilt
    const rotY = (dx / xc) * 8;

    setTransformStyle(`perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`);
    setGlareStyle({
      opacity: 0.25,
      x: `${(x / rect.width) * 100}%`,
      y: `${(y / rect.height) * 100}%`,
    });
  };

  const handleMouseLeave = () => {
    setTransformStyle('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    setGlareStyle((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform: transformStyle, transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)' }}
      className={`relative will-change-transform overflow-hidden ${className}`}
    >
      {children}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none transition-opacity duration-300 z-30"
        style={{
          opacity: glareStyle.opacity,
          background: `radial-gradient(circle at ${glareStyle.x} ${glareStyle.y}, rgba(255,255,255,0.45) 0%, transparent 70%)`,
        }}
      />
    </div>
  );
};
