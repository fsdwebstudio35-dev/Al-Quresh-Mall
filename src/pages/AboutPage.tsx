import React from 'react';
import { Crown, ShieldCheck, Sparkles, Award } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
      <div className="bg-[#171717] text-white p-8 md:p-12 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="max-w-2xl space-y-4 z-10 relative">
          <span className="bg-[#FFD500] text-[#171717] text-xs font-bold px-3 py-1 rounded-full uppercase">
            International Luxury Marketplace
          </span>
          <h1 className="text-3xl md:text-5xl font-black">About Al-Quresh Mall</h1>
          <p className="text-sm text-gray-300 leading-relaxed">
            Al-Quresh Mall stands as the pinnacle of global multi-vendor commerce, uniting world-renowned master jewelers, haute couture designers, Swiss horologists, and tech innovators in an unrivaled digital and physical pavilion.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow border border-gray-100 space-y-4">
          <div className="w-12 h-12 bg-[#FFD500]/20 text-[#171717] rounded-2xl flex items-center justify-center font-bold">
            <Crown className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-[#171717]">Royal Heritage</h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            Founded in Dubai with a commitment to uncompromised luxury, authenticity, and distinction in every transaction.
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow border border-gray-100 space-y-4">
          <div className="w-12 h-12 bg-[#36A852]/20 text-[#36A852] rounded-2xl flex items-center justify-center font-bold">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-[#171717]">100% Certified Authentic</h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            Every gold bar, diamond gem, designer timepiece, and oud extract is rigorously authenticated by expert horologists and gemologists.
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow border border-gray-100 space-y-4">
          <div className="w-12 h-12 bg-[#FFD500]/20 text-[#171717] rounded-2xl flex items-center justify-center font-bold">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-[#171717]">Global Multi-Vendor Hub</h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            Connecting elite international merchants with discerning clientele across the UAE, Saudi Arabia, Europe, and beyond.
          </p>
        </div>
      </div>
    </div>
  );
};
