import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, ShoppingCart, Package, Receipt, Users, BarChart3,
  Settings, ChevronLeft, ChevronRight, X, Croissant, TrendingUp
} from 'lucide-react';
import { useStore } from '../../store/useStore';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/kasir', label: 'Kasir POS', icon: ShoppingCart, highlight: true },
  { path: '/produk', label: 'Produk', icon: Package },
  { path: '/transaksi', label: 'Transaksi', icon: Receipt },
  { path: '/pelanggan', label: 'Pelanggan', icon: Users },
  { path: '/laporan', label: 'Laporan', icon: BarChart3 },
  { path: '/settings', label: 'Pengaturan', icon: Settings },
];

export default function Sidebar() {
  const { sidebarOpen, sidebarCollapsed, setSidebarOpen, toggleSidebarCollapse } = useStore();
  const location = useLocation();

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-30 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          width: sidebarCollapsed ? 72 : 240,
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={`fixed left-0 top-0 h-screen bg-white border-r border-amber-100 z-40 flex flex-col shadow-xl shadow-amber-50 overflow-hidden
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:shadow-none`}
        style={{ minWidth: sidebarCollapsed ? 72 : 240 }}
      >
        {/* Logo */}
        <div className={`flex items-center h-16 px-4 border-b border-amber-100 shrink-0 ${sidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-amber-200">
              <Croissant size={18} />
            </div>
            <AnimatePresence>
              {!sidebarCollapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="overflow-hidden"
                >
                  <span className="font-bold text-stone-800 text-base leading-none block">BreadHub</span>
                  <span className="text-amber-600 text-xs font-medium">POS System</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile Close */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded-lg hover:bg-amber-50 text-stone-400"
          >
            <X size={16} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {!sidebarCollapsed && (
            <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider px-3 mb-3">Menu Utama</p>
          )}
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => window.innerWidth < 1024 && setSidebarOpen(false)}
                title={sidebarCollapsed ? item.label : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
                  ${isActive
                    ? item.highlight
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-200'
                      : 'bg-amber-50 text-amber-700'
                    : 'text-stone-500 hover:bg-stone-50 hover:text-stone-700'
                  }
                  ${sidebarCollapsed ? 'justify-center' : ''}
                `}
              >
                <Icon
                  size={20}
                  className={`shrink-0 transition-transform group-hover:scale-105 ${
                    isActive && item.highlight ? 'text-white' : ''
                  }`}
                />
                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="font-medium text-sm whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {isActive && !item.highlight && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute right-3 w-1.5 h-1.5 rounded-full bg-amber-500"
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Stats */}
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="p-4 border-t border-amber-100"
            >
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp size={14} className="text-amber-600" />
                  <span className="text-xs font-semibold text-amber-700">Penjualan Hari Ini</span>
                </div>
                <p className="text-lg font-bold text-stone-800">Rp 1.248.000</p>
                <p className="text-xs text-stone-500 mt-0.5">32 transaksi</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collapse Toggle */}
        <button
          onClick={toggleSidebarCollapse}
          className="hidden lg:flex items-center justify-center h-10 border-t border-amber-100 hover:bg-amber-50 text-stone-400 hover:text-amber-600 transition-colors"
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </motion.aside>
    </>
  );
}
