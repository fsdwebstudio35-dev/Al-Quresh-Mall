import React, { useEffect, useRef, useState } from 'react';

export type RevealVariant = 'fade-up' | 'zoom' | 'curtain' | 'left' | 'right' | 'tilt' | 'wipe';

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  once?: boolean;
  className?: string;
}

const VARIANT_CLASS: Record<RevealVariant, string> = {
  'fade-up': 'scroll-reveal',
  zoom: 'scroll-reveal-zoom',
  curtain: 'scroll-reveal-curtain',
  left: 'scroll-reveal-left',
  right: 'scroll-reveal-right',
  tilt: 'scroll-reveal-tilt',
  wipe: 'scroll-reveal-wipe',
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Reveals sections and cards smoothly when scrolled into the viewport.
 * Defaults to `once = true` with scroll + resize + observer fallbacks so no
 * section or image ever stays hidden.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  variant = 'fade-up',
  delay = 0,
  once = true,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const doneTimerRef = useRef<number | null>(null);
  const [visible, setVisible] = useState<boolean>(() => prefersReducedMotion());
  const [done, setDone] = useState<boolean>(() => prefersReducedMotion());

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const clearDoneTimer = () => {
      if (doneTimerRef.current !== null) {
        window.clearTimeout(doneTimerRef.current);
        doneTimerRef.current = null;
      }
    };

    let revealed = false;

    const triggerReveal = () => {
      if (revealed) return;
      revealed = true;
      setVisible(true);
      clearDoneTimer();
      doneTimerRef.current = window.setTimeout(() => {
        setDone(true);
      }, 780 + delay);
    };

    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      triggerReveal();
      return;
    }

    const checkInViewport = () => {
      if (revealed) return true;
      const rect = el.getBoundingClientRect();
      const viewHeight = window.innerHeight || document.documentElement.clientHeight || 800;
      if (rect.top <= viewHeight + 80) {
        triggerReveal();
        return true;
      }
      return false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top <= (window.innerHeight || 800) + 80) {
            triggerReveal();
            if (once) {
              observer.unobserve(entry.target);
            }
          }
        });
      },
      {
        threshold: 0,
        rootMargin: '120px 0px 120px 0px',
      }
    );

    observer.observe(el);

    const onScrollOrResize = () => {
      if (checkInViewport() && once) {
        observer.disconnect();
        window.removeEventListener('scroll', onScrollOrResize);
        window.removeEventListener('resize', onScrollOrResize);
      }
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    const raf = requestAnimationFrame(() => checkInViewport());
    // Hard safety guard: never keep any element hidden permanently
    const fallbackTimer = window.setTimeout(triggerReveal, 2500);

    return () => {
      cancelAnimationFrame(raf);
      clearDoneTimer();
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [delay, once]);

  return (
    <div
      ref={ref}
      data-scroll-reveal="true"
      style={{ '--reveal-delay': `${delay}ms` } as React.CSSProperties}
      className={`${VARIANT_CLASS[variant]} ${visible ? 'is-visible' : ''} ${done ? 'reveal-done' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

/**
 * Attaches a non-blocking soft entrance scale settle to images inside `<main>`
 * across all pages so every image stays visible immediately and never gets stuck
 * hidden on fast scroll, iframe embeds, or dynamic filters.
 */
export function useGlobalScrollImageReveal(routeKey: string) {
  useEffect(() => {
    const main = document.querySelector('main');
    if (!main) return;

    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      main.querySelectorAll('img.scroll-img-reveal').forEach((img) => {
        img.classList.add('is-visible', 'reveal-done');
      });
      return;
    }

    const doneTimers = new WeakMap<Element, number>();

    const markVisible = (img: HTMLImageElement, staggerMs: number) => {
      if (img.classList.contains('is-visible')) return;
      img.style.setProperty('--reveal-delay', `${staggerMs}ms`);
      img.classList.add('is-visible');

      const existing = doneTimers.get(img);
      if (existing) window.clearTimeout(existing);

      const timer = window.setTimeout(() => {
        img.classList.add('reveal-done');
        img.style.removeProperty('--reveal-delay');
      }, 720 + staggerMs);
      doneTimers.set(img, timer);
    };

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, idx) => {
          const img = entry.target as HTMLImageElement;
          if (entry.isIntersecting || entry.boundingClientRect.top <= (window.innerHeight || 800) + 100) {
            markVisible(img, Math.min(idx * 45, 220));
            revealObserver.unobserve(img);
          }
        });
      },
      {
        threshold: 0,
        rootMargin: '120px 0px 120px 0px',
      }
    );

    const registerImage = (img: HTMLImageElement) => {
      if (img.dataset.revealReady === 'true') return;
      if (img.dataset.noReveal === 'true') return;
      if (img.closest('[data-scroll-reveal="true"]')) return;

      img.dataset.revealReady = 'true';

      const rect = img.getBoundingClientRect();
      const viewHeight = window.innerHeight || document.documentElement.clientHeight || 800;

      img.classList.add('scroll-img-reveal');
      if (rect.top <= viewHeight + 80) {
        img.classList.add('is-visible', 'reveal-done');
      } else {
        revealObserver.observe(img);
      }
    };

    const scanAllImages = () => {
      main.querySelectorAll('img').forEach((node) => {
        registerImage(node as HTMLImageElement);
      });
    };

    const rafId = requestAnimationFrame(scanAllImages);

    const mutationObserver = new MutationObserver(() => {
      scanAllImages();
    });
    mutationObserver.observe(main, { childList: true, subtree: true });

    const onScrollSafety = () => {
      const viewHeight = window.innerHeight || document.documentElement.clientHeight || 800;
      main.querySelectorAll('img.scroll-img-reveal:not(.is-visible)').forEach((node) => {
        const img = node as HTMLImageElement;
        const rect = img.getBoundingClientRect();
        if (rect.top <= viewHeight + 120) {
          markVisible(img, 0);
          revealObserver.unobserve(img);
        }
      });
    };

    window.addEventListener('scroll', onScrollSafety, { passive: true });
    window.addEventListener('resize', onScrollSafety, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      revealObserver.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener('scroll', onScrollSafety);
      window.removeEventListener('resize', onScrollSafety);
    };
  }, [routeKey]);
}
