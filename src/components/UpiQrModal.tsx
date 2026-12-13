import React from 'react';
import { X, QrCode, Smartphone, CheckCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { ShopSettings, Language } from '../types';

interface UpiQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalAmount: number;
  shopSettings: ShopSettings;
  language: Language;
  onConfirmPaid?: () => void;
}

export const UpiQrModal: React.FC<UpiQrModalProps> = ({
  isOpen,
  onClose,
  totalAmount,
  shopSettings,
  language,
  onConfirmPaid
}) => {
  if (!isOpen) return null;

  const upiId = shopSettings.upiId || 'balajikirana@paytm';
  const upiName = shopSettings.upiName || shopSettings.shopNameEn;
  const upiUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(upiName)}&am=${totalAmount}&cu=INR`;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6 text-center space-y-5">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-base text-gray-900">
              {language === 'hi' ? 'UPI भुगतान QR कोड' : 'Scan & Pay via UPI'}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex flex-col items-center justify-center shadow-inner">
          <div className="bg-white p-3 rounded-2xl shadow-md mb-3">
            <QRCodeSVG value={upiUrl} size={180} level="H" includeMargin={true} />
          </div>
          <p className="font-bold text-xl text-emerald-900">₹{totalAmount}</p>
          <p className="text-xs text-emerald-700 font-medium mt-0.5">
            {shopSettings.upiName} ({shopSettings.upiId})
          </p>
        </div>

        <div className="space-y-2">
          <a
            href={upiUrl}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition text-sm"
          >
            <Smartphone className="w-4 h-4" />
            {language === 'hi' ? 'PhonePe / GPay / Paytm ऐप खोलें' : 'Open UPI App (PhonePe/GPay)'}
          </a>

          {onConfirmPaid && (
            <button
              type="button"
              onClick={() => {
                onConfirmPaid();
                onClose();
              }}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-2.5 px-4 rounded-2xl flex items-center justify-center gap-1.5 transition text-sm"
            >
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              {language === 'hi' ? 'भुगतान पूर्ण हो गया (Confirm Paid)' : 'Confirm UPI Paid'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
