import React from 'react';

export const ReturnsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6 bg-white rounded-3xl shadow my-12 border border-gray-100 p-8">
      <h1 className="text-3xl font-black text-[#171717]">Return & Refund Policy</h1>
      <p className="text-xs text-gray-500">Last updated: March 2026</p>
      <div className="space-y-4 text-xs text-gray-700 leading-relaxed">
        <p>
          We want you to be completely satisfied with your luxury purchase. If you are not entirely pleased, we offer a 30-day hassle-free return policy.
        </p>
        <h3 className="font-bold text-sm text-[#171717]">1. Return Eligibility</h3>
        <p>
          Items must be unused, in their original packaging with all security tags, certificates, and seals intact. Custom-engraved gold jewelry is final sale unless defective.
        </p>
        <h3 className="font-bold text-sm text-[#171717]">2. Refund Process</h3>
        <p>
          Once our flagship inspection team receives and verifies the returned item, refunds are processed back to your original payment method within 3-5 business days.
        </p>
      </div>
    </div>
  );
};
