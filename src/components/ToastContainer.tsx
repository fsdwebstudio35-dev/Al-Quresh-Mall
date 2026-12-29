import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, setCurrentPage, openCartDrawer } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-3 max-w-md w-[calc(100%-2rem)] pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-3 p-3.5 sm:p-4 rounded-xl shadow-2xl border transition-all duration-300 transform translate-y-0 ${
            toast.type === 'success'
              ? 'bg-[#171717] text-white border-[#36A852]'
              : toast.type === 'error'
              ? 'bg-[#171717] text-white border-red-500'
              : 'bg-[#171717] text-white border-[#FFD500]'
          }`}
        >
          {toast.type === 'success' && <CheckCircle className="w-5 h-5 text-[#36A852] shrink-0" />}
          {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />}
          {toast.type === 'info' && <Info className="w-5 h-5 text-[#FFD500] shrink-0" />}
          <p className="text-xs sm:text-sm font-medium flex-1">{toast.message}</p>
          {toast.actionLabel && toast.actionPage && (
            <button
              type="button"
              onClick={() => {
                if (toast.actionPage === 'open-cart-drawer') {
                  openCartDrawer('bag');
                } else {
                  setCurrentPage(toast.actionPage!);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="shrink-0 bg-[#FFD500] hover:bg-[#ffc200] text-[#171717] font-black text-[11px] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              {toast.actionLabel} →
            </button>
          )}
        </div>
      ))}
    </div>
  );
};
