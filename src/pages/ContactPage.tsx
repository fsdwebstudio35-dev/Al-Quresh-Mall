import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { addComplaint, showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addComplaint({
      userName: name,
      userEmail: email,
      subject,
      message,
      status: 'Open',
      priority: 'Medium'
    });
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    showToast('Your inquiry has been submitted to Al-Quresh VIP Support.', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
      <div className="bg-[#171717] text-white p-8 md:p-12 rounded-3xl shadow-xl">
        <span className="bg-[#36A852] text-white text-xs font-bold px-3 py-1 rounded-full uppercase">
          24/7 Concierge Support
        </span>
        <h1 className="text-3xl md:text-5xl font-black mt-2">Contact Al-Quresh Mall</h1>
        <p className="text-sm text-gray-300 mt-2 max-w-xl">
          Our VIP concierge team is available around the clock to assist with orders, custom gold sizing, and boutique inquiries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow border border-gray-100 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#FFD500]/20 text-[#171717] rounded-2xl flex items-center justify-center font-bold">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#171717]">Flagship Location</h4>
              <p className="text-xs text-gray-600">Sheikh Zayed Road, Dubai, UAE</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow border border-gray-100 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#36A852]/20 text-[#36A852] rounded-2xl flex items-center justify-center font-bold">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#171717]">VIP Hotline</h4>
              <p className="text-xs text-gray-600">+971 4 555 0192</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow border border-gray-100 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#FFD500]/20 text-[#171717] rounded-2xl flex items-center justify-center font-bold">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#171717]">Email Concierge</h4>
              <p className="text-xs text-gray-600">concierge@alqureshmall.com</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
          <h3 className="font-black text-xl text-[#171717] mb-6">Send Us a Message</h3>
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Your Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium focus:outline-none"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium focus:outline-none"
                  required
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="font-bold text-gray-700">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium focus:outline-none"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-gray-700">Message</label>
              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium focus:outline-none"
                required
              />
            </div>
            <button
              type="submit"
              className="py-3.5 px-8 bg-[#36A852] hover:bg-[#2e9045] text-white font-bold rounded-xl shadow transition-all flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Submit Inquiry</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
