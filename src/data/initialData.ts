import { Product, ShopSettings, UdhaarCustomer, Supplier } from '../types';

export const initialShopSettings: ShopSettings = {
  shopNameEn: "Ashok Kirana & General Store",
  shopNameHi: "अशोक किराना स्टोर (Ashok Kirana Store)",
  ownerName: "अशोक कुमार",
  address: "Main Road, Chachaura Binaganj, Maharajpura, Ranwasiya, Manohar Thana, Jhalawar - 326037",
  lat: 24.2415,
  lng: 76.8140,
  phone: "9660340934",
  whatsappNumber: "919660340934",
  isOpen: true,
  adminPin: "1234",
  adminEmail: "ashoksurajbhil15@gmail.com",
  upiId: "Ashoksurajbhil15@ybl",
  upiName: "Ashok Kirana Store",
  specialOfferBanner: "🎉 ₹1,000 से ऊपर की खरीदारी पर ₹50 की छूट | ₹2,500 से ऊपर के ऑर्डर पर फ्री होम डिलीवरी (10 किमी तक)!",
  cartOfferMinAmount: 1000,
  cartOfferDiscountAmount: 50,
  freeDeliveryMinAmount: 2500,
  standardDeliveryFee: 30,
  minHomeDeliveryOrderAmount: 150,
  maxDeliveryRadiusKm: 10,
  minDeliveryTimeMinutes: 45,
  allowedDeliveryAreas: [
    "Chachaura Binaganj",
    "Maharajpura",
    "Ranwasiya",
    "Manohar Thana",
    "Other Village (Within 10 km)"
  ]
};

export const initialProducts: Product[] = [
  {
    id: "prod-1",
    nameEn: "Aashirvaad Shudh Chakki Atta (10kg)",
    nameHi: "आशीर्वाद शुद्ध चक्की आटा (10 किलो)",
    category: "आटा-दाल-चावल (Atta, Dal, Rice)",
    barcode: "8901030385201",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400",
    mrp: 440,
    sellingPrice: 410,
    wholesaleRate: 380,
    stock: 25,
    minStockAlert: 5,
    inStock: true,
    unit: "packet",
    isDiscounted: true,
    createdAt: Date.now() - 86400000 * 5
  },
  {
    id: "prod-2",
    nameEn: "Fortune Sunlite Sunflower Oil (1L)",
    nameHi: "फॉर्च्यून सनलाइट सनफ्लॉवर ऑयल (1 लीटर)",
    category: "तेल-घी-मसाले (Oil, Ghee, Spices)",
    barcode: "8906007281024",
    image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=400",
    mrp: 155,
    sellingPrice: 140,
    wholesaleRate: 130,
    stock: 40,
    minStockAlert: 8,
    inStock: true,
    unit: "liter",
    isDiscounted: true,
    createdAt: Date.now() - 86400000 * 4
  },
  {
    id: "prod-3",
    nameEn: "Tata Salt Vacuum Evaporated (1kg)",
    nameHi: "टाटा नमक (1 किलो)",
    category: "तेल-घी-मसाले (Oil, Ghee, Spices)",
    barcode: "8901058853102",
    image: "https://images.unsplash.com/photo-1518112166657-3a10499b4566?auto=format&fit=crop&q=80&w=400",
    mrp: 28,
    sellingPrice: 28,
    wholesaleRate: 24,
    stock: 60,
    minStockAlert: 10,
    inStock: true,
    unit: "packet",
    isDiscounted: false,
    createdAt: Date.now() - 86400000 * 10
  },
  {
    id: "prod-4",
    nameEn: "Premium Toor Dal (Loose / Open)",
    nameHi: "तुअर दाल (खुली - प्रति किलो)",
    category: "आटा-दाल-चावल (Atta, Dal, Rice)",
    barcode: "LOOSE-TOOR-01",
    image: "https://images.unsplash.com/photo-1585998016462-452aef43c988?auto=format&fit=crop&q=80&w=400",
    mrp: 150,
    sellingPrice: 135,
    wholesaleRate: 120,
    stock: 18,
    minStockAlert: 5,
    inStock: true,
    unit: "kg",
    isDiscounted: true,
    createdAt: Date.now() - 86400000 * 3
  },
  {
    id: "prod-5",
    nameEn: "Tata Sampann Fine Sugar (1kg)",
    nameHi: "चीनी (शक्कर - 1 किलो)",
    category: "चाय-चीनी-डेयरी (Tea, Sugar, Dairy)",
    barcode: "8901058854200",
    image: "https://images.unsplash.com/photo-1581441363689-1f3fef4c09ba?auto=format&fit=crop&q=80&w=400",
    mrp: 48,
    sellingPrice: 45,
    wholesaleRate: 42,
    stock: 50,
    minStockAlert: 10,
    inStock: true,
    unit: "kg",
    isDiscounted: false,
    createdAt: Date.now() - 86400000 * 8
  },
  {
    id: "prod-6",
    nameEn: "Parle-G Gold Biscuits (100g)",
    nameHi: "पारले-जी गोल्ड बिस्कुट (100 ग्राम)",
    category: "बिस्किट-नमकीन (Biscuits & Snacks)",
    barcode: "8901719114402",
    image: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&q=80&w=400",
    mrp: 10,
    sellingPrice: 10,
    wholesaleRate: 8.5,
    stock: 4,
    minStockAlert: 10,
    inStock: true,
    unit: "packet",
    isDiscounted: false,
    createdAt: Date.now() - 86400000 * 12
  },
  {
    id: "prod-7",
    nameEn: "Brooke Bond Red Label Tea (250g)",
    nameHi: "ब्रुक बॉन्ड रेड लेबल चाय (250 ग्राम)",
    category: "चाय-चीनी-डेयरी (Tea, Sugar, Dairy)",
    barcode: "8901030325108",
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=400",
    mrp: 160,
    sellingPrice: 145,
    wholesaleRate: 132,
    stock: 15,
    minStockAlert: 4,
    inStock: true,
    unit: "packet",
    isDiscounted: true,
    expiryDate: "2027-06-15",
    createdAt: Date.now() - 86400000 * 6
  },
  {
    id: "prod-8",
    nameEn: "Amul Taaza Fresh Milk (500ml)",
    nameHi: "अमूल ताज़ा फ्रेश दूध (500 मिली)",
    category: "चाय-चीनी-डेयरी (Tea, Sugar, Dairy)",
    barcode: "8901262010056",
    image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=400",
    mrp: 30,
    sellingPrice: 30,
    wholesaleRate: 27,
    stock: 2,
    minStockAlert: 5,
    inStock: true,
    unit: "packet",
    isDiscounted: false,
    expiryDate: "2026-12-15",
    createdAt: Date.now() - 86400000 * 1
  },
  {
    id: "prod-9",
    nameEn: "Surf Excel Easy Wash Detergent Powder (1kg)",
    nameHi: "सर्फ एक्सेल डिटर्जेंट पाउडर (1 किलो)",
    category: "साबुन-सफाई (Cleaning & Soap)",
    barcode: "8901030562108",
    image: "https://images.unsplash.com/photo-1585837586497-1e864642c208?auto=format&fit=crop&q=80&w=400",
    mrp: 140,
    sellingPrice: 125,
    wholesaleRate: 112,
    stock: 12,
    minStockAlert: 3,
    inStock: true,
    unit: "packet",
    isDiscounted: true,
    createdAt: Date.now() - 86400000 * 7
  },
  {
    id: "prod-10",
    nameEn: "Thums Up Cold Drink (750ml)",
    nameHi: "थम्स अप कोल्ड ड्रिंक (750 मिली)",
    category: "कोल्ड ड्रिंक्स (Cold Drinks & Beverages)",
    barcode: "8901764041235",
    image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=400",
    mrp: 45,
    sellingPrice: 42,
    wholesaleRate: 36,
    stock: 0,
    minStockAlert: 5,
    inStock: false,
    unit: "bottle" as any,
    isDiscounted: true,
    createdAt: Date.now() - 86400000 * 15
  }
];

export const initialUdhaarCustomers: UdhaarCustomer[] = [
  {
    id: "cust-1",
    name: "राजेश शर्मा",
    phone: "9811122334",
    address: "Maharajpura, Chachaura Binaganj",
    balance: 850,
    ledger: [
      { id: 'l-1', date: Date.now() - 86400000 * 3, type: 'credit', amount: 1200, note: 'मासिक किराना बिल' },
      { id: 'l-2', date: Date.now() - 86400000 * 1, type: 'payment', amount: 350, note: 'UPI भुगतान प्राप्त (Ashoksurajbhil15@ybl)' }
    ],
    createdAt: Date.now() - 86400000 * 30
  },
  {
    id: "cust-2",
    name: "सुनीता वर्मा",
    phone: "9822233445",
    address: "Ranwasiya, Manohar Thana",
    balance: 420,
    ledger: [
      { id: 'l-3', date: Date.now() - 86400000 * 2, type: 'credit', amount: 420, note: 'दाल, चीनी और तेल' }
    ],
    createdAt: Date.now() - 86400000 * 15
  }
];

export const initialSuppliers: Supplier[] = [
  {
    id: "sup-1",
    name: "अग्रवाल ट्रेडर्स (Wholesale Dal & Rice)",
    phone: "9833344556",
    itemCategory: "दाल और चावल",
    totalPurchased: 25000,
    totalPaid: 20000,
    pendingBalance: 5000,
    purchases: [
      { id: 'p-1', date: Date.now() - 86400000 * 10, billNumber: 'AGR-402', amount: 25000, paid: 20000, note: 'तुअर दाल और बासमती चावल स्टॉक' }
    ],
    createdAt: Date.now() - 86400000 * 60
  }
];
