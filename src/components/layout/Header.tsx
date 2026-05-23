import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Bell, Search, ChevronDown, User } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';

const pageLabels: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Dashboard', subtitle: 'Selamat datang kembali 👋' },
  '/kasir': { title: 'Kasir POS', subtitle: 'Proses transaksi dengan cepat' },
  '/produk': { title: 'Manajemen Produk', subtitle: 'Kelola produk toko roti Anda' },
  '/transaksi': { title: 'Riwayat Transaksi', subtitle: 'Lihat semua transaksi' },
  '/pelanggan': { title: 'Data Pelanggan', subtitle: 'Kelola informasi pelanggan' },
  '/laporan': { title: 'Laporan & Analitik', subtitle: 'Pantau performa bisnis' },
  '/settings': { title: 'Pengaturan', subtitle: 'Konfigurasi sistem POS' },
};

export default function Header() {
  const { toggleSidebar } = useStore();
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const pageInfo = pageLabels[location.pathname] || { title: 'BreadHub', subtitle: '' };

  const notifications = [
    { id: 1, text: 'Stok Croissant hampir habis (5 sisa)', time: '5 menit lalu', type: 'warning' },
    { id: 2, text: 'Transaksi baru berhasil - Rp 275.000', time: '12 menit lalu', type: 'success' },
    { id: 3, text: 'Pelanggan baru terdaftar: Maya Sari', time: '1 jam lalu', type: 'info' },
  ];

  return (
    <header className="h-16 bg-white border-b border-amber-100 flex items-center justify-between px-4 lg:px-6 shrink-0 z-20">
      {/* Left */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-xl hover:bg-amber-50 text-stone-500 hover:text-amber-600 transition-colors lg:hidden"
        >
          <Menu size={20} />
        </button>
        <div className="hidden sm:block">
          <h1 className="font-semibold text-stone-800 text-base leading-tight">{pageInfo.title}</h1>
          <p className="text-stone-500 text-xs">{pageInfo.subtitle}</p>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 w-48 lg:w-64">
          <Search size={14} className="text-stone-400" />
          <input
            type="text"
            placeholder="Cari..."
            className="bg-transparent text-sm text-stone-600 placeholder-stone-400 outline-none w-full"
          />
          <kbd className="text-xs text-stone-400 bg-stone-200 rounded px-1.5 py-0.5 font-mono">⌘K</kbd>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setShowNotifications(!showNotifications); setShowProfile(false); }}
            className="relative p-2 rounded-xl hover:bg-amber-50 text-stone-500 hover:text-amber-600 transition-colors"
          >
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white" />
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-xl shadow-stone-200 border border-stone-100 overflow-hidden z-50"
              >
                <div className="p-4 border-b border-stone-100">
                  <h3 className="font-semibold text-stone-800">Notifikasi</h3>
                  <span className="text-xs text-amber-600 font-medium">{notifications.length} baru</span>
                </div>
                <div className="divide-y divide-stone-50">
                  {notifications.map((notif) => (
                    <div key={notif.id} className="p-4 hover:bg-stone-50 cursor-pointer transition-colors">
                      <div className="flex items-start gap-3">
                        <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          notif.type === 'warning' ? 'bg-amber-500' :
                          notif.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
                        }`} />
                        <div>
                          <p className="text-sm text-stone-700">{notif.text}</p>
                          <p className="text-xs text-stone-400 mt-0.5">{notif.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3 border-t border-stone-100">
                  <button className="text-xs text-amber-600 font-medium hover:underline w-full text-center">
                    Lihat semua notifikasi
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => { setShowProfile(!showProfile); setShowNotifications(false); }}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-amber-50 transition-colors"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-amber-200">
              A
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-stone-700 leading-tight">Andi Kasir</p>
              <p className="text-xs text-stone-400">Kasir</p>
            </div>
            <ChevronDown size={14} className="text-stone-400 hidden sm:block" />
          </button>

          <AnimatePresence>
            {showProfile && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                className="absolute right-0 top-12 w-56 bg-white rounded-2xl shadow-xl shadow-stone-200 border border-stone-100 overflow-hidden z-50"
              >
                <div className="p-4 border-b border-stone-100">
                  <p className="font-semibold text-stone-800">Andi Kasir</p>
                  <p className="text-xs text-stone-400">andi@breadhub.id</p>
                </div>
                <div className="p-2">
                  {[
                    { icon: User, label: 'Profil Saya' },
                    { icon: Bell, label: 'Preferensi' },
                  ].map(({ icon: Icon, label }) => (
                    <button key={label} className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm text-stone-600 hover:bg-stone-50 transition-colors">
                      <Icon size={15} />
                      {label}
                    </button>
                  ))}
                  <div className="border-t border-stone-100 my-2" />
                  <button className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm text-red-500 hover:bg-red-50 transition-colors">
                    Keluar
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
