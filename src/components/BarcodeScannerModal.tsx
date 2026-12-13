import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, Flashlight, AlertCircle } from 'lucide-react';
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
  const [torchOn, setTorchOn] = useState<boolean>(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerId = 'reader-container-html5';

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    const qrCode = new Html5Qrcode(scannerId);
    scannerRef.current = qrCode;

    const config = { fps: 10, qrbox: { width: 250, height: 150 } };

    qrCode.start(
      { facingMode: 'environment' },
      config,
      (decodedText) => {
        if (isMounted) {
          try {
            // Play subtle beep or vibration if available
            if (navigator.vibrate) navigator.vibrate(100);
          } catch {}
          onScanSuccess(decodedText);
          stopScanner();
        }
      },
      () => {
        // scan error / no QR found in frame - ignore
      }
    ).catch((err) => {
      if (isMounted) {
        console.error("Camera start error:", err);
        setErrorMsg(
          language === 'hi' 
            ? 'कैमरा चालू करने में असमर्थ। कृपया कैमरा अनुमति दें या बारकोड मैन्युअल रूप से दर्ज करें।'
            : 'Unable to access camera. Please allow camera permissions or enter barcode manually.'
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
      scannerRef.current.isScanning && scannerRef.current.stop().then(() => {
        scannerRef.current?.clear();
      }).catch(() => {});
      scannerRef.current = null;
    }
  };

  const handleClose = () => {
    stopScanner();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        <div className="bg-emerald-600 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 animate-pulse" />
            <h3 className="font-bold text-lg">
              {language === 'hi' ? 'बारकोड / QR स्कैनर' : 'Barcode & QR Scanner'}
            </h3>
          </div>
          <button 
            onClick={handleClose}
            className="p-1 rounded-full hover:bg-emerald-700 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-4 bg-gray-900 flex flex-col items-center justify-center relative min-h-[300px]">
          {errorMsg ? (
            <div className="text-center p-6 text-white flex flex-col items-center gap-3">
              <AlertCircle className="w-12 h-12 text-amber-400" />
              <p className="text-sm">{errorMsg}</p>
              <button 
                onClick={handleClose}
                className="mt-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
              >
                {language === 'hi' ? 'बंद करें' : 'Close'}
              </button>
            </div>
          ) : (
            <>
              <div id={scannerId} className="w-full rounded-xl overflow-hidden bg-black" />
              <p className="text-xs text-gray-400 mt-3 text-center">
                {language === 'hi' 
                  ? 'उत्पाद का बारकोड कैमरे के सामने रखें'
                  : 'Align product barcode within the frame to scan'}
              </p>
            </>
          )}
        </div>

        <div className="p-4 bg-gray-50 flex items-center justify-between border-t border-gray-100">
          <span className="text-xs text-gray-500">
            {language === 'hi' ? 'ऑटोमैटिक स्कैनिंग चालू है' : 'Auto-scanning active'}
          </span>
          <button
            onClick={handleClose}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl text-sm font-semibold transition"
          >
            {language === 'hi' ? 'रद्द करें' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
};
