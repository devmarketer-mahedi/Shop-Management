import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LayoutDashboard, ShoppingCart, Package, CreditCard, Menu, LogOut, User, Users } from 'lucide-react';

const Layout = () => {
  const { currentUser, logout } = useAuth();



  const navItems = [
    { path: '/', icon: <LayoutDashboard size={24} />, label: 'Dashboard' },
    { path: '/pos', icon: <ShoppingCart size={24} />, label: 'POS' },
    { path: '/inventory', icon: <Package size={24} />, label: 'Stock' },
    { path: '/due', icon: <CreditCard size={24} />, label: 'Due' },
    { path: '/customers', icon: <Users size={24} />, label: 'Customers' },
  ];

  return (
    <div className="flex h-screen bg-slate-100 font-sans text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white shadow-xl">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-2xl font-bold tracking-tight text-emerald-400">DEV Shop Management</h1>
          <p className="text-xs text-slate-400 mt-1">Professional POS System</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="bg-emerald-600 p-2 rounded-full">
              <User size={16} className="text-white" />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-white truncate">{currentUser?.email}</p>
              <p className="text-xs text-slate-400">Admin</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 text-slate-400 hover:text-white hover:bg-slate-800 px-4 py-2 rounded-lg transition-colors text-sm"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
        <div className="p-4 border-t border-slate-800 text-center text-xs text-slate-500">
          &copy; 2025 DEV Shop Management
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Mobile Header */}
        <header className="md:hidden bg-slate-900 text-white p-4 flex items-center justify-between shadow-md z-20">
          <h1 className="text-xl font-bold text-emerald-400">DEV Shop Management</h1>
          <button className="text-slate-300">
            <Menu size={24} />
          </button>
        </header>

        {/* Content Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-24 md:pb-8">
          <Outlet />
        </div>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around items-center p-2 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-30">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center p-2 rounded-lg w-full transition-colors ${
                  isActive ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
                }`
              }
            >
              {React.cloneElement(item.icon, { size: 20 })}
              <span className="text-[10px] font-medium mt-1">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </main>
    </div>
  );
};

export default Layout;
