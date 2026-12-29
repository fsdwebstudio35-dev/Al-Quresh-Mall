import React from 'react';

export const TermsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6 bg-white rounded-3xl shadow my-12 border border-gray-100 p-8">
      <h1 className="text-3xl font-black text-[#171717]">Terms & Conditions</h1>
      <p className="text-xs text-gray-500">Last updated: March 2026</p>
      <div className="space-y-4 text-xs text-gray-700 leading-relaxed">
        <p>
          Welcome to AL-QURESH MALL. By accessing our international marketplace, you agree to comply with and be bound by the following terms and conditions.
        </p>
        <h3 className="font-bold text-sm text-[#171717]">1. Multi-Vendor Marketplace</h3>
        <p>
          Al-Quresh Mall hosts multiple verified independent vendors. Each vendor is responsible for the quality, authenticity, and warranty of their respective products.
        </p>
        <h3 className="font-bold text-sm text-[#171717]">2. Pricing & Gold Rates</h3>
        <p>
          Gold jewelry prices fluctuate in accordance with international live bullion market rates. Orders locked at checkout are honored at the fixed purchase price.
        </p>
      </div>
    </div>
  );
};
