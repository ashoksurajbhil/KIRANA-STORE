import React, { useState } from 'react';
import { Search, ShoppingBag, Phone, MapPin, Store, CheckCircle2, AlertTriangle, Sparkles, Percent, ShieldCheck, MessageCircle, Clock, Navigation } from 'lucide-react';
import { Product, ProductCategory, CartItem, ShopSettings, Language } from '../types';

interface StorefrontProps {
  products: Product[];
  shopSettings: ShopSettings;
  cart: CartItem[];
  onAddToCart: (product: Product, customQty?: number) => void;
  onUpdateQuantity: (productId: string, quantityOrDelta: number, isAbsolute?: boolean) => void;
  onOpenCart: () => void;
  language: Language;
  onToggleLanguage: () => void;
  onOpenAdminPin: () => void;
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

export const Storefront: React.FC<StorefrontProps> = ({
  products,
  shopSettings,
  cart,
  onAddToCart,
  onUpdateQuantity,
  onOpenCart,
  language,
  onToggleLanguage,
  onOpenAdminPin
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'ALL'>('ALL');
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);

  const filteredProducts = products.filter(p => {
    const matchesSearch = 
      p.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.nameHi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.barcode.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
    const matchesDiscount = !onlyDiscounted || p.isDiscounted || (p.mrp > p.sellingPrice);

    return matchesSearch && matchesCategory && matchesDiscount;
  });

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartAmount = cart.reduce((sum, item) => sum + Math.round(item.product.sellingPrice * item.quantity * 100) / 100, 0);

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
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
                <span className="truncate max-w-[240px] sm:max-w-md">{shopSettings.address}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* WhatsApp Quick Call */}
            <a
              href={`https://wa.me/91${shopSettings.phone || '9660340934'}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-emerald-800 hover:bg-emerald-900 border border-emerald-500/50 rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-sm text-emerald-100"
              title="Call / WhatsApp"
            >
              <MessageCircle className="w-4 h-4 text-emerald-300" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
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
            🚚 {language === 'hi' ? '₹500+ पर फ्री डिलीवरी' : 'Free Delivery ₹500+'}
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

      {/* Search & Filters Bar */}
      <div className="max-w-4xl mx-auto px-4 pt-4 space-y-3">
        <div className="relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'hi' ? 'आइटम खोजें जैसे आटा, दाल, तेल, चीनी...' : 'Search items like Atta, Dal, Oil, Salt...'}
            className="w-full bg-white border border-gray-200 rounded-2xl pl-11 pr-4 py-3 text-sm shadow-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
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

        {filteredProducts.length === 0 ? (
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
            {filteredProducts.map(product => {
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
    </div>
  );
};
