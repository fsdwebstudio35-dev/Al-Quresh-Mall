import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { 
  User, Package, Heart, MapPin, MessageSquare, 
  Settings, ArrowLeft, CheckCircle2, Trash2, CreditCard, 
  ShoppingCart, Plus, XCircle, AlertTriangle, LogOut
} from 'lucide-react';
import { Order, SavedAddress } from '../types';

const DEFAULT_ADDRESSES: SavedAddress[] = [
  {
    id: 'addr_1',
    label: 'Home',
    fullName: 'Fatima Al-Zahra',
    address: 'Main Boulevard, Peoples Colony No. 1',
    city: 'Faisalabad',
    country: 'Pakistan',
    phone: '+92 300 1234567',
    isDefault: true,
  },
];

const TRACKING_STEPS: Order['status'][] = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

export const CustomerDashboard: React.FC = () => {
  const { 
    orders, wishlist, complaints, formatPrice, setCurrentPage, 
    showToast, addToCart, toggleWishlist, cartItemCount, 
    updateOrderStatus, addComplaint 
  } = useApp();

  const { user, updateProfile, logout } = useAuth();

  const [activeSection, setActiveSection] = useState<
    'overview' | 'orders' | 'payments' | 'wishlist' | 'addresses' | 'complaints' | 'settings'
  >('overview');
  const [selectedTrackingOrder, setSelectedTrackingOrder] = useState<Order | null>(null);

  // Profile state synced from authenticated account
  const [profileName, setProfileName] = useState(user?.fullName || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileName(user.fullName);
      setProfileEmail(user.email);
      setProfilePhone(user.phone);
    }
  }, [user]);

  // Saved addresses state persisted to localStorage
  const [addresses, setAddresses] = useState<SavedAddress[]>(() => {
    const saved = localStorage.getItem('alquresh_addresses');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEFAULT_ADDRESSES;
      }
    }
    return DEFAULT_ADDRESSES;
  });
  const [newAddrLabel, setNewAddrLabel] = useState('Office');
  const [newAddrStreet, setNewAddrStreet] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('Faisalabad');
  const [newAddrCountry, setNewAddrCountry] = useState('Pakistan');
  const [newAddrPhone, setNewAddrPhone] = useState('');
  const [showAddAddress, setShowAddAddress] = useState(false);

  // Complaint submission state
  const [cmpOrderNumber, setCmpOrderNumber] = useState('');
  const [cmpSubject, setCmpSubject] = useState('Late Delivery');
  const [cmpPriority, setCmpPriority] = useState<'Low' | 'Medium' | 'High'>('High');
  const [cmpMessage, setCmpMessage] = useState('');

  useEffect(() => {
    localStorage.setItem('alquresh_addresses', JSON.stringify(addresses));
  }, [addresses]);

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrStreet.trim() || !newAddrPhone.trim()) {
      showToast('Please enter street address and phone number.', 'error');
      return;
    }
    const created: SavedAddress = {
      id: `addr_${Date.now()}`,
      label: newAddrLabel || 'Home',
      fullName: profileName,
      address: newAddrStreet.trim(),
      city: newAddrCity.trim() || 'Faisalabad',
      country: newAddrCountry.trim() || 'Pakistan',
      phone: newAddrPhone.trim(),
      isDefault: addresses.length === 0,
    };
    setAddresses((prev) => [...prev, created]);
    setNewAddrStreet('');
    setNewAddrPhone('');
    setShowAddAddress(false);
    showToast('New address saved successfully!', 'success');
  };

  const handleSetDefaultAddress = (id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    showToast('Default delivery address updated.', 'success');
  };

  const handleDeleteAddress = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast('Address removed.', 'info');
  };

  const handleSubmitComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmpMessage.trim()) {
      showToast('Please describe your issue.', 'error');
      return;
    }
    addComplaint({
      userName: profileName,
      userEmail: profileEmail,
      subject: cmpSubject,
      message: cmpMessage.trim(),
      status: 'Open',
      priority: cmpPriority,
      orderNumber: cmpOrderNumber || undefined,
    });
    setCmpMessage('');
    setCmpOrderNumber('');
  };

  const statusBadgeClass = (status: Order['status']) => {
    if (status === 'Delivered') return 'bg-[#36A852]/20 text-[#36A852]';
    if (status === 'Cancelled') return 'bg-red-100 text-red-600';
    if (status === 'Shipped') return 'bg-blue-100 text-blue-700';
    if (status === 'Confirmed') return 'bg-emerald-100 text-[#0F6832]';
    if (status === 'Processing') return 'bg-amber-100 text-amber-700';
    return 'bg-gray-200 text-gray-700';
  };

  const trackingStepIndex = selectedTrackingOrder
    ? TRACKING_STEPS.indexOf(selectedTrackingOrder.status)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#171717] text-white p-8 rounded-3xl shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-[#FFD500] text-[#171717] rounded-2xl flex items-center justify-center font-black text-xl shadow">
            {profileName.charAt(0).toUpperCase()}
          </div>
          <div>
            <span className="bg-[#36A852] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
              Customer Portal
            </span>
            <h1 className="text-2xl font-black mt-1">{profileName}</h1>
            <p className="text-xs text-gray-300">AL QURESH MALL Member &bull; {profileEmail}</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => { setCurrentPage('cart'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center gap-2 bg-[#FFD500] hover:bg-[#ffc200] text-[#171717] px-4 py-2.5 rounded-xl font-black text-xs transition-all"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Cart ({cartItemCount})</span>
          </button>
          <button
            onClick={() => { setCurrentPage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Mall</span>
          </button>
          <button
            onClick={async () => {
              await logout();
              showToast('Logged out successfully.', 'info');
              setCurrentPage('customer-login');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 bg-red-600/90 hover:bg-red-600 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Section Navigation Tabs */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
        {[
          { id: 'overview', label: 'Overview', icon: User },
          { id: 'orders', label: `My Orders (${orders.length})`, icon: Package },
          { id: 'payments', label: 'Payment History', icon: CreditCard },
          { id: 'wishlist', label: `Wishlist (${wishlist.length})`, icon: Heart },
          { id: 'addresses', label: `Addresses (${addresses.length})`, icon: MapPin },
          { id: 'complaints', label: `Complaints (${complaints.length})`, icon: MessageSquare },
          { id: 'settings', label: 'Settings', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id as any)}
              className={`px-5 py-3 rounded-2xl font-bold text-xs shrink-0 transition-all shadow-sm flex items-center gap-2 ${
                activeSection === tab.id
                  ? 'bg-[#FFD500] text-[#171717] shadow-md'
                  : 'bg-white text-[#171717] hover:bg-gray-50 border border-gray-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Dedicated Section View Content */}
      <div className="bg-white rounded-3xl shadow-xl p-6 sm:p-8 border border-gray-100">
        
        {activeSection === 'overview' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-black text-[#171717]">Customer Account Overview</h2>
              <p className="text-xs text-gray-500 mt-1">Track mall &amp; Munchers Cafe orders, saved addresses, payments, and complaints.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                <p className="text-xs text-gray-400 font-bold uppercase">Total Orders</p>
                <p className="text-3xl font-black text-[#171717] mt-1">{orders.length}</p>
              </div>
              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                <p className="text-xs text-gray-400 font-bold uppercase">Wishlist Items</p>
                <p className="text-3xl font-black text-[#36A852] mt-1">{wishlist.length}</p>
              </div>
              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                <p className="text-xs text-gray-400 font-bold uppercase">Saved Addresses</p>
                <p className="text-3xl font-black text-[#171717] mt-1">{addresses.length}</p>
              </div>
              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                <p className="text-xs text-gray-400 font-bold uppercase">Support / Complaints</p>
                <p className="text-3xl font-black text-[#FFD500] mt-1">{complaints.length}</p>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'orders' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-[#171717]">My Orders &amp; Live Tracking</h2>
            {orders.length === 0 ? (
              <p className="text-xs text-gray-500">You have not placed any orders yet.</p>
            ) : (
              <div className="space-y-4">
                {orders.map((ord) => {
                  const canCancel = ord.status === 'Pending' || ord.status === 'Confirmed' || ord.status === 'Processing';
                  return (
                    <div key={ord.id} className="bg-gray-50 p-6 rounded-2xl border border-gray-200 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center flex-wrap gap-2">
                          <span className="font-bold text-sm text-[#171717]">{ord.orderNumber}</span>
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${statusBadgeClass(ord.status)}`}>
                            {ord.status}
                          </span>
                          {ord.orderType === 'cafe' && (
                            <span className="text-[10px] font-bold bg-[#FFD500]/30 text-[#171717] px-2 py-0.5 rounded-full">
                              Munchers Cafe
                            </span>
                          )}
                          {ord.fulfillmentType && (
                            <span className="text-[10px] font-semibold bg-white border border-gray-200 text-gray-600 px-2 py-0.5 rounded-full">
                              {ord.fulfillmentType}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">Placed on {ord.createdAt} &bull; {ord.items.length} items &bull; {ord.paymentMethod}</p>
                        <p className="text-xs font-semibold text-[#36A852]">Tracking: {ord.trackingNumber}</p>
                      </div>
                      <div className="flex items-center flex-wrap gap-2.5">
                        <span className="font-black text-sm text-[#171717] mr-2 tabular-nums">{formatPrice(ord.totalAmount)}</span>
                        <button
                          onClick={() => setSelectedTrackingOrder(ord)}
                          className="px-4 py-2 bg-[#FFD500] hover:bg-[#ffc200] text-[#171717] font-bold text-xs rounded-xl shadow"
                        >
                          Track Order
                        </button>
                        <button
                          onClick={() => {
                            setCmpOrderNumber(ord.orderNumber);
                            setCmpSubject('Late Delivery');
                            setActiveSection('complaints');
                          }}
                          className="px-3.5 py-2 bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 font-bold text-xs rounded-xl"
                        >
                          Report Issue
                        </button>
                        {canCancel && (
                          <button
                            onClick={() => updateOrderStatus(ord.id, 'Cancelled')}
                            className="px-3.5 py-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 font-bold text-xs rounded-xl flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeSection === 'payments' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-[#171717]">Payment History</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 font-bold uppercase text-[11px]">
                    <th className="pb-3">Order #</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Method</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Payment Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {orders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-gray-50">
                      <td className="py-3 font-bold text-[#171717]">{ord.orderNumber}</td>
                      <td className="py-3 text-gray-600">{ord.createdAt}</td>
                      <td className="py-3 text-gray-700">{ord.paymentMethod}</td>
                      <td className="py-3 font-black text-[#36A852] tabular-nums">{formatPrice(ord.totalAmount)}</td>
                      <td className="py-3">
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          ord.paymentStatus === 'Paid'
                            ? 'bg-[#36A852]/20 text-[#36A852]'
                            : ord.paymentStatus === 'Failed'
                            ? 'bg-red-100 text-red-600'
                            : 'bg-amber-100 text-amber-700'
                        }`}>
                          {ord.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSection === 'wishlist' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-[#171717]">My Wishlist</h2>
            {wishlist.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {wishlist.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-gray-200 bg-gray-50">
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = '/assets/aistudio/auth_logo_emblem.png';
                        }}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 border border-gray-200 bg-white"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs text-[#171717] line-clamp-1">{item.name}</h4>
                        <p className="text-xs font-black text-[#36A852] mt-1 tabular-nums">{formatPrice(item.price)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => addToCart(item, 1)}
                        className="px-3 py-2 bg-[#36A852] hover:bg-[#2e9045] text-white font-bold text-[11px] rounded-xl"
                      >
                        Add to Cart
                      </button>
                      <button
                        onClick={() => toggleWishlist(item)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-xl"
                        title="Remove from wishlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500">Your wishlist is currently empty.</p>
            )}
          </div>
        )}

        {activeSection === 'addresses' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h2 className="text-2xl font-black text-[#171717]">My Saved Addresses</h2>
              <button
                onClick={() => setShowAddAddress(!showAddAddress)}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-[#36A852] hover:bg-[#2e9045] text-white font-bold text-xs rounded-xl shadow"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Address</span>
              </button>
            </div>

            {showAddAddress && (
              <form onSubmit={handleAddAddress} className="bg-gray-50 p-6 rounded-2xl border border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Label</label>
                  <select
                    value={newAddrLabel}
                    onChange={(e) => setNewAddrLabel(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 rounded-xl font-medium"
                  >
                    <option value="Home">Home</option>
                    <option value="Office">Office</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Phone</label>
                  <input
                    type="text"
                    placeholder="+92 300 0000000"
                    value={newAddrPhone}
                    onChange={(e) => setNewAddrPhone(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 rounded-xl font-medium"
                    required
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="font-bold text-gray-700">Street Address</label>
                  <input
                    type="text"
                    placeholder="House #, Street, Area"
                    value={newAddrStreet}
                    onChange={(e) => setNewAddrStreet(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 rounded-xl font-medium"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">City</label>
                  <input
                    type="text"
                    value={newAddrCity}
                    onChange={(e) => setNewAddrCity(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 rounded-xl font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Country</label>
                  <input
                    type="text"
                    value={newAddrCountry}
                    onChange={(e) => setNewAddrCountry(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 rounded-xl font-medium"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddAddress(false)}
                    className="px-4 py-2 bg-white border border-gray-200 rounded-xl font-bold text-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#36A852] text-white rounded-xl font-bold shadow"
                  >
                    Save Address
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {addresses.map((addr) => (
                <div key={addr.id} className="bg-gray-50 p-6 rounded-2xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-xs text-[#171717]">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="bg-[#36A852] text-white text-[10px] font-bold px-2 py-0.5 rounded">
                          Default Address
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-sm text-[#171717] mt-1.5">{addr.address}</h4>
                    <p className="text-xs text-gray-600">{addr.city}, {addr.country} &bull; {addr.phone}</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    {!addr.isDefault && (
                      <button
                        onClick={() => handleSetDefaultAddress(addr.id)}
                        className="font-bold text-[#36A852] hover:underline"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-xl"
                      title="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'complaints' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-black text-[#171717]">Support Tickets &amp; Customer Complaints</h2>
              <p className="text-xs text-gray-500 mt-1">Report late deliveries or poor service — complaints go directly to the AL QURESH MALL Admin Dashboard.</p>
            </div>

            <form onSubmit={handleSubmitComplaint} className="bg-gray-50 p-6 rounded-2xl border border-gray-200 space-y-4 text-xs">
              <div className="flex items-center gap-2 font-black text-sm text-[#171717]">
                <AlertTriangle className="w-4 h-4 text-[#FFD500]" />
                <span>Submit a Complaint or Service Report</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Issue Type</label>
                  <select
                    value={cmpSubject}
                    onChange={(e) => setCmpSubject(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 rounded-xl font-medium"
                  >
                    <option value="Late Delivery">Late Delivery</option>
                    <option value="Poor Service">Poor Service</option>
                    <option value="Missing or Damaged Item">Missing or Damaged Item</option>
                    <option value="Cafe Order Issue">Cafe Order Issue</option>
                    <option value="Refund / Cancellation">Refund / Cancellation</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Order # (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. AQ-12345"
                    value={cmpOrderNumber}
                    onChange={(e) => setCmpOrderNumber(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 rounded-xl font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Priority</label>
                  <select
                    value={cmpPriority}
                    onChange={(e) => setCmpPriority(e.target.value as 'Low' | 'Medium' | 'High')}
                    className="w-full bg-white border border-gray-200 p-2.5 rounded-xl font-medium"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Complaint Details</label>
                <textarea
                  rows={3}
                  value={cmpMessage}
                  onChange={(e) => setCmpMessage(e.target.value)}
                  placeholder="Describe what happened so our admin team can resolve it quickly..."
                  className="w-full bg-white border border-gray-200 p-3 rounded-xl font-medium"
                  required
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#36A852] hover:bg-[#2e9045] text-white font-black rounded-xl shadow"
              >
                Submit Complaint to Admin
              </button>
            </form>

            <div className="space-y-4">
              {complaints.map((c) => (
                <div key={c.id} className="bg-gray-50 p-6 rounded-2xl border border-gray-200 space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-bold text-xs text-[#171717]">
                      {c.ticketNumber} - {c.subject} {c.orderNumber ? `(${c.orderNumber})` : ''}
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      c.status === 'Resolved'
                        ? 'bg-[#36A852]/20 text-[#36A852]'
                        : c.status === 'In Progress'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-red-100 text-red-600'
                    }`}>
                      {c.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600">{c.message}</p>
                  <p className="text-[10px] text-gray-400">Priority: {c.priority} &bull; Submitted on {c.date}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'settings' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-[#171717]">Account Settings</h2>
            <div className="space-y-4 text-xs max-w-lg">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Full Name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Email Address</label>
                <input
                  type="email"
                  value={profileEmail}
                  readOnly
                  className="w-full bg-gray-100 border border-gray-200 p-3 rounded-xl font-medium text-gray-600 cursor-not-allowed"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Phone Number</label>
                <input
                  type="text"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl font-medium"
                />
              </div>
              <button
                disabled={savingProfile}
                onClick={async () => {
                  setSavingProfile(true);
                  try {
                    await updateProfile(profileName, profilePhone);
                    showToast('Profile settings saved successfully!', 'success');
                  } catch (err: any) {
                    showToast(err?.message || 'Failed to update profile.', 'error');
                  } finally {
                    setSavingProfile(false);
                  }
                }}
                className="px-6 py-3 bg-[#36A852] hover:bg-[#2e9045] disabled:opacity-60 text-white font-bold rounded-xl shadow"
              >
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}

      </div>

      {/* 6-Status Tracking Modal */}
      {selectedTrackingOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="font-black text-lg text-[#171717]">Live Order Tracking</h3>
                <p className="text-xs text-gray-500">Order #{selectedTrackingOrder.orderNumber} &bull; {selectedTrackingOrder.trackingNumber}</p>
              </div>
              <button onClick={() => setSelectedTrackingOrder(null)} className="text-gray-400 hover:text-black">✕</button>
            </div>

            {selectedTrackingOrder.status === 'Cancelled' ? (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-center space-y-2">
                <XCircle className="w-10 h-10 text-red-500 mx-auto" />
                <p className="font-black text-sm text-red-700">Order Cancelled</p>
                <p className="text-xs text-red-600">This order was cancelled. Contact support if you need help with a refund.</p>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                {TRACKING_STEPS.map((step, idx) => {
                  const done = idx <= trackingStepIndex;
                  const active = idx === trackingStepIndex;
                  return (
                    <div key={step} className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold shrink-0 ${
                        active
                          ? 'bg-[#FFD500] text-[#171717]'
                          : done
                          ? 'bg-[#36A852] text-white'
                          : 'bg-gray-100 text-gray-400'
                      }`}>
                        {done && !active ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                      </div>
                      <div>
                        <p className={`font-bold ${done ? 'text-[#171717]' : 'text-gray-400'}`}>{step}</p>
                        <p className="text-[11px] text-gray-500">
                          {active ? 'Current status' : done ? 'Completed' : 'Upcoming'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              onClick={() => setSelectedTrackingOrder(null)}
              className="w-full py-3 bg-[#171717] text-white font-bold rounded-xl shadow"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
