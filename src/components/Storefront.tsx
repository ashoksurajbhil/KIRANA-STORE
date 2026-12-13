import React, { useState } from 'react';
import { Search, ShoppingBag, Phone, MapPin, Store, CheckCircle2, AlertTriangle, Sparkles, Percent, ShieldCheck, MessageCircle, Clock, Navigation, Mic, ClipboardList, X, Truck } from 'lucide-react';
import { Product, ProductCategory, CartItem, ShopSettings, Language, CustomerOrder } from '../types';

interface StorefrontProps {
  products: Product[];
  shopSettings: ShopSettings;
  cart: CartItem[];
  orders: CustomerOrder[];
  onAddToCart: (product: Product, customQty?: number) => void;
  onUpdateQuantity: (productId: string, quantityOrDelta: number, isAbsolute?: boolean) => void;
  onOpenCart: () => void;
  language: Language;
  onToggleLanguage: () => void;
  onOpenAdminPin: () => void;
  onOpenDeliveryMode?: () => void;
  onUpdateOrderStatus?: (orderId: string, status: CustomerOrder['status']) => void;
}

const CATEGORIES: { labelHi: string; labelEn: string; value: ProductCategory | 'ALL' }[] = [
  { labelHi: 'सभी आइटम (All)', labelEn: 'All Items', value: 'ALL' },
  { labelHi: 'आटा-दाल-चावल', labelEn: 'Atta, Dal, Rice', value: 'आटा-दाल-चावल (Atta, Dal, Rice)' },
  { labelHi: 'तेल-घी-मसाले', labelEn: 'Oil & Spices', value: 'तेल-घी-मसाले (Oil, Ghee, Spices)' },
  { labelHi: 'बिस्किट-नमकीन', labelEn: 'Biscuits & Snacks', value: 'बिस्किट-नमकीन (Biscuits & Snacks)' },
  { labelHi: 'चाय-चीनी-डेयरी', labelEn: 'Tea, Sugar, Dairy', value: 'चाय-चीनी-डेयरी (Tea, Sugar, Dairy)' },
  { labelHi: 'साबुन-सफाई', labelEn: 'Cleaning & Soap', value: 'साबुन-सफाई (Cleaning & Soap)' },
  { labelHi: 'कोल्ड ड्रिंक्स', labelEn: 'Cold Drinks', value: 'कोल्ड ड्रिंक्स (Cold Drinks & Beverages)' },
  { labelHi: 'खुला सामान', labelEn: 'Loose Items', value: 'खुला सामान (Loose Items)' }
];

// Phonetic Hinglish alias map
const HINGLISH_ALIASES: Record<string, string[]> = {
  'aata': ['aata', 'atta', 'आटा', 'flour', 'chakki'],
  'atta': ['aata', 'atta', 'आटा', 'flour', 'chakki'],
  'chini': ['chini', 'sugar', 'चीनी', 'shakkar', 'सक्कर'],
  'sugar': ['chini', 'sugar', 'चीनी', 'shakkar', 'सक्कर'],
  'shakkar': ['chini', 'sugar', 'चीनी', 'shakkar', 'सक्कर'],
  'tel': ['tel', 'oil', 'तेल', 'sunflower', 'mustard'],
  'oil': ['tel', 'oil', 'तेल', 'sunflower', 'mustard'],
  'dal': ['dal', 'daal', 'दाल', 'toor', 'moong', 'chana'],
  'daal': ['dal', 'daal', 'दाल', 'toor', 'moong', 'chana'],
  'sabun': ['sabun', 'soap', 'साबुन', 'detergent', 'surf'],
  'soap': ['sabun', 'soap', 'साबुन', 'detergent', 'surf'],
  'namak': ['namak', 'salt', 'नमक'],
  'salt': ['namak', 'salt', 'नमक'],
  'chawal': ['chawal', 'rice', 'चावल'],
  'rice': ['chawal', 'rice', 'चावल'],
  'doodh': ['doodh', 'milk', 'दूध', 'taaza'],
  'milk': ['doodh', 'milk', 'दूध', 'taaza'],
  'chai': ['chai', 'tea', 'चाय', 'red label', 'brooke bond'],
  'tea': ['chai', 'tea', 'चाय', 'red label', 'brooke bond'],
  'biscuit': ['biscuit', 'biscuits', 'पारले', 'parle', 'बिस्कुट']
};

export const Storefront: React.FC<StorefrontProps> = ({
  products,
  shopSettings,
  cart,
  orders,
  onAddToCart,
  onUpdateQuantity,
  onOpenCart,
  language,
  onToggleLanguage,
  onOpenAdminPin,
  onOpenDeliveryMode,
  onUpdateOrderStatus
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'ALL'>('ALL');
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [visibleCount, setVisibleCount] = useState(30); // Pagination in batches of 30
  const [trackPhone, setTrackPhone] = useState('');
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);

  // Phonetic matching filter
  const queryLower = searchQuery.toLowerCase().trim();
  const searchKeywords = queryLower.split(' ').filter(Boolean);
  const expandedKeywords = new Set<string>();
  searchKeywords.forEach(kw => {
    expandedKeywords.add(kw);
    if (HINGLISH_ALIASES[kw]) {
      HINGLISH_ALIASES[kw].forEach(alias => expandedKeywords.add(alias));
    }
  });

  const filteredProducts = products.filter(p => {
    const textTarget = `${p.nameEn} ${p.nameHi} ${p.category} ${p.barcode}`.toLowerCase();
    const matchesSearch = searchKeywords.length === 0 || Array.from(expandedKeywords).some(kw => textTarget.includes(kw));
    const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
    const matchesDiscount = !onlyDiscounted || p.isDiscounted || (p.mrp > p.sellingPrice);

    return matchesSearch && matchesCategory && matchesDiscount;
  });

  const paginatedProducts = filteredProducts.slice(0, visibleCount);

  // Voice Search via Web Speech API
  const handleVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(language === 'hi' ? 'वेब स्पीच इस ब्राउज़र में समर्थित नहीं है।' : 'Web Speech API is not supported in this browser.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setIsListening(true);
      recognition.onresult = (event: any) => {
        const speechText = event.results[0][0].transcript;
        setSearchQuery(speechText);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartAmount = cart.reduce((sum, item) => sum + Math.round(item.product.sellingPrice * item.quantity * 100) / 100, 0);

  // Filter orders by trackPhone
  const customerOrders = orders.filter(o => o.customerPhone && trackPhone && o.customerPhone.includes(trackPhone.trim()));

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      {!shopSettings.isOpen && (
        <div className="bg-red-600 text-white text-center py-2 px-4 text-xs font-bold shadow-md">
          {language === 'hi'
            ? '⚠️ दुकान अभी बंद है — आपका ऑर्डर अगली सुबह 7:30 बजे के बाद डिलीवर होगा'
            : '⚠️ Shop is closed — Your order will be delivered after 7:30 AM tomorrow'}
        </div>
      )}
      {/* Top Header / Shop Banner */}
      <header className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-700 text-white shadow-lg sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center font-bold text-xl border border-white/20 shadow-inner">
              🏪
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-sm sm:text-base tracking-tight">
                  {language === 'hi' ? shopSettings.shopNameHi : shopSettings.shopNameEn}
                </h1>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${shopSettings.isOpen ? 'bg-emerald-500 text-white animate-pulse' : 'bg-red-500 text-white'}`}>
                  {shopSettings.isOpen 
                    ? (language === 'hi' ? '● खुला है' : '● Open')
                    : (language === 'hi' ? '● बंद है' : '● Closed')}
                </span>
              </div>
              <p className="text-[11px] text-emerald-100 flex items-center gap-1 mt-0.5 opacity-90">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate max-w-[220px] sm:max-w-md">{shopSettings.address}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Delivery Boy Mode Button */}
            <button
              onClick={onOpenDeliveryMode}
              className="px-2.5 py-1.5 bg-blue-700 hover:bg-blue-800 border border-blue-400/50 rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-sm text-blue-100"
              title="Delivery Boy Mode"
            >
              <Truck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">डिलीवरी</span>
            </button>
            {/* My Orders Live Tracker Button */}
            <button
              onClick={() => setIsTrackerOpen(true)}
              className="px-2.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 border border-emerald-500/50 rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-sm text-emerald-100"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{language === 'hi' ? 'मेरे ऑर्डर' : 'My Orders'}</span>
            </button>
            {/* Language Toggle */}
            <button
              onClick={onToggleLanguage}
              className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold transition"
            >
              {language === 'hi' ? 'English' : 'हिंदी'}
            </button>
            {/* Admin Login Button */}
            <button
              onClick={onOpenAdminPin}
              className="px-3 py-1.5 bg-gray-900 hover:bg-black border border-gray-700 rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-sm"
              title="Shopkeeper Admin"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">{language === 'hi' ? 'एडमिन' : 'Admin'}</span>
            </button>
          </div>
        </div>

        {/* 10 km Delivery & Time Badges Bar */}
        <div className="bg-emerald-800/80 px-4 py-1.5 text-xs font-semibold flex flex-wrap items-center justify-center gap-3 border-t border-emerald-600/50">
          <span className="flex items-center gap-1 text-emerald-200">
            <Navigation className="w-3.5 h-3.5 text-emerald-300" />
            {language === 'hi' ? '10 किमी होम डिलीवरी' : '10 km Home Delivery'}
          </span>
          <span className="flex items-center gap-1 text-emerald-200">
            <Clock className="w-3.5 h-3.5 text-emerald-300" />
            {language === 'hi' ? 'न्यूनतम समय: 45–60 मिनट' : 'Min Time: 45-60 Mins'}
          </span>
          <span className="flex items-center gap-1 text-emerald-200">
            🚚 {language === 'hi' ? `₹${shopSettings.freeDeliveryMinAmount || 2500}+ पर फ्री डिलीवरी` : `Free Delivery ₹${shopSettings.freeDeliveryMinAmount || 2500}+`}
          </span>
        </div>

        {/* Special Offers Banner */}
        {shopSettings.specialOfferBanner && (
          <div className="bg-amber-400 text-amber-950 px-4 py-1.5 text-xs font-bold flex items-center justify-center gap-2 shadow-inner">
            <Sparkles className="w-4 h-4 shrink-0 text-amber-800" />
            <span className="truncate text-center">{shopSettings.specialOfferBanner}</span>
          </div>
        )}
      </header>

      {/* Search & Voice Search Bar */}
      <div className="max-w-4xl mx-auto px-4 pt-4 space-y-3">
        <div className="relative flex items-center">
          <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'hi' ? 'आइटम खोजें (जैसे: Aata, Dal, Tel, चीनी)...' : 'Search item (e.g. Atta, Dal, Oil)...'}
            className="w-full bg-white border border-gray-200 rounded-2xl pl-11 pr-12 py-3 text-sm shadow-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          <button
            onClick={handleVoiceSearch}
            className={`absolute right-3 p-2 rounded-xl transition ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'}`}
            title="Voice Search"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>

        {/* Category Pills & Discount Toggle */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setOnlyDiscounted(!onlyDiscounted)}
            className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition ${onlyDiscounted ? 'bg-amber-500 text-white shadow-md' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-100'}`}
          >
            <Percent className="w-3.5 h-3.5" />
            {language === 'hi' ? 'छूट वाले आइटम (Discounts)' : 'Discount Deals'}
          </button>

          {CATEGORIES.map(cat => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 transition ${selectedCategory === cat.value ? 'bg-emerald-600 text-white shadow-md' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-100'}`}
            >
              {language === 'hi' ? cat.labelHi : cat.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <main className="max-w-4xl mx-auto px-4 pt-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-gray-800 text-sm">
            {language === 'hi' ? `उपलब्ध उत्पाद (${filteredProducts.length})` : `Available Items (${filteredProducts.length})`}
          </h2>
          <span className="text-xs text-emerald-700 font-bold">
            {language === 'hi' ? '10 किमी के दायरे में डिलीवरी' : 'Delivery within 10 km radius'}
          </span>
        </div>

        {paginatedProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 shadow-2xs p-8">
            <div className="text-4xl mb-2">🔍</div>
            <h3 className="font-bold text-gray-800 text-base">
              {language === 'hi' ? 'कोई उत्पाद नहीं मिला' : 'No items found'}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              {language === 'hi' ? 'कृपया दूसरा कीवर्ड या श्रेणी चुनें' : 'Try searching for another grocery item or category'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {paginatedProducts.map(product => {
              const cartItem = cart.find(i => i.product.id === product.id);
              const discountPercent = product.mrp > product.sellingPrice 
                ? Math.round(((product.mrp - product.sellingPrice) / product.mrp) * 100) 
                : 0;
              const isLoose = ['kg', 'g', 'liter', 'ml'].includes(product.unit);

              return (
                <div 
                  key={product.id}
                  className={`bg-white rounded-2xl border ${product.inStock && product.stock > 0 ? 'border-gray-200 shadow-xs hover:shadow-md' : 'border-gray-200 bg-gray-50/80 opacity-75'} overflow-hidden flex flex-col justify-between transition group`}
                >
                  <div className="relative aspect-square overflow-hidden bg-gray-100">
                    <img 
                      src={product.image} 
                      alt={product.nameEn}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300" 
                    />
                    {/* Stock status badge */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                      {product.inStock && product.stock > 0 ? (
                        <span className="bg-emerald-600/90 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          {language === 'hi' ? 'उपलब्ध' : 'In Stock'}
                        </span>
                      ) : (
                        <span className="bg-red-600/90 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          {language === 'hi' ? 'स्टॉक खत्म' : 'Out of Stock'}
                        </span>
                      )}
                    </div>

                    {/* Discount badge */}
                    {discountPercent > 0 && (
                      <span className="absolute top-2 right-2 bg-amber-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs">
                        {discountPercent}% OFF
                      </span>
                    )}
                  </div>

                  <div className="p-3 flex flex-col flex-1 justify-between">
                    <div>
                      <h3 className="font-bold text-xs sm:text-sm text-gray-800 line-clamp-2 leading-snug">
                        {language === 'hi' ? product.nameHi : product.nameEn}
                      </h3>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        ₹{product.sellingPrice} / {product.unit}
                      </p>
                    </div>

                    <div className="mt-3">
                      <div className="flex items-baseline gap-1.5 mb-2">
                        <span className="font-extrabold text-sm sm:text-base text-gray-900">
                          ₹{product.sellingPrice}
                        </span>
                        {product.mrp > product.sellingPrice && (
                          <span className="text-xs text-gray-400 line-through">
                            ₹{product.mrp}
                          </span>
                        )}
                      </div>

                      {/* Add to cart / Quantity controls / Weight selector pills for loose items */}
                      {product.inStock && product.stock > 0 ? (
                        isLoose ? (
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-1 overflow-x-auto pb-1">
                              {[
                                { label: '250g', val: 0.25 },
                                { label: '500g', val: 0.5 },
                                { label: '1kg', val: 1 },
                                { label: '2kg', val: 2 }
                              ].map(pill => (
                                <button
                                  key={pill.label}
                                  onClick={() => onAddToCart(product, pill.val)}
                                  className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 rounded-lg text-[10px] font-bold transition shrink-0"
                                >
                                  +{pill.label}
                                </button>
                              ))}
                            </div>
                            {cartItem && (
                              <div className="text-[11px] font-bold text-emerald-700 bg-emerald-50 py-1 px-2 rounded-xl text-center">
                                Cart: {cartItem.quantity} {product.unit}
                              </div>
                            )}
                          </div>
                        ) : (
                          cartItem ? (
                            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl p-1">
                              <button
                                onClick={() => onUpdateQuantity(product.id, -1)}
                                className="w-7 h-7 bg-white rounded-lg shadow-2xs font-bold text-emerald-800 flex items-center justify-center hover:bg-emerald-100 transition"
                              >
                                -
                              </button>
                              <span className="font-bold text-xs text-emerald-900">{cartItem.quantity}</span>
                              <button
                                onClick={() => onUpdateQuantity(product.id, 1)}
                                className="w-7 h-7 bg-emerald-600 rounded-lg shadow-2xs font-bold text-white flex items-center justify-center hover:bg-emerald-700 transition"
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => onAddToCart(product, 1)}
                              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-xl text-xs transition shadow-sm flex items-center justify-center gap-1"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              {language === 'hi' ? 'कार्ट में जोड़ें' : 'Add to Cart'}
                            </button>
                          )
                        )
                      ) : (
                        <button
                          disabled
                          className="w-full bg-gray-200 text-gray-400 font-bold py-2 px-3 rounded-xl text-xs cursor-not-allowed"
                        >
                          {language === 'hi' ? 'स्टॉक नहीं है' : 'Out of Stock'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Load More Pagination Button */}
        {visibleCount < filteredProducts.length && (
          <div className="text-center pt-6">
            <button
              onClick={() => setVisibleCount(v => v + 30)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition shadow-md"
            >
              {language === 'hi' ? 'और अधिक देखें (Load More)' : 'Load More Products'}
            </button>
          </div>
        )}
      </main>

      {/* Floating Cart Bar (Bottom) */}
      {totalCartItems > 0 && (
        <div className="fixed bottom-4 left-4 right-4 max-w-lg mx-auto z-40 animate-bounceOnce">
          <button
            onClick={onOpenCart}
            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-3.5 rounded-2xl shadow-2xl flex items-center justify-between border border-emerald-400/50 hover:from-emerald-700 hover:to-teal-700 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center font-bold text-sm">
                🛒
              </div>
              <div className="text-left">
                <p className="font-bold text-xs text-emerald-100">
                  {language === 'hi' ? `${totalCartItems} आइटम कार्ट में` : `${totalCartItems} items in cart`}
                </p>
                <p className="font-extrabold text-sm sm:text-base">
                  ₹{totalCartAmount}
                </p>
              </div>
            </div>
            <div className="bg-white text-emerald-800 font-bold text-xs px-4 py-2 rounded-xl shadow-md flex items-center gap-1.5">
              <span>{language === 'hi' ? 'ऑर्डर देखें' : 'View Cart'}</span>
              <ShoppingBag className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}

      {/* Customer Live Order Tracker Modal ("मेरे ऑर्डर") */}
      {isTrackerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-base text-gray-900">
                  {language === 'hi' ? 'मेरे ऑर्डर (Live Order Tracker)' : 'My Orders Live Tracker'}
                </h3>
              </div>
              <button onClick={() => setIsTrackerOpen(false)} className="p-1 rounded-full hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {language === 'hi' ? 'अपना मोबाइल नंबर दर्ज करें (Enter Phone)' : 'Enter Your Mobile Number'}
                </label>
                <input
                  type="tel"
                  value={trackPhone}
                  onChange={(e) => setTrackPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm font-bold"
                />
              </div>

              {trackPhone.trim().length >= 4 ? (
                customerOrders.length === 0 ? (
                  <p className="text-center text-gray-400 text-xs py-8">
                    {language === 'hi' ? 'इस नंबर से कोई आर्डर नहीं मिला है।' : 'No orders found for this phone number.'}
                  </p>
                ) : (
                  <div className="space-y-3 pt-2">
                    {customerOrders.map(ord => (
                      <div key={ord.id} className="bg-gray-50 border border-gray-200 p-4 rounded-2xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-emerald-700 text-sm">#{ord.id}</span>
                          <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase ${
                            ord.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                            ord.status === 'out_for_delivery' ? 'bg-purple-100 text-purple-800 animate-pulse' :
                            ord.status === 'packing' ? 'bg-blue-100 text-blue-800' :
                            ord.status === 'accepted' ? 'bg-teal-100 text-teal-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {ord.status.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600">
                          {ord.items.map(i => `${i.nameEn} (${i.quantity} ${i.unit})`).join(', ')}
                        </p>
                        <div className="flex items-center justify-between text-xs font-bold text-gray-900 pt-1 border-t border-gray-200">
                          <span>Final Amount: ₹{ord.finalAmount}</span>
                          <span className="text-[11px] text-emerald-700">⏱️ {ord.deliveryTimeEstimate || '45-60 Mins'}</span>
                        </div>
                        {ord.status === 'pending' && (Date.now() - ord.timestamp <= 300000) && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm('क्या आप इस आर्डर को रद्द करना चाहते हैं?')) {
                                onUpdateOrderStatus?.(ord.id, 'cancelled');
                              }
                            }}
                            className="w-full bg-red-100 hover:bg-red-200 text-red-700 py-1.5 rounded-xl text-xs font-bold transition mt-2"
                          >
                            ऑर्डर रद्द करें (Cancel Order)
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <p className="text-center text-gray-400 text-xs py-6">
                  {language === 'hi' ? 'अपने ऑर्डर ट्रैक करने के लिए ऊपर अपना फोन नंबर टाइप करें।' : 'Type your phone number above to track your orders.'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
