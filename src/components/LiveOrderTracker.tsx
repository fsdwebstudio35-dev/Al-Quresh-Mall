import React from 'react';
import { Order } from '../types';
import { CheckCircle2, Clock, PackageCheck, Truck, Home, XCircle, MapPin } from 'lucide-react';

interface LiveOrderTrackerProps {
  order: Order;
}

const TRACKER_STAGES = [
  { key: 'Pending', label: 'Order Placed', sub: 'Received by store', icon: Clock },
  { key: 'Confirmed', label: 'Confirmed', sub: 'Packing & QC', icon: PackageCheck },
  { key: 'Shipped', label: 'Dispatched', sub: 'On the way', icon: Truck },
  { key: 'Delivered', label: 'Delivered', sub: 'Signed & completed', icon: Home },
] as const;

export const LiveOrderTracker: React.FC<LiveOrderTrackerProps> = ({ order }) => {
  const isCancelled = order.status === 'Cancelled';

  const getStageIndex = (status: Order['status']): number => {
    switch (status) {
      case 'Pending':
        return 0;
      case 'Confirmed':
      case 'Processing':
        return 1;
      case 'Shipped':
        return 2;
      case 'Delivered':
        return 3;
      default:
        return 0;
    }
  };

  const currentStageIdx = getStageIndex(order.status);
  const defaultCourier =
    order.orderType === 'cafe'
      ? 'Munchers Express Rider'
      : order.shippingAddress.country === 'United States'
      ? 'FedEx / UPS International'
      : 'TCS / Leopards Courier';

  return (
    <div className="bg-white rounded-2xl border border-emerald-200/80 shadow-sm p-4 sm:p-5 space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EAF7EE] text-[#0F6832]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0F6832] animate-pulse" />
              Live Order Tracking
            </span>
            <span className="text-xs font-black text-[#171717]">{order.orderNumber}</span>
          </div>
          <p className="text-[11px] text-gray-500 mt-1">
            Tracking ID: <span className="font-bold text-[#0F6832]">{order.trackingNumber}</span> &bull;{' '}
            <span>{order.courierPartner || defaultCourier}</span>
          </p>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-[11px] font-black ${
            isCancelled
              ? 'bg-red-100 text-red-700'
              : order.status === 'Delivered'
              ? 'bg-emerald-100 text-[#0F6832]'
              : 'bg-[#FFD500]/30 text-[#171717]'
          }`}
        >
          {order.status}
        </span>
      </div>

      {/* Stage Timeline */}
      {isCancelled ? (
        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
          <XCircle className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-black">This order was cancelled</p>
            <p className="text-[11px] text-red-600">
              Contact Al-Quresh Mall support if you have any questions about refunds or replacements.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {TRACKER_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const completed = idx <= currentStageIdx;
            const isCurrent = idx === currentStageIdx;
            return (
              <div
                key={stage.key}
                className={`relative p-3 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-[#EAF7EE] border-[#0F6832] shadow-sm'
                    : completed
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-gray-50 border-gray-200 opacity-65'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      completed ? 'bg-[#0F6832] text-white' : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {completed && idx < currentStageIdx ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                  </div>
                  <span className="text-[10px] font-black text-gray-400">0{idx + 1}</span>
                </div>
                <p className={`text-xs font-black ${completed ? 'text-[#0D381E]' : 'text-gray-600'}`}>
                  {stage.label}
                </p>
                <p className="text-[10px] text-gray-500 leading-tight mt-0.5">{stage.sub}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Destination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100 text-[11px] text-gray-600">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#0F6832]" />
          <span>
            {order.fulfillmentType === 'Pickup'
              ? 'Counter Pickup at Al-Quresh Mall, Faisalabad'
              : `${order.shippingAddress.address}, ${order.shippingAddress.city}, ${order.shippingAddress.country}`}
          </span>
        </span>
        <span className="font-bold text-[#0D381E]">
          Recipient: {order.shippingAddress.fullName || order.customerName}
        </span>
      </div>
    </div>
  );
};
