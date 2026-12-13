import React, { useState, useEffect } from 'react';
import { Product, ShopSettings, CustomerOrder, POSBill, UdhaarCustomer, Supplier, CartItem, AppMode, Language } from './types';
import { dbService } from './services/db';
import { Storefront } from './components/Storefront';
import { AdminPanel } from './components/AdminPanel';
import { DeliveryMode } from './components/DeliveryMode';
import { CartDrawer } from './components/CartDrawer';
import { AdminPinModal } from './components/AdminPinModal';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [shopSettings, setShopSettings] = useState<ShopSettings>(dbService.getShopSettings());
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [posBills, setPosBills] = useState<POSBill[]>([]);
  const [udhaarCustomers, setUdhaarCustomers] = useState<UdhaarCustomer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  
  const [mode, setMode] = useState<AppMode>('customer');
  const [language, setLanguage] = useState<Language>('hi'); // Default Hindi for Indian Kirana Store
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminPinOpen, setIsAdminPinOpen] = useState(false);
  const [isDeliveryPinOpen, setIsDeliveryPinOpen] = useState(false);
  const [deliveryPinInput, setDeliveryPinInput] = useState('');

  const loadData = () => {
    setProducts(dbService.getProducts());
    setShopSettings(dbService.getShopSettings());
    setOrders(dbService.getOrders());
    setPosBills(dbService.getPOSBills());
    setUdhaarCustomers(dbService.getUdhaarCustomers());
    setSuppliers(dbService.getSuppliers());
  };

  useEffect(() => {
    loadData();
    const handleStorageChange = () => {
      loadData();
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('kirana_data_updated', handleStorageChange);

    // Android Back Button / Modal History State Sync
    const handlePopState = () => {
      if (isCartOpen) setIsCartOpen(false);
      else if (isAdminPinOpen) setIsAdminPinOpen(false);
      else if (isDeliveryPinOpen) setIsDeliveryPinOpen(false);
      else if (mode !== 'customer') setMode('customer');
    };
    window.addEventListener('popstate', handlePopState);

    // Screen Wake Lock API
    let wakeLock: any = null;
    async function requestWakeLock() {
      try {
        if ('wakeLock' in navigator) {
          wakeLock = await (navigator as any).wakeLock.request('screen');
        }
      } catch {}
    }
    requestWakeLock();

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('kirana_data_updated', handleStorageChange);
      window.removeEventListener('popstate', handlePopState);
      if (wakeLock) wakeLock.release().catch(() => {});
    };
  }, [isCartOpen, isAdminPinOpen, isDeliveryPinOpen, mode]);

  const handleAddToCart = (product: Product, customQty?: number) => {
    const qtyToAdd = customQty !== undefined ? customQty : 1;

    setCart(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) {
        const newQty = customQty !== undefined ? customQty : Math.round((existing.quantity + 1) * 100) / 100;
        return prev.map(i => i.product.id === product.id ? { ...i, quantity: newQty } : i);
      }
      return [...prev, { product, quantity: qtyToAdd }];
    });
  };

  const handleUpdateQuantity = (productId: string, quantityOrDelta: number, isAbsolute = false) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const newQty = isAbsolute ? quantityOrDelta : Math.round((item.quantity + quantityOrDelta) * 100) / 100;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean) as CartItem[];
    });
  };

  const handleRemoveItem = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleSaveProduct = (product: Product) => {
    const current = dbService.getProducts();
    const index = current.findIndex(p => p.id === product.id);
    let updated: Product[];
    if (index >= 0) {
      updated = current.map(p => p.id === product.id ? product : p);
    } else {
      updated = [product, ...current];
    }
    dbService.saveProducts(updated);
    loadData();
  };

  const handleDeleteProduct = (productId: string) => {
    dbService.deleteProduct(productId);
    loadData();
  };

  const handleSaveSettings = (settings: ShopSettings) => {
    dbService.saveShopSettings(settings);
    loadData();
  };

  const handleUpdateOrderStatus = (orderId: string, status: CustomerOrder['status']) => {
    dbService.updateOrderStatus(orderId, status);
    loadData();
  };

  const handleAcceptOrderAndDeductStock = (orderId: string) => {
    const currentOrders = dbService.getOrders();
    const targetOrder = currentOrders.find(o => o.id === orderId);
    if (!targetOrder || targetOrder.stockDeducted) {
      dbService.updateOrderStatus(orderId, 'accepted');
      loadData();
      return;
    }

    const currentProducts = dbService.getProducts();
    const updatedProducts = currentProducts.map(prod => {
      const orderedItem = targetOrder.items.find(i => i.productId === prod.id);
      if (orderedItem) {
        const newStock = Math.max(0, Number((prod.stock - orderedItem.quantity).toFixed(2)));
        return {
          ...prod,
          stock: newStock,
          inStock: newStock > 0
        };
      }
      return prod;
    });

    dbService.saveProducts(updatedProducts);
    dbService.updateOrderStatus(orderId, 'accepted');
    loadData();
  };

  const handleSavePOSBill = (bill: POSBill) => {
    dbService.savePOSBill(bill);
    loadData();
  };

  const handleOrderSubmitted = (orderData: CustomerOrder) => {
    dbService.saveOrder(orderData);
    loadData();
  };

  const handleSaveUdhaarCustomers = (customers: UdhaarCustomer[]) => {
    dbService.saveUdhaarCustomers(customers);
    loadData();
  };

  const handleSaveSuppliers = (newSuppliers: Supplier[]) => {
    dbService.saveSuppliers(newSuppliers);
    loadData();
  };

  const handleExportBackup = () => {
    return dbService.exportBackupJson();
  };

  const handleImportBackup = (jsonString: string) => {
    const success = dbService.importBackupJson(jsonString);
    if (success) {
      loadData();
    }
    return success;
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-emerald-500 selection:text-white">
      {mode === 'customer' ? (
        <Storefront
          products={products}
          shopSettings={shopSettings}
          cart={cart}
          orders={orders}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
          onOpenCart={() => setIsCartOpen(true)}
          language={language}
          onToggleLanguage={() => setLanguage(l => l === 'hi' ? 'en' : 'hi')}
          onOpenAdminPin={() => setIsAdminPinOpen(true)}
          onOpenDeliveryMode={() => setIsDeliveryPinOpen(true)}
          onUpdateOrderStatus={handleUpdateOrderStatus}
        />
      ) : mode === 'admin' ? (
        <AdminPanel
          products={products}
          shopSettings={shopSettings}
          orders={orders}
          posBills={posBills}
          udhaarCustomers={udhaarCustomers}
          suppliers={suppliers}
          isFirebaseActive={dbService.isFirebaseActive()}
          onSaveProduct={handleSaveProduct}
          onDeleteProduct={handleDeleteProduct}
          onSaveSettings={handleSaveSettings}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onAcceptOrderAndDeductStock={handleAcceptOrderAndDeductStock}
          onSavePOSBill={handleSavePOSBill}
          onCancelPOSBill={(billId) => { dbService.cancelPOSBill(billId); loadData(); }}
          onSaveUdhaarCustomers={handleSaveUdhaarCustomers}
          onSaveSuppliers={handleSaveSuppliers}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onExitAdmin={() => setMode('customer')}
          language={language}
        />
      ) : (
        <DeliveryMode
          orders={orders}
          shopSettings={shopSettings}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onExitDeliveryMode={() => setMode('customer')}
          language={language}
        />
      )}

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
        shopSettings={shopSettings}
        language={language}
        onOrderSubmitted={handleOrderSubmitted}
      />

      {/* Admin PIN Verification Modal */}
      <AdminPinModal
        isOpen={isAdminPinOpen}
        onClose={() => setIsAdminPinOpen(false)}
        onSuccess={() => setMode('admin')}
        correctPin={shopSettings.adminPin || '1234'}
        language={language}
      />

      {/* Delivery PIN Verification Modal */}
      {isDeliveryPinOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 space-y-4 shadow-2xl text-center">
            <h3 className="font-bold text-base text-gray-950">
              {language === 'hi' ? 'डिलीवरी पिन दर्ज करें (Delivery PIN)' : 'Enter Delivery PIN'}
            </h3>
            <p className="text-xs text-gray-500">
              {language === 'hi' ? 'डिफ़ॉल्ट पिन: 0000 (सेटिंग्स में बदलें)' : 'Default PIN: 0000 (Editable in Settings)'}
            </p>
            <input
              type="password"
              maxLength={4}
              value={deliveryPinInput}
              onChange={(e) => setDeliveryPinInput(e.target.value)}
              placeholder="••••"
              className="w-full text-center tracking-widest text-2xl font-black border border-gray-300 rounded-xl py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsDeliveryPinOpen(false);
                  setDeliveryPinInput('');
                }}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl text-xs"
              >
                रद्द करें
              </button>
              <button
                type="button"
                onClick={() => {
                  const correctPin = shopSettings.deliveryPin || '0000';
                  if (deliveryPinInput === correctPin) {
                    setIsDeliveryPinOpen(false);
                    setDeliveryPinInput('');
                    setMode('delivery');
                  } else {
                    alert(language === 'hi' ? 'गलत पिन!' : 'Incorrect PIN!');
                    setDeliveryPinInput('');
                  }
                }}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md"
              >
                लॉगिन करें
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
