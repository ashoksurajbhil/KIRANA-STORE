import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Language } from '../types';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (barcode: string) => void;
  language: Language;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
  language
}) => {
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [manualCode, setManualCode] = useState<string>('');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [lastScanned, setLastScanned] = useState<string>('');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerId = 'reader-container-html5-v2';
  const cooldownRef = useRef<boolean>(false);

  useEffect(() => {
    if (!isOpen) {
      stopScanner();
      return;
    }

    let isMounted = true;
    setErrorMsg('');
    setManualCode('');

    const qrCode = new Html5Qrcode(scannerId);
    scannerRef.current = qrCode;

    const config = { fps: 10, qrbox: { width: 250, height: 150 } };

    qrCode.start(
      { facingMode: 'environment' },
      config,
      (decodedText) => {
        if (!isMounted || cooldownRef.current) return;

        // 1.5-second scan cooldown
        cooldownRef.current = true;
        setLastScanned(decodedText);
        try {
          if (navigator.vibrate) navigator.vibrate(100);
        } catch {}

        setTimeout(() => {
          cooldownRef.current = false;
        }, 1500);

        onScanSuccess(decodedText);
        stopScanner();
        onClose();
      },
      () => {
        // ignore frame scan misses
      }
    ).then(() => {
      if (isMounted) setIsScanning(true);
    }).catch((err) => {
      if (isMounted) {
        console.error("Camera start error:", err);
        setIsScanning(false);
        setErrorMsg(
          language === 'hi' 
            ? 'कैमरा अनुमति नहीं मिली या उपलब्ध नहीं है। कृपया नीचे मैन्युअल बारकोड दर्ज करें।'
            : 'Camera access denied or unavailable. Please enter barcode manually below.'
        );
      }
    });

    return () => {
      isMounted = false;
      stopScanner();
    };
  }, [isOpen]);

  const stopScanner = () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          scannerRef.current.stop().then(() => {
            scannerRef.current?.clear();
          }).catch(() => {});
        }
      } catch {}
      scannerRef.current = null;
      setIsScanning(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    onScanSuccess(manualCode.trim());
    stopScanner();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        <div className="bg-emerald-600 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 animate-pulse" />
            <h3 className="font-bold text-base">
              {language === 'hi' ? 'बारकोड / QR स्कैनर' : 'Barcode & QR Scanner'}
            </h3>
          </div>
          <button 
            onClick={() => {
              stopScanner();
              onClose();
            }}
            className="p-1 rounded-full hover:bg-emerald-700 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-4 bg-gray-900 flex flex-col items-center justify-center relative min-h-[260px]">
          {errorMsg ? (
            <div className="text-center p-4 text-white flex flex-col items-center gap-3">
              <AlertCircle className="w-10 h-10 text-amber-400" />
              <p className="text-xs">{errorMsg}</p>
            </div>
          ) : (
            <>
              <div id={scannerId} className="w-full rounded-2xl overflow-hidden bg-black min-h-[220px]" />
              <p className="text-[11px] text-gray-400 mt-2 text-center">
                {language === 'hi' 
                  ? 'उत्पाद का बारकोड कैमरे के सामने रखें (1.5s कूलडाउन)' 
                  : 'Align barcode within the frame (1.5s cooldown)'}
              </p>
            </>
          )}
        </div>

        {/* Manual Barcode Fallback Input */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 space-y-3">
          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder={language === 'hi' ? 'या बारकोड नंबर टाइप करें...' : 'Or type barcode manually...'}
              className="flex-1 bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm"
            >
              {language === 'hi' ? 'जोड़ें' : 'Submit'}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-gray-500 pt-1">
            <span>{isScanning ? '● Camera Active' : '○ Manual Mode'}</span>
            <button
              onClick={() => {
                stopScanner();
                onClose();
              }}
              className="text-gray-700 font-bold hover:underline"
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
