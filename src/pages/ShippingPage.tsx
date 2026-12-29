import React from 'react';

export const ShippingPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6 bg-white rounded-3xl shadow my-12 border border-gray-100 p-8">
      <h1 className="text-3xl font-black text-[#171717]">Shipping Policy</h1>
      <p className="text-xs text-gray-500">Last updated: March 2026</p>
      <div className="space-y-4 text-xs text-gray-700 leading-relaxed">
        <p>
          AL-QURESH MALL offers insured armored international shipping to over 120 countries worldwide.
        </p>
        <h3 className="font-bold text-sm text-[#171717]">1. Delivery Times</h3>
        <p>
          Standard GCC deliveries take 1-3 business days. International express air shipments to Europe, North America, and Asia take 3-6 business days with full tracking.
        </p>
        <h3 className="font-bold text-sm text-[#171717]">2. Insurance & Security</h3>
        <p>
          All jewelry, gold, and luxury watch shipments are 100% insured against loss or damage during transit and require signature upon delivery.
        </p>
      </div>
    </div>
  );
};
