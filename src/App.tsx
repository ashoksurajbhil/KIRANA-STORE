import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  onSnapshot,
  collection,
  runTransaction
} from 'firebase/firestore';
import { QRCodeSVG } from 'qrcode.react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  ShoppingCart,
  Search,
  Mic,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Shield,
  Lock,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  XCircle,
  Package,
  Truck,
  Store,
  QrCode,
  ScanBarcode,
  Printer,
  Download,
  AlertTriangle,
  Sparkles,
  Edit3,
  RotateCcw,
  LogOut,
  IndianRupee,
  Users,
  ClipboardList,
  Settings,
  Check,
  Copy,
  Camera,
  X,
  Share2,
  Pin,
  FileSpreadsheet,
  Navigation
} from 'lucide-react';

// Store Icon Badge Component
const StoreIconBadge: React.FC<{ size?: 'sm' | 'lg' }> = ({ size = 'sm' }) => {
  const [imgError, setImgError] = useState(false);
  const dimensions = size === 'lg' ? 'w-20 h-20' : 'w-11 h-11';

  if (imgError) {
    return (
      <div
        className={`${dimensions} rounded-xl bg-amber-400 text-emerald-950 font-extrabold flex items-center justify-center shadow-md border-2 border-white/80 shrink-0`}
      >
        AK
      </div>
    );
  }

  return (
    <img
      src="/icon-192.png"
      alt="अशोक किराना स्टोर"
      onError={() => setImgError(true)}
      className={`${dimensions} rounded-xl object-cover shadow-md border-2 border-white/80 bg-emerald-600 shrink-0`}
    />
  );
};

// Firebase Configuration (ashok-kirana-store-efb27)
const firebaseConfig = {
  apiKey: "AIzaSyAWk_0-AP8fj5AAJGHtU941AiiHYEPuvpo",
  authDomain: "ashok-kirana-store-efb27.firebaseapp.com",
  projectId: "ashok-kirana-store-efb27",
  storageBucket: "ashok-kirana-store-efb27.firebasestorage.app",
  messagingSenderId: "133504951487",
  appId: "1:133504951487:web:a21c0d51da280cbde9120a"
};

const firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);
interface StoreSettings {
  shopNameHi: string;
  shopNameEn: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  whatsappNumber: string;
  upiId: string;
  adminPin: string;
  deliveryPin: string;
  cartOfferMinAmount: number;
  cartOfferDiscountAmount: number;
  freeDeliveryMinAmount: number;
  standardDeliveryFee: number;
  minHomeDeliveryOrderAmount: number;
  maxDeliveryRadiusKm: number;
  minDeliveryTimeMinutes: number;
  deliveryHoursText: string;
  isShopOpen: boolean;
  localities: string[];
}

interface Product {
  id: string;
  nameHi: string;
  nameEn: string;
  category: string;
  unit: 'kg' | 'L' | 'pcs' | 'pkt';
  mrp: number;
  sellingPrice: number;
  purchaseRate?: number;
  bulkMinQty?: number;
  bulkSellingPrice?: number;
  stockQty: number;
  lowStockAlert: number;
  inStock: boolean;
  barcode?: string;
  image?: string;
  expiryDate?: string;
  isPinned?: boolean;
}

interface CartItem {
  product: Product;
  normalizedQty: number;
  displayLabel: string;
}

interface OrderItem {
  productId: string;
  nameHi: string;
  nameEn: string;
  unit: string;
  normalizedQty: number;
  displayLabel: string;
  unitPrice: number;
  totalPrice: number;
}

interface StoreOrder {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  deliveryMode: 'delivery' | 'pickup';
  locality: string;
  landmark: string;
  distanceKm?: number;
  items: OrderItem[];
  subtotal: number;
  offerDiscount: number;
  deliveryFee: number;
  finalTotal: number;
  paymentMethod: 'COD' | 'UPI';
  utrNumber?: string;
  status: 'Pending' | 'Accepted & Packing' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  stockDeducted?: boolean;
}

interface CounterBill {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  finalTotal: number;
  cashPaid: number;
  upiPaid: number;
  udhaarAdded: number;
  status: 'Completed' | 'Cancelled';
}

interface UdhaarTransaction {
  id: string;
  date: string;
  type: 'udhaar' | 'repayment' | 'void';
  amount: number;
  note: string;
}

interface UdhaarCustomer {
  id: string;
  name: string;
  phone: string;
  village: string;
  creditLimit: number;
  balance: number;
  transactions: UdhaarTransaction[];
}

const DEFAULT_SETTINGS: StoreSettings = {
  shopNameHi: 'अशोक किराना स्टोर',
  shopNameEn: 'Ashok Kirana Store',
  address: 'Main Road, Chachaura Binaganj, Maharajpura, Ranwasiya, Manohar Thana, Jhalawar - 326037',
  lat: 24.2415,
  lng: 76.8140,
  phone: '9660340934',
  whatsappNumber: '919660340934',
  upiId: 'Ashoksurajbhil15@ybl',
  adminPin: '1234',
  deliveryPin: '0000',
  cartOfferMinAmount: 1000,
  cartOfferDiscountAmount: 50,
  freeDeliveryMinAmount: 2500,
  standardDeliveryFee: 30,
  minHomeDeliveryOrderAmount: 150,
  maxDeliveryRadiusKm: 10,
  minDeliveryTimeMinutes: 45,
  deliveryHoursText: 'सुबह 7:30 से रात 8:30 बजे तक',
  isShopOpen: true,
  localities: [
    'Chachaura Binaganj',
    'Maharajpura',
    'Ranwasiya',
    'Manohar Thana',
    'Nearby Village (Within 10 km)'
  ]
};

const SAMPLE_PRODUCTS: Product[] = [
  { id: 'prod-1', nameHi: 'आशीर्वाद शुद्ध चक्की आटा', nameEn: 'Aashirvaad Shudh Chakki Atta', category: 'आटा-दाल-चावल', unit: 'kg', mrp: 48, sellingPrice: 42, purchaseRate: 37, bulkMinQty: 10, bulkSellingPrice: 40, stockQty: 120, lowStockAlert: 20, inStock: true, barcode: '8901725121112', isPinned: true },
  { id: 'prod-2', nameHi: 'देसी शक्कर / चीनी (खुला)', nameEn: 'Refined White Sugar Chini', category: 'चाय-चीनी-डेयरी', unit: 'kg', mrp: 48, sellingPrice: 44, purchaseRate: 39, bulkMinQty: 5, bulkSellingPrice: 42, stockQty: 95, lowStockAlert: 15, inStock: true, barcode: 'KIRANA-SUGAR-01', isPinned: true },
  { id: 'prod-3', nameHi: 'फॉर्च्यून सोयाबीन रिफाइंड तेल', nameEn: 'Fortune Soyabean Refined Oil', category: 'तेल-घी-मसाले', unit: 'L', mrp: 145, sellingPrice: 128, purchaseRate: 118, bulkMinQty: 5, bulkSellingPrice: 124, stockQty: 60, lowStockAlert: 10, inStock: true, barcode: '8901317500115', isPinned: true },
  { id: 'prod-4', nameHi: 'अरहर / तुअर दाल (प्रीमियम)', nameEn: 'Toor Arhar Dal', category: 'आटा-दाल-चावल', unit: 'kg', mrp: 175, sellingPrice: 156, purchaseRate: 140, stockQty: 45, lowStockAlert: 8, inStock: true, barcode: 'KIRANA-TOOR-02', isPinned: true },
  { id: 'prod-5', nameHi: 'बासमती टुकड़ा चावल', nameEn: 'Basmati Rice Chawal', category: 'आटा-दाल-चावल', unit: 'kg', mrp: 85, sellingPrice: 72, purchaseRate: 62, stockQty: 80, lowStockAlert: 15, inStock: true, barcode: 'KIRANA-RICE-03', isPinned: true },
  { id: 'prod-6', nameHi: 'टाटा आयोडीन नमक (1kg)', nameEn: 'Tata Iodized Salt Namak', category: 'तेल-घी-मसाले', unit: 'pkt', mrp: 28, sellingPrice: 26, purchaseRate: 22, stockQty: 75, lowStockAlert: 15, inStock: true, barcode: '8904043901015', isPinned: true },
  { id: 'prod-7', nameHi: 'ताज़ा कड़क चाय पत्ती', nameEn: 'Brooke Bond Taaza Chai Patti', category: 'चाय-चीनी-डेयरी', unit: 'kg', mrp: 320, sellingPrice: 280, purchaseRate: 245, stockQty: 25, lowStockAlert: 5, inStock: true, barcode: '8901030704512', isPinned: true },
  { id: 'prod-8', nameHi: 'पार्ले-जी बिस्किट फैमिली पैक', nameEn: 'Parle-G Glucose Biscuit', category: 'बिस्किट-नमकीन', unit: 'pkt', mrp: 50, sellingPrice: 45, purchaseRate: 39, stockQty: 50, lowStockAlert: 10, inStock: true, barcode: '8901719101014', isPinned: true },
  { id: 'prod-9', nameHi: 'सर्फ एक्सेल ईज़ी वॉश (1kg)', nameEn: 'Surf Excel Detergent Sabun', category: 'साबुन-सफाई', unit: 'pkt', mrp: 135, sellingPrice: 120, purchaseRate: 106, stockQty: 30, lowStockAlert: 6, inStock: true, barcode: '8901030654329', isPinned: false },
  { id: 'prod-10', nameHi: 'सरसों का शुद्ध कच्ची घानी तेल', nameEn: 'Mustard Sarson Oil Tel', category: 'तेल-घी-मसाले', unit: 'L', mrp: 165, sellingPrice: 148, purchaseRate: 134, stockQty: 40, lowStockAlert: 8, inStock: true, barcode: 'KIRANA-SARSON-04', isPinned: true }
];

const SAMPLE_UDHAAR: UdhaarCustomer[] = [
  { id: 'udh-1', name: 'रामप्रसाद शर्मा', phone: '9829011223', village: 'Chachaura Binaganj', creditLimit: 3000, balance: 1250, transactions: [{ id: 'tx-1', date: new Date().toISOString(), type: 'udhaar', amount: 1250, note: 'मासिक राशन सामान' }] },
  { id: 'udh-2', name: 'महेश मीणा', phone: '9784512390', village: 'Maharajpura', creditLimit: 3000, balance: 640, transactions: [{ id: 'tx-2', date: new Date().toISOString(), type: 'udhaar', amount: 640, note: 'आटा, तेल व दाल' }] }
];

const CATEGORIES = ['सभी / All', 'आटा-दाल-चावल', 'तेल-घी-मसाले', 'चाय-चीनी-डेयरी', 'बिस्किट-नमकीन', 'साबुन-सफाई', 'कोल्ड ड्रिंक्स', 'खुला सामान / Loose'];

const PHONETIC_MAP: Record<string, string[]> = {
  aata: ['atta', 'आटा', 'flour'],
  atta: ['aata', 'आटा', 'flour'],
  chini: ['sugar', 'shakkar', 'चीनी', 'शक्कर'],
  sugar: ['chini', 'shakkar', 'चीनी'],
  tel: ['oil', 'तेल', 'soyabean', 'mustard', 'sarson'],
  oil: ['tel', 'तेल'],
  dal: ['daal', 'दाल', 'toor', 'arhar', 'moong'],
  daal: ['dal', 'दाल'],
  sabun: ['soap', 'detergent', 'साबुन', 'surf'],
  soap: ['sabun', 'साबुन'],
  namak: ['salt', 'नमक', 'tata'],
  salt: ['namak', 'नमक'],
  chawal: ['rice', 'चावल', 'basmati'],
  rice: ['chawal', 'चावल'],
  chai: ['tea', 'चाय', 'taaza'],
  tea: ['chai', 'चाय']
};
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

function getEffectiveUnitPrice(product: Product, normalizedQty: number): number {
  if (
    product.bulkMinQty &&
    product.bulkSellingPrice &&
    product.bulkMinQty > 0 &&
    normalizedQty >= product.bulkMinQty
  ) {
    return product.bulkSellingPrice;
  }
  return product.sellingPrice;
}

function formatQtyLabel(unit: Product['unit'], normalizedQty: number): string {
  if (unit === 'kg') {
    if (normalizedQty < 1) return `${Math.round(normalizedQty * 1000)}g`;
    return `${Number(normalizedQty.toFixed(2))} kg`;
  }
  if (unit === 'L') {
    if (normalizedQty < 1) return `${Math.round(normalizedQty * 1000)}ml`;
    return `${Number(normalizedQty.toFixed(2))} L`;
  }
  return `${normalizedQty} ${unit}`;
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 200;
        let width = img.width;
        let height = img.height;
        if (width > height && width > MAX_SIZE) {
          height = Math.round((height * MAX_SIZE) / width);
          width = MAX_SIZE;
        } else if (height > MAX_SIZE) {
          width = Math.round((width * MAX_SIZE) / height);
          height = MAX_SIZE;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas context unavailable'));
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.65));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(event.target?.result || '');
    };
    reader.onerror = () => reject(new Error('File read error'));
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [appMode, setAppMode] = useState<'customer' | 'login' | 'admin' | 'delivery'>('customer');
  const [adminTab, setAdminTab] = useState<'orders' | 'pos' | 'inventory' | 'udhaar' | 'bills' | 'settings'>('orders');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [isCloudSynced, setIsCloudSynced] = useState(false);
  const [swUpdateAvailable, setSwUpdateAvailable] = useState(false);

  const [settings, setSettings] = useState<StoreSettings>(() => {
    try {
      const saved = localStorage.getItem('ak_settings_v1');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('ak_products_v1');
      return saved ? JSON.parse(saved) : SAMPLE_PRODUCTS;
    } catch {
      return SAMPLE_PRODUCTS;
    }
  });

  const [orders, setOrders] = useState<StoreOrder[]>(() => {
    try {
      const saved = localStorage.getItem('ak_orders_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [bills, setBills] = useState<CounterBill[]>(() => {
    try {
      const saved = localStorage.getItem('ak_bills_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [udhaarList, setUdhaarList] = useState<UdhaarCustomer[]>(() => {
    try {
      const saved = localStorage.getItem('ak_udhaar_v1');
      return saved ? JSON.parse(saved) : SAMPLE_UDHAAR;
    } catch {
      return SAMPLE_UDHAAR;
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('सभी / All');
  const [discountOnly, setDiscountOnly] = useState(false);
  const [visibleProductCount, setVisibleProductCount] = useState(30);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCartModal, setShowCartModal] = useState(false);
  const [showMyOrdersModal, setShowMyOrdersModal] = useState(false);

  const [custName, setCustName] = useState(() => localStorage.getItem('ak_cust_name') || '');
  const [custPhone, setCustPhone] = useState(() => localStorage.getItem('ak_cust_phone') || '');
  const [deliveryMode, setDeliveryMode] = useState<'delivery' | 'pickup'>('delivery');
  const [selectedLocality, setSelectedLocality] = useState(DEFAULT_SETTINGS.localities[0]);
  const [landmark, setLandmark] = useState('');
  const [gpsDistanceKm, setGpsDistanceKm] = useState<number | null>(null);
  const [gpsChecking, setGpsChecking] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'UPI'>('COD');
  const [utrNumber, setUtrNumber] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  const [posCart, setPosCart] = useState<CartItem[]>([]);
  const [posSearch, setPosSearch] = useState('');
  const [posDiscount, setPosDiscount] = useState(0);
  const [posCustomerName, setPosCustomerName] = useState('काउंटर ग्राहक');
  const [posCustomerId, setPosCustomerId] = useState('');
  const [posCashPaid, setPosCashPaid] = useState<number>(0);
  const [posUpiPaid, setPosUpiPaid] = useState<number>(0);
  const [posUdhaarPaid, setPosUdhaarPaid] = useState<number>(0);
  const [showScannerModal, setShowScannerModal] = useState(false);
  const [scanTarget, setScanTarget] = useState<'pos' | 'inventory'>('pos');
  const lastScanRef = useRef<{ code: string; time: number }>({ code: '', time: 0 });
  const scannerInstanceRef = useRef<Html5Qrcode | null>(null);

  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodForm, setProdForm] = useState<Partial<Product>>({
    nameHi: '',
    nameEn: '',
    category: 'आटा-दाल-चावल',
    unit: 'kg',
    mrp: 0,
    sellingPrice: 0,
    purchaseRate: 0,
    bulkMinQty: 0,
    bulkSellingPrice: 0,
    stockQty: 10,
    lowStockAlert: 5,
    inStock: true,
    barcode: '',
    image: '',
    expiryDate: '',
    isPinned: false
  });
  const [showQrSheetModal, setShowQrSheetModal] = useState(false);

  const [showUdhaarModal, setShowUdhaarModal] = useState(false);
  const [newUdhName, setNewUdhName] = useState('');
  const [newUdhPhone, setNewUdhPhone] = useState('');
  const [newUdhVillage, setNewUdhVillage] = useState('Chachaura Binaganj');
  const [newUdhLimit, setNewUdhLimit] = useState(3000);
  const [activeTxCustomer, setActiveTxCustomer] = useState<UdhaarCustomer | null>(null);
  const [txType, setTxType] = useState<'udhaar' | 'repayment'>('repayment');
  const [txAmount, setTxAmount] = useState(0);
  const [txNote, setTxNote] = useState('');
  useEffect(() => {
    localStorage.setItem('ak_settings_v1', JSON.stringify(settings));
  }, [settings]);
  useEffect(() => {
    localStorage.setItem('ak_products_v1', JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem('ak_orders_v1', JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    localStorage.setItem('ak_bills_v1', JSON.stringify(bills));
  }, [bills]);
  useEffect(() => {
    localStorage.setItem('ak_udhaar_v1', JSON.stringify(udhaarList));
  }, [udhaarList]);

  useEffect(() => {
    const handlePopState = () => {
      if (showScannerModal) setShowScannerModal(false);
      else if (showCartModal) setShowCartModal(false);
      else if (showMyOrdersModal) setShowMyOrdersModal(false);
      else if (showProductModal) setShowProductModal(false);
      else if (showQrSheetModal) setShowQrSheetModal(false);
      else if (appMode !== 'customer') setAppMode('customer');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [showScannerModal, showCartModal, showMyOrdersModal, showProductModal, showQrSheetModal, appMode]);

  const openModalWithHistory = (setter: (v: boolean) => void) => {
    window.history.pushState({ modal: true }, '');
    setter(true);
  };

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        setSwUpdateAvailable(true);
      });
    }
  }, []);

  useEffect(() => {
    let wakeLock: any = null;
    const requestWake = async () => {
      try {
        if ('wakeLock' in navigator && (showScannerModal || (appMode === 'admin' && adminTab === 'pos'))) {
          wakeLock = await (navigator as any).wakeLock.request('screen');
        }
      } catch {
        // Ignore if unsupported
      }
    };
    requestWake();
    return () => {
      if (wakeLock) wakeLock.release().catch(() => {});
    };
  }, [showScannerModal, appMode, adminTab]);

  // Single-Owner Firebase Auth Lock
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const lockRef = doc(db, 'admin_lock', 'owner');
          const lockSnap = await getDoc(lockRef);
          if (!lockSnap.exists()) {
            await setDoc(lockRef, {
              ownerUid: user.uid,
              ownerEmail: user.email || '',
              lockedAt: new Date().toISOString()
            });
            setFirebaseUser(user);
            setAppMode('admin');
            setAuthError('');
          } else {
            const ownerData = lockSnap.data();
            if (ownerData.ownerUid === user.uid) {
              setFirebaseUser(user);
              setAppMode('admin');
              setAuthError('');
            } else {
              await signOut(auth);
              setFirebaseUser(null);
              setAuthError('अनधिकृत लॉगिन: यह स्टोर पहले से असली मालिक के खाते पर लॉक है।');
            }
          }
        } catch {
          setFirebaseUser(user);
          setAppMode('admin');
        }
      } else {
        setFirebaseUser(null);
      }
    });
    return () => unsubAuth();
  }, []);

  // Quota-Safe Public Storefront Listeners
  useEffect(() => {
    const unsubSettings = onSnapshot(
      doc(db, 'store_settings', 'main'),
      (snap) => {
        if (snap.exists()) {
          setSettings((prev) => ({ ...prev, ...(snap.data() as Partial<StoreSettings>) }));
        }
        setIsCloudSynced(true);
      },
      () => setIsCloudSynced(false)
    );

    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snapshot) => {
        if (!snapshot.empty) {
          const list: Product[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Product, 'id'>)
          }));
          setProducts(list);
        }
        setIsCloudSynced(true);
      },
      () => setIsCloudSynced(false)
    );

    return () => {
      unsubSettings();
      unsubProducts();
    };
  }, []);

  // Protected Admin & Delivery Listeners
  useEffect(() => {
    if (appMode !== 'admin' && appMode !== 'delivery' && !showMyOrdersModal) return;

    const unsubOrders = onSnapshot(collection(db, 'orders'), (snapshot) => {
      const list: StoreOrder[] = snapshot.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<StoreOrder, 'id'>) }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setOrders(list);
    });

    if (appMode !== 'admin') return () => unsubOrders();

    const unsubBills = onSnapshot(collection(db, 'bills'), (snapshot) => {
      const list: CounterBill[] = snapshot.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<CounterBill, 'id'>) }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setBills(list);
    });

    const unsubUdhaar = onSnapshot(collection(db, 'customers_udhaar'), (snapshot) => {
      if (!snapshot.empty) {
        const list: UdhaarCustomer[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<UdhaarCustomer, 'id'>)
        }));
        setUdhaarList(list);
      }
    });

    return () => {
      unsubOrders();
      unsubBills();
      unsubUdhaar();
    };
  }, [appMode, showMyOrdersModal]);

  // Camera Barcode / QR Scanner
  useEffect(() => {
    if (!showScannerModal) return;
    let active = true;
    const startScanner = async () => {
      try {
        const html5QrCode = new Html5Qrcode('qr-reader-box');
        scannerInstanceRef.current = html5QrCode;
        await html5QrCode.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 240, height: 160 } },
          async (decodedText) => {
            if (!active) return;
            const now = Date.now();
            if (lastScanRef.current.code === decodedText && now - lastScanRef.current.time < 1500) {
              return;
            }
            lastScanRef.current = { code: decodedText, time: now };
            handleBarcodeDetected(decodedText);
          },
          () => {}
        );
      } catch {
        // Fallback if camera unavailable
      }
    };
    const timer = setTimeout(startScanner, 200);
    return () => {
      active = false;
      clearTimeout(timer);
      if (scannerInstanceRef.current) {
        scannerInstanceRef.current.stop().then(() => scannerInstanceRef.current?.clear()).catch(() => {});
        scannerInstanceRef.current = null;
      }
    };
  }, [showScannerModal]);

  const handleBarcodeDetected = async (code: string) => {
    const cleanCode = code.trim();
    if (!cleanCode) return;

    if (scanTarget === 'pos') {
      const matched = products.find((p) => p.barcode === cleanCode || p.id === cleanCode);
      if (matched) {
        addToPosCart(matched, 1);
      } else {
        alert(`बारकोड "${cleanCode}" स्टॉक में नहीं मिला। कृपया पहले स्टॉक में जोड़ें।`);
      }
    } else {
      setProdForm((prev) => ({ ...prev, barcode: cleanCode }));
      setShowScannerModal(false);
      try {
        const res = await fetch(`https://world.openfoodfacts.org/api/v0/product/${cleanCode}.json`);
        const data = await res.json();
        if (data?.status === 1 && data?.product?.product_name) {
          setProdForm((prev) => ({
            ...prev,
            barcode: cleanCode,
            nameEn: prev.nameEn || data.product.product_name
          }));
        }
      } catch {
        // Offline ignore
      }
    }
  };
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const expandedTerms = q ? [q, ...(PHONETIC_MAP[q] || [])] : [];

    return products.filter((p) => {
      if (selectedCategory !== 'सभी / All' && p.category !== selectedCategory) return false;
      if (discountOnly && p.sellingPrice >= p.mrp) return false;
      if (!q) return true;
      const hay = `${p.nameHi} ${p.nameEn} ${p.category} ${p.barcode || ''}`.toLowerCase();
      return expandedTerms.some((term) => hay.includes(term));
    });
  }, [products, searchQuery, selectedCategory, discountOnly]);

  const myOrdersList = useMemo(() => {
    const cleanPhone = custPhone.replace(/\D/g, '').slice(-10);
    if (cleanPhone.length < 10) return [];
    return orders.filter((o) => o.customerPhone.replace(/\D/g, '').endsWith(cleanPhone));
  }, [orders, custPhone]);

  const startVoiceSearch = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('आपके ब्राउज़र में वॉइस सर्च उपलब्ध नहीं है।');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'hi-IN';
    recognition.interimResults = false;
    setIsListeningVoice(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setSearchQuery(transcript);
      setIsListeningVoice(false);
    };
    recognition.onerror = () => setIsListeningVoice(false);
    recognition.onend = () => setIsListeningVoice(false);
    recognition.start();
  };

  const addToCart = (product: Product, normalizedQty: number) => {
    if (!product.inStock || product.stockQty <= 0) return;
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.product.id === product.id);
      if (idx >= 0) {
        const nextQty = Number((prev[idx].normalizedQty + normalizedQty).toFixed(3));
        const updated = [...prev];
        updated[idx] = {
          product,
          normalizedQty: nextQty,
          displayLabel: formatQtyLabel(product.unit, nextQty)
        };
        return updated;
      }
      return [...prev, { product, normalizedQty, displayLabel: formatQtyLabel(product.unit, normalizedQty) }];
    });
  };

  const updateCartItemQty = (productId: string, newNormalizedQty: number) => {
    if (newNormalizedQty <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId
          ? {
              ...i,
              normalizedQty: Number(newNormalizedQty.toFixed(3)),
              displayLabel: formatQtyLabel(i.product.unit, newNormalizedQty)
            }
          : i
      )
    );
  };

  const cartSummary = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => {
      const unitRate = getEffectiveUnitPrice(item.product, item.normalizedQty);
      return sum + Math.round(item.normalizedQty * unitRate);
    }, 0);

    const offerDiscount = subtotal >= settings.cartOfferMinAmount ? settings.cartOfferDiscountAmount : 0;
    const deliveryFee =
      deliveryMode === 'pickup' ? 0 : subtotal >= settings.freeDeliveryMinAmount ? 0 : settings.standardDeliveryFee;

    const finalTotal = Math.max(0, subtotal - offerDiscount + deliveryFee);
    const amountForOffer = Math.max(0, settings.cartOfferMinAmount - subtotal);
    const amountForFreeDelivery = Math.max(0, settings.freeDeliveryMinAmount - subtotal);

    return { subtotal, offerDiscount, deliveryFee, finalTotal, amountForOffer, amountForFreeDelivery };
  }, [cart, settings, deliveryMode]);

  const checkCustomerGpsDistance = () => {
    if (!navigator.geolocation) {
      alert('आपके फोन में GPS लोकेशन सपोर्ट उपलब्ध नहीं है।');
      return;
    }
    setGpsChecking(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const dist = calculateDistanceKm(settings.lat, settings.lng, pos.coords.latitude, pos.coords.longitude);
        setGpsDistanceKm(dist);
        setGpsChecking(false);
      },
      () => {
        setGpsChecking(false);
        alert('लोकेशन अनुमति नहीं मिली। कृपया ऊपर लिस्ट से अपना गाँव/क्षेत्र चुनें।');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    if (!custName.trim() || custPhone.trim().length < 10) {
      alert('कृपया अपना सही नाम और 10 अंकों का मोबाइल नंबर लिखें।');
      return;
    }
    if (deliveryMode === 'delivery') {
      if (cartSummary.subtotal < settings.minHomeDeliveryOrderAmount) {
        alert(`होम डिलीवरी के लिए न्यूनतम ₹${settings.minHomeDeliveryOrderAmount} का ऑर्डर आवश्यक है। कम ऑर्डर के लिए 'Shop Pickup' चुनें।`);
        return;
      }
      if (gpsDistanceKm !== null && gpsDistanceKm > settings.maxDeliveryRadiusKm) {
        alert(`क्षमा करें, होम डिलीवरी केवल दुकान के ${settings.maxDeliveryRadiusKm} किलोमीटर के दायरे में उपलब्ध है। कृपया 'Shop Pickup' चुनें।`);
        return;
      }
      if (!landmark.trim()) {
        alert('कृपया घर का पता या नज़दीकी पहचान (Landmark) लिखें।');
        return;
      }
    }

    localStorage.setItem('ak_cust_name', custName.trim());
    localStorage.setItem('ak_cust_phone', custPhone.trim());

    const orderItems: OrderItem[] = cart.map((item) => {
      const unitPrice = getEffectiveUnitPrice(item.product, item.normalizedQty);
      return {
        productId: item.product.id,
        nameHi: item.product.nameHi,
        nameEn: item.product.nameEn,
        unit: item.product.unit,
        normalizedQty: item.normalizedQty,
        displayLabel: item.displayLabel,
        unitPrice,
        totalPrice: Math.round(item.normalizedQty * unitPrice)
      };
    });

    const newOrderData: Omit<StoreOrder, 'id'> = {
      createdAt: new Date().toISOString(),
      customerName: custName.trim(),
      customerPhone: custPhone.trim(),
      deliveryMode,
      locality: deliveryMode === 'delivery' ? selectedLocality : 'Shop Pickup',
      landmark: deliveryMode === 'delivery' ? landmark.trim() : 'दुकान से खुद लेंगे',
      ...(gpsDistanceKm !== null ? { distanceKm: gpsDistanceKm } : {}),
      items: orderItems,
      subtotal: cartSummary.subtotal,
      offerDiscount: cartSummary.offerDiscount,
      deliveryFee: cartSummary.deliveryFee,
      finalTotal: cartSummary.finalTotal,
      paymentMethod,
      ...(paymentMethod === 'UPI' && utrNumber.trim() ? { utrNumber: utrNumber.trim() } : {}),
      status: 'Pending',
      stockDeducted: false
    };

    let orderId = `ORD-${Date.now().toString().slice(-6)}`;
    try {
      const docRef = await addDoc(collection(db, 'orders'), newOrderData);
      orderId = docRef.id;
    } catch {
      // Offline fallback
    }

    setOrders((prev) => [{ id: orderId, ...newOrderData }, ...prev]);

    const itemLines = orderItems
      .map((i, idx) => `${idx + 1}. ${i.nameHi} (${i.displayLabel}) = ₹${i.totalPrice}`)
      .join('\n');

    const waText = `🛒 *नया ऑर्डर — ${settings.shopNameHi}*\nऑर्डर ID: #${orderId.slice(-6).toUpperCase()}\nग्राहक: ${custName.trim()} (${custPhone.trim()})\nमोड: ${deliveryMode === 'delivery' ? `होम डिलीवरी (${selectedLocality} - ${landmark.trim()})` : 'दुकान से पिकअप (Shop Pickup)'}\nअनुमानित समय: ${settings.minDeliveryTimeMinutes}-60 मिनट${!settings.isShopOpen ? ' (कल सुबह 7:30 बजे के बाद)' : ''}\n\n*सामान की लिस्ट:*\n${itemLines}\n\nसामान कुल: ₹${cartSummary.subtotal}\nविशेष छूट: -₹${cartSummary.offerDiscount}\nडिलीवरी चार्ज: ${cartSummary.deliveryFee === 0 ? 'FREE (₹0)' : `₹${cartSummary.deliveryFee}`}\n*कुल देय राशि: ₹${cartSummary.finalTotal}*\nभुगतान: ${paymentMethod}${utrNumber ? ` (UTR: ${utrNumber})` : ''}`;

    setCart([]);
    setShowCartModal(false);
    window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(waText)}`, '_blank');
  };
  const handleAdminEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      await signInWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
    } catch {
      setAuthError('लॉगिन विफल: ईमेल या पासवर्ड गलत है।');
    }
  };

  const handlePinUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === settings.adminPin) {
      setAppMode('admin');
      setPinInput('');
      setAuthError('');
    } else if (pinInput === settings.deliveryPin) {
      setAppMode('delivery');
      setPinInput('');
      setAuthError('');
    } else {
      setAuthError('गलत PIN दर्ज किया गया है।');
    }
  };

  const updateOrderStatus = async (orderId: string, status: StoreOrder['status']) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
    } catch {
      // Local fallback
    }
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  const handleAcceptOrderAndDeductStock = async (order: StoreOrder) => {
    if (order.stockDeducted) {
      await updateOrderStatus(order.id, 'Accepted & Packing');
      return;
    }
    try {
      await runTransaction(db, async (transaction) => {
        const productSnaps = await Promise.all(
          order.items.map((item) => transaction.get(doc(db, 'products', item.productId)))
        );
        for (let i = 0; i < order.items.length; i++) {
          const snap = productSnaps[i];
          const item = order.items[i];
          if (snap.exists()) {
            const currentStock = Number(snap.data().stockQty || 0);
            const nextStock = Math.max(0, Number((currentStock - item.normalizedQty).toFixed(3)));
            transaction.update(doc(db, 'products', item.productId), {
              stockQty: nextStock,
              inStock: nextStock > 0
            });
          }
        }
        transaction.update(doc(db, 'orders', order.id), {
          status: 'Accepted & Packing',
          stockDeducted: true
        });
      });
    } catch {
      setProducts((prev) =>
        prev.map((p) => {
          const orderedItem = order.items.find((i) => i.productId === p.id);
          if (!orderedItem) return p;
          const nextStock = Math.max(0, Number((p.stockQty - orderedItem.normalizedQty).toFixed(3)));
          return { ...p, stockQty: nextStock, inStock: nextStock > 0 };
        })
      );
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: 'Accepted & Packing', stockDeducted: true } : o))
      );
    }
  };

  const addToPosCart = (product: Product, normalizedQty: number) => {
    setPosCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id);
      if (idx >= 0) {
        const nextQty = Number((prev[idx].normalizedQty + normalizedQty).toFixed(3));
        const updated = [...prev];
        updated[idx] = { product, normalizedQty: nextQty, displayLabel: formatQtyLabel(product.unit, nextQty) };
        return updated;
      }
      return [...prev, { product, normalizedQty, displayLabel: formatQtyLabel(product.unit, normalizedQty) }];
    });
  };

  const posTotals = useMemo(() => {
    const subtotal = posCart.reduce((sum, item) => {
      const rate = getEffectiveUnitPrice(item.product, item.normalizedQty);
      return sum + Math.round(item.normalizedQty * rate);
    }, 0);
    const finalTotal = Math.max(0, subtotal - posDiscount);
    return { subtotal, finalTotal };
  }, [posCart, posDiscount]);

  useEffect(() => {
    setPosCashPaid(posTotals.finalTotal);
    setPosUpiPaid(0);
    setPosUdhaarPaid(0);
  }, [posTotals.finalTotal]);

  const selectedUdhaarCustomer = useMemo(
    () => udhaarList.find((c) => c.id === posCustomerId) || null,
    [udhaarList, posCustomerId]
  );

  const handleCompletePosBill = async () => {
    if (posCart.length === 0) return;
    const paidSum = Number(posCashPaid || 0) + Number(posUpiPaid || 0) + Number(posUdhaarPaid || 0);
    if (paidSum !== posTotals.finalTotal) {
      alert(`पेमेंट का जोड़ (₹${paidSum}) कुल बिल (₹${posTotals.finalTotal}) के बराबर होना चाहिए।`);
      return;
    }
    if (posUdhaarPaid > 0 && !selectedUdhaarCustomer) {
      alert('उधार लिखने के लिए कृपया ऊपर ग्राहक का खाता चुनें।');
      return;
    }

    const billItems: OrderItem[] = posCart.map((item) => {
      const unitPrice = getEffectiveUnitPrice(item.product, item.normalizedQty);
      return {
        productId: item.product.id,
        nameHi: item.product.nameHi,
        nameEn: item.product.nameEn,
        unit: item.product.unit,
        normalizedQty: item.normalizedQty,
        displayLabel: item.displayLabel,
        unitPrice,
        totalPrice: Math.round(item.normalizedQty * unitPrice)
      };
    });

    const newBill: Omit<CounterBill, 'id'> = {
      createdAt: new Date().toISOString(),
      customerName: selectedUdhaarCustomer ? selectedUdhaarCustomer.name : posCustomerName,
      ...(selectedUdhaarCustomer ? { customerPhone: selectedUdhaarCustomer.phone } : {}),
      items: billItems,
      subtotal: posTotals.subtotal,
      discount: posDiscount,
      finalTotal: posTotals.finalTotal,
      cashPaid: Number(posCashPaid || 0),
      upiPaid: Number(posUpiPaid || 0),
      udhaarAdded: Number(posUdhaarPaid || 0),
      status: 'Completed'
    };

    let billId = `BILL-${Date.now().toString().slice(-6)}`;
    try {
      await runTransaction(db, async (transaction) => {
        const snaps = await Promise.all(billItems.map((i) => transaction.get(doc(db, 'products', i.productId))));
        snaps.forEach((snap, idx) => {
          if (snap.exists()) {
            const cur = Number(snap.data().stockQty || 0);
            const next = Math.max(0, Number((cur - billItems[idx].normalizedQty).toFixed(3)));
            transaction.update(doc(db, 'products', billItems[idx].productId), { stockQty: next, inStock: next > 0 });
          }
        });
        if (selectedUdhaarCustomer && posUdhaarPaid > 0) {
          const udhRef = doc(db, 'customers_udhaar', selectedUdhaarCustomer.id);
          const newBal = selectedUdhaarCustomer.balance + Number(posUdhaarPaid);
          const newTx: UdhaarTransaction = {
            id: `tx-${Date.now()}`,
            date: new Date().toISOString(),
            type: 'udhaar',
            amount: Number(posUdhaarPaid),
            note: `काउंटर बिल #${billId.slice(-5)}`
          };
          transaction.update(udhRef, { balance: newBal, transactions: [newTx, ...selectedUdhaarCustomer.transactions] });
        }
      });
      const savedRef = await addDoc(collection(db, 'bills'), newBill);
      billId = savedRef.id;
    } catch {
      setProducts((prev) =>
        prev.map((p) => {
          const sold = billItems.find((i) => i.productId === p.id);
          if (!sold) return p;
          const next = Math.max(0, Number((p.stockQty - sold.normalizedQty).toFixed(3)));
          return { ...p, stockQty: next, inStock: next > 0 };
        })
      );
      if (selectedUdhaarCustomer && posUdhaarPaid > 0) {
        setUdhaarList((prev) =>
          prev.map((c) =>
            c.id === selectedUdhaarCustomer.id
              ? {
                  ...c,
                  balance: c.balance + Number(posUdhaarPaid),
                  transactions: [{ id: `tx-${Date.now()}`, date: new Date().toISOString(), type: 'udhaar', amount: Number(posUdhaarPaid), note: 'काउंटर बिल' }, ...c.transactions]
                }
              : c
          )
        );
      }
    }

    const completedBill: CounterBill = { id: billId, ...newBill };
    setBills((prev) => [completedBill, ...prev]);
    setPosCart([]);
    setPosDiscount(0);
    printThermalReceipt(completedBill);
  };

  const handleCancelOrReturnBill = async (bill: CounterBill) => {
    if (bill.status === 'Cancelled') return;
    if (!window.confirm('क्या आप वाकई यह बिल रद्द करके सामान स्टॉक में वापस जोड़ना चाहते हैं?')) return;
    try {
      await runTransaction(db, async (transaction) => {
        const snaps = await Promise.all(bill.items.map((i) => transaction.get(doc(db, 'products', i.productId))));
        snaps.forEach((snap, idx) => {
          if (snap.exists()) {
            const cur = Number(snap.data().stockQty || 0);
            const next = Number((cur + bill.items[idx].normalizedQty).toFixed(3));
            transaction.update(doc(db, 'products', bill.items[idx].productId), { stockQty: next, inStock: true });
          }
        });
        transaction.update(doc(db, 'bills', bill.id), { status: 'Cancelled' });
      });
    } catch {
      setProducts((prev) =>
        prev.map((p) => {
          const ret = bill.items.find((i) => i.productId === p.id);
          if (!ret) return p;
          const next = Number((p.stockQty + ret.normalizedQty).toFixed(3));
          return { ...p, stockQty: next, inStock: true };
        })
      );
    }

    if (bill.udhaarAdded > 0 && bill.customerPhone) {
      const matchedCust = udhaarList.find((c) => c.phone === bill.customerPhone);
      if (matchedCust) {
        const updatedBal = Math.max(0, matchedCust.balance - bill.udhaarAdded);
        const voidTx: UdhaarTransaction = {
          id: `tx-${Date.now()}`,
          date: new Date().toISOString(),
          type: 'void',
          amount: bill.udhaarAdded,
          note: `बिल वापसी / Cancel #${bill.id.slice(-5)}`
        };
        try {
          await updateDoc(doc(db, 'customers_udhaar', matchedCust.id), {
            balance: updatedBal,
            transactions: [voidTx, ...matchedCust.transactions]
          });
        } catch {
          // ignore
        }
        setUdhaarList((prev) =>
          prev.map((c) => (c.id === matchedCust.id ? { ...c, balance: updatedBal, transactions: [voidTx, ...c.transactions] } : c))
        );
      }
    }

    setBills((prev) => prev.map((b) => (b.id === bill.id ? { ...b, status: 'Cancelled' } : b)));
  };

  const printThermalReceipt = (bill: CounterBill) => {
    const win = window.open('', '_blank', 'width=360,height=600');
    if (!win) return;
    const rows = bill.items
      .map((i) => `<tr><td>${i.nameEn} (${i.displayLabel})</td><td style="text-align:right">Rs.${i.totalPrice}</td></tr>`)
      .join('');
    win.document.write(`<html><head><title>Receipt</title><style>body{font-family:monospace;width:58mm;margin:0 auto;padding:8px;font-size:12px}h2,p{margin:2px 0;text-align:center}table{width:100%;border-collapse:collapse;margin:6px 0}td{padding:2px 0}.line{border-top:1px dashed #000;margin:6px 0}</style></head><body><h2>ASHOK KIRANA STORE</h2><p>Main Road, Chachaura Binaganj</p><p>Manohar Thana, Jhalawar</p><p>Ph: ${settings.phone}</p><div class="line"></div><p>Bill: #${bill.id.slice(-6).toUpperCase()}</p><p>Customer: ${bill.customerName}</p><p>${new Date(bill.createdAt).toLocaleString('en-IN')}</p><div class="line"></div><table>${rows}</table><div class="line"></div><table><tr><td>Subtotal</td><td style="text-align:right">Rs.${bill.subtotal}</td></tr><tr><td>Discount</td><td style="text-align:right">-Rs.${bill.discount}</td></tr><tr><td><strong>GRAND TOTAL</strong></td><td style="text-align:right"><strong>Rs.${bill.finalTotal}</strong></td></tr></table><p>Cash: Rs.${bill.cashPaid} | UPI: Rs.${bill.upiPaid} | Udhaar: Rs.${bill.udhaarAdded}</p><div class="line"></div><p>Thank You! Visit Again</p><script>window.onload=function(){window.print();window.close();}</script></body></html>`);
    win.document.close();
  };
  const todaysTally = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const todayBills = bills.filter((b) => b.status === 'Completed' && b.createdAt.slice(0, 10) === todayStr);
    const todayDeliveredOrders = orders.filter((o) => o.status === 'Delivered' && o.createdAt.slice(0, 10) === todayStr);

    const billCash = todayBills.reduce((s, b) => s + b.cashPaid, 0);
    const billUpi = todayBills.reduce((s, b) => s + b.upiPaid, 0);
    const billUdhaar = todayBills.reduce((s, b) => s + b.udhaarAdded, 0);

    const orderCash = todayDeliveredOrders.filter((o) => o.paymentMethod === 'COD').reduce((s, o) => s + o.finalTotal, 0);
    const orderUpi = todayDeliveredOrders.filter((o) => o.paymentMethod === 'UPI').reduce((s, o) => s + o.finalTotal, 0);

    let todayRepayments = 0;
    udhaarList.forEach((c) => {
      c.transactions.forEach((tx) => {
        if (tx.type === 'repayment' && tx.date.slice(0, 10) === todayStr) todayRepayments += tx.amount;
      });
    });

    const totalCash = billCash + orderCash;
    const totalUpi = billUpi + orderUpi;
    const totalSales = totalCash + totalUpi + billUdhaar;
    const netCashInGalla = totalCash + todayRepayments;

    return { totalSales, totalCash, totalUpi, newUdhaar: billUdhaar, todayRepayments, netCashInGalla };
  }, [bills, orders, udhaarList]);

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.nameHi || !prodForm.sellingPrice) return;
    const data: Omit<Product, 'id'> = {
      nameHi: prodForm.nameHi.trim(),
      nameEn: (prodForm.nameEn || prodForm.nameHi).trim(),
      category: prodForm.category || 'आटा-दाल-चावल',
      unit: prodForm.unit || 'kg',
      mrp: Number(prodForm.mrp || prodForm.sellingPrice),
      sellingPrice: Number(prodForm.sellingPrice),
      purchaseRate: Number(prodForm.purchaseRate || 0),
      bulkMinQty: Number(prodForm.bulkMinQty || 0),
      bulkSellingPrice: Number(prodForm.bulkSellingPrice || 0),
      stockQty: Number(prodForm.stockQty || 0),
      lowStockAlert: Number(prodForm.lowStockAlert || 5),
      inStock: Number(prodForm.stockQty || 0) > 0,
      barcode: (prodForm.barcode || `KIRANA-${Date.now().toString().slice(-5)}`).trim(),
      image: prodForm.image || '',
      expiryDate: prodForm.expiryDate || '',
      isPinned: Boolean(prodForm.isPinned)
    };

    if (editingProduct) {
      await updateDoc(doc(db, 'products', editingProduct.id), data).catch(() => {});
      setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? { id: editingProduct.id, ...data } : p)));
    } else {
      let id = `prod-${Date.now()}`;
      try {
        const ref = await addDoc(collection(db, 'products'), data);
        id = ref.id;
      } catch {
        // Local fallback
      }
      setProducts((prev) => [{ id, ...data }, ...prev]);
    }
    setShowProductModal(false);
    setEditingProduct(null);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file);
      setProdForm((prev) => ({ ...prev, image: compressed }));
    } catch {
      alert('फोटो प्रोसेस करने में समस्या आई।');
    }
  };

  const shareWholesalerRestockList = () => {
    const lowItems = products.filter((p) => p.stockQty <= p.lowStockAlert || !p.inStock);
    if (lowItems.length === 0) {
      alert('अभी सभी सामान पर्याप्त स्टॉक में हैं!');
      return;
    }
    const listText = lowItems
      .map((p, idx) => `${idx + 1}. ${p.nameHi} (${p.nameEn}) — बचा स्टॉक: ${p.stockQty} ${p.unit}`)
      .join('\n');
    const msg = `📦 *मंडी / सप्लायर ऑर्डर लिस्ट — ${settings.shopNameHi}*\nपता: ${settings.address}\n\n${listText}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleAddUdhaarCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUdhName.trim() || !newUdhPhone.trim()) return;
    const data: Omit<UdhaarCustomer, 'id'> = {
      name: newUdhName.trim(),
      phone: newUdhPhone.trim(),
      village: newUdhVillage.trim(),
      creditLimit: Number(newUdhLimit || 3000),
      balance: 0,
      transactions: []
    };
    let id = `udh-${Date.now()}`;
    try {
      const ref = await addDoc(collection(db, 'customers_udhaar'), data);
      id = ref.id;
    } catch {
      // Local
    }
    setUdhaarList((prev) => [{ id, ...data }, ...prev]);
    setNewUdhName('');
    setNewUdhPhone('');
    setShowUdhaarModal(false);
  };

  const handleRecordUdhaarTx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTxCustomer || txAmount <= 0) return;
    const delta = txType === 'udhaar' ? Number(txAmount) : -Number(txAmount);
    const nextBalance = Math.max(0, activeTxCustomer.balance + delta);
    const tx: UdhaarTransaction = {
      id: `tx-${Date.now()}`,
      date: new Date().toISOString(),
      type: txType,
      amount: Number(txAmount),
      note: txNote.trim() || (txType === 'repayment' ? 'नकद / UPI जमा' : 'उधार सामान')
    };
    const updatedTxs = [tx, ...activeTxCustomer.transactions];
    await updateDoc(doc(db, 'customers_udhaar', activeTxCustomer.id), {
      balance: nextBalance,
      transactions: updatedTxs
    }).catch(() => {});
    setUdhaarList((prev) =>
      prev.map((c) => (c.id === activeTxCustomer.id ? { ...c, balance: nextBalance, transactions: updatedTxs } : c))
    );
    if (txType === 'repayment') {
      const receiptMsg = `✅ *जमा रसीद — ${settings.shopNameHi}*\nनमस्ते ${activeTxCustomer.name} जी,\nआज जमा राशि: *₹${txAmount}*\nशेष बकाया उधार: *₹${nextBalance}*\nसंपर्क: ${settings.phone}`;
      window.open(`https://wa.me/91${activeTxCustomer.phone}?text=${encodeURIComponent(receiptMsg)}`, '_blank');
    }
    setActiveTxCustomer(null);
    setTxAmount(0);
    setTxNote('');
  };

  const downloadCsvReport = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.map((v) => `"${v}"`).join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = filename;
    link.click();
  };

  const downloadJsonBackup = () => {
    const payload = { exportedAt: new Date().toISOString(), settings, products, orders, bills, udhaarList };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ashok-kirana-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  // Delivery Staff Mode (PIN: 0000)
  if (appMode === 'delivery') {
    const activeDeliveries = orders.filter(
      (o) =>
        o.deliveryMode === 'delivery' &&
        (o.status === 'Accepted & Packing' || o.status === 'Out for Delivery' || o.status === 'Pending')
    );

    return (
      <div className="min-h-screen bg-slate-100 pb-10">
        <header className="bg-emerald-700 text-white px-4 py-3.5 flex items-center justify-between shadow">
          <div className="flex items-center gap-2.5">
            <Truck className="w-6 h-6 text-amber-300" />
            <div>
              <h1 className="font-bold text-base">डिलीवरी स्टाफ मोड</h1>
              <p className="text-xs text-emerald-100">{settings.shopNameHi}</p>
            </div>
          </div>
          <button
            onClick={() => setAppMode('customer')}
            className="bg-white/15 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1"
          >
            <LogOut className="w-4 h-4" /> बाहर जाएं
          </button>
        </header>

        <div className="max-w-xl mx-auto p-4 space-y-3">
          <h2 className="font-bold text-slate-800 text-sm">सक्रिय होम डिलीवरी ऑर्डर ({activeDeliveries.length})</h2>
          {activeDeliveries.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center text-slate-500 text-sm shadow-sm">
              अभी कोई होम डिलीवरी पेंडिंग नहीं है।
            </div>
          ) : (
            activeDeliveries.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                      {order.status}
                    </span>
                    <h3 className="font-bold text-slate-900 text-base mt-1">{order.customerName}</h3>
                    <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      {order.locality} — {order.landmark}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-lg text-emerald-700">₹{order.finalTotal}</p>
                    <p className="text-xs font-semibold text-slate-500">{order.paymentMethod}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <a
                    href={`tel:${order.customerPhone}`}
                    className="flex-1 bg-slate-100 text-slate-800 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-4 h-4 text-emerald-600" /> कॉल करें
                  </a>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${order.locality}, ${order.landmark}, Manohar Thana, Jhalawar`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 bg-blue-50 text-blue-700 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Navigation className="w-4 h-4" /> नक्शा देखें
                  </a>
                </div>

                <button
                  onClick={() => updateOrderStatus(order.id, 'Delivered')}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" /> डिलीवर हो गया &amp; पेमेंट प्राप्त
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // Admin / Delivery Login Screen
  if (appMode === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-700 to-emerald-900 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-5">
            <StoreIconBadge size="lg" />
            <h2 className="mt-3 text-xl font-bold text-slate-900">{settings.shopNameHi}</h2>
            <p className="text-xs text-slate-500 mt-0.5">Shopkeeper Admin &amp; POS Login</p>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminEmailLogin} className="space-y-3">
            <div className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
              <Shield className="w-4 h-4" /> मालिक क्लाउड लॉगिन (Single-Owner Protected)
            </div>
            <input
              type="email"
              required
              placeholder="Admin Email दर्ज करें"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
            />
            <input
              type="password"
              required
              placeholder="Admin Password दर्ज करें"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold text-sm shadow"
            >
              सुरक्षित लॉगिन करें
            </button>
          </form>

          <div className="my-4 border-t border-slate-200 pt-4">
            <form onSubmit={handlePinUnlock} className="space-y-2.5">
              <label className="block text-xs font-bold text-slate-600">
                क्विक ऑफ़लाइन / काउंटर या डिलीवरी PIN:
              </label>
              <div className="flex gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="PIN (जैसे 1234)"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  className="flex-1 border border-slate-300 rounded-xl px-3.5 py-2 text-sm tracking-widest"
                />
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-600 text-emerald-950 font-bold px-4 py-2 rounded-xl text-sm"
                >
                  खोलें
                </button>
              </div>
            </form>
          </div>

          <button
            onClick={() => setAppMode('customer')}
            className="w-full text-center text-xs font-semibold text-slate-500 hover:text-slate-800 mt-2"
          >
            ← वापस ग्राहक दुकान पर जाएं
          </button>
        </div>
      </div>
    );
  }
  if (appMode === 'admin') {
    const lowStockProducts = products.filter((p) => p.stockQty <= p.lowStockAlert || !p.inStock);
    const pinnedProducts = products.filter((p) => p.isPinned).slice(0, 12);
    const pendingOrdersCount = orders.filter((o) => o.status === 'Pending').length;

    return (
      <div className="min-h-screen bg-slate-100 pb-20">
        <header className="bg-emerald-800 text-white px-4 py-3 sticky top-0 z-30 shadow-md">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <StoreIconBadge size="sm" />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-bold text-base leading-tight">{settings.shopNameHi}</h1>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      isCloudSynced ? 'bg-emerald-500/30 text-emerald-100' : 'bg-amber-500/30 text-amber-100'
                    }`}
                  >
                    {isCloudSynced ? '🟢 Cloud Sync' : '🟡 Offline'}
                  </span>
                </div>
                <p className="text-[11px] text-emerald-200">दुकानदार एडमिन व काउंटर POS</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={async () => {
                  await updateDoc(doc(db, 'store_settings', 'main'), { isShopOpen: !settings.isShopOpen }).catch(() => {});
                  setSettings((s) => ({ ...s, isShopOpen: !s.isShopOpen }));
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold ${
                  settings.isShopOpen ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                }`}
              >
                {settings.isShopOpen ? 'दुकान खुली है' : 'दुकान बंद है'}
              </button>
              <button
                onClick={async () => {
                  if (firebaseUser) await signOut(auth).catch(() => {});
                  setAppMode('customer');
                }}
                className="bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" /> बाहर
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-5xl mx-auto p-4 space-y-4">
          {/* Today's Evening Galla Tally */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <IndianRupee className="w-4 h-4 text-emerald-600" />
                आज का गल्ला हिसाब ({new Date().toLocaleDateString('hi-IN')})
              </h2>
              <button
                onClick={downloadJsonBackup}
                className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> डेली बैकअप
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                <p className="text-[11px] text-emerald-700 font-semibold">आज की कुल बिक्री</p>
                <p className="text-lg font-extrabold text-emerald-900">₹{todaysTally.totalSales}</p>
              </div>
              <div className="bg-green-50 p-3 rounded-xl border border-green-100">
                <p className="text-[11px] text-green-700 font-semibold">नकद प्राप्त (Cash)</p>
                <p className="text-lg font-extrabold text-green-900">₹{todaysTally.totalCash}</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
                <p className="text-[11px] text-blue-700 font-semibold">UPI प्राप्त</p>
                <p className="text-lg font-extrabold text-blue-900">₹{todaysTally.totalUpi}</p>
              </div>
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-100">
                <p className="text-[11px] text-amber-800 font-semibold">आज नया उधार</p>
                <p className="text-lg font-extrabold text-amber-950">₹{todaysTally.newUdhaar}</p>
              </div>
              <div className="bg-purple-50 p-3 rounded-xl border border-purple-100">
                <p className="text-[11px] text-purple-700 font-semibold">उधार जमा आया</p>
                <p className="text-lg font-extrabold text-purple-900">₹{todaysTally.todayRepayments}</p>
              </div>
              <div className="bg-slate-900 p-3 rounded-xl text-white">
                <p className="text-[11px] text-amber-300 font-semibold">गल्ले में शुद्ध नकद</p>
                <p className="text-lg font-extrabold">₹{todaysTally.netCashInGalla}</p>
              </div>
            </div>
          </div>

          {/* Admin Navigation Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {[
              { id: 'orders', label: `नए ऑर्डर (${pendingOrdersCount})`, icon: ClipboardList },
              { id: 'pos', label: 'काउंटर बिल (POS)', icon: QrCode },
              { id: 'inventory', label: `स्टॉक (${products.length})`, icon: Package },
              { id: 'udhaar', label: `उधार खाता (${udhaarList.length})`, icon: Users },
              { id: 'bills', label: 'बिल हिस्ट्री / वापसी', icon: RotateCcw },
              { id: 'settings', label: 'सेटिंग्स', icon: Settings }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setAdminTab(tab.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition ${
                    adminTab === tab.id ? 'bg-emerald-600 text-white shadow' : 'bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: ORDERS */}
          {adminTab === 'orders' && (
            <div className="space-y-3">
              {orders.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center text-slate-500 text-sm">
                  अभी तक कोई ऑनलाइन ऑर्डर नहीं आया है।
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
                    <div className="flex flex-wrap justify-between items-start gap-2">
                      <div>
                        <span className="text-xs font-extrabold text-slate-500 mr-2">#{order.id.slice(-6).toUpperCase()}</span>
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">{order.status}</span>
                        <h3 className="font-bold text-slate-900 text-base mt-1">
                          {order.customerName} • <a href={`tel:${order.customerPhone}`} className="text-emerald-700 underline">{order.customerPhone}</a>
                        </h3>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {order.deliveryMode === 'delivery' ? `🚚 होम डिलीवरी: ${order.locality} (${order.landmark})` : '🏪 दुकान से पिकअप'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-extrabold text-emerald-700">₹{order.finalTotal}</p>
                        <p className="text-xs font-bold text-slate-600">{order.paymentMethod}{order.utrNumber ? ` (UTR: ${order.utrNumber})` : ''}</p>
                      </div>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-2.5 text-xs space-y-1">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>{item.nameHi} ({item.displayLabel})</span>
                          <span className="font-bold">₹{item.totalPrice}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {order.status === 'Pending' && (
                        <button onClick={() => handleAcceptOrderAndDeductStock(order)} className="flex-1 bg-emerald-600 text-white py-2 px-3 rounded-xl text-xs font-bold">
                          ✅ ऑर्डर स्वीकारें व स्टॉक घटाएं
                        </button>
                      )}
                      {order.status === 'Accepted & Packing' && (
                        <button onClick={() => updateOrderStatus(order.id, 'Out for Delivery')} className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-xl text-xs font-bold">
                          🛵 डिलीवरी के लिए भेजें
                        </button>
                      )}
                      {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                        <button onClick={() => updateOrderStatus(order.id, 'Delivered')} className="bg-slate-800 text-white py-2 px-3 rounded-xl text-xs font-bold">
                          ✔ डिलीवर पूरा
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 2: POS */}
          {adminTab === 'pos' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 space-y-3">
                <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 flex gap-2">
                  <input type="text" placeholder="आइटम नाम या बारकोड से जोड़ें..." value={posSearch} onChange={(e) => setPosSearch(e.target.value)} className="flex-1 px-3 py-2 border border-slate-300 rounded-xl text-sm" />
                  <button onClick={() => { setScanTarget('pos'); openModalWithHistory(setShowScannerModal); }} className="bg-emerald-600 text-white px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5">
                    <ScanBarcode className="w-4 h-4" /> स्कैन
                  </button>
                </div>

                {pinnedProducts.length > 0 && (
                  <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200">
                    <p className="text-xs font-bold text-slate-600 mb-2 flex items-center gap-1">
                      <Pin className="w-3.5 h-3.5 text-amber-500" /> क्विक बिलिंग आइटम (1-टैप)
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {pinnedProducts.map((p) => (
                        <button key={p.id} onClick={() => addToPosCart(p, 1)} className="text-left p-2.5 rounded-xl border border-slate-200 hover:border-emerald-500 bg-slate-50">
                          <p className="font-bold text-xs text-slate-900 truncate">{p.nameHi}</p>
                          <p className="text-[11px] text-emerald-700 font-bold mt-0.5">₹{p.sellingPrice}/{p.unit}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 max-h-72 overflow-y-auto divide-y">
                  {products
                    .filter((p) => !posSearch.trim() || `${p.nameHi} ${p.nameEn} ${p.barcode || ''}`.toLowerCase().includes(posSearch.toLowerCase()))
                    .slice(0, 20)
                    .map((p) => (
                      <div key={p.id} className="py-2 flex items-center justify-between gap-2">
                        <div>
                          <p className="font-bold text-xs text-slate-900">{p.nameHi}</p>
                          <p className="text-[11px] text-slate-500">₹{p.sellingPrice}/{p.unit} • स्टॉक: {p.stockQty} {p.unit}</p>
                        </div>
                        <div className="flex gap-1">
                          {(p.unit === 'kg' || p.unit === 'L') && (
                            <>
                              <button onClick={() => addToPosCart(p, 0.25)} className="px-2 py-1 bg-amber-100 text-amber-900 rounded-lg text-[11px] font-bold">+250{p.unit === 'kg' ? 'g' : 'ml'}</button>
                              <button onClick={() => addToPosCart(p, 0.5)} className="px-2 py-1 bg-amber-100 text-amber-900 rounded-lg text-[11px] font-bold">+500{p.unit === 'kg' ? 'g' : 'ml'}</button>
                            </>
                          )}
                          <button onClick={() => addToPosCart(p, 1)} className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-xs font-bold">+1 {p.unit}</button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-white p-4 rounded-2xl shadow-sm border border-slate-200 space-y-3">
                <h3 className="font-bold text-slate-900 text-sm">वर्तमान काउंटर बिल</h3>
                <div className="grid grid-cols-2 gap-2">
                  <select value={posCustomerId} onChange={(e) => { setPosCustomerId(e.target.value); const found = udhaarList.find((c) => c.id === e.target.value); setPosCustomerName(found ? found.name : 'काउंटर ग्राहक'); }} className="border border-slate-300 rounded-xl px-2.5 py-2 text-xs font-semibold">
                    <option value="">-- नकद ग्राहक --</option>
                    {udhaarList.map((c) => (<option key={c.id} value={c.id}>{c.name} (₹{c.balance})</option>))}
                  </select>
                  <input type="text" placeholder="ग्राहक नाम" value={posCustomerName} onChange={(e) => setPosCustomerName(e.target.value)} className="border border-slate-300 rounded-xl px-2.5 py-2 text-xs" />
                </div>

                {selectedUdhaarCustomer && selectedUdhaarCustomer.balance >= selectedUdhaarCustomer.creditLimit && (
                  <div className="p-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                    ⚠ चेतावनी: ग्राहक की उधार सीमा (₹{selectedUdhaarCustomer.creditLimit}) पूरी हो चुकी है!
                  </div>
                )}

                <div className="max-h-48 overflow-y-auto divide-y border-y py-1">
                  {posCart.map((item) => {
                    const rate = getEffectiveUnitPrice(item.product, item.normalizedQty);
                    return (
                      <div key={item.product.id} className="py-1.5 flex items-center justify-between text-xs">
                        <span>{item.product.nameHi} ({item.displayLabel})</span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">₹{Math.round(item.normalizedQty * rate)}</span>
                          <button onClick={() => setPosCart((prev) => prev.filter((i) => i.product.id !== item.product.id))} className="text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between"><span>उप-कुल:</span><span className="font-bold">₹{posTotals.subtotal}</span></div>
                  <div className="flex justify-between items-center">
                    <span>छूट (₹):</span>
                    <input type="number" min={0} value={posDiscount} onChange={(e) => setPosDiscount(Math.max(0, Number(e.target.value)))} className="w-20 border rounded-lg px-2 py-1 text-right font-bold" />
                  </div>
                  <div className="flex justify-between text-base font-extrabold text-emerald-700 pt-1 border-t">
                    <span>कुल बिल:</span><span>₹{posTotals.finalTotal}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs bg-slate-50 p-2 rounded-xl border">
                  <div><label className="text-[10px] font-bold">नकद</label><input type="number" min={0} value={posCashPaid} onChange={(e) => setPosCashPaid(Number(e.target.value))} className="w-full border rounded px-2 py-1 font-bold" /></div>
                  <div><label className="text-[10px] font-bold">UPI</label><input type="number" min={0} value={posUpiPaid} onChange={(e) => setPosUpiPaid(Number(e.target.value))} className="w-full border rounded px-2 py-1 font-bold" /></div>
                  <div><label className="text-[10px] font-bold">उधार</label><input type="number" min={0} value={posUdhaarPaid} onChange={(e) => setPosUdhaarPaid(Number(e.target.value))} className="w-full border rounded px-2 py-1 font-bold text-amber-800" /></div>
                </div>

                {posUpiPaid > 0 && (
                  <div className="flex flex-col items-center bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                    <QRCodeSVG value={`upi://pay?pa=${settings.upiId}&pn=${encodeURIComponent(settings.shopNameEn)}&am=${posUpiPaid}&cu=INR`} size={120} />
                    <p className="text-xs font-bold text-emerald-900 mt-1">UPI स्कैन करें: ₹{posUpiPaid}</p>
                  </div>
                )}

                <button onClick={handleCompletePosBill} disabled={posCart.length === 0} className="w-full bg-emerald-600 disabled:opacity-40 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2">
                  <Printer className="w-4 h-4" /> बिल सेव करें और रसीद प्रिंट करें
                </button>
              </div>
            </div>
          )}

             {/* TAB 3: INVENTORY */}
          {adminTab === 'inventory' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2 justify-between bg-white p-3 rounded-2xl border">
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => { setEditingProduct(null); setProdForm({ nameHi: '', nameEn: '', category: 'आटा-दाल-चावल', unit: 'kg', mrp: 0, sellingPrice: 0, stockQty: 20, lowStockAlert: 5, inStock: true, isPinned: false }); openModalWithHistory(setShowProductModal); }} className="bg-emerald-600 text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1">
                    <Plus className="w-4 h-4" /> नया आइटम
                  </button>
                  <button onClick={shareWholesalerRestockList} className="bg-amber-500 text-emerald-950 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1">
                    <Share2 className="w-4 h-4" /> मंडी लिस्ट ({lowStockProducts.length})
                  </button>
                  <button onClick={() => openModalWithHistory(setShowQrSheetModal)} className="bg-slate-800 text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1">
                    <QrCode className="w-4 h-4" /> A4 QR लेबल
                  </button>
                </div>
                <button onClick={() => downloadCsvReport('ashok-kirana-stock.csv', ['Name Hi', 'Name En', 'Unit', 'MRP', 'Price', 'Stock'], products.map((p) => [p.nameHi, p.nameEn, p.unit, p.mrp, p.sellingPrice, p.stockQty]))} className="bg-slate-100 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1">
                  <FileSpreadsheet className="w-4 h-4" /> CSV
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {products.map((p) => (
                  <div key={p.id} className="bg-white p-3.5 rounded-2xl border flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{p.nameHi}</p>
                      <p className="text-xs text-slate-500">₹{p.sellingPrice}/{p.unit} • स्टॉक: {p.stockQty} {p.unit}</p>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button onClick={async () => { const next = !p.inStock; await updateDoc(doc(db, 'products', p.id), { inStock: next }).catch(() => {}); setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, inStock: next } : x))); }} className={`px-2 py-1 rounded-lg text-[11px] font-bold ${p.inStock ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                        {p.inStock ? 'उपलब्ध' : 'खत्म'}
                      </button>
                      <button onClick={() => { setEditingProduct(p); setProdForm(p); openModalWithHistory(setShowProductModal); }} className="p-2 bg-slate-100 rounded-lg">
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: UDHAAR */}
          {adminTab === 'udhaar' && (
            <div className="space-y-3">
              <div className="flex justify-between bg-white p-3 rounded-2xl border">
                <button onClick={() => openModalWithHistory(setShowUdhaarModal)} className="bg-emerald-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1">
                  <Plus className="w-4 h-4" /> नया उधार ग्राहक
                </button>
                <button onClick={() => downloadCsvReport('ashok-kirana-udhaar.csv', ['Name', 'Phone', 'Village', 'Balance'], udhaarList.map((c) => [c.name, c.phone, c.village, c.balance]))} className="bg-slate-100 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1">
                  <FileSpreadsheet className="w-4 h-4" /> उधार CSV
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {udhaarList.map((cust) => (
                  <div key={cust.id} className="bg-white p-4 rounded-2xl border space-y-3">
                    <div className="flex justify-between">
                      <div>
                        <h3 className="font-bold text-base">{cust.name}</h3>
                        <p className="text-xs text-slate-500">{cust.phone} • {cust.village}</p>
                      </div>
                      <p className="text-xl font-extrabold text-red-600">₹{cust.balance}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => { setActiveTxCustomer(cust); setTxType('repayment'); setTxAmount(0); }} className="flex-1 bg-emerald-600 text-white py-2 rounded-xl text-xs font-bold">+ जमा</button>
                      <button onClick={() => { setActiveTxCustomer(cust); setTxType('udhaar'); setTxAmount(0); }} className="flex-1 bg-amber-100 text-amber-900 py-2 rounded-xl text-xs font-bold">+ उधार</button>
                      <a href={`https://wa.me/91${cust.phone}?text=${encodeURIComponent(`नमस्ते ${cust.name} जी, ${settings.shopNameHi} पर आपका कुल बकाया उधार ₹${cust.balance} है। UPI: ${settings.upiId}`)}`} target="_blank" rel="noreferrer" className="bg-green-100 text-green-800 px-3 py-2 rounded-xl flex items-center">
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: BILLS */}
          {adminTab === 'bills' && (
            <div className="space-y-3">
              {bills.map((bill) => (
                <div key={bill.id} className="bg-white p-4 rounded-2xl border flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <p className="font-bold text-sm">{bill.customerName} ({bill.status})</p>
                    <p className="text-xs text-slate-500">₹{bill.finalTotal} • {new Date(bill.createdAt).toLocaleString('hi-IN')}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => printThermalReceipt(bill)} className="bg-slate-100 px-3 py-1.5 rounded-xl text-xs font-bold">प्रिंट</button>
                    {bill.status === 'Completed' && (
                      <button onClick={() => handleCancelOrReturnBill(bill)} className="bg-red-50 text-red-700 border border-red-200 px-3 py-1.5 rounded-xl text-xs font-bold">कैंसिल / वापसी</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 6: SETTINGS */}
          {adminTab === 'settings' && (
            <div className="bg-white p-4 rounded-2xl border space-y-3 text-xs">
              <h3 className="font-bold text-base">दुकान व ऑफर सेटिंग्स</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label className="font-bold">UPI ID</label><input type="text" value={settings.upiId} onChange={(e) => setSettings({ ...settings, upiId: e.target.value })} className="w-full mt-1 border rounded-xl px-3 py-2" /></div>
                <div><label className="font-bold">WhatsApp नंबर</label><input type="text" value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value, whatsappNumber: `91${e.target.value.replace(/\D/g, '').slice(-10)}` })} className="w-full mt-1 border rounded-xl px-3 py-2" /></div>
                <div><label className="font-bold">₹50 छूट न्यूनतम ऑर्डर (₹)</label><input type="number" value={settings.cartOfferMinAmount} onChange={(e) => setSettings({ ...settings, cartOfferMinAmount: Number(e.target.value) })} className="w-full mt-1 border rounded-xl px-3 py-2" /></div>
                <div><label className="font-bold">फ्री डिलीवरी न्यूनतम ऑर्डर (₹)</label><input type="number" value={settings.freeDeliveryMinAmount} onChange={(e) => setSettings({ ...settings, freeDeliveryMinAmount: Number(e.target.value) })} className="w-full mt-1 border rounded-xl px-3 py-2" /></div>
                <div><label className="font-bold">डिलीवरी दायरा (km)</label><input type="number" value={settings.maxDeliveryRadiusKm} onChange={(e) => setSettings({ ...settings, maxDeliveryRadiusKm: Number(e.target.value) })} className="w-full mt-1 border rounded-xl px-3 py-2" /></div>
                <div><label className="font-bold">एडमिन PIN</label><input type="text" value={settings.adminPin} onChange={(e) => setSettings({ ...settings, adminPin: e.target.value })} className="w-full mt-1 border rounded-xl px-3 py-2" /></div>
              </div>
              <button onClick={async () => { await setDoc(doc(db, 'store_settings', 'main'), settings, { merge: true }).catch(() => {}); alert('सेटिंग्स सेव हो गईं!'); }} className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold">
                सेव करें
              </button>
            </div>
          )}
        </div>

        {/* Admin Modals */}
        {showProductModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <form onSubmit={handleSaveProduct} className="bg-white w-full max-w-md rounded-3xl p-5 max-h-[90vh] overflow-y-auto space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-base">{editingProduct ? 'आइटम सुधारें' : 'नया आइटम'}</h3>
                <button type="button" onClick={() => setShowProductModal(false)}><X className="w-5 h-5" /></button>
              </div>
              <input required placeholder="हिंदी नाम *" value={prodForm.nameHi || ''} onChange={(e) => setProdForm({ ...prodForm, nameHi: e.target.value })} className="w-full border rounded-xl px-3 py-2" />
              <input placeholder="English Name" value={prodForm.nameEn || ''} onChange={(e) => setProdForm({ ...prodForm, nameEn: e.target.value })} className="w-full border rounded-xl px-3 py-2" />
              <div className="grid grid-cols-2 gap-2">
                <select value={prodForm.category} onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })} className="border rounded-xl px-2.5 py-2">
                  {CATEGORIES.slice(1).map((c) => (<option key={c} value={c}>{c}</option>))}
                </select>
                <select value={prodForm.unit} onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value as any })} className="border rounded-xl px-2.5 py-2">
                  <option value="kg">किलो (kg)</option>
                  <option value="L">लीटर (L)</option>
                  <option value="pkt">पैकेट (pkt)</option>
                  <option value="pcs">नग (pcs)</option>
                </select>
                <input type="number" placeholder="MRP (₹)" value={prodForm.mrp || ''} onChange={(e) => setProdForm({ ...prodForm, mrp: Number(e.target.value) })} className="border rounded-xl px-3 py-2" />
                <input required type="number" placeholder="बिक्री रेट (₹) *" value={prodForm.sellingPrice || ''} onChange={(e) => setProdForm({ ...prodForm, sellingPrice: Number(e.target.value) })} className="border rounded-xl px-3 py-2" />
                <input type="number" step="0.01" placeholder="स्टॉक मात्रा" value={prodForm.stockQty ?? 0} onChange={(e) => setProdForm({ ...prodForm, stockQty: Number(e.target.value) })} className="border rounded-xl px-3 py-2" />
                <input type="number" placeholder="कम स्टॉक अलर्ट" value={prodForm.lowStockAlert ?? 5} onChange={(e) => setProdForm({ ...prodForm, lowStockAlert: Number(e.target.value) })} className="border rounded-xl px-3 py-2" />
              </div>
              <div className="flex gap-2">
                <input placeholder="बारकोड / QR ID" value={prodForm.barcode || ''} onChange={(e) => setProdForm({ ...prodForm, barcode: e.target.value })} className="flex-1 border rounded-xl px-3 py-2" />
                <button type="button" onClick={() => { setScanTarget('inventory'); openModalWithHistory(setShowScannerModal); }} className="bg-slate-800 text-white px-3 py-2 rounded-xl"><ScanBarcode className="w-4 h-4" /></button>
              </div>
              <div>
                <label className="font-bold flex items-center gap-1"><Camera className="w-4 h-4" /> फोटो अपलोड (&lt;30KB):</label>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="w-full mt-1" />
              </div>
              <label className="flex items-center gap-2 font-bold">
                <input type="checkbox" checked={Boolean(prodForm.isPinned)} onChange={(e) => setProdForm({ ...prodForm, isPinned: e.target.checked })} />
                POS में पिन करें
              </label>
              <button type="submit" className="w-full bg-emerald-600 text-white py-2.5 rounded-xl font-bold text-sm">आइटम सेव करें</button>
            </form>
          </div>
        )}

        {showScannerModal && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-sm rounded-3xl p-4 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-sm">बारकोड / QR स्कैनर</h3>
                <button onClick={() => setShowScannerModal(false)}><X className="w-5 h-5" /></button>
              </div>
              <div id="qr-reader-box" className="w-full rounded-2xl overflow-hidden bg-black min-h-[220px]" />
            </div>
          </div>
        )}

        {showQrSheetModal && (
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-2xl rounded-3xl p-5 max-h-[90vh] overflow-y-auto space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-base">A4 QR लेबल शीट</h3>
                <div className="flex gap-2">
                  <button onClick={() => window.print()} className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold">प्रिंट करें</button>
                  <button onClick={() => setShowQrSheetModal(false)}><X className="w-5 h-5" /></button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {products.slice(0, 12).map((p) => (
                  <div key={p.id} className="border border-dashed border-slate-400 rounded-xl p-3 flex flex-col items-center text-center">
                    <QRCodeSVG value={p.barcode || p.id} size={76} />
                    <p className="font-bold text-xs mt-1.5">{p.nameHi}</p>
                    <p className="text-[11px] text-slate-600">₹{p.sellingPrice}/{p.unit}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {showUdhaarModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <form onSubmit={handleAddUdhaarCustomer} className="bg-white w-full max-w-sm rounded-3xl p-5 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-base">नया उधार ग्राहक</h3>
                <button type="button" onClick={() => setShowUdhaarModal(false)}><X className="w-5 h-5" /></button>
              </div>
              <input required placeholder="पूरा नाम" value={newUdhName} onChange={(e) => setNewUdhName(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm" />
              <input required placeholder="मोबाइल नंबर" value={newUdhPhone} onChange={(e) => setNewUdhPhone(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm" />
              <input placeholder="गाँव / पता" value={newUdhVillage} onChange={(e) => setNewUdhVillage(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm" />
              <input type="number" placeholder="उधार सीमा (₹3000)" value={newUdhLimit} onChange={(e) => setNewUdhLimit(Number(e.target.value))} className="w-full border rounded-xl px-3 py-2 text-sm" />
              <button type="submit" className="w-full bg-emerald-600 text-white py-2.5 rounded-xl font-bold text-sm">खाता बनाएं</button>
            </form>
          </div>
        )}

        {activeTxCustomer && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <form onSubmit={handleRecordUdhaarTx} className="bg-white w-full max-w-sm rounded-3xl p-5 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-base">{activeTxCustomer.name} ({txType === 'repayment' ? 'जमा' : 'उधार'})</h3>
                <button type="button" onClick={() => setActiveTxCustomer(null)}><X className="w-5 h-5" /></button>
              </div>
              <input required type="number" min={1} placeholder="राशि (₹)" value={txAmount || ''} onChange={(e) => setTxAmount(Number(e.target.value))} className="w-full border rounded-xl px-3 py-2.5 text-base font-bold" />
              <input type="text" placeholder="नोट (वैकल्पिक)" value={txNote} onChange={(e) => setTxNote(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm" />
              <button type="submit" className="w-full bg-emerald-600 text-white py-2.5 rounded-xl font-bold text-sm">सेव करें</button>
            </form>
          </div>
        )}
      </div>
    );
  return (
    <div className="min-h-screen bg-amber-50/40 pb-24">
      {swUpdateAvailable && (
        <div className="bg-amber-400 text-emerald-950 px-4 py-2 text-xs font-bold flex items-center justify-between">
          <span>नया ऐप अपडेट उपलब्ध है!</span>
          <button onClick={() => window.location.reload()} className="bg-emerald-900 text-white px-3 py-1 rounded-lg">
            Refresh करें
          </button>
        </div>
      )}

      {/* Storefront Top Header with Official Icon */}
      <header className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-green-700 text-white shadow-md sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <StoreIconBadge size="sm" />
              <div>
                <h1 className="text-lg sm:text-xl font-extrabold leading-tight text-white">
                  {settings.shopNameHi}
                </h1>
                <p className="text-xs text-emerald-100 font-medium">
                  {settings.shopNameEn} • Manohar Thana
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => openModalWithHistory(setShowMyOrdersModal)}
                className="bg-white/15 hover:bg-white/25 px-2.5 py-1.5 rounded-xl text-xs font-bold"
              >
                मेरे ऑर्डर
              </button>
              <button
                onClick={() => setAppMode('login')}
                title="दुकानदार लॉगिन"
                className="bg-white/15 hover:bg-white/25 p-2 rounded-xl"
              >
                <Lock className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className={`px-2 py-0.5 rounded-full font-bold ${settings.isShopOpen ? 'bg-amber-400 text-emerald-950' : 'bg-red-500 text-white'}`}>
              {settings.isShopOpen ? '● दुकान खुली है' : '● दुकान बंद (प्री-ऑर्डर चालू)'}
            </span>
            <span className="bg-white/15 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Truck className="w-3 h-3" /> {settings.maxDeliveryRadiusKm} किमी होम डिलीवरी
            </span>
            <span className="bg-white/15 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Clock className="w-3 h-3" /> {settings.minDeliveryTimeMinutes}–60 मिनट
            </span>
            <a href={`tel:${settings.phone}`} className="bg-white text-emerald-800 font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ml-auto">
              <Phone className="w-3 h-3" /> {settings.phone}
            </a>
          </div>
        </div>
      </header>

      {/* Promotional Offer Banner */}
      <div className="bg-amber-400 text-emerald-950 px-4 py-2 text-center text-xs font-extrabold shadow-inner">
        <Sparkles className="w-3.5 h-3.5 inline mr-1" />
        ₹{settings.cartOfferMinAmount}+ की खरीदारी पर ₹{settings.cartOfferDiscountAmount} की सीधी छूट • ₹{settings.freeDeliveryMinAmount}+ पर फ्री होम डिलीवरी!
      </div>

      <main className="max-w-4xl mx-auto px-4 pt-3 space-y-3">
        {/* Search Bar + Voice Mic */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="सामान खोजें (जैसे आटा, चीनी, तेल, दाल, नमक...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-emerald-200 rounded-2xl pl-10 pr-10 py-2.5 text-sm shadow-sm focus:outline-none focus:border-emerald-600"
            />
            <button
              onClick={startVoiceSearch}
              title="बोलकर खोजें"
              className={`absolute right-2 top-1.5 p-1.5 rounded-xl ${isListeningVoice ? 'bg-red-500 text-white animate-pulse' : 'bg-emerald-50 text-emerald-700'}`}
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={() => setDiscountOnly(!discountOnly)}
            className={`px-3 rounded-2xl text-xs font-bold border transition shrink-0 ${discountOnly ? 'bg-amber-500 text-emerald-950 border-amber-600' : 'bg-white text-slate-700 border-slate-200'}`}
          >
            % छूट
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${selectedCategory === cat ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-200'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredProducts.slice(0, visibleProductCount).map((product) => {
            const cartItem = cart.find((c) => c.product.id === product.id);
            const discountPct = product.mrp > product.sellingPrice ? Math.round(((product.mrp - product.sellingPrice) / product.mrp) * 100) : 0;

            return (
              <div key={product.id} className={`bg-white rounded-2xl p-3.5 shadow-sm border border-emerald-100 flex flex-col justify-between gap-3 ${!product.inStock ? 'opacity-65' : ''}`}>
                <div className="flex gap-3">
                  {product.image ? (
                    <img src={product.image} alt={product.nameEn} className="w-16 h-16 rounded-xl object-cover border shrink-0" />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-emerald-50 to-amber-50 border border-emerald-100 flex flex-col items-center justify-center text-emerald-800 shrink-0">
                      <Package className="w-6 h-6 text-emerald-600" />
                      <span className="text-[10px] font-bold mt-0.5">{product.unit}</span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${product.inStock ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                        {product.inStock ? 'उपलब्ध / In Stock' : 'स्टॉक खत्म'}
                      </span>
                      {discountPct > 0 && (
                        <span className="text-[10px] font-extrabold bg-amber-400 text-emerald-950 px-2 py-0.5 rounded-full">
                          {discountPct}% OFF
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm mt-1 leading-snug">{product.nameHi}</h3>
                    <p className="text-[11px] text-slate-500 truncate">{product.nameEn}</p>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-base font-extrabold text-emerald-700">
                        ₹{product.sellingPrice}<span className="text-xs font-normal text-slate-500">/{product.unit}</span>
                      </span>
                      {product.mrp > product.sellingPrice && <span className="text-xs text-slate-400 line-through">₹{product.mrp}</span>}
                    </div>
                  </div>
                </div>

                {product.inStock && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    {product.unit === 'kg' || product.unit === 'L' ? (
                      <div className="flex gap-1">
                        {[
                          { label: product.unit === 'kg' ? '250g' : '250ml', val: 0.25 },
                          { label: product.unit === 'kg' ? '500g' : '500ml', val: 0.5 },
                          { label: `1${product.unit}`, val: 1 },
                          { label: `2${product.unit}`, val: 2 }
                        ].map((pill) => (
                          <button key={pill.label} onClick={() => addToCart(product, pill.val)} className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold border border-emerald-200">
                            +{pill.label}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-500">ताज़ा स्टॉक उपलब्ध</span>
                    )}

                    {cartItem ? (
                      <div className="flex items-center gap-1.5 bg-emerald-600 text-white rounded-xl px-2 py-1">
                        <button onClick={() => updateCartItemQty(product.id, cartItem.normalizedQty - (product.unit === 'kg' || product.unit === 'L' ? 0.25 : 1))}>
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-extrabold px-1">{cartItem.displayLabel}</span>
                        <button onClick={() => addToCart(product, product.unit === 'kg' || product.unit === 'L' ? 0.25 : 1)}>
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => addToCart(product, 1)} className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1">
                        <Plus className="w-3.5 h-3.5" /> जोड़ें
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredProducts.length > visibleProductCount && (
          <div className="text-center pt-2">
            <button onClick={() => setVisibleProductCount((c) => c + 30)} className="bg-white border border-emerald-300 text-emerald-800 px-5 py-2 rounded-xl text-xs font-bold shadow-sm">
              और सामान देखें ({filteredProducts.length - visibleProductCount} शेष)
            </button>
          </div>
        )}

        <footer className="bg-white rounded-2xl p-4 border border-slate-200 text-center space-y-1 text-xs text-slate-600 mt-6">
          <p className="font-bold text-slate-900">{settings.shopNameHi}</p>
          <p>{settings.address}</p>
          <p>WhatsApp व संपर्क: <strong>{settings.phone}</strong> • समय: {settings.deliveryHoursText}</p>
        </footer>
      </main>

      {/* Sticky Bottom Cart Bar */}
      {cart.length > 0 && (
        <div className="fixed bottom-3 left-3 right-3 z-40 max-w-4xl mx-auto">
          <button onClick={() => openModalWithHistory(setShowCartModal)} className="w-full bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-3.5 rounded-2xl shadow-xl flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="bg-amber-400 text-emerald-950 font-extrabold w-8 h-8 rounded-xl flex items-center justify-center text-sm">
                {cart.length}
              </div>
              <div className="text-left">
                <p className="text-xs text-emerald-100">
                  कुल: ₹{cartSummary.finalTotal} {cartSummary.offerDiscount > 0 ? `(₹${cartSummary.offerDiscount} छूट लागू!)` : ''}
                </p>
                <p className="text-sm font-extrabold">कार्ट देखें व ऑर्डर भेजें</p>
              </div>
            </div>
            <ShoppingCart className="w-5 h-5 text-amber-300" />
          </button>
        </div>
      )}

      {/* Customer Cart & Checkout Modal */}
      {showCartModal && (
        <div className="fixed inset-0 bg-black/65 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-5 max-h-[92vh] overflow-y-auto space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-extrabold text-lg text-slate-900">आपकी किराना टोकरी (Cart)</h2>
              <button onClick={() => setShowCartModal(false)}><X className="w-5 h-5" /></button>
            </div>

            <div className="space-y-1.5">
              {cartSummary.amountForOffer > 0 ? (
                <div className="bg-amber-50 border border-amber-200 text-amber-900 px-3 py-2 rounded-xl text-xs font-bold">
                  🎉 ₹{cartSummary.amountForOffer} का सामान और जोड़ें और ₹{settings.cartOfferDiscountAmount} की सीधी छूट पाएं!
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-xl text-xs font-bold">
                  ✅ बधाई हो! ₹{settings.cartOfferMinAmount}+ ऑर्डर पर ₹{settings.cartOfferDiscountAmount} की छूट लागू हो गई है।
                </div>
              )}

              {deliveryMode === 'delivery' &&
                (cartSummary.amountForFreeDelivery > 0 ? (
                  <div className="bg-blue-50 border border-blue-200 text-blue-900 px-3 py-2 rounded-xl text-xs font-bold">
                    🚚 ₹{cartSummary.amountForFreeDelivery} का सामान और जोड़ें और फ्री होम डिलीवरी पाएं!
                  </div>
                ) : (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-xl text-xs font-bold">
                    ✅ ₹{settings.freeDeliveryMinAmount}+ ऑर्डर पर होम डिलीवरी पूरी तरह FREE है!
                  </div>
                ))}
            </div>

            <div className="divide-y border-y">
              {cart.map((item) => {
                const rate = getEffectiveUnitPrice(item.product, item.normalizedQty);
                return (
                  <div key={item.product.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-sm text-slate-900">{item.product.nameHi}</p>
                      <p className="text-xs text-slate-500">{item.displayLabel} × ₹{rate}/{item.product.unit}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm">₹{Math.round(item.normalizedQty * rate)}</span>
                      <button onClick={() => updateCartItemQty(item.product.id, 0)} className="text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setDeliveryMode('delivery')} className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${deliveryMode === 'delivery' ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                <Truck className="w-4 h-4" /> होम डिलीवरी ({settings.maxDeliveryRadiusKm}km)
              </button>
              <button type="button" onClick={() => setDeliveryMode('pickup')} className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${deliveryMode === 'pickup' ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                <Store className="w-4 h-4" /> दुकान से खुद लें (FREE)
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <input type="text" placeholder="आपका नाम *" value={custName} onChange={(e) => setCustName(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
                <input type="tel" placeholder="मोबाइल नंबर *" value={custPhone} onChange={(e) => setCustPhone(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
              </div>

              {deliveryMode === 'delivery' && (
                <>
                  <div className="flex gap-2">
                    <select value={selectedLocality} onChange={(e) => setSelectedLocality(e.target.value)} className="flex-1 border border-slate-300 rounded-xl px-3 py-2.5 text-sm">
                      {settings.localities.map((loc) => (<option key={loc} value={loc}>{loc}</option>))}
                    </select>
                    <button type="button" onClick={checkCustomerGpsDistance} className="bg-blue-50 text-blue-700 border border-blue-200 px-3 py-2 rounded-xl font-bold flex items-center gap-1 shrink-0">
                      <MapPin className="w-4 h-4" /> {gpsChecking ? 'जांच...' : 'GPS दूरी'}
                    </button>
                  </div>
                  {gpsDistanceKm !== null && (
                    <p className={`font-bold ${gpsDistanceKm <= settings.maxDeliveryRadiusKm ? 'text-emerald-700' : 'text-red-600'}`}>
                      आपकी दूरी: {gpsDistanceKm} km (अधिकतम सीमा: {settings.maxDeliveryRadiusKm} km)
                    </p>
                  )}
                  <input type="text" placeholder="पूरा पता / नज़दीकी पहचान (Landmark) *" value={landmark} onChange={(e) => setLandmark(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
                </>
              )}
            </div>

            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setPaymentMethod('COD')} className={`py-2 rounded-xl text-xs font-bold border ${paymentMethod === 'COD' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                  💵 कैश ऑन डिलीवरी (COD)
                </button>
                <button type="button" onClick={() => setPaymentMethod('UPI')} className={`py-2 rounded-xl text-xs font-bold border ${paymentMethod === 'UPI' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                  📱 अभी UPI से भुगतान करें
                </button>
              </div>

                  {paymentMethod === 'UPI' && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex flex-col items-center space-y-2">
                  <QRCodeSVG value={`upi://pay?pa=${settings.upiId}&pn=${encodeURIComponent(settings.shopNameEn)}&am=${cartSummary.finalTotal}&cu=INR`} size={140} />
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-emerald-950">{settings.upiId}</span>
                    <button type="button" onClick={() => { navigator.clipboard.writeText(settings.upiId); setCopiedUpi(true); setTimeout(() => setCopiedUpi(false), 2000); }} className="bg-white border border-emerald-300 px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1">
                      {copiedUpi ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />} {copiedUpi ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <input type="text" maxLength={12} placeholder="12-अंकों का UPI UTR नंबर (वैकल्पिक)" value={utrNumber} onChange={(e) => setUtrNumber(e.target.value)} className="w-full bg-white border border-emerald-300 rounded-xl px-3 py-2 text-xs text-center" />
                </div>
              )}
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl space-y-1 text-xs border border-slate-200">
              <div className="flex justify-between"><span>सामान का कुल मूल्य:</span><span className="font-bold">₹{cartSummary.subtotal}</span></div>
              <div className="flex justify-between text-emerald-700 font-bold"><span>₹{settings.cartOfferMinAmount}+ विशेष छूट:</span><span>-₹{cartSummary.offerDiscount}</span></div>
              <div className="flex justify-between"><span>होम डिलीवरी शुल्क:</span><span className="font-bold">{cartSummary.deliveryFee === 0 ? 'FREE (₹0)' : `₹${cartSummary.deliveryFee}`}</span></div>
              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-1.5 border-t"><span>कुल देय राशि:</span><span>₹{cartSummary.finalTotal}</span></div>
            </div>

            <button type="button" onClick={handlePlaceOrder} className="w-full bg-green-600 hover:bg-green-700 text-white py-3.5 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg">
              <MessageCircle className="w-5 h-5" /> WhatsApp पर ऑर्डर भेजें
            </button>
          </div>
        </div>
      )}

      {/* Customer Live Order Tracker */}
      {showMyOrdersModal && (
        <div className="fixed inset-0 bg-black/65 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-5 max-h-[85vh] overflow-y-auto space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-base">मेरे ऑर्डर (Live Status)</h3>
              <button onClick={() => setShowMyOrdersModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <input type="tel" placeholder="अपना 10-अंकों का मोबाइल नंबर डालें" value={custPhone} onChange={(e) => setCustPhone(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            {myOrdersList.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">इस नंबर पर अभी कोई ऑर्डर नहीं मिला।</p>
            ) : (
              myOrdersList.map((ord) => (
                <div key={ord.id} className="border rounded-2xl p-3 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold">#{ord.id.slice(-6).toUpperCase()}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">{ord.status}</span>
                  </div>
                  <p className="text-slate-600">कुल राशि: <strong>₹{ord.finalTotal}</strong> • {ord.paymentMethod}</p>
                  {ord.status === 'Pending' && (
                    <button onClick={() => updateOrderStatus(ord.id, 'Cancelled')} className="text-red-600 font-bold underline flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> ऑर्डर रद्द करें
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
  }                                                                                                                                                                                              }
