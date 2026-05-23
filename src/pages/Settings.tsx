import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Store, Phone, Mail, MapPin, Clock, Percent, Save, Lock, Bell, Palette,
  Globe, Shield, Database, RefreshCcw, ChevronRight, User
} from 'lucide-react';
import { useStore } from '../store/useStore';
import toast from 'react-hot-toast';

const sections = [
  { id: 'toko', label: 'Informasi Toko', icon: Store },
  { id: 'kasir', label: 'Pengaturan Kasir', icon: User },
  { id: 'notifikasi', label: 'Notifikasi', icon: Bell },
  { id: 'tampilan', label: 'Tampilan', icon: Palette },
  { id: 'keamanan', label: 'Keamanan', icon: Shield },
  { id: 'data', label: 'Backup & Data', icon: Database },
];

export default function Settings() {
  const { settings, updateSettings } = useStore();
  const [activeSection, setActiveSection] = useState('toko');
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateSettings(form);
    setSaved(true);
    toast.success('Pengaturan berhasil disimpan ✅');
    setTimeout(() => setSaved(false), 2000);
  };

  const notifSettings = [
    { label: 'Stok hampir habis', desc: 'Notifikasi ketika stok produk dibawah 10', enabled: true },
    { label: 'Transaksi baru', desc: 'Notifikasi setiap ada transaksi berhasil', enabled: true },
    { label: 'Pelanggan baru', desc: 'Notifikasi ketika ada pelanggan baru daftar', enabled: false },
    { label: 'Laporan harian', desc: 'Kirim laporan otomatis setiap jam 23:00', enabled: true },
  ];
  const [notifs, setNotifs] = useState(notifSettings);

  return (
    <div className="p-4 lg:p-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Settings */}
        <div className="lg:w-56 shrink-0">
          <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
            {sections.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => setActiveSection(s.id)}
                  className={`flex items-center justify-between w-full px-4 py-3.5 text-sm transition-all border-b border-stone-50 last:border-0
                    ${activeSection === s.id
                      ? 'bg-amber-50 text-amber-700 font-semibold'
                      : 'text-stone-600 hover:bg-stone-50'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={16} className={activeSection === s.id ? 'text-amber-600' : 'text-stone-400'} />
                    {s.label}
                  </div>
                  <ChevronRight size={14} className={activeSection === s.id ? 'text-amber-500' : 'text-stone-300'} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {/* Toko */}
          {activeSection === 'toko' && (
            <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
              <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
                <div className="p-5 border-b border-stone-100">
                  <h3 className="font-semibold text-stone-800">Informasi Toko</h3>
                  <p className="text-sm text-stone-500">Informasi dasar toko roti Anda</p>
                </div>
                <div className="p-5 space-y-4">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-5xl shadow-lg shadow-amber-200">
                      {form.logo}
                    </div>
                    <div>
                      <p className="font-semibold text-stone-800 text-lg">{form.storeName}</p>
                      <p className="text-sm text-stone-500">{form.address}</p>
                      <button className="text-xs text-amber-600 font-medium mt-1 hover:underline">Ubah Logo</button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-stone-500 block mb-1.5">Nama Toko</label>
                      <div className="relative">
                        <Store size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                        <input
                          value={form.storeName}
                          onChange={e => setForm(f => ({ ...f, storeName: e.target.value }))}
                          className="w-full border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-stone-500 block mb-1.5">Nomor Telepon</label>
                      <div className="relative">
                        <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                        <input
                          value={form.phone}
                          onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                          className="w-full border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-stone-500 block mb-1.5">Email</label>
                      <div className="relative">
                        <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                        <input
                          value={form.email}
                          onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                          className="w-full border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-stone-500 block mb-1.5">Pajak (%)</label>
                      <div className="relative">
                        <Percent size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                        <input
                          type="number"
                          value={form.taxRate}
                          onChange={e => setForm(f => ({ ...f, taxRate: Number(e.target.value) }))}
                          className="w-full border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-stone-500 block mb-1.5">Alamat Lengkap</label>
                    <div className="relative">
                      <MapPin size={15} className="absolute left-3 top-3 text-stone-400" />
                      <textarea
                        value={form.address}
                        onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                        rows={2}
                        className="w-full border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 resize-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-stone-500 block mb-1.5">Jam Buka</label>
                      <div className="relative">
                        <Clock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                        <input
                          type="time"
                          value={form.openHour}
                          onChange={e => setForm(f => ({ ...f, openHour: e.target.value }))}
                          className="w-full border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-amber-400"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-stone-500 block mb-1.5">Jam Tutup</label>
                      <div className="relative">
                        <Clock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                        <input
                          type="time"
                          value={form.closeHour}
                          onChange={e => setForm(f => ({ ...f, closeHour: e.target.value }))}
                          className="w-full border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-amber-400"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-stone-500 block mb-1.5">Footer Struk</label>
                    <textarea
                      value={form.receiptFooter}
                      onChange={e => setForm(f => ({ ...f, receiptFooter: e.target.value }))}
                      rows={3}
                      className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-400 resize-none"
                    />
                  </div>
                </div>
                <div className="p-4 border-t border-stone-100 flex justify-end">
                  <button
                    onClick={handleSave}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      saved
                        ? 'bg-green-500 text-white'
                        : 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm shadow-amber-200'
                    }`}
                  >
                    <Save size={15} />
                    {saved ? 'Tersimpan!' : 'Simpan Perubahan'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Kasir */}
          {activeSection === 'kasir' && (
            <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
              <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
                <div className="p-5 border-b border-stone-100">
                  <h3 className="font-semibold text-stone-800">Pengaturan Kasir</h3>
                  <p className="text-sm text-stone-500">Konfigurasi tampilan dan perilaku kasir</p>
                </div>
                <div className="p-5 space-y-5">
                  {[
                    { label: 'Tampilkan kalkulator kembalian', desc: 'Hitung kembalian secara otomatis', enabled: true },
                    { label: 'Auto-cetak struk', desc: 'Cetak struk otomatis setelah pembayaran', enabled: false },
                    { label: 'Konfirmasi sebelum checkout', desc: 'Tampilkan dialog konfirmasi sebelum proses', enabled: true },
                    { label: 'Mode scan barcode otomatis', desc: 'Fokus otomatis ke input barcode', enabled: true },
                    { label: 'Simpan pelanggan terakhir', desc: 'Ingat pelanggan dari transaksi sebelumnya', enabled: false },
                  ].map((setting, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-stone-50 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-stone-700">{setting.label}</p>
                        <p className="text-xs text-stone-400 mt-0.5">{setting.desc}</p>
                      </div>
                      <button
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          setting.enabled ? 'bg-amber-500' : 'bg-stone-200'
                        }`}
                        onClick={() => toast.success('Pengaturan diubah')}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                          setting.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Notifikasi */}
          {activeSection === 'notifikasi' && (
            <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
              <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
                <div className="p-5 border-b border-stone-100">
                  <h3 className="font-semibold text-stone-800">Pengaturan Notifikasi</h3>
                  <p className="text-sm text-stone-500">Atur notifikasi yang ingin Anda terima</p>
                </div>
                <div className="p-5 space-y-4">
                  {notifs.map((n, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-stone-50 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-stone-700">{n.label}</p>
                        <p className="text-xs text-stone-400 mt-0.5">{n.desc}</p>
                      </div>
                      <button
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          n.enabled ? 'bg-amber-500' : 'bg-stone-200'
                        }`}
                        onClick={() => setNotifs(prev => prev.map((item, idx) =>
                          idx === i ? { ...item, enabled: !item.enabled } : item
                        ))}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                          n.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Keamanan */}
          {activeSection === 'keamanan' && (
            <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
              <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
                <div className="p-5 border-b border-stone-100">
                  <h3 className="font-semibold text-stone-800">Keamanan Akun</h3>
                </div>
                <div className="p-5 space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-stone-500 block mb-1.5">Password Lama</label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input type="password" placeholder="••••••••" className="w-full border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-amber-400" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-stone-500 block mb-1.5">Password Baru</label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input type="password" placeholder="••••••••" className="w-full border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-amber-400" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-stone-500 block mb-1.5">Konfirmasi Password</label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input type="password" placeholder="••••••••" className="w-full border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-amber-400" />
                    </div>
                  </div>
                  <button onClick={() => toast.success('Password berhasil diperbarui')} className="w-full bg-amber-500 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-amber-600 transition-colors">
                    Perbarui Password
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Data */}
          {activeSection === 'data' && (
            <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
                <div className="p-5 border-b border-stone-100">
                  <h3 className="font-semibold text-stone-800">Backup & Data</h3>
                </div>
                <div className="p-5 space-y-3">
                  {[
                    { icon: Database, label: 'Backup Data Sekarang', desc: 'Simpan semua data ke file JSON', action: () => toast.success('Backup berhasil dibuat!') },
                    { icon: RefreshCcw, label: 'Restore Data', desc: 'Pulihkan data dari file backup', action: () => toast.success('Memulai proses restore...') },
                    { icon: Globe, label: 'Export ke CSV', desc: 'Export semua transaksi ke format CSV', action: () => toast.success('File CSV sedang dibuat...') },
                  ].map(({ icon: Icon, label, desc, action }) => (
                    <button key={label} onClick={action}
                      className="w-full flex items-center gap-4 p-4 border border-stone-100 rounded-xl hover:border-amber-200 hover:bg-amber-50 transition-all text-left"
                    >
                      <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center shrink-0">
                        <Icon size={18} className="text-stone-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-stone-800">{label}</p>
                        <p className="text-xs text-stone-400">{desc}</p>
                      </div>
                      <ChevronRight size={16} className="text-stone-300" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-red-50 border border-red-100 rounded-2xl p-5">
                <h4 className="font-semibold text-red-700 mb-1">Zona Berbahaya</h4>
                <p className="text-sm text-red-500 mb-4">Tindakan ini tidak dapat dibatalkan</p>
                <button onClick={() => toast.error('Aksi ini memerlukan konfirmasi admin')}
                  className="text-sm font-medium text-red-600 border border-red-200 px-4 py-2 rounded-xl hover:bg-red-100 transition-colors"
                >
                  Reset Semua Data
                </button>
              </div>
            </motion.div>
          )}

          {/* Tampilan */}
          {activeSection === 'tampilan' && (
            <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
              <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
                <div className="p-5 border-b border-stone-100">
                  <h3 className="font-semibold text-stone-800">Pengaturan Tampilan</h3>
                </div>
                <div className="p-5 space-y-5">
                  <div>
                    <p className="text-sm font-semibold text-stone-700 mb-3">Tema Warna</p>
                    <div className="flex gap-3">
                      {[
                        { name: 'Amber', bg: 'bg-amber-500', active: true },
                        { name: 'Stone', bg: 'bg-stone-700', active: false },
                        { name: 'Rose', bg: 'bg-rose-500', active: false },
                        { name: 'Emerald', bg: 'bg-emerald-500', active: false },
                      ].map(theme => (
                        <button key={theme.name} onClick={() => toast.success(`Tema ${theme.name} dipilih`)}
                          className={`flex flex-col items-center gap-2`}
                        >
                          <div className={`w-10 h-10 rounded-full ${theme.bg} ${theme.active ? 'ring-2 ring-offset-2 ring-amber-500' : ''}`} />
                          <span className="text-xs text-stone-500">{theme.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-stone-700 mb-3">Ukuran Font</p>
                    <div className="flex gap-2">
                      {['Kecil', 'Normal', 'Besar'].map((size, i) => (
                        <button key={size} onClick={() => toast.success(`Font ${size} dipilih`)}
                          className={`px-4 py-2 rounded-xl text-sm border transition-all ${i === 1 ? 'bg-amber-50 border-amber-300 text-amber-700 font-medium' : 'border-stone-200 text-stone-500 hover:border-stone-300'}`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
