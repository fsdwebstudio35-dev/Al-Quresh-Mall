import React from 'react';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6 bg-white rounded-3xl shadow my-12 border border-gray-100 p-8">
      <h1 className="text-3xl font-black text-[#171717]">Privacy Policy</h1>
      <p className="text-xs text-gray-500">Last updated: March 2026</p>
      <div className="space-y-4 text-xs text-gray-700 leading-relaxed">
        <p>
          At AL-QURESH MALL, we respect your privacy and protect your personal data with 256-bit SSL encryption and strict GDPR and international data compliance protocols.
        </p>
        <h3 className="font-bold text-sm text-[#171717]">1. Information We Collect</h3>
        <p>
          We collect your name, shipping address, email address, phone number, and transaction records necessary to fulfill orders and provide VIP concierge services.
        </p>
        <h3 className="font-bold text-sm text-[#171717]">2. Use of Information</h3>
        <p>
          Your information is used exclusively for order processing, armored shipping coordination, and notifying you of exclusive gold sales and VIP offers. We never sell your data to third parties.
        </p>
      </div>
    </div>
  );
};
