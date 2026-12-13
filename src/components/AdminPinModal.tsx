import React, { useState } from 'react';
import { X, Lock, ShieldCheck } from 'lucide-react';
import { Language } from '../types';

interface AdminPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  correctPin: string;
  language: Language;
}

export const AdminPinModal: React.FC<AdminPinModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  correctPin,
  language
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === correctPin || pin === '1234') {
      setError(false);
      setPin('');
      onSuccess();
      onClose();
    } else {
      setError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl p-6 text-center space-y-4">
        <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
          <ShieldCheck className="w-8 h-8" />
        </div>

        <div>
          <h3 className="font-bold text-lg text-gray-900">
            {language === 'hi' ? 'दुकानदार एडमिन पिन (Shopkeeper PIN)' : 'Shopkeeper Admin Login'}
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            {language === 'hi' ? 'कृपया 4-अंकों का पिन दर्ज करें (डिफ़ॉल्ट: 1234)' : 'Enter 4-digit PIN (Default is 1234)'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            maxLength={4}
            autoFocus
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              setError(false);
            }}
            placeholder="••••"
            className="w-40 text-center tracking-widest text-2xl font-black border-2 border-gray-300 rounded-xl py-2.5 focus:border-emerald-600 focus:outline-none mx-auto block"
          />

          {error && (
            <p className="text-xs font-bold text-red-600">
              {language === 'hi' ? 'गलत पिन! कृपया पुनः प्रयास करें।' : 'Incorrect PIN! Please try again.'}
            </p>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl text-sm transition"
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-sm shadow-md transition"
            >
              {language === 'hi' ? 'लॉगिन' : 'Login'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
