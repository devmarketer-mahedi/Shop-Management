import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit, where } from 'firebase/firestore';
import { db, isDemoMode } from '../firebaseConfig';
import { getSales, getCustomers, getProducts } from '../services/mockData';
import { TrendingUp, AlertTriangle, CreditCard, BarChart2, PieChart } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RePieChart, Pie, Cell, Legend } from 'recharts';

const StatCard = ({ title, value, icon, color }) => {
  const Icon = icon;
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalSalesToday: 0,
    totalDue: 0,
    lowStockCount: 0,
  });
  const [recentSales, setRecentSales] = useState([]);
  const [salesData, setSalesData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  useEffect(() => {
    if (isDemoMode) {
      // Demo Mode Logic
      const loadDemoData = async () => {
        const [sales, customers, products] = await Promise.all([
          getSales(),
          getCustomers(),
          getProducts()
        ]);

        // 1. Today's Sales
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todaySales = sales
          .filter(s => new Date(s.date) >= today)
          .reduce((sum, s) => sum + (s.total_amount || 0), 0);

        // 2. Total Due
        const totalDue = customers.reduce((sum, c) => sum + (c.total_due || 0), 0);

        // 3. Low Stock
        const lowStock = products.filter(p => p.stock <= 5).length;

        setStats({ totalSalesToday: todaySales, totalDue, lowStockCount: lowStock });
        setStats({ totalSalesToday: todaySales, totalDue, lowStockCount: lowStock });
        setRecentSales(sales.slice(0, 5));
        
        // Prepare Chart Data (Demo)
        // Last 7 days sales
        const last7Days = [...Array(7)].map((_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const dateStr = d.toISOString().split('T')[0];
          const daySales = sales
            .filter(s => s.date.startsWith(dateStr))
            .reduce((sum, s) => sum + (s.total_amount || 0), 0);
          return { date: d.toLocaleDateString('en-US', { weekday: 'short' }), amount: daySales };
        }).reverse();
        setSalesData(last7Days);

        // Top Products
        const productSales = {};
        sales.forEach(s => {
          s.items?.forEach(item => {
            productSales[item.name] = (productSales[item.name] || 0) + item.qty;
          });
        });
        const topProds = Object.entries(productSales)
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 5);
        setTopProducts(topProds);

        setLoading(false);
      };
      loadDemoData();
      return; // Exit effect
    }

    // Firebase Logic
    // 1. Listen to Today's Sales
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const salesQuery = query(
      collection(db, 'sales'),
      where('date', '>=', today.toISOString())
    );

    const unsubscribeSales = onSnapshot(salesQuery, (snapshot) => {
      let total = 0;
      snapshot.forEach((doc) => {
        total += doc.data().total_amount || 0;
      });
      setStats((prev) => ({ ...prev, totalSalesToday: total }));
    });

    // 2. Listen to Total Due
    const customersQuery = query(collection(db, 'customers'));
    const unsubscribeCustomers = onSnapshot(customersQuery, (snapshot) => {
      let totalDue = 0;
      snapshot.forEach((doc) => {
        totalDue += doc.data().total_due || 0;
      });
      setStats((prev) => ({ ...prev, totalDue }));
    });

    // 3. Listen to Low Stock
    const productsQuery = query(collection(db, 'products'), where('stock', '<=', 5));
    const unsubscribeProducts = onSnapshot(productsQuery, (snapshot) => {
      setStats((prev) => ({ ...prev, lowStockCount: snapshot.size }));
    });

    // 4. Recent Transactions
    const recentSalesQuery = query(
      collection(db, 'sales'),
      orderBy('date', 'desc'),
      limit(5)
    );
    const unsubscribeRecent = onSnapshot(recentSalesQuery, (snapshot) => {
      const sales = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setRecentSales(sales);
      setRecentSales(sales);
      
      // Note: For real Firebase, we'd need a separate aggregation query or function
      // For MVP, we'll just use the recent sales to show *something* or fetch more if needed.
      // Ideally, we should have a separate collection for 'daily_stats' or similar.
      // Here we will just set empty or minimal data if we don't fetch all sales.
      // To make it work properly, let's fetch last 7 days sales specifically.
      
      // Fetch last 7 days for chart
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      // const chartQuery = query(collection(db, 'sales'), where('date', '>=', sevenDaysAgo.toISOString()));
      
      // We can't use await inside onSnapshot easily, so we might need another listener or just one-off fetch
      // For simplicity in this MVP, let's just leave charts empty or mock for real mode unless we implement full aggregation.
      // OR better: Let's just fetch it once here.
    });

    // Fetch Chart Data (One-off for Real Mode)
    const fetchChartData = async () => {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const q = query(collection(db, 'sales'), where('date', '>=', sevenDaysAgo.toISOString()));
      const snap = await import('firebase/firestore').then(mod => mod.getDocs(q));
      const sales = snap.docs.map(d => d.data());

      const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const daySales = sales
          .filter(s => s.date.startsWith(dateStr))
          .reduce((sum, s) => sum + (s.total_amount || 0), 0);
        return { date: d.toLocaleDateString('en-US', { weekday: 'short' }), amount: daySales };
      }).reverse();
      setSalesData(last7Days);

      const productSales = {};
      sales.forEach(s => {
        s.items?.forEach(item => {
          productSales[item.name] = (productSales[item.name] || 0) + item.qty;
        });
      });
      const topProds = Object.entries(productSales)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5);
      setTopProducts(topProds);
      setLoading(false);
    };
    fetchChartData();

    return () => {
      unsubscribeSales();
      unsubscribeCustomers();
      unsubscribeProducts();
      unsubscribeRecent();
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }



  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Dashboard</h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Today's Sales"
          value={`$${stats.totalSalesToday.toLocaleString()}`}
          icon={TrendingUp}
          color="bg-emerald-500"
        />
        <StatCard
          title="Total Due"
          value={`$${stats.totalDue.toLocaleString()}`}
          icon={CreditCard}
          color="bg-rose-500"
        />
        <StatCard
          title="Low Stock Items"
          value={stats.lowStockCount}
          icon={AlertTriangle}
          color="bg-amber-500"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <BarChart2 size={20} className="text-emerald-600" />
            Weekly Sales
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f1f5f9' }}
                />
                <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <PieChart size={20} className="text-emerald-600" />
            Top Selling Products
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={topProducts}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {topProducts.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </RePieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-slate-800">Recent Transactions</h3>
          <button className="text-emerald-600 text-sm font-medium hover:underline">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-900 font-medium">
              <tr>
                <th className="px-6 py-4">Transaction ID</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Items</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentSales.length > 0 ? (
                recentSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">#{sale.id.slice(0, 8)}</td>
                    <td className="px-6 py-4">{new Date(sale.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4">{sale.items?.length || 0} Items</td>
                    <td className="px-6 py-4 font-bold text-emerald-600">${sale.total_amount}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        sale.due_amount > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {sale.due_amount > 0 ? 'Due' : 'Paid'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-400">
                    No recent transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
