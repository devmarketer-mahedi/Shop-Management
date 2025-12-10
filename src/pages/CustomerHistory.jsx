import React, { useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { Search, User, Calendar, ShoppingBag } from 'lucide-react';

const CustomerHistory = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    setSearched(true);
    setSales([]);

    try {
      // Query sales by customer phone
      // Note: This requires an index in Firestore if using multiple where/orderBy clauses
      // For now, we'll just filter by phone.
      const q = query(
        collection(db, 'sales'),
        where('customer_phone', '==', searchTerm.trim())
      );

      const querySnapshot = await getDocs(q);
      const salesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Sort by date desc (doing it client side to avoid index requirement for now)
      salesData.sort((a, b) => new Date(b.date) - new Date(a.date));

      setSales(salesData);
    } catch (error) {
      console.error("Error fetching customer history:", error);
    }
    setLoading(false);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Customer History</h1>
        <p className="text-slate-500">View purchase history by customer phone number</p>
      </div>

      {/* Search Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
        <form onSubmit={handleSearch} className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Enter Customer Phone Number..."
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Search History'}
          </button>
        </form>
      </div>

      {/* Results Section */}
      {searched && (
        <div className="space-y-6">
          {sales.length > 0 ? (
            <>
              <div className="bg-emerald-50 text-emerald-700 p-4 rounded-xl flex items-center gap-3">
                <User size={24} />
                <div>
                  <p className="font-bold text-lg">{sales[0].customer_name}</p>
                  <p className="text-sm opacity-80">Phone: {sales[0].customer_phone}</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-sm">Total Visits</p>
                  <p className="font-bold text-2xl">{sales.length}</p>
                </div>
              </div>

              <div className="grid gap-4">
                {sales.map((sale) => (
                  <div key={sale.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-4 border-b border-slate-100 pb-4">
                      <div className="flex items-center gap-2 text-slate-500">
                        <Calendar size={18} />
                        <span className="text-sm font-medium">
                          {new Date(sale.date).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex gap-4 text-sm">
                        <div className="bg-slate-100 px-3 py-1 rounded-full">
                          Total: <span className="font-bold text-slate-900">${sale.total_amount}</span>
                        </div>
                        <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full">
                          Paid: <span className="font-bold">${sale.paid_amount}</span>
                        </div>
                        {sale.due_amount > 0 && (
                          <div className="bg-rose-100 text-rose-700 px-3 py-1 rounded-full">
                            Due: <span className="font-bold">${sale.due_amount}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                        <ShoppingBag size={16} />
                        Purchased Items
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {sale.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-sm bg-slate-50 p-2 rounded">
                            <span>{item.name} <span className="text-slate-400">x{item.qty}</span></span>
                            <span className="font-medium">${item.price * item.qty}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-dashed border-slate-300">
              <User size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg">No purchase history found for this number.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomerHistory;
