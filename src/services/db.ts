import { Product, ShopSettings, CustomerOrder, POSBill } from '../types';
import { initialProducts, initialShopSettings } from '../data/initialData';

// Storage keys for LocalStorage fallback
const PRODUCTS_KEY = 'kirana_store_products_v1';
const SETTINGS_KEY = 'kirana_store_settings_v1';
const ORDERS_KEY = 'kirana_store_orders_v1';
const POS_BILLS_KEY = 'kirana_store_pos_bills_v1';

export const dbService = {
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
    } catch (e) {
      console.error("Error saving products:", e);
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
    } catch (e) {
      console.error("Error saving POS bill:", e);
    }
  },

  exportBackupJson(): string {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      products: this.getProducts(),
      settings: this.getShopSettings(),
      orders: this.getOrders(),
      posBills: this.getPOSBills()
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
      window.dispatchEvent(new Event('kirana_data_updated'));
      return true;
    } catch (e) {
      console.error("Invalid backup file:", e);
      return false;
    }
  }
};
