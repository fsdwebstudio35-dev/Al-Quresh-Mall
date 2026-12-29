import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

export const WelcomeLoader: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#080808] flex items-center justify-center transition-opacity duration-700 animate-fade-out">
      <div className="text-center space-y-5 max-w-md px-4">
        <div className="mx-auto w-44 sm:w-52 rounded-3xl bg-[#FAF6EA] p-2.5 border-2 border-[#D4AF37] shadow-[0_0_45px_rgba(255,213,0,0.28)] animate-pulse">
          <img
            src="/assets/aistudio/auth_logo_emblem.png"
            alt="Al-Quresh Mall Official Logo"
            className="w-full h-auto object-contain rounded-2xl"
          />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wider">
            AL-QURESH <span className="text-[#FFD500]">MALL</span>
          </h1>
          <p className="text-[11px] text-gray-300 font-semibold tracking-widest uppercase">
            International Online Shopping Mall
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 text-xs text-[#36A852] font-bold">
          <Sparkles className="w-4 h-4 animate-spin" />
          <span>Preparing Royal Experience...</span>
        </div>
      </div>
    </div>
  );
};
