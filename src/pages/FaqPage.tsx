import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { matchesTextSearch } from '../utils/search';

export const FaqPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [faqSearch, setFaqSearch] = useState('');

  const faqs = [
    {
      q: "Are all gold and jewelry items certified at Al-Quresh Mall?",
      a: "Yes. Every piece of gold jewelry comes with hallmarked certification (24K or 22K) and gemological lab reports for diamonds and precious stones."
    },
    {
      q: "How does armored international shipping work?",
      a: "We partner with global armored logistics couriers (Brink's, DHL Express Secure) to ensure fully insured, trackable, and signature-secured delivery worldwide."
    },
    {
      q: "Can I track my orders in real-time?",
      a: "Yes. Once an order is placed, you can track its progress and courier updates directly from your Customer Dashboard."
    },
    {
      q: "What payment methods are accepted?",
      a: "We accept Visa, Mastercard, Apple Pay, secure bank transfers, cryptocurrency (USDT/BTC), and Cash on Delivery for select regions."
    }
  ];

  const filteredFaqs = faqs.filter((faq) => matchesTextSearch([faq.q, faq.a], faqSearch));

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="bg-[#171717] text-white p-8 rounded-3xl shadow-xl text-center space-y-4">
        <div>
          <h1 className="text-3xl font-black">Help & Frequently Asked Questions</h1>
          <p className="text-xs text-gray-300 mt-2">Everything you need to know about shopping at Al-Quresh Mall.</p>
        </div>
        <div className="max-w-md mx-auto relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search help topics (shipping, gold, payments...)"
            value={faqSearch}
            onChange={(e) => setFaqSearch(e.target.value)}
            className="w-full bg-white text-[#171717] pl-10 pr-9 py-2.5 rounded-xl text-xs font-medium outline-none"
          />
          {faqSearch && (
            <button
              type="button"
              onClick={() => setFaqSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
              aria-label="Clear FAQ search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {filteredFaqs.length > 0 ? (
          filteredFaqs.map((faq, idx) => (
            <div key={faq.q} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <button
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                className="w-full p-5 text-left font-bold text-sm text-[#171717] flex items-center justify-between bg-white hover:bg-gray-50 transition-colors"
              >
                <span>{faq.q}</span>
                {openIndex === idx ? <ChevronUp className="w-4 h-4 text-[#36A852]" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
              </button>
              {openIndex === idx && (
                <div className="p-5 pt-0 text-xs text-gray-600 leading-relaxed border-t border-gray-100">
                  {faq.a}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="bg-white rounded-2xl p-8 text-center border border-gray-200 text-xs text-gray-500">
            No FAQ entries matched &ldquo;{faqSearch.trim()}&rdquo;.
          </div>
        )}
      </div>
    </div>
  );
};
