// Mock Data Service with LocalStorage Persistence

const STORAGE_KEYS = {
  PRODUCTS: 'shop_products',
  SALES: 'shop_sales',
  CUSTOMERS: 'shop_customers'
};

// Initial Data
const INITIAL_PRODUCTS = [
  { id: '1', name: 'Premium Rice', category: 'Grains', price: 80, cost_price: 60, stock: 50, unit: 'kg' },
  { id: '2', name: 'Soybean Oil', category: 'Oil', price: 180, cost_price: 150, stock: 20, unit: 'ltr' },
  { id: '3', name: 'Lentils (Dal)', category: 'Grains', price: 120, cost_price: 90, stock: 30, unit: 'kg' },
  { id: '4', name: 'Potato', category: 'Vegetables', price: 25, cost_price: 15, stock: 100, unit: 'kg' },
  { id: '5', name: 'Egg (Dozen)', category: 'Dairy', price: 140, cost_price: 110, stock: 5, unit: 'pcs' }, // Low stock example
];

const INITIAL_CUSTOMERS = [
  { id: 'c1', name: 'Rahim Uddin', phone: '01711111111', total_due: 500, last_updated: new Date().toISOString() },
  { id: 'c2', name: 'Karim Mia', phone: '01822222222', total_due: 1200, last_updated: new Date().toISOString() },
];

// Helper to simulate delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// --- PRODUCTS ---
export const getProducts = async () => {
  await delay(300);
  const stored = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
    return INITIAL_PRODUCTS;
  }
  return JSON.parse(stored);
};

export const addProduct = async (product) => {
  await delay(300);
  const products = await getProducts();
  const newProduct = { ...product, id: Date.now().toString() };
  const updated = [...products, newProduct];
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
  return newProduct;
};

export const updateProduct = async (id, updates) => {
  await delay(200);
  const products = await getProducts();
  const updated = products.map(p => p.id === id ? { ...p, ...updates } : p);
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
};

export const deleteProduct = async (id) => {
  await delay(200);
  const products = await getProducts();
  const updated = products.filter(p => p.id !== id);
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
};

// --- SALES ---
export const getSales = async () => {
  await delay(300);
  const stored = localStorage.getItem(STORAGE_KEYS.SALES);
  return stored ? JSON.parse(stored) : [];
};

export const addSale = async (sale) => {
  await delay(300);
  const sales = await getSales();
  const newSale = { ...sale, id: Date.now().toString() };
  const updated = [newSale, ...sales];
  localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(updated));
  return newSale;
};

// --- CUSTOMERS ---
export const getCustomers = async () => {
  await delay(300);
  const stored = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(INITIAL_CUSTOMERS));
    return INITIAL_CUSTOMERS;
  }
  return JSON.parse(stored);
};

export const addCustomer = async (customer) => {
  await delay(200);
  const customers = await getCustomers();
  const newCustomer = { ...customer, id: Date.now().toString() };
  const updated = [...customers, newCustomer];
  localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(updated));
};

export const updateCustomer = async (id, updates) => {
  await delay(200);
  const customers = await getCustomers();
  const updated = customers.map(c => c.id === id ? { ...c, ...updates } : c);
  localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(updated));
};
