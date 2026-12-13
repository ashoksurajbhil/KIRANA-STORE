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
  createdAt: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ShopSettings {
  shopNameEn: string;
  shopNameHi: string;
  ownerName: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  isOpen: boolean;
  adminPin: string;
  upiId: string;
  upiName: string;
  specialOfferBanner: string;
}

export interface CustomerOrder {
  id: string;
  items: { productId: string; nameEn: string; nameHi: string; quantity: number; price: number; unit: string }[];
  totalMrp: number;
  totalDiscount: number;
  finalAmount: number;
  customerName: string;
  customerPhone: string;
  address: string;
  deliveryType: 'home_delivery' | 'store_pickup';
  timestamp: number;
  status: 'pending' | 'completed' | 'cancelled';
}

export interface POSBill {
  id: string;
  items: { productId: string; nameEn: string; quantity: number; price: number; unit: string }[];
  totalMrp: number;
  discount: number;
  finalAmount: number;
  paymentMethod: 'cash' | 'upi' | 'udhaar';
  timestamp: number;
}

export type Language = 'hi' | 'en';
export type AppMode = 'customer' | 'admin';
export type AdminTab = 'inventory' | 'pos' | 'orders' | 'settings';
