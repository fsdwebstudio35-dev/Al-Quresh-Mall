import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Crown, Sparkles, Calendar, Clock, User, Phone, Mail, Send, ShieldCheck } from 'lucide-react';

export const VipConciergePage: React.FC = () => {
  const { showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState('Private Gold Suite Viewing');
  const [date, setDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('VIP Concierge appointment requested successfully! Our team will contact you within 1 hour.', 'success');
    setName('');
    setEmail('');
    setPhone('');
    setDate('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
      {/* Hero Banner */}
      <div className="bg-[#171717] text-white p-8 md:p-14 rounded-3xl shadow-2xl relative overflow-hidden border border-[#FFD500]/30">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#FFD500]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-2xl space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 bg-[#FFD500] text-[#171717] px-4 py-1.5 rounded-full font-bold text-xs shadow">
            <Sparkles className="w-4 h-4 text-[#36A852]" />
            <span>Al-Quresh VIP Concierge</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black">Private Shopping & Concierge Services</h1>
          <p className="text-sm text-gray-300 leading-relaxed">
            Experience bespoke private viewings of 24K gold jewelry collections, personal fashion styling, and secured armored delivery scheduling at our Dubai flagship pavilion.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Services Info */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-md border border-gray-100 space-y-3">
            <div className="w-10 h-10 bg-[#FFD500]/20 text-[#171717] rounded-xl flex items-center justify-center font-bold">
              <Crown className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-[#171717]">Private Gold Suite</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Book a private, highly secure VIP viewing room for selecting 24K pure gold and bespoke diamond sets with master jewelers.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-md border border-gray-100 space-y-3">
            <div className="w-10 h-10 bg-[#36A852]/20 text-[#36A852] rounded-xl flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-[#171717]">Armored Transport</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Schedule direct armored courier delivery and white-glove unboxing for high-value timepieces and precious metals.
            </p>
          </div>
        </div>

        {/* Booking Form */}
        <div className="lg:col-span-2 bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-gray-100">
          <h3 className="font-black text-2xl text-[#171717] mb-6">Request VIP Concierge Appointment</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Fatima Al-Zahra"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 pl-10 pr-4 py-3 rounded-xl font-medium focus:outline-none"
                    required
                  />
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 pl-10 pr-4 py-3 rounded-xl font-medium focus:outline-none"
                    required
                  />
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Phone Number</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="+971 50 123 4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 pl-10 pr-4 py-3 rounded-xl font-medium focus:outline-none"
                    required
                  />
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">Preferred Date</label>
                <div className="relative">
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 pl-10 pr-4 py-3 rounded-xl font-medium focus:outline-none"
                    required
                  />
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-gray-700">Concierge Service</label>
              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-semibold outline-none cursor-pointer"
              >
                <option value="Private Gold Suite Viewing">Private Gold Suite Viewing</option>
                <option value="High-End Watch Masterclass">High-End Watch Masterclass</option>
                <option value="Bespoke Fashion Styling">Bespoke Fashion Styling</option>
                <option value="Armored Delivery Scheduling">Armored Delivery Scheduling</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full mt-4 py-4 bg-[#FFD500] hover:bg-[#ffc200] text-[#171717] font-black rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
            >
              <Send className="w-4 h-4" />
              <span>Request VIP Appointment</span>
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
