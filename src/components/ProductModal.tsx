import React, { useState, useEffect } from 'react';
import { X, Search, Sparkles, Upload, Package, AlertCircle } from 'lucide-react';
import { Product, ProductCategory, UnitType, Language } from '../types';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Product) => void;
  initialProduct?: Product | null;
  defaultBarcode?: string;
  language: Language;
}

const CATEGORIES: ProductCategory[] = [
  'आटा-दाल-चावल (Atta, Dal, Rice)',
  'तेल-घी-मसाले (Oil, Ghee, Spices)',
  'बिस्किट-नमकीन (Biscuits & Snacks)',
  'चाय-चीनी-डेयरी (Tea, Sugar, Dairy)',
  'साबुन-सफाई (Cleaning & Soap)',
  'कोल्ड ड्रिंक्स (Cold Drinks & Beverages)',
  'खुला सामान (Loose Items)'
];

const UNITS: { value: UnitType; labelEn: string; labelHi: string }[] = [
  { value: 'kg', labelEn: 'Kilogram (kg)', labelHi: 'किलोग्राम (किलो)' },
  { value: 'g', labelEn: 'Gram (g)', labelHi: 'ग्राम (ग्राम)' },
  { value: 'liter', labelEn: 'Liter (L)', labelHi: 'लीटर (लीटर)' },
  { value: 'ml', labelEn: 'Milliliter (ml)', labelHi: 'मिलीलीटर (मिली)' },
  { value: 'packet', labelEn: 'Packet', labelHi: 'पैकेट' },
  { value: 'piece', labelEn: 'Piece (Nug)', labelHi: 'नग (पीस)' },
  { value: 'dozen', labelEn: 'Dozen', labelHi: 'दर्जन' }
];

const PRESET_ICONS = [
  "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400",
  "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=400",
  "https://images.unsplash.com/photo-1518112166657-3a10499b4566?auto=format&fit=crop&q=80&w=400",
  "https://images.unsplash.com/photo-1585998016462-452aef43c988?auto=format&fit=crop&q=80&w=400",
  "https://images.unsplash.com/photo-1581441363689-1f3fef4c09ba?auto=format&fit=crop&q=80&w=400",
  "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&q=80&w=400",
  "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=400",
  "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=400",
  "https://images.unsplash.com/photo-1585837586497-1e864642c208?auto=format&fit=crop&q=80&w=400",
  "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=400"
];

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialProduct,
  defaultBarcode,
  language
}) => {
  const [nameEn, setNameEn] = useState('');
  const [nameHi, setNameHi] = useState('');
  const [category, setCategory] = useState<ProductCategory>('आटा-दाल-चावल (Atta, Dal, Rice)');
  const [barcode, setBarcode] = useState('');
  const [image, setImage] = useState(PRESET_ICONS[0]);
  const [mrp, setMrp] = useState<number>(100);
  const [sellingPrice, setSellingPrice] = useState<number>(90);
  const [wholesaleRate, setWholesaleRate] = useState<number>(80);
  const [stock, setStock] = useState<number>(20);
  const [minStockAlert, setMinStockAlert] = useState<number>(5);
  const [unit, setUnit] = useState<UnitType>('packet');
  const [expiryDate, setExpiryDate] = useState('');
  const [isDiscounted, setIsDiscounted] = useState(true);
  const [fetchingApi, setFetchingApi] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (initialProduct) {
      setNameEn(initialProduct.nameEn);
      setNameHi(initialProduct.nameHi);
      setCategory(initialProduct.category);
      setBarcode(initialProduct.barcode);
      setImage(initialProduct.image);
      setMrp(initialProduct.mrp);
      setSellingPrice(initialProduct.sellingPrice);
      setWholesaleRate(initialProduct.wholesaleRate || Math.round(initialProduct.sellingPrice * 0.85));
      setStock(initialProduct.stock);
      setMinStockAlert(initialProduct.minStockAlert);
      setUnit(initialProduct.unit);
      setExpiryDate(initialProduct.expiryDate || '');
      setIsDiscounted(initialProduct.isDiscounted);
    } else {
      setNameEn('');
      setNameHi('');
      setCategory('आटा-दाल-चावल (Atta, Dal, Rice)');
      setBarcode(defaultBarcode || '');
      setImage(PRESET_ICONS[Math.floor(Math.random() * PRESET_ICONS.length)]);
      setMrp(100);
      setSellingPrice(90);
      setWholesaleRate(80);
      setStock(25);
      setMinStockAlert(5);
      setUnit('packet');
      setExpiryDate('');
      setIsDiscounted(true);
      setApiError('');

      if (defaultBarcode && defaultBarcode.length > 5 && !defaultBarcode.startsWith('LOOSE')) {
        fetchOpenFoodFacts(defaultBarcode);
      }
    }
  }, [isOpen, initialProduct, defaultBarcode]);

  const fetchOpenFoodFacts = async (code: string) => {
    setFetchingApi(true);
    setApiError('');
    try {
      const res = await fetch(`https://world.openfoodfacts.org/api/v0/product/${code}.json`);
      const data = await res.json();
      if (data.status === 1 && data.product) {
        const p = data.product;
        const pName = p.product_name || p.product_name_en || '';
        const pBrand = p.brands || '';
        const fullName = pBrand ? `${pBrand} ${pName}` : pName;
        if (fullName) {
          setNameEn(fullName);
          setNameHi(fullName);
        }
        if (p.image_front_url) {
          setImage(p.image_front_url);
        }
      } else {
        setApiError(language === 'hi' ? 'ओपन फूड फैक्ट्स में बारकोड नहीं मिला। मैन्युअल रूप से विवरण भरें।' : 'Product not found in Open Food Facts. Please enter details manually.');
      }
    } catch {
      setApiError(language === 'hi' ? 'ऑनलाइन उत्पाद जानकारी लाने में विफल।' : 'Could not fetch online product data.');
    } finally {
      setFetchingApi(false);
    }
  };

  // Automatic Client-Side Photo Compression via HTML5 Canvas (max 200x200px, <30KB)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 200;
        const MAX_HEIGHT = 200;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.65); // compressed to under 30KB
          setImage(dataUrl);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const discountPercent = mrp > 0 && sellingPrice < mrp 
    ? Math.round(((mrp - sellingPrice) / mrp) * 100) 
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim()) {
      alert(language === 'hi' ? 'कृपया उत्पाद का नाम दर्ज करें।' : 'Please enter product name.');
      return;
    }

    const product: Product = {
      id: initialProduct ? initialProduct.id : `prod-${Date.now()}`,
      nameEn: nameEn.trim(),
      nameHi: nameHi.trim() || nameEn.trim(),
      category,
      barcode: barcode.trim() || `BAR-${Date.now()}`,
      image: image.trim() || PRESET_ICONS[0],
      mrp: Number(mrp),
      sellingPrice: Number(sellingPrice),
      wholesaleRate: Number(wholesaleRate),
      stock: Number(stock),
      minStockAlert: Number(minStockAlert),
      inStock: Number(stock) > 0,
      unit,
      expiryDate: expiryDate || undefined,
      isDiscounted: discountPercent > 0 || isDiscounted,
      createdAt: initialProduct ? initialProduct.createdAt : Date.now()
    };

    onSave(product);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col my-8 animate-fadeIn">
        <div className="bg-emerald-600 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="w-6 h-6" />
            <h2 className="font-bold text-lg">
              {initialProduct 
                ? (language === 'hi' ? 'उत्पाद संपादित करें (Edit Product)' : 'Edit Product')
                : (language === 'hi' ? 'नया किराना आइटम जोड़ें (Add Product)' : 'Add New Kirana Item')}
            </h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-emerald-700 transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Barcode & API lookup banner */}
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="w-full">
              <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wide mb-1">
                {language === 'hi' ? 'बारकोड / QR कोड (वैकल्पिक)' : 'Barcode / QR Code ID'}
              </label>
              <div className="flex gap-2">
                <input 
                  type="text"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="e.g. 8901030385201"
                  className="w-full bg-white border border-emerald-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
                {!initialProduct && barcode.length > 5 && (
                  <button
                    type="button"
                    onClick={() => fetchOpenFoodFacts(barcode)}
                    disabled={fetchingApi}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {fetchingApi ? '...' : (language === 'hi' ? 'ऑटो-डेटा' : 'Auto Lookup')}
                  </button>
                )}
              </div>
            </div>
          </div>
          {apiError && (
            <div className="text-xs text-amber-700 bg-amber-50 p-3 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          {/* Names */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                {language === 'hi' ? 'उत्पाद का नाम (English) *' : 'Product Name (English) *'}
              </label>
              <input 
                type="text"
                required
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. Aashirvaad Atta 10kg"
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                {language === 'hi' ? 'उत्पाद का नाम (हिंदी)' : 'Product Name (Hindi)'}
              </label>
              <input 
                type="text"
                value={nameHi}
                onChange={(e) => setNameHi(e.target.value)}
                placeholder="उदा. आशीर्वाद आटा 10 किलो"
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Category & Unit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                {language === 'hi' ? 'श्रेणी (Category)' : 'Category'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                {language === 'hi' ? 'माप इकाई (Unit Type)' : 'Unit Type'}
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as UnitType)}
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
              >
                {UNITS.map(u => (
                  <option key={u.value} value={u.value}>
                    {language === 'hi' ? u.labelHi : u.labelEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Pricing Grid */}
          <div className="grid grid-cols-3 gap-3 bg-gray-50 p-4 rounded-2xl border border-gray-200">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {language === 'hi' ? 'MRP (₹) *' : 'MRP (₹) *'}
              </label>
              <input 
                type="number"
                required
                min={1}
                value={mrp}
                onChange={(e) => setMrp(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-800 mb-1">
                {language === 'hi' ? 'विक्रय मूल्य / Selling (₹) *' : 'Selling Price (₹) *'}
              </label>
              <input 
                type="number"
                required
                min={1}
                value={sellingPrice}
                onChange={(e) => setSellingPrice(Number(e.target.value))}
                className="w-full border border-emerald-400 bg-emerald-50 rounded-xl px-3 py-2 text-sm font-bold text-emerald-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-amber-800 mb-1" title="Visible only in admin">
                {language === 'hi' ? 'थोक दर / Wholesale (₹)' : 'Wholesale Rate (₹)'}
              </label>
              <input 
                type="number"
                min={0}
                value={wholesaleRate}
                onChange={(e) => setWholesaleRate(Number(e.target.value))}
                className="w-full border border-amber-300 bg-amber-50 rounded-xl px-3 py-2 text-sm font-medium text-amber-900"
              />
            </div>
          </div>

          {/* Calculated Savings Badge */}
          {discountPercent > 0 && (
            <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl flex items-center justify-between">
              <span>{language === 'hi' ? `बचत: ${discountPercent}% छूट (₹${mrp - sellingPrice} की बचत)` : `Discount: ${discountPercent}% OFF (Save ₹${mrp - sellingPrice})`}</span>
              <span className="bg-emerald-600 text-white px-2 py-0.5 rounded text-[10px]">Active Deal</span>
            </div>
          )}

          {/* Stock & Low Stock Alert */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                {language === 'hi' ? 'वर्तमान स्टॉक (Current Stock)' : 'Current Stock Quantity'}
              </label>
              <input 
                type="number"
                required
                min={0}
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                {language === 'hi' ? 'कम स्टॉक चेतावनी (Min Alert)' : 'Low Stock Threshold'}
              </label>
              <input 
                type="number"
                required
                min={1}
                value={minStockAlert}
                onChange={(e) => setMinStockAlert(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Expiry Date */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              {language === 'hi' ? 'समाप्ति तिथि / Expiry Date (वैकल्पिक)' : 'Expiry Date (Optional)'}
            </label>
            <input 
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Image Upload with Canvas Compression */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              {language === 'hi' ? 'उत्पाद फोटो अपलोड करें (Compressed < 30KB)' : 'Upload Product Photo (Compressed)'}
            </label>
            <div className="flex items-center gap-3 mb-2">
              <img src={image} alt="preview" className="w-14 h-14 object-cover rounded-2xl border border-gray-200 shrink-0" />
              <label className="flex-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition">
                <Upload className="w-4 h-4" />
                <span>{language === 'hi' ? 'गैलरी या कैमरे से चुनें' : 'Choose Photo (Camera/Gallery)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </label>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {PRESET_ICONS.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setImage(url)}
                  className={`w-12 h-12 rounded-xl overflow-hidden shrink-0 border-2 transition ${image === url ? 'border-emerald-600 scale-105' : 'border-transparent opacity-70'}`}
                >
                  <img src={url} alt="preset" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm hover:bg-gray-100 transition"
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-lg shadow-emerald-600/30 transition flex items-center gap-2"
            >
              <Package className="w-4 h-4" />
              {initialProduct 
                ? (language === 'hi' ? 'अपडेट करें' : 'Update Product')
                : (language === 'hi' ? 'उत्पाद जोड़ें' : 'Save Product')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
