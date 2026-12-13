import React, { useState } from 'react';
import { Truck, Plus, Phone, DollarSign, ChevronRight } from 'lucide-react';
import { Supplier, SupplierPurchase, Language } from '../types';

interface SupplierPanelProps {
  suppliers: Supplier[];
  onSaveSuppliers: (suppliers: Supplier[]) => void;
  language: Language;
}

export const SupplierPanel: React.FC<SupplierPanelProps> = ({
  suppliers,
  onSaveSuppliers,
  language
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // New Supplier Form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [itemCategory, setItemCategory] = useState('');

  // Purchase Entry Form
  const [billNumber, setBillNumber] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [paid, setPaid] = useState<number>(0);
  const [note, setNote] = useState('');

  const handleAddSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newSup: Supplier = {
      id: `sup-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      itemCategory: itemCategory.trim() || 'General Kirana',
      totalPurchased: 0,
      totalPaid: 0,
      pendingBalance: 0,
      purchases: [],
      createdAt: Date.now()
    };

    onSaveSuppliers([newSup, ...suppliers]);
    setName('');
    setPhone('');
    setItemCategory('');
    setIsAddModalOpen(false);
  };

  const handleAddPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplier || amount <= 0) return;

    const newPurchase: SupplierPurchase = {
      id: `p-${Date.now()}`,
      date: Date.now(),
      billNumber: billNumber.trim() || `BILL-${Math.floor(1000 + Math.random() * 9000)}`,
      amount: Number(amount),
      paid: Number(paid),
      note: note.trim() || 'स्टॉक खरीद'
    };

    const newTotalPurchased = selectedSupplier.totalPurchased + Number(amount);
    const newTotalPaid = selectedSupplier.totalPaid + Number(paid);
    const newPendingBalance = newTotalPurchased - newTotalPaid;

    const updatedSupplier: Supplier = {
      ...selectedSupplier,
      totalPurchased: newTotalPurchased,
      totalPaid: newTotalPaid,
      pendingBalance: newPendingBalance,
      purchases: [newPurchase, ...selectedSupplier.purchases]
    };

    const updatedList = suppliers.map(s => s.id === updatedSupplier.id ? updatedSupplier : s);
    onSaveSuppliers(updatedList);
    setSelectedSupplier(updatedSupplier);
    setBillNumber('');
    setAmount(0);
    setPaid(0);
    setNote('');
  };

  const totalSupplierPending = suppliers.reduce((sum, s) => sum + s.pendingBalance, 0);

  return (
    <div className="space-y-5">
      <div className="bg-blue-50 border border-blue-200 p-4 rounded-2xl flex items-center justify-between shadow-xs">
        <div>
          <span className="text-xs font-bold text-blue-800 uppercase tracking-wide">
            {language === 'hi' ? 'कुल सप्लायर बकाया (Total Supplier Dues)' : 'Total Supplier Dues'}
          </span>
          <h2 className="text-2xl font-black text-blue-950">₹{totalSupplierPending.toLocaleString()}</h2>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          {language === 'hi' ? 'सप्लायर जोड़ें' : 'Add Supplier'}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-3">
        {suppliers.length === 0 ? (
          <p className="text-center text-gray-400 py-8 text-xs">
            {language === 'hi' ? 'कोई सप्लायर नहीं मिला' : 'No suppliers added yet'}
          </p>
        ) : (
          suppliers.map(sup => (
            <div
              key={sup.id}
              onClick={() => {
                setSelectedSupplier(sup);
                setIsDetailModalOpen(true);
              }}
              className="bg-gray-50 hover:bg-blue-50/50 border border-gray-200 rounded-2xl p-4 flex items-center justify-between cursor-pointer transition shadow-2xs group"
            >
              <div>
                <h4 className="font-bold text-sm text-gray-900 group-hover:text-blue-800">{sup.name}</h4>
                <p className="text-xs text-gray-500 mt-0.5">
                  🏷️ {sup.itemCategory} | 📞 {sup.phone || 'N/A'}
                </p>
              </div>
              <div className="flex items-center gap-3 text-right">
                <div>
                  <span className="text-[10px] text-gray-400 block">Pending</span>
                  <span className="font-black text-base text-blue-700">₹{sup.pendingBalance}</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Supplier Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="font-bold text-base text-gray-900 border-b pb-2">
              {language === 'hi' ? 'नया सप्लायर जोड़ें' : 'Add Wholesale Supplier'}
            </h3>
            <form onSubmit={handleAddSupplier} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">सप्लायर / कंपनी का नाम *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="उदा. अग्रवाल ट्रेडर्स"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">मोबाइल नंबर</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">सामग्री श्रेणी (Category)</label>
                <input
                  type="text"
                  value={itemCategory}
                  onChange={(e) => setItemCategory(e.target.value)}
                  placeholder="उदा. दाल, तेल, मसाले"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl text-xs"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md"
                >
                  सप्लायर जोड़ें
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supplier Detail Modal */}
      {isDetailModalOpen && selectedSupplier && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-base text-gray-900">{selectedSupplier.name}</h3>
                <p className="text-xs text-gray-500">📞 {selectedSupplier.phone} | Category: {selectedSupplier.itemCategory}</p>
              </div>
              <button onClick={() => setIsDetailModalOpen(false)} className="p-1 rounded-full hover:bg-gray-100">
                ✕
              </button>
            </div>

            <div className="bg-blue-50 p-4 rounded-2xl flex items-center justify-between border border-blue-200">
              <div>
                <span className="text-xs text-blue-800 font-bold">Pending Dues (बकाया)</span>
                <h4 className="text-2xl font-black text-blue-950">₹{selectedSupplier.pendingBalance}</h4>
              </div>
              <div className="text-right text-xs text-blue-700">
                <p>Total Bought: ₹{selectedSupplier.totalPurchased}</p>
                <p>Total Paid: ₹{selectedSupplier.totalPaid}</p>
              </div>
            </div>

            {/* Add Purchase Form */}
            <form onSubmit={handleAddPurchase} className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-3">
              <h4 className="font-bold text-xs text-gray-800">नया खरीद बिल दर्ज करें (Add Purchase Bill)</h4>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={billNumber}
                  onChange={(e) => setBillNumber(e.target.value)}
                  placeholder="बिल नंबर (Bill No.)"
                  className="border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  required
                  min={1}
                  value={amount || ''}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  placeholder="कुल बिल राशि ₹ *"
                  className="border border-gray-300 rounded-xl px-3 py-2 text-sm font-bold"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  value={paid || ''}
                  onChange={(e) => setPaid(Number(e.target.value))}
                  placeholder="भुगतान राशि ₹ (Paid)"
                  className="border border-gray-300 rounded-xl px-3 py-2 text-sm font-bold text-emerald-700"
                />
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="विवरण (Note)"
                  className="border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs transition"
              >
                खरीद दर्ज करें
              </button>
            </form>

            {/* Purchases History */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs text-gray-700">खरीद इतिहास (Purchase History)</h4>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {selectedSupplier.purchases.length === 0 ? (
                  <p className="text-center text-gray-400 text-xs py-4">कोई खरीद दर्ज नहीं है</p>
                ) : (
                  selectedSupplier.purchases.map(p => (
                    <div key={p.id} className="bg-white border border-gray-200 p-2.5 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-gray-800">Bill: {p.billNumber} ({p.note})</p>
                        <span className="text-[10px] text-gray-400">{new Date(p.date).toLocaleString()}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">Bill: ₹{p.amount}</p>
                        <p className="text-[10px] text-emerald-600">Paid: ₹{p.paid}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
