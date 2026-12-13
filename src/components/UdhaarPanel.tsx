import React, { useState } from 'react';
import { Users, Plus, Phone, MapPin, Send, Trash2, ChevronRight, FileText, CheckCircle, AlertTriangle } from 'lucide-react';
import { UdhaarCustomer, UdhaarLedgerEntry, Language } from '../types';

interface UdhaarPanelProps {
  customers: UdhaarCustomer[];
  onSaveCustomers: (customers: UdhaarCustomer[]) => void;
  language: Language;
}

export const UdhaarPanel: React.FC<UdhaarPanelProps> = ({
  customers,
  onSaveCustomers,
  language
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<UdhaarCustomer | null>(null);
  const [isLedgerModalOpen, setIsLedgerModalOpen] = useState(false);

  // New Customer Form
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCreditLimit, setNewCreditLimit] = useState<number>(3000);

  // Ledger Entry Form
  const [entryAmount, setEntryAmount] = useState<number>(0);
  const [entryType, setEntryType] = useState<'credit' | 'payment'>('credit');
  const [entryNote, setEntryNote] = useState('');

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;

    const newCust: UdhaarCustomer = {
      id: `cust-${Date.now()}`,
      name: newName.trim(),
      phone: newPhone.trim(),
      address: newAddress.trim(),
      balance: 0,
      creditLimit: Number(newCreditLimit) || 3000,
      ledger: [],
      createdAt: Date.now()
    };

    onSaveCustomers([newCust, ...customers]);
    setNewName('');
    setNewPhone('');
    setNewAddress('');
    setNewCreditLimit(3000);
    setIsAddModalOpen(false);
  };

  const handleAddLedgerEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || entryAmount <= 0) return;

    const limit = selectedCustomer.creditLimit || 3000;
    if (entryType === 'credit' && (selectedCustomer.balance + Number(entryAmount) > limit)) {
      if (!window.confirm(`⚠️ चेतावनी: यह राशि जोड़ने से ग्राहक की क्रेडिट लिमिट (₹${limit}) पार हो जाएगी। क्या आप जारी रखना चाहते हैं?`)) {
        return;
      }
    }

    const newEntry: UdhaarLedgerEntry = {
      id: `l-${Date.now()}`,
      date: Date.now(),
      type: entryType,
      amount: Number(entryAmount),
      note: entryNote.trim() || (entryType === 'credit' ? 'उधार सामान' : 'नकद भुगतान (Ashoksurajbhil15@ybl)')
    };

    const newBalance = entryType === 'credit' 
      ? selectedCustomer.balance + Number(entryAmount)
      : Math.max(0, selectedCustomer.balance - Number(entryAmount));

    const updatedCustomer: UdhaarCustomer = {
      ...selectedCustomer,
      balance: newBalance,
      ledger: [newEntry, ...selectedCustomer.ledger]
    };

    const updatedList = customers.map(c => c.id === updatedCustomer.id ? updatedCustomer : c);
    onSaveCustomers(updatedList);
    setSelectedCustomer(updatedCustomer);
    
    // If payment, offer WhatsApp receipt
    if (entryType === 'payment') {
      const receiptMsg = `🙏 *अशोक किराना स्टोर - रसीद / Repayment Receipt*
-----------------------------------
👤 ग्राहक: ${updatedCustomer.name}
💰 नकद/UPI जमा राशि: ₹${entryAmount}
📊 पुराना बकाया: ₹${selectedCustomer.balance}
✨ शेष बकाया Balance: *₹${newBalance}*
-----------------------------------
धन्यवाद! Ashok Kirana Store (9660340934)`;
      const url = `https://wa.me/91${updatedCustomer.phone}?text=${encodeURIComponent(receiptMsg)}`;
      if (window.confirm('नकद जमा दर्ज हो गया! क्या WhatsApp पर रीपेमेंट रसीद भेजनी है?')) {
        window.open(url, '_blank');
      }
    }

    setEntryAmount(0);
    setEntryNote('');
  };

  const handleVoidEntry = (entryId: string) => {
    if (!selectedCustomer) return;
    const reason = prompt('इस प्रविष्टि को रद्द (Void) करने का कारण दर्ज करें:');
    if (!reason) return;

    const targetEntry = selectedCustomer.ledger.find(l => l.id === entryId);
    if (!targetEntry || targetEntry.voided) return;

    // Reverse balance effect
    const balanceAdjustment = targetEntry.type === 'credit' ? -targetEntry.amount : targetEntry.amount;
    const newBalance = Math.max(0, selectedCustomer.balance + balanceAdjustment);

    const updatedLedger = selectedCustomer.ledger.map(l => l.id === entryId ? { ...l, voided: true, voidReason: reason } : l);
    const updatedCustomer: UdhaarCustomer = {
      ...selectedCustomer,
      balance: newBalance,
      ledger: updatedLedger
    };

    const updatedList = customers.map(c => c.id === updatedCustomer.id ? updatedCustomer : c);
    onSaveCustomers(updatedList);
    setSelectedCustomer(updatedCustomer);
  };

  const handleSendReminder = (customer: UdhaarCustomer) => {
    const msg = `Namaste ${customer.name} ji,\nAshok Kirana Store (अशोक किराना स्टोर) par aapka ₹${customer.balance} ka udhaar baki hai. Kripya samay par bhugtan karein.\n\n📱 UPI Payment ID: Ashoksurajbhil15@ybl\n📞 Contact: 9660340934\nDhanyawad! 🙏`;
    const url = `https://wa.me/91${customer.phone}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  );

  const totalUdhaarOutstanding = customers.reduce((sum, c) => sum + c.balance, 0);

  return (
    <div className="space-y-5">
      <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-center justify-between shadow-xs">
        <div>
          <span className="text-xs font-bold text-amber-800 uppercase tracking-wide">
            {language === 'hi' ? 'कुल बकाया उधार (Total Udhaar)' : 'Total Outstanding Credit'}
          </span>
          <h2 className="text-2xl font-black text-amber-950">₹{totalUdhaarOutstanding.toLocaleString()}</h2>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          {language === 'hi' ? 'नया ग्राहक जोड़ें' : 'Add Udhaar Customer'}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-4">
        <div className="relative">
          <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'hi' ? 'ग्राहक का नाम या फोन नंबर खोजें...' : 'Search customer by name or phone...'}
            className="w-full border border-gray-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>

        <div className="space-y-3">
          {filteredCustomers.length === 0 ? (
            <p className="text-center text-gray-400 py-8 text-xs">
              {language === 'hi' ? 'कोई ग्राहक नहीं मिला' : 'No credit customers found'}
            </p>
          ) : (
            filteredCustomers.map(customer => {
              const limit = customer.creditLimit || 3000;
              const isOverLimit = customer.balance > limit;

              return (
                <div 
                  key={customer.id}
                  onClick={() => {
                    setSelectedCustomer(customer);
                    setIsLedgerModalOpen(true);
                  }}
                  className={`border rounded-2xl p-4 flex items-center justify-between cursor-pointer transition shadow-2xs group ${isOverLimit ? 'bg-red-50/60 border-red-300 hover:bg-red-50' : 'bg-gray-50 border-gray-200 hover:bg-amber-50/50'}`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-gray-900 group-hover:text-amber-800">{customer.name}</h4>
                      {isOverLimit && (
                        <span className="bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> Limit Exceeded
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                      <span>📞 {customer.phone}</span>
                      <span>📍 {customer.address || 'N/A'}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-right">
                    <div>
                      <span className="text-[10px] text-gray-400 block">Balance / Limit</span>
                      <span className={`font-black text-base ${customer.balance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                        ₹{customer.balance} <span className="text-[10px] text-gray-400">/ ₹{limit}</span>
                      </span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-amber-600" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Add Customer Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="font-bold text-base text-gray-900 border-b pb-2">
              {language === 'hi' ? 'नया उधार ग्राहक जोड़ें' : 'Add New Credit Customer'}
            </h3>
            <form onSubmit={handleAddCustomer} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">ग्राहक का नाम *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="उदा. राजेश शर्मा"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">मोबाइल नंबर *</label>
                <input
                  type="tel"
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">गाँव / पता</label>
                <input
                  type="text"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="गाँव / पता"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">क्रेडिट लिमिट (Credit Limit ₹)</label>
                <input
                  type="number"
                  value={newCreditLimit}
                  onChange={(e) => setNewCreditLimit(Number(e.target.value))}
                  placeholder="3000"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm font-bold"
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
                  className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md"
                >
                  ग्राहक जोड़ें
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Ledger Detail Modal */}
      {isLedgerModalOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-base text-gray-900">{selectedCustomer.name}</h3>
                <p className="text-xs text-gray-500">📞 {selectedCustomer.phone} | 📍 {selectedCustomer.address}</p>
              </div>
              <button onClick={() => setIsLedgerModalOpen(false)} className="p-1 rounded-full hover:bg-gray-100">
                ✕
              </button>
            </div>

            <div className="bg-amber-50 p-4 rounded-2xl flex items-center justify-between border border-amber-200">
              <div>
                <span className="text-xs text-amber-800 font-bold">वर्तमान बकाया / क्रेडिट लिमिट</span>
                <h4 className="text-2xl font-black text-amber-950">₹{selectedCustomer.balance} <span className="text-xs text-gray-500 font-medium">/ सीमा: ₹{selectedCustomer.creditLimit || 3000}</span></h4>
              </div>
              <button
                onClick={() => handleSendReminder(selectedCustomer)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
              >
                <Send className="w-3.5 h-3.5" />
                WhatsApp Reminder
              </button>
            </div>

            {/* Add Ledger Entry Form */}
            <form onSubmit={handleAddLedgerEntry} className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-3">
              <h4 className="font-bold text-xs text-gray-800">नया लेन-देन दर्ज करें (Add Entry)</h4>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setEntryType('credit')}
                  className={`py-2 rounded-xl text-xs font-bold transition ${entryType === 'credit' ? 'bg-red-600 text-white' : 'bg-white border text-gray-700'}`}
                >
                  + उधार सामान (Credit)
                </button>
                <button
                  type="button"
                  onClick={() => setEntryType('payment')}
                  className={`py-2 rounded-xl text-xs font-bold transition ${entryType === 'payment' ? 'bg-emerald-600 text-white' : 'bg-white border text-gray-700'}`}
                >
                  - नकद जमा (Payment)
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  required
                  min={1}
                  value={entryAmount || ''}
                  onChange={(e) => setEntryAmount(Number(e.target.value))}
                  placeholder="राशि ₹ (Amount)"
                  className="border border-gray-300 rounded-xl px-3 py-2 text-sm font-bold"
                />
                <input
                  type="text"
                  value={entryNote}
                  onChange={(e) => setEntryNote(e.target.value)}
                  placeholder="विवरण (Note / Item)"
                  className="border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-gray-900 hover:bg-black text-white font-bold py-2.5 rounded-xl text-xs transition"
              >
                लेन-देन सहेजें व रसीद भेजें
              </button>
            </form>

            {/* Ledger History List */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs text-gray-700">लेजर इतिहास व सुधार (Ledger History & Void)</h4>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {selectedCustomer.ledger.length === 0 ? (
                  <p className="text-center text-gray-400 text-xs py-4">कोई लेन-देन नहीं है</p>
                ) : (
                  selectedCustomer.ledger.map(item => (
                    <div key={item.id} className={`border p-2.5 rounded-xl flex items-center justify-between text-xs ${item.voided ? 'bg-gray-100 opacity-60 line-through' : 'bg-white border-gray-200'}`}>
                      <div>
                        <p className="font-medium text-gray-800">
                          {item.note} {item.voided && <span className="text-red-600 font-bold no-underline">[VOID: {item.voidReason}]</span>}
                        </p>
                        <span className="text-[10px] text-gray-400">{new Date(item.date).toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`font-bold ${item.type === 'credit' ? 'text-red-600' : 'text-emerald-600'}`}>
                          {item.type === 'credit' ? `+₹${item.amount}` : `-₹${item.amount}`}
                        </span>
                        {!item.voided && (
                          <button
                            onClick={() => handleVoidEntry(item.id)}
                            className="text-red-500 hover:bg-red-50 p-1 rounded-lg"
                            title="Void Entry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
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
