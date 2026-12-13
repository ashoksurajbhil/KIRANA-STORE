import React, { useState } from 'react';
import { X, ShoppingBag, Trash2, Plus, Minus, Send, MapPin, Phone, User, Store, Smartphone } from 'lucide-react';
import { CartItem, ShopSettings, Language } from '../types';
import { UpiQrModal } from './UpiQrModal';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (productId: string, quantityOrDelta: number, isAbsolute?: boolean) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  shopSettings: ShopSettings;
  language: Language;
  onOrderSubmitted: (orderData: any) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  shopSettings,
  language,
  onOrderSubmitted
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryArea, setDeliveryArea] = useState(shopSettings.allowedDeliveryAreas?.[0] || 'Chachaura Binaganj');
  const [address, setAddress] = useState('');
  const [deliveryType, setDeliveryType] = useState<'home_delivery' | 'store_pickup'>('home_delivery');
  const [paymentChoice, setPaymentChoice] = useState<'upi' | 'cod'>('cod');
  const [isUpiModalOpen, setIsUpiModalOpen] = useState(false);
  const [capturedUtr, setCapturedUtr] = useState('');

  if (!isOpen) return null;

  const totalMrp = cart.reduce((sum, item) => sum + Math.round(item.product.mrp * item.quantity * 100) / 100, 0);
  const totalSelling = cart.reduce((sum, item) => sum + Math.round(item.product.sellingPrice * item.quantity * 100) / 100, 0);
  const totalSavings = Math.max(0, Math.round((totalMrp - totalSelling) * 100) / 100);

  const isCartOfferEligible = totalSelling >= (shopSettings.cartOfferMinSpend || 1000);
  const cartOfferDiscount = isCartOfferEligible ? (shopSettings.cartOfferAmount || 50) : 0;

  const isFreeDelivery = deliveryType === 'store_pickup' || totalSelling >= (shopSettings.freeDeliveryThreshold || 500);
  const deliveryCharge = isFreeDelivery ? 0 : (shopSettings.deliveryCharge || 30);

  const finalPayable = Math.max(0, Math.round((totalSelling - cartOfferDiscount + deliveryCharge) * 100) / 100);

  const handleOrderSubmit = (confirmedPaymentMethod?: 'upi' | 'cod', utr?: string) => {
    const method = confirmedPaymentMethod || paymentChoice;
    const utrNo = utr !== undefined ? utr : capturedUtr;

    if (!customerName.trim() || !customerPhone.trim()) {
      alert(language === 'hi' ? 'कृपया अपना नाम और फोन नंबर दर्ज करें।' : 'Please enter your Name and Phone Number.');
      return;
    }

    if (deliveryType === 'home_delivery' && (!deliveryArea || !address.trim())) {
      alert(language === 'hi' ? 'कृपया डिलीवरी क्षेत्र और घर का पता / लैंडमार्क चुनें।' : 'Please select delivery area and enter address.');
      return;
    }

    const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const itemsListText = cart.map((item, idx) => {
      const name = language === 'hi' ? item.product.nameHi : item.product.nameEn;
      const lineTotal = Math.round(item.product.sellingPrice * item.quantity * 100) / 100;
      return `${idx + 1}. ${name} - ${item.quantity} ${item.product.unit} @ ₹${item.product.sellingPrice} = ₹${lineTotal}`;
    }).join('\n');

    const deliveryText = deliveryType === 'home_delivery' 
      ? (language === 'hi' ? `होम डिलीवरी (${deliveryArea} - ${address})` : `Home Delivery (${deliveryArea} - ${address})`)
      : (language === 'hi' ? 'स्टोर से पिकअप (Store Pickup)' : 'Store Pickup');

    const paymentText = method === 'upi' 
      ? `UPI Paid to ${shopSettings.upiId || 'Ashoksurajbhil15@ybl'} ${utrNo ? `(UTR: ${utrNo})` : ''}` 
      : 'Cash on Delivery (नकद)';

    const message = `🛒 *अशोक किराना स्टोर - नया ऑर्डर* #${orderId}
-----------------------------------
👤 *${language === 'hi' ? 'ग्राहक' : 'Customer'}:* ${customerName}
📞 *${language === 'hi' ? 'फ़ोन' : 'Phone'}:* ${customerPhone}
📍 *${language === 'hi' ? 'डिलीवरी क्षेत्र' : 'Delivery Area'}:* ${deliveryArea || 'N/A'}
🏠 *${language === 'hi' ? 'पता/लैंडमार्क' : 'Address'}:* ${address || 'Store Pickup'}
🚚 *${language === 'hi' ? 'प्रकार' : 'Type'}:* ${deliveryText}
💳 *${language === 'hi' ? 'भुगतान' : 'Payment'}:* ${paymentText}
-----------------------------------
📦 *${language === 'hi' ? 'ऑर्डर आइटम' : 'Ordered Items'}:*
${itemsListText}
-----------------------------------
💰 *Subtotal:* ₹${totalSelling}
${cartOfferDiscount > 0 ? `🎁 *Cart Offer Discount:* -₹${cartOfferDiscount}\n` : ''}
🛵 *Delivery Charge:* ${deliveryCharge === 0 ? 'FREE (₹500+)' : `₹${deliveryCharge}`}
✨ *${language === 'hi' ? 'अंतिम राशि' : 'Final Payable'}:* *₹${finalPayable}*
-----------------------------------
🙏 धन्यवाद! Please confirm order.`;

    const encodedMessage = encodeURIComponent(message);
    const waNumber = shopSettings.whatsappNumber || '919660340934';
    const whatsappUrl = `https://wa.me/${waNumber}?text=${encodedMessage}`;

    const orderRecord = {
      id: orderId,
      items: cart.map(i => ({
        productId: i.product.id,
        nameEn: i.product.nameEn,
        nameHi: i.product.nameHi,
        quantity: i.quantity,
        price: i.product.sellingPrice,
        unit: i.product.unit
      })),
      totalMrp,
      totalDiscount: totalSavings,
      cartOfferDiscount,
      deliveryCharge,
      finalAmount: finalPayable,
      customerName,
      customerPhone,
      address: `${deliveryArea} - ${address}`,
      deliveryArea,
      deliveryType,
      paymentChoice: method,
      utrNumber: utrNo || undefined,
      timestamp: Date.now(),
      status: 'pending' as const,
      stockDeducted: false
    };

    onOrderSubmitted(orderRecord);
    window.open(whatsappUrl, '_blank');
    onClearCart();
    onClose();
  };

  const handleCheckoutClick = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!customerName.trim() || !customerPhone.trim()) {
      alert(language === 'hi' ? 'कृपया अपना नाम और फोन नंबर दर्ज करें।' : 'Please enter your Name and Phone Number.');
      return;
    }

    if (paymentChoice === 'upi') {
      setIsUpiModalOpen(true);
    } else {
      handleOrderSubmit('cod');
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end animate-fadeIn">
        <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between animate-slideLeft">
          {/* Header */}
          <div className="bg-emerald-600 text-white p-4 flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-6 h-6" />
              <h2 className="font-bold text-lg">
                {language === 'hi' ? 'आपकी कार्ट (Your Cart)' : 'Your Shopping Cart'}
              </h2>
              <span className="bg-emerald-700 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                {cart.reduce((s, i) => s + i.quantity, 0)}
              </span>
            </div>
            <button onClick={onClose} className="p-1 rounded-full hover:bg-emerald-700 transition">
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="p-4 flex-1 overflow-y-auto space-y-3">
            {cart.length === 0 ? (
              <div className="text-center py-16 flex flex-col items-center justify-center text-gray-400 gap-3">
                <ShoppingBag className="w-16 h-16 stroke-1 text-gray-300" />
                <p className="font-medium text-gray-600">
                  {language === 'hi' ? 'आपकी कार्ट खाली है' : 'Your cart is empty'}
                </p>
                <p className="text-xs text-gray-400">
                  {language === 'hi' ? 'अशोक किराना स्टोर से ताज़ा सामान जोड़ें' : 'Add fresh items from Ashok Kirana Store'}
                </p>
              </div>
            ) : (
              cart.map((item) => {
                const isLooseItem = ['kg', 'g', 'liter', 'ml'].includes(item.product.unit);
                const lineTotal = Math.round(item.product.sellingPrice * item.quantity * 100) / 100;

                return (
                  <div key={item.product.id} className="bg-gray-50 border border-gray-200 rounded-2xl p-3 flex flex-col gap-2 shadow-xs">
                    <div className="flex items-center justify-between gap-3">
                      <img src={item.product.image} alt="" className="w-12 h-12 object-cover rounded-xl shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-xs text-gray-800 truncate">
                          {language === 'hi' ? item.product.nameHi : item.product.nameEn}
                        </h4>
                        <div className="text-xs text-emerald-700 font-bold flex items-center gap-2 mt-0.5">
                          <span>₹{item.product.sellingPrice} / {item.product.unit}</span>
                          <span className="text-gray-900 font-extrabold">= ₹{lineTotal}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => onRemoveItem(item.product.id)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded-lg transition"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Quantity or Weight Selector Pills for Loose Items */}
                    <div className="flex items-center justify-between pt-1 border-t border-gray-200/60">
                      {isLooseItem ? (
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                          <span className="text-[10px] text-gray-500 font-bold">Weight:</span>
                          {[
                            { label: '250g', val: 0.25 },
                            { label: '500g', val: 0.5 },
                            { label: '1kg', val: 1 },
                            { label: '2kg', val: 2 }
                          ].map(pill => (
                            <button
                              key={pill.label}
                              type="button"
                              onClick={() => onUpdateQuantity(item.product.id, pill.val, true)}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition ${item.quantity === pill.val ? 'bg-emerald-600 text-white' : 'bg-white border text-gray-700'}`}
                            >
                              {pill.label}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-500">Qty: {item.quantity} {item.product.unit}</span>
                      )}

                      {!isLooseItem && (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, -1)}
                            className="w-6 h-6 bg-white border border-gray-300 rounded-lg flex items-center justify-center text-gray-700 hover:bg-gray-100 font-bold text-xs"
                          >
                            -
                          </button>
                          <span className="w-5 text-center text-xs font-bold text-gray-800">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, 1)}
                            className="w-6 h-6 bg-emerald-600 text-white rounded-lg flex items-center justify-center hover:bg-emerald-700 font-bold text-xs"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Checkout & WhatsApp Form */}
          {cart.length > 0 && (
            <div className="bg-gray-50 border-t border-gray-200 p-4 space-y-3">
              {/* Bill summary */}
              <div className="bg-white p-3 rounded-xl border border-gray-200 space-y-1.5 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>{language === 'hi' ? 'आइटम कुल (Subtotal):' : 'Items Subtotal:'}</span>
                  <span>₹{totalSelling}</span>
                </div>
                {cartOfferDiscount > 0 ? (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>{language === 'hi' ? 'कार्ट ऑफर छूट (Cart Offer):' : 'Cart Offer Discount:'}</span>
                    <span>- ₹{cartOfferDiscount}</span>
                  </div>
                ) : (
                  <div className="text-[10px] text-amber-700 bg-amber-50 p-1.5 rounded">
                    💡 ₹{shopSettings.cartOfferMinSpend || 1000} से ऊपर की खरीद पर ₹{shopSettings.cartOfferAmount || 50} की अतिरिक्त छूट!
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>{language === 'hi' ? 'डिलीवरी चार्ज (₹500+ फ्री):' : 'Delivery Charge:'}</span>
                  <span>{deliveryCharge === 0 ? <strong className="text-emerald-600">FREE (₹500+)</strong> : `₹${deliveryCharge}`}</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-gray-900 pt-1.5 border-t border-gray-100">
                  <span>{language === 'hi' ? 'अंतिम राशि (Final Payable):' : 'Final Payable:'}</span>
                  <span className="text-emerald-600 text-base">₹{finalPayable}</span>
                </div>
              </div>

              {/* Delivery type toggle */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDeliveryType('home_delivery')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${deliveryType === 'home_delivery' ? 'bg-emerald-600 text-white shadow-md' : 'bg-white border border-gray-300 text-gray-700'}`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {language === 'hi' ? 'होम डिलीवरी' : 'Home Delivery'}
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryType('store_pickup')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${deliveryType === 'store_pickup' ? 'bg-emerald-600 text-white shadow-md' : 'bg-white border border-gray-300 text-gray-700'}`}
                >
                  <Store className="w-3.5 h-3.5" />
                  {language === 'hi' ? 'स्टोर पिकअप' : 'Store Pickup'}
                </button>
              </div>

              {/* Payment choice */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentChoice('cod')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition ${paymentChoice === 'cod' ? 'bg-emerald-600 text-white shadow-md' : 'bg-white border border-gray-300 text-gray-700'}`}
                >
                  💵 {language === 'hi' ? 'कैश ऑन डिलीवरी (COD)' : 'Cash on Delivery'}
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentChoice('upi')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition ${paymentChoice === 'upi' ? 'bg-purple-600 text-white shadow-md' : 'bg-white border border-gray-300 text-gray-700'}`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  {language === 'hi' ? 'UPI भुगतान (Ashoksurajbhil15@ybl)' : 'Pay via UPI'}
                </button>
              </div>

              {/* Customer Details Form */}
              <form onSubmit={handleCheckoutClick} className="space-y-2.5">
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={language === 'hi' ? 'आपका पूरा नाम (Your Name) *' : 'Your Full Name *'}
                    className="w-full bg-white border border-gray-300 rounded-xl pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={language === 'hi' ? 'मोबाइल नंबर (Mobile Number) *' : 'Mobile Number *'}
                    className="w-full bg-white border border-gray-300 rounded-xl pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                {deliveryType === 'home_delivery' && (
                  <div className="space-y-2">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        {language === 'hi' ? 'डिलीवरी क्षेत्र चुनें (Delivery Area) *' : 'Select Delivery Area *'}
                      </label>
                      <select
                        value={deliveryArea}
                        onChange={(e) => setDeliveryArea(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      >
                        {(shopSettings.allowedDeliveryAreas || [
                          "Chachaura Binaganj",
                          "Maharajpura",
                          "Ranwasiya",
                          "Manohar Thana",
                          "Nearby Village (Within 5 km)"
                        ]).map(area => (
                          <option key={area} value={area}>{area}</option>
                        ))}
                      </select>
                    </div>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder={language === 'hi' ? 'गाँव / मकान नंबर / लैंडमार्क *' : 'Village / House No. / Landmark *'}
                        className="w-full bg-white border border-gray-300 rounded-xl pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition text-sm"
                >
                  <Send className="w-4 h-4" />
                  {paymentChoice === 'upi' 
                    ? (language === 'hi' ? 'UPI QR देखें और व्हाट्सएप ऑर्डर भेजें' : 'Show UPI QR & Send WhatsApp Order')
                    : (language === 'hi' ? 'व्हाट्सएप पर आर्डर भेजें (9660340934)' : 'Send Order on WhatsApp')}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* UPI QR Modal */}
      <UpiQrModal
        isOpen={isUpiModalOpen}
        onClose={() => setIsUpiModalOpen(false)}
        totalAmount={finalPayable}
        shopSettings={shopSettings}
        language={language}
        onConfirmPaid={(utr) => {
          setCapturedUtr(utr || '');
          handleOrderSubmit('upi', utr);
        }}
      />
    </>
  );
};
