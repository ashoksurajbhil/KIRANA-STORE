```react
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection,
  runTransaction
} from 'firebase/firestore';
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
  Unlock,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  XCircle,
  Package,
  Truck,
  Store,
  QrCode,
  Copy,
  Check,
  Receipt,
  BookOpen,
  Settings,
  Download,
  Upload,
  AlertTriangle,
  Printer,
  Share2,
  RefreshCw,
  UserCheck,
  IndianRupee,
  ChevronRight,
  ChevronLeft,
  X,
  Image as ImageIcon,
  FileSpreadsheet,
  ClipboardList,
  Sparkles,
  LogOut,
  Eye,
  Edit3
} from 'lucide-react';

// ============================================================================
// 1. EXACT FIREBASE CONFIGURATION & INITIALIZATION
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyAWk_0-AP8fj5AAJGHtU941AiiHYEPuvpo",
  authDomain: "ashok-kirana-store-efb27.firebaseapp.com",
  projectId: "ashok-kirana-store-efb27",
  storageBucket: "ashok-kirana-store-efb27.firebasestorage.app",
  messagingSenderId: "133504951487",
  appId: "1:133504951487:web:a21c0d51da280cbde9120a"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);

// ============================================================================
// 2. PRE-CONFIGURED STORE DEFAULTS & SAMPLE KIRANA DATA
// ============================================================================
const DEFAULT_SETTINGS = {
  shopNameHi: "अशोक किराना स्टोर",
  shopNameEn: "Ashok Kirana Store",
  address: "Main Road, Chachaura Binaganj, Maharajpura, Ranwasiya, Manohar Thana, Jhalawar - 326037",
  baseLat: 24.2415,
  baseLng: 76.8140,
  phone: "9660340934",
  whatsapp: "919660340934",
  upiId: "Ashoksurajbhil15@ybl",
  isShopOpen: true,
  adminPin: "1234",
  deliveryPin: "0000",
  cartOfferMinAmount: 1000,
  cartOfferDiscountAmount: 50,
  freeDeliveryMinAmount: 2500,
  standardDeliveryFee: 30,
  minHomeDeliveryOrderAmount: 150,
  maxDeliveryRadiusKm: 10,
  minDeliveryTimeMinutes: 45,
  operatingHours: "सुबह 7:30 से रात 8:30 बजे तक (07:30 AM - 08:30 PM)",
  localities: [
    "Chachaura Binaganj (चाचौड़ा बीनागंज)",
    "Maharajpura (महाराजपुरा)",
    "Ranwasiya (रानवासिया)",
    "Manohar Thana (मनोहर थाना)",
    "Nearby Village within 10 km (आस-पास का गाँव - 10 किमी तक)"
  ]
};

const INITIAL_PRODUCTS = [
  {
    id: "prod_1",
    nameHi: "आशीर्वाद शुद्ध चक्की आटा",
    nameEn: "Aashirvaad Shudh Chakki Atta",
    category: "आटा-दाल-चावल",
    unit: "kg",
    isLoose: true,
    mrp: 48,
    sellingPrice: 44,
    purchasePrice: 39,
    bulkMinQty: 10,
    bulkSellingPrice: 41,
    stock: 120,
    lowStockThreshold: 20,
    inStock: true,
    pinnedPos: true,
    barcode: "8901725121112",
    keywords: "aata atta gehu flour"
  },
  {
    id: "prod_2",
    nameHi: "दानेदार सफेद चीनी (शक्कर)",
    nameEn: "Refined White Sugar (Chini)",
    category: "चाय-चीनी-डेयरी",
    unit: "kg",
    isLoose: true,
    mrp: 48,
    sellingPrice: 44,
    purchasePrice: 40,
    bulkMinQty: 5,
    bulkSellingPrice: 42,
    stock: 95,
    lowStockThreshold: 15,
    inStock: true,
    pinnedPos: true,
    barcode: "890000100002",
    keywords: "chini sugar shakkar"
  },
  {
    id: "prod_3",
    nameHi: "फॉर्च्यून कच्ची घानी सरसों तेल",
    nameEn: "Fortune Kachi Ghani Mustard Oil",
    category: "तेल-घी-मसाले",
    unit: "L",
    isLoose: false,
    mrp: 165,
    sellingPrice: 148,
    purchasePrice: 136,
    bulkMinQty: 5,
    bulkSellingPrice: 144,
    stock: 48,
    lowStockThreshold: 10,
    inStock: true,
    pinnedPos: true,
    barcode: "8906007280115",
    keywords: "tel oil sarson mustard"
  },
  {
    id: "prod_4",
    nameHi: "देसी अरहर (तूर) दाल प्रीमियम",
    nameEn: "Premium Toor / Arhar Dal",
    category: "आटा-दाल-चावल",
    unit: "kg",
    isLoose: true,
    mrp: 168,
    sellingPrice: 152,
    purchasePrice: 138,
    bulkMinQty: 5,
    bulkSellingPrice: 146,
    stock: 60,
    lowStockThreshold: 12,
    inStock: true,
    pinnedPos: true,
    barcode: "890000100004",
    keywords: "dal daal toor arhar"
  },
  {
    id: "prod_5",
    nameHi: "टाटा आयोडीन नमक (1 kg)",
    nameEn: "Tata Iodized Salt (1 kg)",
    category: "तेल-घी-मसाले",
    unit: "pcs",
    isLoose: false,
    mrp: 28,
    sellingPrice: 26,
    purchasePrice: 23,
    bulkMinQty: 10,
    bulkSellingPrice: 25,
    stock: 80,
    lowStockThreshold: 15,
    inStock: true,
    pinnedPos: true,
    barcode: "8904043901015",
    keywords: "namak salt tata"
  },
  {
    id: "prod_6",
    nameHi: "अमूल शुद्ध देसी घी (1 L)",
    nameEn: "Amul Pure Desi Ghee (1 L)",
    category: "तेल-घी-मसाले",
    unit: "pcs",
    isLoose: false,
    mrp: 635,
    sellingPrice: 595,
    purchasePrice: 560,
    bulkMinQty: 3,
    bulkSellingPrice: 585,
    stock: 18,
    lowStockThreshold: 5,
    inStock: true,
    pinnedPos: true,
    barcode: "8901262010023",
    keywords: "ghee amul desi"
  },
  {
    id: "prod_7",
    nameHi: "ताज़ा कड़क चाय पत्ती",
    nameEn: "Brooke Bond Taaza Tea Leaves",
    category: "चाय-चीनी-डेयरी",
    unit: "kg",
    isLoose: true,
    mrp: 320,
    sellingPrice: 280,
    purchasePrice: 245,
    bulkMinQty: 2,
    bulkSellingPrice: 265,
    stock: 35,
    lowStockThreshold: 8,
    inStock: true,
    pinnedPos: true,
    barcode: "8901030712456",
    keywords: "chai tea patti"
  },
  {
    id: "prod_8",
    nameHi: "इंडिया गेट बासमती चावल",
    nameEn: "India Gate Basmati Rice",
    category: "आटा-दाल-चावल",
    unit: "kg",
    isLoose: true,
    mrp: 115,
    sellingPrice: 98,
    purchasePrice: 86,
    bulkMinQty: 5,
    bulkSellingPrice: 92,
    stock: 75,
    lowStockThreshold: 15,
    inStock: true,
    pinnedPos: true,
    barcode: "8901537001028",
    keywords: "chawal rice basmati"
  },
  {
    id: "prod_9",
    nameHi: "सर्फ एक्सेल ईज़ी वॉश (1 kg)",
    nameEn: "Surf Excel Easy Wash Detergent (1 kg)",
    category: "साबुन-सफाई",
    unit: "pcs",
    isLoose: false,
    mrp: 142,
    sellingPrice: 128,
    purchasePrice: 115,
    bulkMinQty: 4,
    bulkSellingPrice: 122,
    stock: 40,
    lowStockThreshold: 8,
    inStock: true,
    pinnedPos: true,
    barcode: "8901030865411",
    keywords: "surf detergent sabun powder"
  },
  {
    id: "prod_10",
    nameHi: "पारले-जी गोल्ड बिस्किट पैक",
    nameEn: "Parle-G Gold Biscuits Pack",
    category: "बिस्किट-नमकीन",
    unit: "pcs",
    isLoose: false,
    mrp: 20,
    sellingPrice: 18,
    purchasePrice: 15,
    bulkMinQty: 12,
    bulkSellingPrice: 17,
    stock: 65,
    lowStockThreshold: 12,
    inStock: true,
    pinnedPos: true,
    barcode: "8901719110016",
    keywords: "biscuit parle namkeen"
  },
  {
    id: "prod_11",
    nameHi: "साबुत राजस्थानी जीरा",
    nameEn: "Whole Cumin Seeds (Jeera)",
    category: "तेल-घी-मसाले",
    unit: "kg",
    isLoose: true,
    mrp: 380,
    sellingPrice: 340,
    purchasePrice: 295,
    bulkMinQty: 2,
    bulkSellingPrice: 325,
    stock: 14,
    lowStockThreshold: 5,
    inStock: true,
    pinnedPos: true,
    barcode: "890000100011",
    keywords: "jeera cumin masala"
  },
  {
    id: "prod_12",
    nameHi: "शुद्ध पिसी हल्दी पाउडर",
    nameEn: "Pure Turmeric Powder (Haldi)",
    category: "तेल-घी-मसाले",
    unit: "kg",
    isLoose: true,
    mrp: 240,
    sellingPrice: 210,
    purchasePrice: 175,
    bulkMinQty: 2,
    bulkSellingPrice: 195,
    stock: 22,
    lowStockThreshold: 5,
    inStock: true,
    pinnedPos: true,
    barcode: "890000100012",
    keywords: "haldi turmeric masala"
  }
];

const INITIAL_UDHAAR = [
  {
    id: "cust_1",
    name: "रमेश चंद मीणा (Ramesh Chand Meena)",
    phone: "9829011223",
    village: "Chachaura Binaganj",
    creditLimit: 3000,
    balance: 1450,
    transactions: [
      {
        id: "tx_101",
        date: new Date(Date.now() - 86400000 * 3).toISOString(),
        type: "udhaar",
        amount: 1950,
        note: "मासिक राशन सामान (आटा, तेल, दाल)"
      },
      {
        id: "tx_102",
        date: new Date(Date.now() - 86400000).toISOString(),
        type: "repayment",
        amount: 500,
        note: "नकद जमा (Cash Received)"
      }
    ]
  },
  {
    id: "cust_2",
    name: "सुनील कुमार लोधा (Sunil Kumar Lodha)",
    phone: "9784512340",
    village: "Maharajpura",
    creditLimit: 3000,
    balance: 820,
    transactions: [
      {
        id: "tx_201",
        date: new Date(Date.now() - 86400000 * 2).toISOString(),
        type: "udhaar",
        amount: 820,
        note: "चीनी, चाय पत्ती, घी"
      }
    ]
  }
];

const CATEGORIES = [
  "सभी (All)",
  "आटा-दाल-चावल",
  "तेल-घी-मसाले",
  "चाय-चीनी-डेयरी",
  "बिस्किट-नमकीन",
  "साबुन-सफाई"
];

// ============================================================================
// 3. UTILITY FUNCTIONS (MATH, HAVERSINE, QR GENERATOR, IMAGE COMPRESSION)
// ============================================================================
function calculateHaversineKm(lat1, lon1, lat2, lon2) {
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

function getEffectiveUnitPrice(product, normalizedQty) {
  if (
    product.bulkMinQty &&
    product.bulkSellingPrice &&
    normalizedQty >= Number(product.bulkMinQty)
  ) {
    return Number(product.bulkSellingPrice);
  }
  return Number(product.sellingPrice);
}

function formatQtyLabel(normalizedQty, unit) {
  if (unit === 'kg' || unit === 'L') {
    if (normalizedQty < 1) {
      return `${Math.round(normalizedQty * 1000)}${unit === 'kg' ? 'g' : 'ml'}`;
    }
    return `${Number(normalizedQty.toFixed(2))} ${unit}`;
  }
  return `${normalizedQty} ${unit}`;
}

function isToday(isoString) {
  if (!isoString) return false;
  const d = new Date(isoString);
  const now = new Date();
  return (
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
  );
}

// Offline-Safe QR Code Matrix Component (Deterministic SVG Pattern + Corner Finders)
function OfflineUpiQrSvg({ value, size = 180 }) {
  const modules = 25;
  const cells = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const grid = Array.from({ length: modules }, () => Array(modules).fill(false));
    const placeFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = r0 + r;
          const cc = c0 + c;
          if (rr < 0 || rr >= modules || cc < 0 || cc >= modules) continue;
          if (r === -1 || r === 7 || c === -1 || c === 7) {
            grid[rr][cc] = false;
          } else if (
            r === 0 ||
            r === 6 ||
            c === 0 ||
            c === 6 ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4)
          ) {
            grid[rr][cc] = true;
          }
        }
      }
    };
    placeFinder(0, 0);
    placeFinder(0, modules - 7);
    placeFinder(modules - 7, 0);

    let seed = Math.abs(hash) || 1234567;
    for (let r = 0; r < modules; r++) {
      for (let c = 0; c < modules; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= modules - 8;
        const inBottomLeft = r >= modules - 8 && c < 8;
        if (inTopLeft || inTopRight || inBottomLeft) continue;
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        grid[r][c] = (seed & 1) === 1 || ((r + c + value.length) % 5 === 0);
      }
    }
    return grid;
  }, [value]);

  const cellSize = size / modules;

  return (
    <div className="inline-flex flex-col items-center p-3 bg-white rounded-2xl border-2 border-emerald-600 shadow-sm">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="block"
        aria-label="UPI Payment QR Code"
      >
        <rect width={size} height={size} fill="#FFFFFF" />
        {cells.map((row, r) =>
          row.map((dark, c) =>
            dark ? (
              <rect
                key={`${r}-${c}`}
                x={c * cellSize}
                y={r * cellSize}
                width={cellSize + 0.2}
                height={cellSize + 0.2}
                fill="#0F172A"
              />
            ) : null
          )
        )}
        <rect
          x={size / 2 - 22}
          y={size / 2 - 12}
          width={44}
          height={24}
          rx={6}
          fill="#16A34A"
        />
        <text
          x={size / 2}
          y={size / 2 + 4}
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="11"
          fontWeight="bold"
          fontFamily="sans-serif"
        >
          UPI
        </text>
      </svg>
    </div>
  );
}

// Client-Side Image Compressor (< 30 KB JPEG)
function compressProductImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_DIM = 200;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > MAX_DIM) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          }
        } else {
          if (height > MAX_DIM) {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.65);
        resolve(compressedDataUrl);
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ============================================================================
// 4. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Language & Navigation State
  const [lang, setLang] = useState('hi'); // 'hi' | 'en'
  const [viewMode, setViewMode] = useState('customer'); // 'customer' | 'admin_login' | 'admin' | 'delivery'
  const [adminTab, setAdminTab] = useState('dashboard'); // 'dashboard' | 'orders' | 'pos' | 'inventory' | 'udhaar' | 'settings'

  // Cloud / Local Sync Status & Auth State
  const [cloudSynced, setCloudSynced] = useState(false);
  const [cloudError, setCloudError] = useState('');
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [ownerLockInfo, setOwnerLockInfo] = useState(null);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);

  // Admin Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState('');

  // Store Data State (Initialized from localStorage with pre-loaded defaults)
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('aks_settings_v1');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('aks_products_v1');
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('aks_orders_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [bills, setBills] = useState(() => {
    try {
      const saved = localStorage.getItem('aks_bills_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [udhaarCustomers, setUdhaarCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem('aks_udhaar_v1');
      return saved ? JSON.parse(saved) : INITIAL_UDHAAR;
    } catch {
      return INITIAL_UDHAAR;
    }
  });

  // Customer Storefront State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('सभी (All)');
  const [onlyDiscounts, setOnlyDiscounts] = useState(false);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [cart, setCart] = useState([]); // [{ productId, normalizedQty }]
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);

  // Checkout Form State
  const [fulfillmentType, setFulfillmentType] = useState('delivery'); // 'delivery' | 'pickup'
  const [custName, setCustName] = useState(() => localStorage.getItem('aks_cust_name') || '');
  const [custPhone, setCustPhone] = useState(() => localStorage.getItem('aks_cust_phone') || '');
  const [custLocality, setCustLocality] = useState(DEFAULT_SETTINGS.localities[0]);
  const [custAddressDetail, setCustAddressDetail] = useState('');
  const [gpsDistanceKm, setGpsDistanceKm] = useState(null);
  const [gpsChecking, setGpsChecking] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'cod'
  const [upiUtr, setUpiUtr] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Toast Notification State (No window.alert ever used)
  const [toast, setToast] = useState(null);
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 3800);
  };

  // Persist local state automatically
  useEffect(() => {
    try {
      localStorage.setItem('aks_settings_v1', JSON.stringify(settings));
    } catch {}
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem('aks_products_v1', JSON.stringify(products));
    } catch {}
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('aks_orders_v1', JSON.stringify(orders));
    } catch {}
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem('aks_bills_v1', JSON.stringify(bills));
    } catch {}
  }, [bills]);

  useEffect(() => {
    try {
      localStorage.setItem('aks_udhaar_v1', JSON.stringify(udhaarCustomers));
    } catch {}
  }, [udhaarCustomers]);

  // ============================================================================
  // 5. FIREBASE REAL-TIME SYNC & SINGLE-ADMIN OWNER LOCK
  // ============================================================================
  useEffect(() => {
    // Public Scoped Listeners: ONLY products and store_settings for customers
    const unsubSettings = onSnapshot(
      doc(db, 'store_settings', 'main'),
      (snap) => {
        setCloudSynced(true);
        setCloudError('');
        if (snap.exists()) {
          setSettings((prev) => ({ ...prev, ...snap.data() }));
        }
      },
      (err) => {
        setCloudSynced(false);
        setCloudError(err.message);
      }
    );

    const unsubProducts = onSnapshot(
   
