import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Check, Search, X, Globe2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  WORLD_COUNTRIES,
  POPULAR_COUNTRY_CODES,
  findWorldCountry,
  WorldCountryOption,
} from '../data/worldCountries';

interface CountryFlagProps {
  code: string;
  name?: string;
  className?: string;
}

const BuiltInFlagFallback: React.FC<{ code: string; className: string }> = ({
  code,
  className,
}) => {
  const upper = code.toUpperCase();

  if (upper === 'PK') {
    return (
      <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
        <rect width="28" height="20" fill="#01411C" />
        <rect width="7.5" height="20" fill="#FFFFFF" />
        <circle cx="18.2" cy="10" r="5" fill="#FFFFFF" />
        <circle cx="19.8" cy="9.2" r="4.1" fill="#01411C" />
        <polygon
          points="20.2,6.4 20.8,8.1 22.6,8.1 21.1,9.1 21.7,10.8 20.2,9.8 18.7,10.8 19.3,9.1 17.8,8.1 19.6,8.1"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (upper === 'US') {
    return (
      <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
        <rect width="28" height="20" fill="#FFFFFF" />
        {[0, 2, 4, 6, 8, 10, 12].map((i) => (
          <rect key={i} y={(i * 20) / 13} width="28" height={20 / 13} fill="#B22234" />
        ))}
        <rect width="12.5" height={(20 * 7) / 13} fill="#3C3B6E" />
      </svg>
    );
  }

  if (upper === 'AE') {
    return (
      <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
        <rect width="28" height="6.7" y="0" fill="#00732F" />
        <rect width="28" height="6.7" y="6.65" fill="#FFFFFF" />
        <rect width="28" height="6.7" y="13.3" fill="#000000" />
        <rect width="7.2" height="20" fill="#FF0000" />
      </svg>
    );
  }

  if (upper === 'SA') {
    return (
      <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
        <rect width="28" height="20" fill="#006C35" />
        <rect x="7" y="12.5" width="14" height="1.5" rx="0.7" fill="#FFFFFF" />
      </svg>
    );
  }

  if (upper === 'GB') {
    return (
      <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
        <rect width="28" height="20" fill="#012169" />
        <path d="M0 0L28 20M28 0L0 20" stroke="#FFFFFF" strokeWidth="3.6" />
        <path d="M0 0L28 20M28 0L0 20" stroke="#C8102E" strokeWidth="1.8" />
        <path d="M14 0V20M0 10H28" stroke="#FFFFFF" strokeWidth="5.4" />
        <path d="M14 0V20M0 10H28" stroke="#C8102E" strokeWidth="3" />
      </svg>
    );
  }

  return (
    <span
      className={`${className} inline-flex items-center justify-center bg-[#0F6832] text-white text-[8px] font-black tracking-tighter`}
      aria-hidden="true"
    >
      {upper}
    </span>
  );
};

export const CountryFlag: React.FC<CountryFlagProps> = ({
  code,
  name,
  className = 'w-5 h-3.5 rounded-[3px] shadow-xs shrink-0 overflow-hidden border border-black/15 object-cover',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [code]);

  if (imgFailed) {
    return <BuiltInFlagFallback code={code} className={className} />;
  }

  return (
    <img
      src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
      alt={name ? `${name} flag` : `${code} flag`}
      loading="lazy"
      decoding="async"
      onError={() => setImgFailed(true)}
      className={className}
    />
  );
};

export const CountryFlagSvg: React.FC<{ country: string; className?: string }> = ({
  country,
  className,
}) => {
  const found = findWorldCountry(country);
  return <CountryFlag code={found.code} name={found.name} className={className} />;
};

interface CountryCurrencySelectorProps {
  variant?: 'topbar' | 'mobile';
}

export const CountryCurrencySelector: React.FC<CountryCurrencySelectorProps> = ({
  variant = 'topbar',
}) => {
  const { currency, country, setCountry, setCurrency, setRegionMode } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    } else {
      setSearch('');
    }
  }, [isOpen]);

  const activeCountry = useMemo(
    () => findWorldCountry(country, currency),
    [country, currency]
  );

  const popularCountries = useMemo(
    () =>
      POPULAR_COUNTRY_CODES.map((code) =>
        WORLD_COUNTRIES.find((c) => c.code === code)
      ).filter((c): c is WorldCountryOption => Boolean(c)),
    []
  );

  const filteredCountries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return WORLD_COUNTRIES;
    return WORLD_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.currency.toLowerCase().includes(q)
    );
  }, [search]);

  const handleSelectCountry = (item: WorldCountryOption) => {
    if (item.code === 'PK') {
      setRegionMode('PAK');
    } else if (item.code === 'US') {
      setRegionMode('USA');
    } else {
      setCountry(item.name);
      setCurrency(item.currency);
    }
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={
          variant === 'mobile'
            ? 'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-emerald-200 text-[#0D381E] text-xs font-black shadow-xs cursor-pointer max-w-[210px]'
            : 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#082413] hover:bg-[#0b311a] border border-emerald-700/70 text-white text-[11px] font-black transition-colors cursor-pointer'
        }
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        title={`${activeCountry.name} (${activeCountry.currency}) — Click to choose any country`}
      >
        <CountryFlag code={activeCountry.code} name={activeCountry.name} />
        <span className="truncate">
          {variant === 'mobile'
            ? `${activeCountry.name} (${activeCountry.currency})`
            : `${activeCountry.code} • ${activeCountry.currency}`}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform ${
            variant === 'mobile' ? 'text-[#0F6832]' : 'text-[#FFD500]'
          } ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute right-0 top-full mt-1.5 w-72 sm:w-80 bg-white text-[#171717] rounded-2xl shadow-2xl border border-gray-200 overflow-hidden z-[90]"
        >
          {/* Header & Search */}
          <div className="p-2.5 border-b border-gray-100 bg-gray-50/70 space-y-2">
            <div className="flex items-center justify-between px-0.5">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#0F6832]">
                <Globe2 className="w-3.5 h-3.5" />
                World Countries ({WORLD_COUNTRIES.length})
              </span>
              <span className="text-[10px] font-bold text-gray-500">
                {activeCountry.code} • {activeCountry.currency}
              </span>
            </div>
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search any country or currency..."
                className="w-full bg-white border border-gray-200 rounded-xl pl-8 pr-7 py-1.5 text-xs font-medium text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#0F6832]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2 text-gray-400 hover:text-gray-700 cursor-pointer"
                  aria-label="Clear country search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Popular quick buttons when search is empty */}
          {!search.trim() && (
            <div className="px-2.5 py-2 border-b border-gray-100 bg-white">
              <p className="text-[9px] font-black uppercase tracking-wider text-gray-400 mb-1.5 px-0.5">
                Popular
              </p>
              <div className="grid grid-cols-4 gap-1">
                {popularCountries.map((pop) => {
                  const isSel =
                    pop.code === activeCountry.code && pop.currency === currency;
                  return (
                    <button
                      key={pop.code}
                      type="button"
                      onClick={() => handleSelectCountry(pop)}
                      title={`${pop.name} (${pop.currency})`}
                      className={`flex items-center justify-center gap-1 py-1 px-1.5 rounded-lg border text-[10px] font-bold transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-[#EAF7EE] border-[#0F6832] text-[#0D381E]'
                          : 'bg-gray-50 border-gray-200 hover:border-[#0F6832]/50 text-gray-700'
                      }`}
                    >
                      <CountryFlag
                        code={pop.code}
                        name={pop.name}
                        className="w-4 h-3 rounded-[2px] shrink-0 object-cover border border-black/10"
                      />
                      <span>{pop.code}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Scrollable World Countries List */}
          <div className="max-h-64 overflow-y-auto py-1">
            {filteredCountries.length === 0 ? (
              <div className="py-6 px-4 text-center text-xs text-gray-500">
                No country found for &ldquo;{search}&rdquo;
              </div>
            ) : (
              filteredCountries.map((item) => {
                const selected = item.name === activeCountry.name;
                return (
                  <button
                    key={item.code}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => handleSelectCountry(item)}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#EAF7EE] text-[#0D381E] font-black'
                        : 'hover:bg-gray-50 font-semibold text-gray-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CountryFlag code={item.code} name={item.name} />
                      <span className="truncate">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                          selected
                            ? 'bg-[#0F6832] text-white'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {item.currency}
                      </span>
                      {selected && <Check className="w-3.5 h-3.5 text-[#0F6832]" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
