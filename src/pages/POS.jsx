import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, doc, getDoc } from 'firebase/firestore';
import { db, isDemoMode } from '../firebaseConfig';
import { getProducts, addSale, addCustomer, updateProduct } from '../services/mockData';
import { Search, ShoppingCart, Plus, Minus, Trash2, X, Printer } from 'lucide-react';
import Receipt from '../components/Receipt';

const POS = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  
  // Checkout Form
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paidAmount, setPaidAmount] = useState('');
  const [lastSale, setLastSale] = useState(null);
  const receiptRef = React.useRef();



  useEffect(() => {
    if (isDemoMode) {
      const load = async () => {
        const data = await getProducts();
        setProducts(data);
      };
      load();
      return;
    }

    const unsubscribe = onSnapshot(collection(db, 'products'), (snapshot) => {
      const items = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setProducts(items);
    });
    return () => unsubscribe();
  }, []);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock) {
          alert('Out of stock!');
          return prev;
        }
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = item.qty + delta;
          if (newQty < 1) return item;
          // Check stock limit
          const product = products.find(p => p.id === id);
          if (newQty > product.stock) {
            alert('Cannot exceed available stock');
            return item;
          }
          return { ...item, qty: newQty };
        }
        return item;
      })
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  };

  const handleCheckout = async () => {
    const totalBill = calculateTotal();
    const paid = Number(paidAmount);
    const due = totalBill - paid;

    if (cart.length === 0) return;
    if (!paidAmount && paidAmount !== 0) {
      alert("Please enter paid amount");
      return;
    }

    try {
      // 1. Create Sale Record
      const saleData = {
        date: new Date().toISOString(),
        total_amount: totalBill,
        paid_amount: paid,
        due_amount: due > 0 ? due : 0,
        items: cart.map(item => ({
          id: item.id,
          name: item.name,
          qty: item.qty,
          price: item.price
        })),
        customer_name: customerName || 'Walk-in',
        customer_phone: customerPhone || ''
      };
      
      if (isDemoMode) {
        await addSale(saleData);
        
        // Update Stock
        for (const item of cart) {
          const product = products.find(p => p.id === item.id);
          if (product) {
            await updateProduct(item.id, { stock: product.stock - item.qty });
          }
        }

        // Handle Due
        if (due > 0 && customerPhone) {
          await addCustomer({
            name: customerName,
            phone: customerPhone,
            total_due: due,
            last_updated: new Date().toISOString()
          });
        }
        
        // Update local state for immediate feedback
        setProducts(prev => prev.map(p => {
          const cartItem = cart.find(c => c.id === p.id);
          return cartItem ? { ...p, stock: p.stock - cartItem.qty } : p;
        }));

      } else {
        await addDoc(collection(db, 'sales'), saleData);

        // 2. Update Stock
        for (const item of cart) {
          const productRef = doc(db, 'products', item.id);
          const productDoc = await getDoc(productRef);
          if (productDoc.exists()) {
            const currentStock = productDoc.data().stock;
            await updateDoc(productRef, {
              stock: currentStock - item.qty
            });
          }
        }

        // 3. Handle Due (if any)
        if (due > 0 && customerPhone) {
          await addDoc(collection(db, 'customers'), {
            name: customerName,
            phone: customerPhone,
            total_due: due,
            last_updated: new Date().toISOString()
          });
        }
      }

      // Reset
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setPaidAmount('');
      setIsCheckoutOpen(false);
      
      // Set last sale for receipt and show print option
      setLastSale(saleData);
      // Optional: Auto print or ask user
      if (window.confirm('Sale completed! Do you want to print the receipt?')) {
        setTimeout(() => window.print(), 100);
      }

    } catch (error) {
      console.error("Checkout error: ", error);
      alert("Checkout failed. See console.");
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-100px)] md:h-[calc(100vh-64px)] gap-4">
      {/* Product Grid (Left) */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        
        <div className="flex-1 overflow-y-auto grid grid-cols-2 lg:grid-cols-3 gap-4 pb-20 md:pb-0">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              onClick={() => addToCart(product)}
              className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 cursor-pointer hover:border-emerald-500 transition-all flex flex-col justify-between"
            >
              <div>
                <h3 className="font-semibold text-slate-800 truncate">{product.name}</h3>
                <p className="text-xs text-slate-500">{product.category}</p>
              </div>
              <div className="mt-3 flex justify-between items-end">
                <span className="font-bold text-emerald-600">${product.price}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${product.stock > 0 ? 'bg-slate-100 text-slate-600' : 'bg-rose-100 text-rose-600'}`}>
                  {product.stock} left
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart (Right) */}
      <div className="w-full md:w-96 bg-white rounded-xl shadow-lg border border-slate-100 flex flex-col h-full">
        <div className="p-4 border-b border-slate-100">
          <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
            <ShoppingCart size={20} /> Current Order
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center text-slate-400 mt-10">Cart is empty</div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex justify-between items-center">
                <div className="flex-1">
                  <h4 className="font-medium text-slate-800">{item.name}</h4>
                  <p className="text-xs text-slate-500">${item.price} x {item.qty}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-slate-50 rounded-lg p-1">
                    <button onClick={() => updateQty(item.id, -1)} className="p-1 hover:bg-white rounded shadow-sm"><Minus size={14} /></button>
                    <span className="text-sm font-medium w-4 text-center">{item.qty}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="p-1 hover:bg-white rounded shadow-sm"><Plus size={14} /></button>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="text-rose-400 hover:text-rose-600">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-xl">
          <div className="flex justify-between items-center mb-4">
            <span className="text-slate-600">Total</span>
            <span className="text-2xl font-bold text-slate-900">${calculateTotal()}</span>
          </div>
          <button
            onClick={() => setIsCheckoutOpen(true)}
            disabled={cart.length === 0}
            className="w-full bg-emerald-600 text-white py-3 rounded-lg font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Checkout
          </button>
        </div>
      </div>

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setIsCheckoutOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
            >
              <X size={24} />
            </button>
            <h3 className="text-xl font-bold text-slate-800 mb-6">Complete Sale</h3>
            
            <div className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-lg flex justify-between items-center">
                <span className="text-slate-600">Total Bill</span>
                <span className="text-2xl font-bold text-emerald-600">${calculateTotal()}</span>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Customer Name (Optional)</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Walk-in Customer"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number (Required for Due)</label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="017..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Paid Amount</label>
                <input
                  type="number"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="0.00"
                />
              </div>

              {Number(paidAmount) < calculateTotal() && (
                <div className="bg-rose-50 p-3 rounded-lg text-rose-700 text-sm flex items-center gap-2">
                  <CreditCard size={16} />
                  <span>Due Amount: <b>${calculateTotal() - Number(paidAmount)}</b> will be added to customer.</span>
                </div>
              )}

              <button
                onClick={handleCheckout}
                className="w-full bg-emerald-600 text-white py-3 rounded-lg font-bold hover:bg-emerald-700 transition-colors mt-2"
              >
                Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Hidden Receipt Component */}
      <div className="hidden">
        <Receipt ref={receiptRef} saleData={lastSale} />
      </div>
    </div>
  );
};

export default POS;
