import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, Search, PackageSearch } from 'lucide-react';
import { LiveOrderTracker } from './LiveOrderTracker';
import { ThermalReceipt } from './ThermalReceipt';

export const TrackOrderModal: React.FC = () => {
  const {
    isTrackOrderModalOpen,
    trackedOrderNumber,
    closeTrackOrderModal,
    orders,
    formatPrice,
  } = useApp();

  const [query, setQuery] = useState(trackedOrderNumber || '');

  useEffect(() => {
    if (trackedOrderNumber) {
      setQuery(trackedOrderNumber);
    } else if (orders.length > 0 && !query) {
      setQuery(orders[0].orderNumber);
    }
  }, [trackedOrderNumber, isTrackOrderModalOpen, orders]);

  if (!isTrackOrderModalOpen) return null;

  const normalized = query.trim().toLowerCase();
  const matchedOrder = normalized
    ? orders.find(
        (o) =>
          o.orderNumber.toLowerCase() === normalized ||
          o.trackingNumber.toLowerCase() === normalized ||
          o.orderNumber.toLowerCase().includes(normalized)
      )
    : orders[0];

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-gray-50 w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl shadow-2xl border border-gray-200">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-[#0D381E] text-white px-5 py-4 flex items-center justify-between border-b border-emerald-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FFD500] text-[#171717] flex items-center justify-center">
              <PackageSearch className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base leading-tight">Track Your Order</h3>
              <p className="text-[11px] text-emerald-200">
                Real-time dispatch status &amp; printable receipt
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeTrackOrderModal}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
            aria-label="Close tracker"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Order ID (e.g. AQ-1042) or Tracking Number..."
              className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold text-[#171717] focus:outline-none focus:border-[#0F6832]"
            />
          </div>

          {/* Quick Recent Orders Chips */}
          {orders.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                Recent Orders
              </p>
              <div className="flex flex-wrap gap-1.5">
                {orders.slice(0, 5).map((ord) => (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => setQuery(ord.orderNumber)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                      matchedOrder?.id === ord.id
                        ? 'bg-[#0F6832] text-white border-[#0F6832]'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-[#0F6832]'
                    }`}
                  >
                    {ord.orderNumber} &bull; {formatPrice(ord.totalAmount)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedOrder ? (
            <div className="space-y-5">
              <LiveOrderTracker order={matchedOrder} />
              <ThermalReceipt order={matchedOrder} />
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center space-y-2">
              <p className="font-black text-sm text-[#171717]">No matching order found</p>
              <p className="text-xs text-gray-500">
                Double-check your Order Number (e.g. AQ-1042) or place a new order to generate an instant tracking ID.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
