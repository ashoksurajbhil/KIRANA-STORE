import React, { useState } from 'react';
import { X, QrCode, Smartphone, CheckCircle, Copy, Check } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { ShopSettings, Language } from '../types';

interface UpiQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalAmount: number;
  shopSettings: ShopSettings;
  language: Language;
  onConfirmPaid?: (utrNumber?: string) => void;
  showUtrInput?: boolean;
}

export const UpiQrModal: React.FC<UpiQrModalProps> = ({
  isOpen,
  onClose,
  totalAmount,
  shopSettings,
  language,
  onConfirmPaid,
  showUtrInput = true
}) => {
  const [copied, setCopied] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');

  if (!isOpen) return null;

  const upiId = shopSettings.upiId || 'Ashoksurajbhil15@ybl';
  const upiName = shopSettings.upiName || 'Ashok Kirana Store';
  const upiUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(upiName)}&am=${totalAmount}&cu=INR`;

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6 text-center space-y-4 max-h-[90vh] overflow-y-auto">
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
          <div className="bg-white p-3 rounded-2xl shadow-md mb-2">
            <QRCodeSVG value={upiUrl} size={170} level="H" includeMargin={true} />
          </div>
          <p className="font-bold text-xl text-emerald-900">₹{totalAmount}</p>
          <div className="flex items-center gap-2 mt-1 bg-white px-3 py-1 rounded-full border border-emerald-300 shadow-2xs">
            <span className="text-xs text-emerald-800 font-mono font-bold">{upiId}</span>
            <button
              onClick={handleCopyUpi}
              className="text-emerald-600 hover:text-emerald-800 p-1 transition"
              title="Copy UPI ID"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          {copied && (
            <span className="text-[10px] text-emerald-700 font-bold mt-1">
              {language === 'hi' ? 'UPI आईडी कॉपी हो गई!' : 'UPI ID Copied!'}
            </span>
          )}
        </div>

        {showUtrInput && (
          <div className="text-left space-y-1">
            <label className="block text-xs font-bold text-gray-700">
              {language === 'hi' ? '12-अंकों का UPI UTR / ट्रांजैक्शन नंबर (वैकल्पिक)' : '12-digit UPI UTR / Transaction No. (Optional)'}
            </label>
            <input
              type="text"
              maxLength={16}
              value={utrNumber}
              onChange={(e) => setUtrNumber(e.target.value)}
              placeholder="e.g. 412345678901"
              className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs font-mono"
            />
          </div>
        )}

        <div className="space-y-2 pt-2">
          <a
            href={upiUrl}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition text-sm"
          >
            <Smartphone className="w-4 h-4" />
            {language === 'hi' ? `₹${totalAmount} UPI ऐप से भुगतान करें` : `Pay ₹${totalAmount} via UPI App`}
          </a>

          {onConfirmPaid && (
            <button
              type="button"
              onClick={() => {
                onConfirmPaid(utrNumber.trim());
                onClose();
              }}
              className="w-full bg-gray-900 hover:bg-black text-white font-bold py-2.5 px-4 rounded-2xl flex items-center justify-center gap-1.5 transition text-xs shadow-md"
            >
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              {language === 'hi' ? 'भुगतान सत्यापित करें और आर्डर भेजें' : 'Verify & Send Order'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
