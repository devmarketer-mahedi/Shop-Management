import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import { db, isDemoMode } from '../firebaseConfig';
import { getCustomers, updateCustomer } from '../services/mockData';
import { Search, DollarSign } from 'lucide-react';

const DueManagement = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [settleModalOpen, setSettleModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [settleAmount, setSettleAmount] = useState('');

  useEffect(() => {
    if (isDemoMode) {
      const load = async () => {
        const data = await getCustomers();
        setCustomers(data.filter(c => c.total_due > 0));
        setLoading(false);
      };
      load();
      return;
    }

    const unsubscribe = onSnapshot(collection(db, 'customers'), (snapshot) => {
      const items = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      // Filter only customers with due > 0
      setCustomers(items.filter(c => c.total_due > 0));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSettleClick = (customer) => {
    setSelectedCustomer(customer);
    setSettleAmount('');
    setSettleModalOpen(true);
  };

  const handleSettleSubmit = async () => {
    if (!selectedCustomer || !settleAmount) return;
    
    const amount = Number(settleAmount);
    if (amount <= 0) {
      alert("Invalid amount");
      return;
    }

    if (amount > selectedCustomer.total_due) {
      alert("Amount exceeds total due");
      return;
    }

    try {
      const newDue = selectedCustomer.total_due - amount;
      
      if (isDemoMode) {
        await updateCustomer(selectedCustomer.id, {
          total_due: newDue,
          last_payment_date: new Date().toISOString()
        });
        setCustomers(prev => prev.map(c => c.id === selectedCustomer.id ? { ...c, total_due: newDue } : c).filter(c => c.total_due > 0));
      } else {
        const customerRef = doc(db, 'customers', selectedCustomer.id);
        await updateDoc(customerRef, {
          total_due: newDue,
          last_payment_date: new Date().toISOString()
        });
      }

      setSettleModalOpen(false);
      alert("Payment recorded successfully!");
    } catch (error) {
      console.error("Error settling due: ", error);
      alert("Failed to update due.");
    }
  };

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  );

  if (loading) return <div className="p-8 text-center">Loading Due List...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Due Management (Khata)</h2>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Search by name or phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {/* Customer List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCustomers.length > 0 ? (
          filteredCustomers.map((customer) => (
            <div key={customer.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-lg text-slate-800">{customer.name}</h3>
                  <span className="bg-rose-100 text-rose-700 text-xs font-bold px-2 py-1 rounded-full">
                    Due
                  </span>
                </div>
                <p className="text-slate-500 text-sm mt-1">{customer.phone}</p>
                <div className="mt-4">
                  <p className="text-xs text-slate-400 uppercase font-semibold">Total Due</p>
                  <p className="text-2xl font-bold text-rose-600">${customer.total_due}</p>
                </div>
              </div>
              
              <button
                onClick={() => handleSettleClick(customer)}
                className="mt-6 w-full bg-emerald-50 text-emerald-700 py-2 rounded-lg font-semibold hover:bg-emerald-100 transition-colors flex items-center justify-center gap-2"
              >
                <DollarSign size={18} /> Settle Due
              </button>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-10 text-slate-400">
            No customers with outstanding dues found.
          </div>
        )}
      </div>

      {/* Settle Modal */}
      {settleModalOpen && selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 relative animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-slate-800 mb-4">Settle Due</h3>
            <p className="text-slate-600 mb-4">
              Customer: <span className="font-semibold">{selectedCustomer.name}</span><br/>
              Current Due: <span className="font-semibold text-rose-600">${selectedCustomer.total_due}</span>
            </p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-1">Payment Amount</label>
              <input
                type="number"
                value={settleAmount}
                onChange={(e) => setSettleAmount(e.target.value)}
                max={selectedCustomer.total_due}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="0.00"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setSettleModalOpen(false)}
                className="flex-1 py-2 rounded-lg text-slate-600 hover:bg-slate-50 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSettleSubmit}
                className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-semibold hover:bg-emerald-700"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DueManagement;
