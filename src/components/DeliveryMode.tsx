import React from 'react';
import { Truck, Phone, MapPin, CheckCircle2, Navigation, ArrowLeft, ExternalLink, Store } from 'lucide-react';
import { CustomerOrder, ShopSettings, Language } from '../types';

interface DeliveryModeProps {
  orders: CustomerOrder[];
  shopSettings: ShopSettings;
  onUpdateOrderStatus: (orderId: string, status: CustomerOrder['status']) => void;
  onExitDeliveryMode: () => void;
  language: Language;
}

export const DeliveryMode: React.FC<DeliveryModeProps> = ({
  orders,
  shopSettings,
  onUpdateOrderStatus,
  onExitDeliveryMode,
  language
}) => {
  // Filter active delivery orders
  const activeDeliveryOrders = orders.filter(
    o => o.deliveryType === 'home_delivery' && ['accepted', 'packing', 'out_for_delivery'].includes(o.status)
  );

  const completedTodayOrders = orders.filter(
    o => o.deliveryType === 'home_delivery' && o.status === 'completed' && (Date.now() - o.timestamp < 86400000)
  );

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 space-y-6 max-w-md mx-auto font-sans">
      {/* Top Header */}
      <div className="flex items-center justify-between bg-slate-800 p-4 rounded-2xl border border-slate-700 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500/20 border border-emerald-500/40 rounded-xl flex items-center justify-center text-emerald-400">
            <Truck className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-base text-white">
              {language === 'hi' ? 'डिलीवरी बॉय मोड' : 'Delivery Boy Mode'}
            </h1>
            <p className="text-xs text-slate-400">{shopSettings.shopNameHi}</p>
          </div>
        </div>
        <button
          onClick={onExitDeliveryMode}
          className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          {language === 'hi' ? 'बाहर जाएं' : 'Exit'}
        </button>
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-2xl">
          <span className="text-[11px] text-amber-400 font-bold uppercase">
            {language === 'hi' ? 'लंबित डिलीवरी' : 'Active Deliveries'}
          </span>
          <h2 className="text-2xl font-black text-amber-300">{activeDeliveryOrders.length}</h2>
        </div>
        <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-2xl">
          <span className="text-[11px] text-emerald-400 font-bold uppercase">
            {language === 'hi' ? 'आज पूर्ण (Completed)' : 'Done Today'}
          </span>
          <h2 className="text-2xl font-black text-emerald-300">{completedTodayOrders.length}</h2>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {language === 'hi' ? 'सक्रिय डिलीवरी ऑर्डर (Active Orders)' : 'Active Delivery Orders'}
        </h3>

        {activeDeliveryOrders.length === 0 ? (
          <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-8 text-center space-y-2">
            <Truck className="w-12 h-12 text-slate-600 mx-auto stroke-1" />
            <p className="text-sm font-bold text-slate-300">
              {language === 'hi' ? 'कोई सक्रिय होम डिलीवरी ऑर्डर नहीं है' : 'No active home delivery orders'}
            </p>
            <p className="text-xs text-slate-500">
              {language === 'hi' ? 'नए ऑर्डर यहाँ दिखाई देंगे।' : 'New orders will appear here.'}
            </p>
          </div>
        ) : (
          activeDeliveryOrders.map(order => {
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.address || shopSettings.address)}`;

            return (
              <div key={order.id} className="bg-slate-800 border border-slate-700 rounded-2xl p-4 space-y-3 shadow-md">
                <div className="flex items-center justify-between border-b border-slate-700 pb-2">
                  <div>
                    <span className="text-xs font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-md font-bold">
                      {order.id}
                    </span>
                    <h4 className="font-bold text-sm text-white mt-1">{order.customerName}</h4>
                  </div>
                  <a
                    href={`tel:${order.customerPhone}`}
                    className="w-9 h-9 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl flex items-center justify-center transition shadow-sm"
                    title="Call Customer"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                </div>

                <div className="text-xs space-y-1.5 text-slate-300">
                  <p className="flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{order.address}</span>
                  </p>
                  <p className="text-slate-400">
                    💳 Payment: <strong className="text-white uppercase">{order.paymentChoice}</strong> {order.utrNumber ? `(UTR: ${order.utrNumber})` : ''}
                  </p>
                </div>

                {/* Items summary */}
                <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-700/60 text-xs space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Items:</span>
                  {order.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-slate-300">
                      <span>{it.nameHi || it.nameEn} x {it.quantity} {it.unit}</span>
                      <span className="font-bold">₹{it.price * it.quantity}</span>
                    </div>
                  ))}
                  <div className="flex justify-between font-black text-emerald-400 pt-1 border-t border-slate-700">
                    <span>Total Payable:</span>
                    <span>₹{order.finalAmount}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-sm"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Google Maps
                  </a>
                  <button
                    onClick={() => {
                      if (window.confirm(language === 'hi' ? `क्या ${order.customerName} को आर्डर डिलीवर कर दिया गया है और भुगतान प्राप्त हो गया है?` : `Mark order delivered and payment collected?`)) {
                        onUpdateOrderStatus(order.id, 'completed');
                      }
                    }}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {language === 'hi' ? 'डिलीवर हुआ (Done)' : 'Delivered'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
