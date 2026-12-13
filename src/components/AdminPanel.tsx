import React, { useState } from 'react';
import { 
  ShieldCheck, Package, ShoppingCart, Users, Truck, ClipboardList, Settings, 
  Plus, Search, Camera, QrCode, Download, Upload, CheckCircle2, 
  AlertTriangle, Trash2, Edit, Printer, Send, RefreshCw, Lock, ArrowLeft, Smartphone, Check, Radio
} from 'lucide-react';
import { Product, ShopSettings, CustomerOrder, POSBill, UdhaarCustomer, Supplier, AdminTab, Language } from '../types';
import { BarcodeScannerModal } from './BarcodeScannerModal';
import { ProductModal } from './ProductModal';
import { UdhaarPanel } from './UdhaarPanel';
import { SupplierPanel } from './SupplierPanel';
import { UpiQrModal } from './UpiQrModal';
import { ReceiptModal } from './ReceiptModal';
import confetti from 'canvas-confetti';

interface AdminPanelProps {
  products: Product[];
  shopSettings: ShopSettings;
  orders: CustomerOrder[];
  posBills: POSBill[];
  udhaarCustomers: UdhaarCustomer[];
  suppliers: Supplier[];
  isFirebaseActive: boolean;
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onSaveSettings: (settings: ShopSettings) => void;
  onUpdateOrderStatus: (orderId: string, status: CustomerOrder['status']) => void;
  onAcceptOrderAndDeductStock: (orderId: string) => void;
  onSavePOSBill: (bill: POSBill) => void;
  onCancelPOSBill: (billId: string) => void;
  onSaveUdhaarCustomers: (customers: UdhaarCustomer[]) => void;
  onSaveSuppliers: (suppliers: Supplier[]) => void;
  onExportBackup: () => string;
  onImportBackup: (json: string) => boolean;
  onExitAdmin: () => void;
  language: Language;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  products,
  shopSettings,
  orders,
  posBills,
  udhaarCustomers,
  suppliers,
  isFirebaseActive,
  onSaveProduct,
  onDeleteProduct,
  onSaveSettings,
  onUpdateOrderStatus,
  onAcceptOrderAndDeductStock,
  onSavePOSBill,
  onCancelPOSBill,
  onSaveUdhaarCustomers,
  onSaveSuppliers,
  onExportBackup,
  onImportBackup,
  onExitAdmin,
  language
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('inventory');
  const [searchQuery, setSearchQuery] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [scannedBarcode, setScannedBarcode] = useState<string>('');

  // POS State
  const [posCart, setPosCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [posCustomDiscount, setPosCustomDiscount] = useState<number>(0);
  const [posPaymentMethod, setPosPaymentMethod] = useState<'cash' | 'upi' | 'udhaar'>('cash');
  const [selectedUdhaarCustId, setSelectedUdhaarCustId] = useState<string>('');
  const [completedPOSBill, setCompletedPOSBill] = useState<POSBill | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [isPosUpiModalOpen, setIsPosUpiModalOpen] = useState(false);

  // Settings State
  const [settingsForm, setSettingsForm] = useState<ShopSettings>(shopSettings);
  const [currentPinInput, setCurrentPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');

  // Stats
  const totalItemsCount = products.length;
  const inStockCount = products.filter(p => p.inStock && p.stock > 0).length;
  const outOfStockCount = products.filter(p => !p.inStock || p.stock === 0).length;
  const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= p.minStockAlert).length;
  const totalStockValue = products.reduce((sum, p) => sum + (p.sellingPrice * p.stock), 0);

  // Today's Sales & Galla Tally calculations
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayStartTime = todayStart.getTime();

  const todayBills = posBills.filter(b => !b.isCancelled && b.timestamp >= todayStartTime);
  const todayOrders = orders.filter(o => o.status === 'completed' && o.timestamp >= todayStartTime);

  const todayCashSales = todayBills.filter(b => b.paymentMethod === 'cash').reduce((s, b) => s + b.finalAmount, 0);
  const todayUpiSales = todayBills.filter(b => b.paymentMethod === 'upi').reduce((s, b) => s + b.finalAmount, 0) +
                        todayOrders.filter(o => o.paymentChoice === 'upi').reduce((s, o) => s + o.finalAmount, 0);
  const todayUdhaarSales = todayBills.filter(b => b.paymentMethod === 'udhaar').reduce((s, b) => s + b.finalAmount, 0);
  const todayTotalSales = todayBills.reduce((s, b) => s + b.finalAmount, 0) + todayOrders.reduce((s, o) => s + o.finalAmount, 0);

  // Udhaar repayments collected today across all customers ledger
  const todayUdhaarRepayments = udhaarCustomers.reduce((sum, c) => {
    const reps = c.ledger.filter(l => l.type === 'payment' && l.date >= todayStartTime);
    return sum + reps.reduce((s, r) => s + r.amount, 0);
  }, 0);

  const netCashInGalla = todayCashSales + todayUdhaarRepayments;

  const handleScanSuccess = (code: string) => {
    setIsScannerOpen(false);
    const found = products.find(p => p.barcode === code);
    if (found) {
      if (activeTab === 'pos') {
        handleAddToPOS(found);
      } else {
        setEditingProduct(found);
        setIsProductModalOpen(true);
      }
    } else {
      setEditingProduct(null);
      setScannedBarcode(code);
      setIsProductModalOpen(true);
    }
  };

  const handleAddToPOS = (product: Product, customQty?: number) => {
    if (product.stock <= 0) {
      alert(language === 'hi' ? 'यह आइटम स्टॉक में नहीं है!' : 'This item is out of stock!');
      return;
    }
    const addQty = customQty !== undefined ? customQty : 1;

    setPosCart(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) {
        const newQty = customQty !== undefined ? customQty : Math.round((existing.quantity + 1) * 100) / 100;
        return prev.map(i => i.product.id === product.id ? { ...i, quantity: newQty } : i);
      }
      return [...prev, { product, quantity: addQty }];
    });
  };

  const handleUpdatePosQuantity = (productId: string, quantityOrDelta: number, isAbsolute = false) => {
    setPosCart(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const newQty = isAbsolute ? quantityOrDelta : Math.round((item.quantity + quantityOrDelta) * 100) / 100;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean) as any;
    });
  };

  const processPOSCheckout = (method?: 'cash' | 'upi' | 'udhaar') => {
    if (posCart.length === 0) return;
    const payment = method || posPaymentMethod;

    if (payment === 'udhaar' && !selectedUdhaarCustId) {
      alert(language === 'hi' ? 'कृपया उधार खाते के लिए ग्राहक चुनें।' : 'Please select a customer for Udhaar credit.');
      return;
    }

    // Check stock availability
    for (const item of posCart) {
      const prod = products.find(p => p.id === item.product.id);
      if (!prod || prod.stock < item.quantity) {
        alert(language === 'hi' ? `पर्याप्त स्टॉक नहीं है: ${prod?.nameHi || item.product.nameEn}` : `Insufficient stock for ${item.product.nameEn}`);
        return;
      }
    }

    const totalMrp = posCart.reduce((sum, i) => sum + Math.round(i.product.mrp * i.quantity * 100) / 100, 0);
    const subtotal = posCart.reduce((sum, i) => sum + Math.round(i.product.sellingPrice * i.quantity * 100) / 100, 0);
    const finalAmount = Math.max(0, Math.round((subtotal - posCustomDiscount) * 100) / 100);

    let customerName = undefined;
    if (payment === 'udhaar' && selectedUdhaarCustId) {
      const cust = udhaarCustomers.find(c => c.id === selectedUdhaarCustId);
      if (cust) {
        customerName = cust.name;
        const newLedgerEntry = {
          id: `l-${Date.now()}`,
          date: Date.now(),
          type: 'credit' as const,
          amount: finalAmount,
          note: `POS Counter Bill #${Math.floor(1000 + Math.random() * 9000)}`
        };
        const updatedCust = {
          ...cust,
          balance: cust.balance + finalAmount,
          ledger: [newLedgerEntry, ...cust.ledger]
        };
        onSaveUdhaarCustomers(udhaarCustomers.map(c => c.id === cust.id ? updatedCust : c));
      }
    }

    const bill: POSBill = {
      id: `POS-${Math.floor(1000 + Math.random() * 9000)}`,
      items: posCart.map(i => ({
        productId: i.product.id,
        nameEn: i.product.nameEn,
        quantity: i.quantity,
        price: i.product.sellingPrice,
        unit: i.product.unit
      })),
      totalMrp,
      discount: Math.round(((totalMrp - subtotal) + posCustomDiscount) * 100) / 100,
      finalAmount,
      paymentMethod: payment,
      customerId: selectedUdhaarCustId || undefined,
      customerName,
      timestamp: Date.now()
    };

    // Deduct stock accurately
    posCart.forEach(i => {
      const prod = products.find(p => p.id === i.product.id);
      if (prod) {
        const updatedStock = Math.max(0, Number((prod.stock - i.quantity).toFixed(2)));
        onSaveProduct({
          ...prod,
          stock: updatedStock,
          inStock: updatedStock > 0
        });
      }
    });

    onSavePOSBill(bill);
    setCompletedPOSBill(bill);
    setIsReceiptModalOpen(true);
    setPosCart([]);
    setPosCustomDiscount(0);
    setSelectedUdhaarCustId('');
    try {
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    } catch {}
  };

  const handlePOSCheckoutClick = () => {
    if (posCart.length === 0) return;
    if (posPaymentMethod === 'upi') {
      setIsPosUpiModalOpen(true);
    } else {
      processPOSCheckout();
    }
  };

  const handleSaveSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPinInput.trim()) {
      if (currentPinInput !== shopSettings.adminPin) {
        alert(language === 'hi' ? 'वर्तमान पिन गलत है!' : 'Current Admin PIN is incorrect!');
        return;
      }
      settingsForm.adminPin = newPinInput.trim();
    }
    onSaveSettings(settingsForm);
    alert(language === 'hi' ? 'सेटिंग्स सफलतापूर्वक सहेज ली गईं।' : 'Shop settings updated successfully.');
    setCurrentPinInput('');
    setNewPinInput('');
  };

  const handleDownloadBackupJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(onExportBackup());
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `ashok_kirana_galla_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const filteredInventory = products.filter(p =>
    p.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.nameHi.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.barcode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPOSPayable = Math.max(0, Math.round((posCart.reduce((sum, i) => sum + (i.product.sellingPrice * i.quantity), 0) - posCustomDiscount) * 100) / 100);

  return (
    <div className="min-h-screen bg-gray-100 pb-20">
      {/* Top Admin Header with Live Cloud Sync Pill */}
      <header className="bg-gradient-to-r from-gray-900 to-gray-800 text-white shadow-lg sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onExitAdmin}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition flex items-center gap-1.5 text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{language === 'hi' ? 'स्टोरफ्रंट देखें' : 'Storefront'}</span>
            </button>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              <h1 className="font-bold text-base sm:text-lg">
                {language === 'hi' ? 'अशोक किराना - एडमिन पैनल' : 'Ashok Kirana Admin Panel'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Live Cloud Sync Pill */}
            <div className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 border ${isFirebaseActive ? 'bg-emerald-950/80 text-emerald-300 border-emerald-600' : 'bg-amber-950/80 text-amber-300 border-amber-600'}`}>
              <Radio className={`w-3 h-3 ${isFirebaseActive ? 'text-emerald-400 animate-pulse' : 'text-amber-400'}`} />
              <span>{isFirebaseActive ? '🟢 Live Cloud Synced' : '🟡 Offline Mode'}</span>
            </div>

            <button
              onClick={() => setIsScannerOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition"
            >
              <Camera className="w-4 h-4" />
              <span>{language === 'hi' ? 'स्कैन' : 'Scan'}</span>
            </button>
          </div>
        </div>

        {/* Dashboard Summary Strip */}
        <div className="bg-gray-800/90 border-t border-gray-700 px-4 py-2 text-xs">
          <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
            <div className="bg-gray-700/50 p-2 rounded-xl">
              <span className="text-gray-400 block">{language === 'hi' ? 'कुल आइटम' : 'Total Items'}</span>
              <span className="font-bold text-sm text-white">{totalItemsCount}</span>
            </div>
            <div className="bg-emerald-950/50 p-2 rounded-xl border border-emerald-800/50">
              <span className="text-emerald-400 block">{language === 'hi' ? 'स्टॉक में' : 'In Stock'}</span>
              <span className="font-bold text-sm text-emerald-300">{inStockCount}</span>
            </div>
            <div className="bg-red-950/50 p-2 rounded-xl border border-red-800/50">
              <span className="text-red-400 block">{language === 'hi' ? 'स्टॉक खत्म' : 'Out of Stock'}</span>
              <span className="font-bold text-sm text-red-300">{outOfStockCount}</span>
            </div>
            <div className="bg-amber-950/50 p-2 rounded-xl border border-amber-800/50">
              <span className="text-amber-400 block">{language === 'hi' ? 'कम स्टॉक' : 'Low Stock'}</span>
              <span className="font-bold text-sm text-amber-300">{lowStockCount}</span>
            </div>
            <div className="bg-blue-950/50 p-2 rounded-xl border border-blue-800/50 col-span-2 sm:col-span-1">
              <span className="text-blue-400 block">{language === 'hi' ? 'स्टॉक मूल्य' : 'Stock Value'}</span>
              <span className="font-bold text-sm text-blue-300">₹{totalStockValue.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 sticky top-[108px] z-20 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 flex gap-2 overflow-x-auto py-2">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 shrink-0 transition ${activeTab === 'inventory' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <Package className="w-4 h-4" />
            {language === 'hi' ? 'इन्वेंट्री' : 'Inventory'}
          </button>
          <button
            onClick={() => setActiveTab('pos')}
            className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 shrink-0 transition ${activeTab === 'pos' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <ShoppingCart className="w-4 h-4" />
            {language === 'hi' ? 'काउंटर बिलिंग (POS)' : 'POS Billing'}
          </button>
          <button
            onClick={() => setActiveTab('udhaar')}
            className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 shrink-0 transition ${activeTab === 'udhaar' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <Users className="w-4 h-4" />
            {language === 'hi' ? 'उधार खाता बुक' : 'Udhaar Ledger'}
          </button>
          <button
            onClick={() => setActiveTab('suppliers')}
            className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 shrink-0 transition ${activeTab === 'suppliers' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <Truck className="w-4 h-4" />
            {language === 'hi' ? 'सप्लायर हिसाब' : 'Suppliers'}
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 shrink-0 transition ${activeTab === 'orders' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <ClipboardList className="w-4 h-4" />
            {language === 'hi' ? `नए ऑर्डर (${orders.filter(o => o.status === 'pending').length})` : `Orders (${orders.filter(o => o.status === 'pending').length})`}
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 shrink-0 transition ${activeTab === 'settings' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <Settings className="w-4 h-4" />
            {language === 'hi' ? 'सेटिंग्स' : 'Settings'}
          </button>
        </div>
      </div>

      {/* Main Tab Content */}
      <div className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {/* Today's Sales & Evening Galla Tally Dashboard Banner */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-5 rounded-3xl shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-emerald-700 pb-3">
            <div>
              <h3 className="font-extrabold text-base sm:text-lg">
                {language === 'hi' ? '📊 आज का कैश / UPI / उधार गल्ला हिसाब' : "Today's Sales & Evening Galla Tally"}
              </h3>
              <p className="text-xs text-emerald-200 mt-0.5">
                {language === 'hi' ? 'दैनिक बिक्री और काउंटर गल्ला मिलान' : 'Real-time daily sales and cash reconciliation'}
              </p>
            </div>
            <button
              onClick={handleDownloadBackupJson}
              className="bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold px-4 py-2 rounded-xl text-xs shadow-md transition flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>{language === 'hi' ? 'दैनिक बैकअप (JSON)' : 'Daily Backup (JSON)'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-center">
            <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20">
              <span className="text-emerald-200 text-[11px] block">{language === 'hi' ? 'कुल बिक्री (Sales)' : 'Total Sales'}</span>
              <span className="font-black text-lg text-white">₹{todayTotalSales.toLocaleString()}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20">
              <span className="text-emerald-200 text-[11px] block">{language === 'hi' ? 'नकद (Cash)' : 'Cash Received'}</span>
              <span className="font-black text-lg text-emerald-300">₹{todayCashSales.toLocaleString()}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20">
              <span className="text-emerald-200 text-[11px] block">{language === 'hi' ? 'UPI (YBL)' : 'UPI Received'}</span>
              <span className="font-black text-lg text-purple-300">₹{todayUpiSales.toLocaleString()}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20">
              <span className="text-emerald-200 text-[11px] block">{language === 'hi' ? 'नया उधार (Credit)' : 'New Udhaar'}</span>
              <span className="font-black text-lg text-amber-300">₹{todayUdhaarSales.toLocaleString()}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20">
              <span className="text-emerald-200 text-[11px] block">{language === 'hi' ? 'उधार जमा (Repaid)' : 'Repayments'}</span>
              <span className="font-black text-lg text-blue-300">₹{todayUdhaarRepayments.toLocaleString()}</span>
            </div>
            <div className="bg-emerald-950/60 p-3 rounded-2xl border border-emerald-400/50">
              <span className="text-emerald-300 text-[11px] block font-bold">{language === 'hi' ? 'गल्ले में नकदी (Net Cash)' : 'Net Cash in Galla'}</span>
              <span className="font-black text-lg text-emerald-400">₹{netCashInGalla.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* 1. INVENTORY TAB */}
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl shadow-sm border border-gray-200">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === 'hi' ? 'आइटम या बारकोड खोजें...' : 'Search item or barcode...'}
                  className="w-full border border-gray-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <button
                onClick={() => {
                  setEditingProduct(null);
                  setScannedBarcode('');
                  setIsProductModalOpen(true);
                }}
                className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-md flex items-center justify-center gap-2 transition"
              >
                <Plus className="w-4 h-4" />
                {language === 'hi' ? 'नया आइटम जोड़ें' : 'Add New Item'}
              </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-600 uppercase tracking-wider">
                      <th className="p-3">Item</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">MRP / Selling</th>
                      <th className="p-3">Wholesale</th>
                      <th className="p-3">Stock</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {filteredInventory.map(product => {
                      const isNearExpiry = product.expiryDate && 
                        (new Date(product.expiryDate).getTime() - Date.now() < 86400000 * 15);

                      return (
                        <tr key={product.id} className="hover:bg-gray-50/80 transition">
                          <td className="p-3 flex items-center gap-3">
                            <img src={product.image} alt="" className="w-10 h-10 object-cover rounded-xl shrink-0" />
                            <div>
                              <p className="font-bold text-gray-900">
                                {language === 'hi' ? product.nameHi : product.nameEn}
                              </p>
                              <p className="text-xs text-gray-400 font-mono">Barcode: {product.barcode}</p>
                              {isNearExpiry && (
                                <span className="inline-block bg-red-100 text-red-700 text-[10px] font-bold px-1.5 py-0.5 rounded mt-0.5">
                                  ⚠️ Expiry: {product.expiryDate}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3 text-xs text-gray-600">{product.category}</td>
                          <td className="p-3">
                            <span className="font-bold text-emerald-700">₹{product.sellingPrice}</span>
                            <span className="text-xs text-gray-400 line-through ml-1.5">₹{product.mrp}</span>
                          </td>
                          <td className="p-3 text-xs font-semibold text-amber-800">
                            ₹{product.wholesaleRate || '-'}
                          </td>
                          <td className="p-3">
                            <span className={`font-bold ${product.stock <= product.minStockAlert ? 'text-amber-600' : 'text-gray-800'}`}>
                              {product.stock} {product.unit}
                            </span>
                            {product.stock <= product.minStockAlert && (
                              <span className="block text-[10px] text-amber-600 font-bold">Low Stock!</span>
                            )}
                          </td>
                          <td className="p-3">
                            <button
                              onClick={() => onSaveProduct({ ...product, inStock: !product.inStock, stock: !product.inStock && product.stock === 0 ? 10 : product.stock })}
                              className={`px-3 py-1 rounded-full text-xs font-bold transition ${product.inStock && product.stock > 0 ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' : 'bg-red-100 text-red-800 hover:bg-red-200'}`}
                            >
                              {product.inStock && product.stock > 0 ? (language === 'hi' ? 'स्टॉक में' : 'In Stock') : (language === 'hi' ? 'स्टॉक खत्म' : 'Out of Stock')}
                            </button>
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => {
                                  setEditingProduct(product);
                                  setIsProductModalOpen(true);
                                }}
                                className="p-1.5 hover:bg-gray-100 text-blue-600 rounded-lg transition"
                                title="Edit"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(language === 'hi' ? 'क्या आप इस आइटम को हटाना चाहते हैं?' : 'Delete this item?')) {
                                    onDeleteProduct(product.id);
                                  }
                                }}
                                className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg transition"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 2. POS QUICK BILLING TAB */}
        {activeTab === 'pos' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 flex items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={language === 'hi' ? 'काउंटर बिलिंग के लिए आइटम खोजें...' : 'Search items for POS billing...'}
                    className="w-full border border-gray-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <button
                  onClick={() => setIsScannerOpen(true)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition shadow-sm"
                >
                  <Camera className="w-4 h-4" />
                  <span>{language === 'hi' ? 'स्कैन' : 'Scan'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {products.filter(p => p.inStock && p.stock > 0).map(product => (
                  <button
                    key={product.id}
                    onClick={() => handleAddToPOS(product)}
                    className="bg-white border border-gray-200 hover:border-emerald-500 rounded-2xl p-3 text-left shadow-xs hover:shadow-md transition flex flex-col justify-between group"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <img src={product.image} alt="" className="w-10 h-10 object-cover rounded-xl shrink-0" />
                      <div>
                        <h4 className="font-bold text-xs text-gray-800 line-clamp-1 group-hover:text-emerald-700">
                          {language === 'hi' ? product.nameHi : product.nameEn}
                        </h4>
                        <span className="text-[11px] text-emerald-700 font-bold">₹{product.sellingPrice} / {product.unit}</span>
                      </div>
                    </div>
                    <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded font-bold w-fit">
                      + Tap to Bill
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right: POS Checkout Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 flex flex-col justify-between h-fit space-y-4">
              <div>
                <h3 className="font-bold text-base text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-emerald-600" />
                  <span>{language === 'hi' ? 'काउंटर बिल (POS Bill)' : 'Quick POS Bill'}</span>
                </h3>

                <div className="divide-y divide-gray-100 max-h-64 overflow-y-auto my-3 space-y-2">
                  {posCart.length === 0 ? (
                    <p className="text-center text-gray-400 text-xs py-8">
                      {language === 'hi' ? 'बिल में आइटम जोड़ने के लिए ऊपर टैप करें' : 'Tap items or scan barcode to add to bill'}
                    </p>
                  ) : (
                    posCart.map(item => {
                      const isLoose = ['kg', 'g', 'liter', 'ml'].includes(item.product.unit);
                      const lineAmt = Math.round(item.product.sellingPrice * item.quantity * 100) / 100;

                      return (
                        <div key={item.product.id} className="py-2 flex flex-col gap-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-gray-800 truncate max-w-[150px]">
                              {language === 'hi' ? item.product.nameHi : item.product.nameEn}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="font-black text-gray-900">₹{lineAmt}</span>
                              <button
                                onClick={() => setPosCart(prev => prev.filter(i => i.product.id !== item.product.id))}
                                className="text-red-500 hover:bg-red-50 p-1 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {isLoose ? (
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-gray-400">Weight:</span>
                              {[
                                { label: '250g', val: 0.25 },
                                { label: '500g', val: 0.5 },
                                { label: '1kg', val: 1 },
                                { label: '2kg', val: 2 }
                              ].map(p => (
                                <button
                                  key={p.label}
                                  type="button"
                                  onClick={() => handleUpdatePosQuantity(item.product.id, p.val, true)}
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.quantity === p.val ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                                >
                                  {p.label}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleUpdatePosQuantity(item.product.id, -1)}
                                className="w-6 h-6 bg-gray-100 rounded font-bold text-gray-700"
                              >
                                -
                              </button>
                              <span className="font-bold">{item.quantity}</span>
                              <button
                                onClick={() => handleUpdatePosQuantity(item.product.id, 1)}
                                className="w-6 h-6 bg-emerald-600 rounded font-bold text-white"
                              >
                                +
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {posCart.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between text-xs font-semibold text-gray-600">
                    <span>{language === 'hi' ? 'कस्टम छूट (Extra Discount):' : 'Custom Bill Discount:'}</span>
                    <input
                      type="number"
                      min={0}
                      value={posCustomDiscount}
                      onChange={(e) => setPosCustomDiscount(Number(e.target.value))}
                      className="w-20 border border-gray-300 rounded-lg px-2 py-1 text-right text-xs font-bold"
                    />
                  </div>

                  <div className="flex items-center justify-between text-base font-extrabold text-gray-900">
                    <span>{language === 'hi' ? 'कुल देय (Total Payable):' : 'Final Amount:'}</span>
                    <span className="text-emerald-600">₹{totalPOSPayable}</span>
                  </div>

                  {/* Payment Method */}
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPosPaymentMethod('cash')}
                      className={`py-1.5 rounded-lg text-xs font-bold transition ${posPaymentMethod === 'cash' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                    >
                      Cash (नकद)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPosPaymentMethod('upi')}
                      className={`py-1.5 rounded-lg text-xs font-bold transition ${posPaymentMethod === 'upi' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                    >
                      UPI (क्यूआर)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPosPaymentMethod('udhaar')}
                      className={`py-1.5 rounded-lg text-xs font-bold transition ${posPaymentMethod === 'udhaar' ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                    >
                      Udhaar (उधार)
                    </button>
                  </div>

                  {posPaymentMethod === 'udhaar' && (
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">उधार खाता ग्राहक चुनें *</label>
                      <select
                        value={selectedUdhaarCustId}
                        onChange={(e) => setSelectedUdhaarCustId(e.target.value)}
                        className="w-full border border-amber-300 bg-amber-50 rounded-xl px-3 py-2 text-xs font-bold"
                      >
                        <option value="">-- ग्राहक चुनें (Select Customer) --</option>
                        {udhaarCustomers.map(c => (
                          <option key={c.id} value={c.id}>{c.name} ({c.phone}) - Bal: ₹{c.balance}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <button
                    onClick={handlePOSCheckoutClick}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {posPaymentMethod === 'upi' 
                      ? (language === 'hi' ? 'UPI QR कोड दिखाएं और बिल बनाएं' : 'Show UPI QR & Bill')
                      : (language === 'hi' ? 'बिल पूरा करें और प्रिंट करें' : 'Complete & Print Bill')}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. UDHAAR / CUSTOMER CREDIT LEDGER TAB */}
        {activeTab === 'udhaar' && (
          <UdhaarPanel
            customers={udhaarCustomers}
            onSaveCustomers={onSaveUdhaarCustomers}
            language={language}
          />
        )}

        {/* 4. SUPPLIER PURCHASE LOG TAB */}
        {activeTab === 'suppliers' && (
          <SupplierPanel
            suppliers={suppliers}
            onSaveSuppliers={onSaveSuppliers}
            language={language}
          />
        )}

        {/* 5. CUSTOMER ORDERS & UPI VERIFICATION TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <h2 className="font-bold text-gray-800 text-base">
              {language === 'hi' ? 'नए ऑर्डर और UPI भुगतान सत्यापन' : 'Incoming Orders & UPI Verification'}
            </h2>

            {orders.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl text-center border border-gray-200 text-gray-400">
                <ClipboardList className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p className="font-medium text-gray-600">
                  {language === 'hi' ? 'अभी तक कोई ऑर्डर नहीं मिला है' : 'No customer orders received yet'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map(order => (
                  <div key={order.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-emerald-700 text-sm">#{order.id}</span>
                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase ${
                          order.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                          order.status === 'out_for_delivery' ? 'bg-purple-100 text-purple-800' :
                          order.status === 'packing' ? 'bg-blue-100 text-blue-800' :
                          order.status === 'accepted' ? 'bg-teal-100 text-teal-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {order.status.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] bg-purple-100 text-purple-800 font-bold px-2 py-0.5 rounded">
                          {order.paymentChoice === 'upi' ? `💳 UPI Paid ${order.utrNumber ? `(UTR: ${order.utrNumber})` : ''}` : '💵 COD'}
                        </span>
                        <span className="text-xs text-gray-400">
                          {new Date(order.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className="font-bold text-gray-900 text-sm">
                        {order.customerName} ({order.customerPhone})
                      </p>
                      <p className="text-xs text-gray-600">
                        📍 {order.address || 'Store Pickup'} ({order.deliveryType}) {order.distanceKm ? `• ~${order.distanceKm} km` : ''}
                      </p>
                      <div className="text-xs text-gray-500 pt-1">
                        {order.items.map(i => `${i.nameEn} (${i.quantity} ${i.unit})`).join(', ')}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100">
                      <div className="text-right">
                        <span className="text-xs text-gray-400 block">Total</span>
                        <span className="font-extrabold text-base text-gray-900">₹{order.finalAmount}</span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {order.status === 'pending' && (
                          <button
                            onClick={() => onAcceptOrderAndDeductStock(order.id)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-sm"
                          >
                            {language === 'hi' ? 'स्वीकार करें & स्टॉक काटें' : 'Accept & Deduct'}
                          </button>
                        )}
                        {order.status === 'accepted' && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'packing')}
                            className="bg-teal-600 hover:bg-teal-700 text-white px-3 py-2 rounded-xl text-xs font-bold transition"
                          >
                            📦 Packing
                          </button>
                        )}
                        {order.status === 'packing' && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'out_for_delivery')}
                            className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-xl text-xs font-bold transition"
                          >
                            🛵 Out for Delivery
                          </button>
                        )}
                        {order.status !== 'completed' ? (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'completed')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-sm"
                          >
                            {language === 'hi' ? 'डिलीवर करें' : 'Mark Delivered'}
                          </button>
                        ) : (
                          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl">
                            ✓ Delivered
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 6. SETTINGS & BACKUP TAB */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 max-w-2xl mx-auto space-y-6">
            <h2 className="font-bold text-lg text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
              <Settings className="w-5 h-5 text-emerald-600" />
              <span>{language === 'hi' ? 'दुकान सेटिंग्स व बैकअप' : 'Shop Settings & Data Backup'}</span>
            </h2>

            <form onSubmit={handleSaveSettingsSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {language === 'hi' ? 'दुकान का नाम (English)' : 'Shop Name (English)'}
                  </label>
                  <input
                    type="text"
                    value={settingsForm.shopNameEn}
                    onChange={(e) => setSettingsForm({ ...settingsForm, shopNameEn: e.target.value })}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {language === 'hi' ? 'दुकान का नाम (हिंदी)' : 'Shop Name (Hindi)'}
                  </label>
                  <input
                    type="text"
                    value={settingsForm.shopNameHi}
                    onChange={(e) => setSettingsForm({ ...settingsForm, shopNameHi: e.target.value })}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {language === 'hi' ? 'दुकानदार का नाम' : 'Owner Name'}
                  </label>
                  <input
                    type="text"
                    value={settingsForm.ownerName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, ownerName: e.target.value })}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {language === 'hi' ? 'व्हाट्सएप नंबर' : 'WhatsApp Number'}
                  </label>
                  <input
                    type="text"
                    value={settingsForm.whatsappNumber}
                    onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {language === 'hi' ? 'UPI आईडी' : 'UPI ID'}
                  </label>
                  <input
                    type="text"
                    value={settingsForm.upiId}
                    onChange={(e) => setSettingsForm({ ...settingsForm, upiId: e.target.value })}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {language === 'hi' ? 'UPI व्यापारी नाम' : 'UPI Merchant Name'}
                  </label>
                  <input
                    type="text"
                    value={settingsForm.upiName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, upiName: e.target.value })}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Coordinates */}
              <div className="grid grid-cols-2 gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Latitude (Lat)</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={settingsForm.lat}
                    onChange={(e) => setSettingsForm({ ...settingsForm, lat: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-2 py-1 text-xs font-mono bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Longitude (Lng)</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={settingsForm.lng}
                    onChange={(e) => setSettingsForm({ ...settingsForm, lng: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-2 py-1 text-xs font-mono bg-white"
                  />
                </div>
              </div>

              {/* Cart Offer & Free Delivery Rules */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 mb-1">Offer Min (₹)</label>
                  <input
                    type="number"
                    value={settingsForm.cartOfferMinAmount}
                    onChange={(e) => setSettingsForm({ ...settingsForm, cartOfferMinAmount: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-2 py-1 text-xs font-bold bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-emerald-800 mb-1">Offer Disc (₹)</label>
                  <input
                    type="number"
                    value={settingsForm.cartOfferDiscountAmount}
                    onChange={(e) => setSettingsForm({ ...settingsForm, cartOfferDiscountAmount: Number(e.target.value) })}
                    className="w-full border border-emerald-300 rounded-lg px-2 py-1 text-xs font-bold bg-white text-emerald-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-blue-800 mb-1">Free Del. Min (₹)</label>
                  <input
                    type="number"
                    value={settingsForm.freeDeliveryMinAmount}
                    onChange={(e) => setSettingsForm({ ...settingsForm, freeDeliveryMinAmount: Number(e.target.value) })}
                    className="w-full border border-blue-300 rounded-lg px-2 py-1 text-xs font-bold bg-white text-blue-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-amber-800 mb-1">Std Del. Fee (₹)</label>
                  <input
                    type="number"
                    value={settingsForm.standardDeliveryFee}
                    onChange={(e) => setSettingsForm({ ...settingsForm, standardDeliveryFee: Number(e.target.value) })}
                    className="w-full border border-amber-300 rounded-lg px-2 py-1 text-xs font-bold bg-white text-amber-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-purple-800 mb-1">Min Order (₹)</label>
                  <input
                    type="number"
                    value={settingsForm.minHomeDeliveryOrderAmount}
                    onChange={(e) => setSettingsForm({ ...settingsForm, minHomeDeliveryOrderAmount: Number(e.target.value) })}
                    className="w-full border border-purple-300 rounded-lg px-2 py-1 text-xs font-bold bg-white text-purple-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {language === 'hi' ? 'दुकान का पूरा पता' : 'Shop Address'}
                </label>
                <textarea
                  rows={2}
                  value={settingsForm.address}
                  onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {language === 'hi' ? 'विशेष ऑफर बैनर टेक्स्ट' : 'Special Offer Banner Text'}
                </label>
                <input
                  type="text"
                  value={settingsForm.specialOfferBanner}
                  onChange={(e) => setSettingsForm({ ...settingsForm, specialOfferBanner: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {/* Admin PIN change */}
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl space-y-3">
                <h3 className="font-bold text-xs text-amber-900 uppercase">
                  {language === 'hi' ? 'एडमिन सुरक्षा पिन बदलें' : 'Change Admin Security PIN'}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">Current PIN</label>
                    <input
                      type="password"
                      maxLength={4}
                      value={currentPinInput}
                      onChange={(e) => setCurrentPinInput(e.target.value)}
                      placeholder="1234"
                      className="w-full bg-white border border-gray-300 rounded-lg px-2 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">New PIN</label>
                    <input
                      type="password"
                      maxLength={4}
                      value={newPinInput}
                      onChange={(e) => setNewPinInput(e.target.value)}
                      placeholder="New PIN"
                      className="w-full bg-white border border-gray-300 rounded-lg px-2 py-1.5 text-sm"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl shadow-md transition text-sm"
              >
                {language === 'hi' ? 'सेटिंग्स सहेजें' : 'Save Shop Settings'}
              </button>
            </form>

            {/* JSON Backup & Restore */}
            <div className="border-t border-gray-200 pt-6 space-y-3">
              <h3 className="font-bold text-sm text-gray-900">
                {language === 'hi' ? 'डेटा बैकअप और रिस्टोर (JSON)' : 'Data Backup & JSON Restore'}
              </h3>
              <p className="text-xs text-gray-500">
                {language === 'hi' ? 'सुरक्षा के लिए अपनी दुकान का पूरा डेटा JSON फाइल में डाउनलोड करें।' : 'Export all store inventory, orders, udhaar, and suppliers to a JSON file for backup.'}
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleDownloadBackupJson}
                  className="bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition"
                >
                  <Download className="w-4 h-4" />
                  {language === 'hi' ? 'बैकअप डाउनलोड करें' : 'Export JSON Backup'}
                </button>
                <label className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition">
                  <Upload className="w-4 h-4" />
                  <span>{language === 'hi' ? 'बैकअप रिस्टोर करें' : 'Import JSON Backup'}</span>
                  <input
                    type="file"
                    accept=".json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        const content = event.target?.result as string;
                        if (content && onImportBackup(content)) {
                          alert(language === 'hi' ? 'बैकअप सफलतापूर्वक रिस्टोर हो गया!' : 'Backup restored successfully!');
                        } else {
                          alert(language === 'hi' ? 'अमान्य बैकअप फाइल।' : 'Invalid backup file.');
                        }
                      };
                      reader.readAsText(file);
                    }}
                  />
                </label>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Barcode Scanner Modal */}
      <BarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
        language={language}
      />

      {/* Product Modal */}
      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onSave={onSaveProduct}
        initialProduct={editingProduct}
        defaultBarcode={scannedBarcode}
        language={language}
      />

      {/* POS Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        bill={completedPOSBill}
        shopSettings={shopSettings}
        language={language}
      />

      {/* POS UPI QR Modal */}
      <UpiQrModal
        isOpen={isPosUpiModalOpen}
        onClose={() => setIsPosUpiModalOpen(false)}
        totalAmount={totalPOSPayable}
        shopSettings={shopSettings}
        language={language}
        onConfirmPaid={(utr) => {
          processPOSCheckout('upi');
        }}
      />
    </div>
  );
};
