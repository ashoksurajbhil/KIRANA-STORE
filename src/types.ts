export type UnitType = 'kg' | 'g' | 'L' | 'liter' | 'ml' | 'packet' | 'piece' | 'dozen';

export type ProductCategory = 
  | 'आटा-दाल-चावल (Atta, Dal, Rice)'
  | 'तेल-घी-मसाले (Oil, Ghee, Spices)'
  | 'बिस्किट-नमकीन (Biscuits & Snacks)'
  | 'चाय-चीनी-डेयरी (Tea, Sugar, Dairy)'
  | 'साबुन-सफाई (Cleaning & Soap)'
  | 'कोल्ड ड्रिंक्स (Cold Drinks & Beverages)'
  | 'खुला सामान (Loose Items)';

export interface Product {
  id: string;
  nameEn: string;
  nameHi: string;
  category: ProductCategory;
  barcode: string;
  image: string;
  mrp: number;
  sellingPrice: number;
  wholesaleRate: number;
  stock: number;
  minStockAlert: number;
  inStock: boolean;
  unit: UnitType;
  expiryDate?: string; // YYYY-MM-DD
  isDiscounted: boolean;
  isPinnedQuick?: boolean;
  bulkMinQty?: number;
  bulkSellingPrice?: number;
  createdAt: number;
}

export interface CartItem {
  product: Product;
  quantity: number; // Normalized in kg or liters or count
}

export interface ShopSettings {
  shopNameEn: string;
  shopNameHi: string;
  ownerName: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  whatsappNumber: string;
  isOpen: boolean;
  adminPin: string;
  deliveryPin: string;
  adminEmail: string;
  upiId: string;
  upiName: string;
  specialOfferBanner: string;
  cartOfferMinAmount: number; // e.g. 1000
  cartOfferDiscountAmount: number; // e.g. 50
  freeDeliveryMinAmount: number; // e.g. 2500
  standardDeliveryFee: number; // e.g. 30
  minHomeDeliveryOrderAmount: number; // e.g. 150
  maxDeliveryRadiusKm: number; // e.g. 10
  minDeliveryTimeMinutes: number; // e.g. 45
  allowedDeliveryAreas: string[];
}

export interface CustomerOrder {
  id: string;
  items: { productId: string; nameEn: string; nameHi: string; quantity: number; price: number; unit: string }[];
  totalMrp: number;
  totalDiscount: number;
  cartOfferDiscount: number;
  deliveryCharge: number;
  finalAmount: number;
  customerName: string;
  customerPhone: string;
  address: string;
  deliveryArea?: string;
  deliveryType: 'home_delivery' | 'store_pickup';
  paymentChoice: 'upi' | 'cod';
  utrNumber?: string;
  distanceKm?: number;
  deliveryTimeEstimate?: string;
  timestamp: number;
  status: 'pending' | 'accepted' | 'packing' | 'out_for_delivery' | 'completed' | 'cancelled';
  stockDeducted?: boolean;
}

export interface POSBill {
  id: string;
  items: { productId: string; nameEn: string; quantity: number; price: number; unit: string }[];
  totalMrp: number;
  discount: number;
  finalAmount: number;
  paymentMethod: 'cash' | 'upi' | 'udhaar' | 'split';
  cashPaid?: number;
  upiPaid?: number;
  udhaarPaid?: number;
  udhaarCustomerId?: string;
  udhaarCustomerName?: string;
  customerId?: string;
  customerName?: string;
  timestamp: number;
  isCancelled?: boolean;
  cancelledAt?: number;
}

export interface UdhaarLedgerEntry {
  id: string;
  date: number;
  type: 'credit' | 'payment';
  amount: number;
  note: string;
  voided?: boolean;
  voidReason?: string;
  editNote?: string;
}

export interface UdhaarCustomer {
  id: string;
  name: string;
  phone: string;
  address: string;
  balance: number;
  creditLimit: number;
  ledger: UdhaarLedgerEntry[];
  createdAt: number;
}

export interface SupplierPurchase {
  id: string;
  date: number;
  billNumber: string;
  amount: number;
  paid: number;
  note: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  itemCategory: string;
  totalPurchased: number;
  totalPaid: number;
  pendingBalance: number;
  purchases: SupplierPurchase[];
  createdAt: number;
}

export type Language = 'hi' | 'en';
export type AppMode = 'customer' | 'admin' | 'delivery';
export type AdminTab = 'inventory' | 'pos' | 'udhaar' | 'suppliers' | 'orders' | 'settings';
