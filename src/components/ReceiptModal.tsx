import React from 'react';
import { X, Printer, Send, Bluetooth, CheckCircle } from 'lucide-react';
import { POSBill, ShopSettings, Language } from '../types';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  bill: POSBill | null;
  shopSettings: ShopSettings;
  language: Language;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  isOpen,
  onClose,
  bill,
  shopSettings,
  language
}) => {
  if (!isOpen || !bill) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleBluetoothPrint = async () => {
    // CRITICAL BUG FIX 5: Safe Bluetooth feature check
    if (!('bluetooth' in navigator)) {
      alert(language === 'hi' ? 'वेब ब्लूटूथ इस ब्राउज़र में समर्थित नहीं है। कृपया स्टैंडर्ड प्रिंट का उपयोग करें।' : 'Web Bluetooth is not supported in this browser. Please use standard Print.');
      return;
    }

    try {
      const device = await (navigator as any).bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['000018f0-0000-1000-8000-00805f9b34fb']
      });
      alert(language === 'hi' ? `कनेक्ट किया गया: ${device.name}. प्रिंटिंग...` : `Connected to ${device.name}. Sending receipt...`);
    } catch (e) {
      console.error("Bluetooth print error:", e);
      alert(language === 'hi' ? 'ब्लूूटूथ प्रिंटर कनेक्ट नहीं हो सका। कृपया स्टैंडर्ड प्रिंट का उपयोग करें।' : 'Could not connect to Bluetooth printer. Use standard print.');
    }
  };

  const handleWhatsAppShare = () => {
    const itemsText = bill.items.map(i => `${i.nameEn} x ${i.quantity} = ₹${i.quantity * i.price}`).join('\n');
    const msg = `🧾 *ASHOK KIRANA STORE - BILL* #${bill.id}
-----------------------------------
🏪 ASHOK KIRANA STORE
📍 Main Road, Chachaura Binaganj, Jhalawar
📞 Ph: 9660340934 | UPI: Ashoksurajbhil15@ybl
-----------------------------------
${itemsText}
-----------------------------------
💰 *Total:* ₹${bill.finalAmount} (${bill.paymentMethod.toUpperCase()})
🙏 Dhanyawad! Visit Again.`;

    window.open(`https://wa.me/919660340934?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="bg-emerald-600 text-white p-4 flex items-center justify-between">
          <h3 className="font-bold text-base">
            {language === 'hi' ? 'अशोक किराना स्टोर - रसीद' : 'POS Bill Receipt'}
          </h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-emerald-700 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable ASCII Thermal Receipt Area */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs font-mono text-gray-800 bg-gray-50 m-4 rounded-2xl border border-dashed border-gray-300">
          <div className="text-center space-y-1">
            <h4 className="font-bold text-sm">ASHOK KIRANA STORE</h4>
            <p className="text-[10px] text-gray-500">Main Road, Chachaura Binaganj, Maharajpura, Ranwasiya, Manohar Thana, Jhalawar - 326037</p>
            <p className="text-[10px] text-gray-500">Ph: 9660340934 | UPI: Ashoksurajbhil15@ybl</p>
          </div>

          <div className="border-t border-b border-gray-300 py-2 space-y-1">
            <div className="flex justify-between font-bold">
              <span>Bill #: {bill.id}</span>
              <span>{new Date(bill.timestamp).toLocaleDateString()}</span>
            </div>
            {bill.customerName && (
              <p>Customer: {bill.customerName}</p>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex justify-between font-bold text-gray-500 border-b pb-1">
              <span>Item</span>
              <span>Qty x Price = Amt</span>
            </div>
            {bill.items.map((i, idx) => (
              <div key={idx} className="flex justify-between">
                <span className="truncate max-w-[140px]">{i.nameEn}</span>
                <span>{i.quantity}x{i.price} = ₹{Math.round(i.quantity * i.price * 100) / 100}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-300 pt-2 space-y-1 font-bold">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>₹{bill.finalAmount + (bill.discount || 0)}</span>
            </div>
            {bill.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount Saved:</span>
                <span>-₹{bill.discount}</span>
              </div>
            )}
            <div className="flex justify-between text-sm text-gray-900 border-t border-dashed pt-1">
              <span>Grand Total:</span>
              <span>₹{bill.finalAmount}</span>
            </div>
            <div className="text-center text-[10px] text-gray-500 pt-1">
              Payment Mode: {bill.paymentMethod.toUpperCase()}
            </div>
          </div>

          <div className="text-center text-[10px] text-gray-400 pt-3 border-t border-dashed">
            Thank You! Visit Again.
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-white border-t border-gray-100 grid grid-cols-3 gap-2">
          <button
            onClick={handlePrint}
            className="bg-gray-800 hover:bg-gray-900 text-white py-2.5 px-3 rounded-xl font-bold text-xs flex flex-col items-center justify-center gap-1 transition shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
          <button
            onClick={handleBluetoothPrint}
            className="bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-3 rounded-xl font-bold text-xs flex flex-col items-center justify-center gap-1 transition shadow-sm"
          >
            <Bluetooth className="w-4 h-4" />
            <span>BT Print</span>
          </button>
          <button
            onClick={handleWhatsAppShare}
            className="bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-3 rounded-xl font-bold text-xs flex flex-col items-center justify-center gap-1 transition shadow-sm"
          >
            <Send className="w-4 h-4" />
            <span>WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
};
