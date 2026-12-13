import { Product, ShopSettings, CustomerOrder, POSBill, UdhaarCustomer, Supplier } from '../types';
import { initialProducts, initialShopSettings, initialUdhaarCustomers, initialSuppliers } from '../data/initialData';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore, collection, getDocs, setDoc, doc, deleteDoc, runTransaction, onSnapshot } from 'firebase/firestore';

const PRODUCTS_KEY = 'kirana_store_products_v3';
const SETTINGS_KEY = 'kirana_store_settings_v3';
const ORDERS_KEY = 'kirana_store_orders_v3';
const POS_BILLS_KEY = 'kirana_store_pos_bills_v3';
const UDHAAR_KEY = 'kirana_store_udhaar_v3';
const SUPPLIERS_KEY = 'kirana_store_suppliers_v3';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAWk_0-AP8fj5AAJGHtU941AiiHYEPuvpo",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "ashok-kirana-store-efb27.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "ashok-kirana-store-efb27",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "ashok-kirana-store-efb27.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "133504951487",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:133504951487:web:a21c0d51da280cbde9120a"
};

let db: any = null;
let isFirebaseActive = false;

if (firebaseConfig.projectId && firebaseConfig.apiKey) {
  try {
    const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
    const auth = getAuth(app);
    signInAnonymously(auth).catch(err => console.warn("Firebase Anonymous Auth warning:", err));
    db = getFirestore(app);
    isFirebaseActive = true;
    console.log("Firebase Firestore initialized successfully.");
  } catch (e) {
    console.warn("Failed to initialize Firebase, falling back to LocalStorage:", e);
    isFirebaseActive = false;
  }
}

export const dbService = {
  isFirebaseActive() {
    return isFirebaseActive;
  },

  getProducts(): Product[] {
    try {
      const data = localStorage.getItem(PRODUCTS_KEY);
      if (!data) {
        localStorage.setItem(PRODUCTS_KEY, JSON.stringify(initialProducts));
        return initialProducts;
      }
      return JSON.parse(data);
    } catch {
      return initialProducts;
    }
  },

  saveProducts(products: Product[]): void {
    try {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
      window.dispatchEvent(new Event('kirana_data_updated'));
      if (isFirebaseActive && db) {
        products.forEach(p => {
          setDoc(doc(db, 'products', p.id), p).catch(() => {});
        });
      }
    } catch (e) {
      console.error("Error saving products:", e);
    }
  },

  deleteProduct(productId: string): void {
    try {
      const current = this.getProducts();
      const updated = current.filter(p => p.id !== productId);
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event('kirana_data_updated'));
      if (isFirebaseActive && db) {
        deleteDoc(doc(db, 'products', productId)).catch(() => {});
      }
    } catch (e) {
      console.error("Error deleting product:", e);
    }
  },

  getShopSettings(): ShopSettings {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      if (!data) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(initialShopSettings));
        return initialShopSettings;
      }
      return JSON.parse(data);
    } catch {
      return initialShopSettings;
    }
  },

  saveShopSettings(settings: ShopSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      window.dispatchEvent(new Event('kirana_data_updated'));
      if (isFirebaseActive && db) {
        setDoc(doc(db, 'store_settings', 'main'), settings).catch(() => {});
      }
    } catch (e) {
      console.error("Error saving shop settings:", e);
    }
  },

  getOrders(): CustomerOrder[] {
    try {
      const data = localStorage.getItem(ORDERS_KEY);
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  saveOrder(order: CustomerOrder): void {
    const orders = this.getOrders();
    orders.unshift(order);
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
      window.dispatchEvent(new Event('kirana_data_updated'));
      if (isFirebaseActive && db) {
        setDoc(doc(db, 'orders', order.id), order).catch(() => {});
      }
    } catch (e) {
      console.error("Error saving order:", e);
    }
  },

  updateOrderStatus(orderId: string, status: CustomerOrder['status']): void {
    const orders = this.getOrders();
    const updated = orders.map(o => o.id === orderId ? { ...o, status } : o);
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event('kirana_data_updated'));
      if (isFirebaseActive && db) {
        const target = updated.find(o => o.id === orderId);
        if (target) setDoc(doc(db, 'orders', orderId), target).catch(() => {});
      }
    } catch (e) {
      console.error("Error updating order status:", e);
    }
  },

  getPOSBills(): POSBill[] {
    try {
      const data = localStorage.getItem(POS_BILLS_KEY);
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  savePOSBill(bill: POSBill): void {
    const bills = this.getPOSBills();
    bills.unshift(bill);
    try {
      localStorage.setItem(POS_BILLS_KEY, JSON.stringify(bills));
      window.dispatchEvent(new Event('kirana_data_updated'));
      if (isFirebaseActive && db) {
        setDoc(doc(db, 'pos_bills', bill.id), bill).catch(() => {});
      }
    } catch (e) {
      console.error("Error saving POS bill:", e);
    }
  },

  cancelPOSBill(billId: string): void {
    const bills = this.getPOSBills().map(b => b.id === billId ? { ...b, cancelled: true } : b);
    try {
      localStorage.setItem(POS_BILLS_KEY, JSON.stringify(bills));
      window.dispatchEvent(new Event('kirana_data_updated'));
      if (isFirebaseActive && db) {
        const target = bills.find(b => b.id === billId);
        if (target) {
          setDoc(doc(db, 'pos_bills', target.id), target).catch(() => {});
        }
      }
    } catch (e) {
      console.error("Error cancelling POS bill:", e);
    }
  },

  getUdhaarCustomers(): UdhaarCustomer[] {
    try {
      const data = localStorage.getItem(UDHAAR_KEY);
      if (!data) {
        localStorage.setItem(UDHAAR_KEY, JSON.stringify(initialUdhaarCustomers));
        return initialUdhaarCustomers;
      }
      return JSON.parse(data);
    } catch {
      return initialUdhaarCustomers;
    }
  },

  saveUdhaarCustomers(customers: UdhaarCustomer[]): void {
    try {
      localStorage.setItem(UDHAAR_KEY, JSON.stringify(customers));
      window.dispatchEvent(new Event('kirana_data_updated'));
      if (isFirebaseActive && db) {
        customers.forEach(c => {
          setDoc(doc(db, 'customers_udhaar', c.id), c).catch(() => {});
        });
      }
    } catch (e) {
      console.error("Error saving udhaar customers:", e);
    }
  },

  getSuppliers(): Supplier[] {
    try {
      const data = localStorage.getItem(SUPPLIERS_KEY);
      if (!data) {
        localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(initialSuppliers));
        return initialSuppliers;
      }
      return JSON.parse(data);
    } catch {
      return initialSuppliers;
    }
  },

  saveSuppliers(suppliers: Supplier[]): void {
    try {
      localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(suppliers));
      window.dispatchEvent(new Event('kirana_data_updated'));
      if (isFirebaseActive && db) {
        suppliers.forEach(s => {
          setDoc(doc(db, 'suppliers', s.id), s).catch(() => {});
        });
      }
    } catch (e) {
      console.error("Error saving suppliers:", e);
    }
  },

  // Atomic stock transaction simulation / runner
  async deductStockAtomic(items: { productId: string; quantity: number }[]): Promise<boolean> {
    try {
      const currentProducts = this.getProducts();
      // Check if sufficient stock exists for all items
      for (const item of items) {
        const prod = currentProducts.find(p => p.id === item.productId);
        if (!prod || prod.stock < item.quantity) {
          alert(`Insufficient stock for ${prod ? prod.nameEn : item.productId}`);
          return false;
        }
      }

      const updated = currentProducts.map(prod => {
        const found = items.find(i => i.productId === prod.id);
        if (found) {
          const newStock = Math.max(0, Number((prod.stock - found.quantity).toFixed(2)));
          return { ...prod, stock: newStock, inStock: newStock > 0 };
        }
        return prod;
      });

      this.saveProducts(updated);
      return true;
    } catch (e) {
      console.error("Atomic stock deduction error:", e);
      return false;
    }
  },

  exportBackupJson(): string {
    const data = {
      version: 3,
      exportedAt: new Date().toISOString(),
      products: this.getProducts(),
      settings: this.getShopSettings(),
      orders: this.getOrders(),
      posBills: this.getPOSBills(),
      udhaarCustomers: this.getUdhaarCustomers(),
      suppliers: this.getSuppliers()
    };
    return JSON.stringify(data, null, 2);
  },

  importBackupJson(jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.products && Array.isArray(parsed.products)) {
        this.saveProducts(parsed.products);
      }
      if (parsed.settings && parsed.settings.shopNameEn) {
        this.saveShopSettings(parsed.settings);
      }
      if (parsed.orders && Array.isArray(parsed.orders)) {
        localStorage.setItem(ORDERS_KEY, JSON.stringify(parsed.orders));
      }
      if (parsed.posBills && Array.isArray(parsed.posBills)) {
        localStorage.setItem(POS_BILLS_KEY, JSON.stringify(parsed.posBills));
      }
      if (parsed.udhaarCustomers && Array.isArray(parsed.udhaarCustomers)) {
        this.saveUdhaarCustomers(parsed.udhaarCustomers);
      }
      if (parsed.suppliers && Array.isArray(parsed.suppliers)) {
        localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(parsed.suppliers));
      }
      window.dispatchEvent(new Event('kirana_data_updated'));
      return true;
    } catch (e) {
      console.error("Invalid backup file:", e);
      return false;
    }
  }
};
