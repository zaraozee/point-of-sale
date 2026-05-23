import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Edit2, Eye, Phone, Mail, MapPin, Award, Users } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency, formatDate, generateId } from '../utils/format';
import type { Customer } from '../types';
import Modal from '../components/ui/Modal';

import toast from 'react-hot-toast';

const tierColors = {
  Bronze: 'text-orange-600 bg-orange-50 border-orange-100',
  Silver: 'text-slate-600 bg-slate-50 border-slate-100',
  Gold: 'text-amber-600 bg-amber-50 border-amber-100',
  Platinum: 'text-purple-600 bg-purple-50 border-purple-100',
};

const tierIcon = { Bronze: '🥉', Silver: '🥈', Gold: '🥇', Platinum: '💎' };

const emptyCustomer: Omit<Customer, 'id' | 'joinDate' | 'points' | 'totalSpent' | 'transactions' | 'tier'> = {
  name: '',
  email: '',
  phone: '',
  address: '',
};

export default function Pelanggan() {
  const { customers, addCustomer, updateCustomer } = useStore();
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [viewCustomer, setViewCustomer] = useState<Customer | null>(null);
  const [showView, setShowView] = useState(false);
  const [form, setForm] = useState(emptyCustomer);

  const filtered = customers.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search);
    const matchTier = tierFilter === 'all' || c.tier === tierFilter;
    return matchSearch && matchTier;
  });

  const openAdd = () => {
    setEditCustomer(null);
    setForm(emptyCustomer);
    setShowModal(true);
  };

  const openEdit = (c: Customer) => {
    setEditCustomer(c);
    setForm({ name: c.name, email: c.email, phone: c.phone, address: c.address });
    setShowModal(true);
  };

  const openView = (c: Customer) => {
    setViewCustomer(c);
    setShowView(true);
  };

  const handleSave = () => {
    if (!form.name) { toast.error('Nama wajib diisi'); return; }
    if (!form.phone) { toast.error('Nomor HP wajib diisi'); return; }

    if (editCustomer) {
      updateCustomer(editCustomer.id, form);
      toast.success('Data pelanggan diperbarui');
    } else {
      addCustomer({
        ...form,
        id: generateId('C'),
        joinDate: new Date().toISOString().split('T')[0],
        points: 0,
        totalSpent: 0,
        transactions: 0,
        tier: 'Bronze',
      });
      toast.success('Pelanggan baru berhasil ditambahkan 🎉');
    }
    setShowModal(false);
  };

  const totalCustomers = customers.length;
  const goldPlus = customers.filter(c => c.tier === 'Gold' || c.tier === 'Platinum').length;
  const totalPoints = customers.reduce((s, c) => s + c.points, 0);
  const totalRevenue = customers.reduce((s, c) => s + c.totalSpent, 0);

  return (
    <div className="p-4 lg:p-6 space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Pelanggan', value: totalCustomers, icon: '👥' },
          { label: 'Member Gold+', value: goldPlus, icon: '⭐' },
          { label: 'Total Poin', value: totalPoints.toLocaleString(), icon: '💎' },
          { label: 'Total Belanja', value: formatCurrency(totalRevenue), icon: '💰' },
        ].map(s => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-4 border border-stone-100 flex items-center gap-3"
          >
            <span className="text-3xl">{s.icon}</span>
            <div>
              <p className="text-xs text-stone-500">{s.label}</p>
              <p className="text-lg font-bold text-stone-800">{s.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 border-b border-stone-100">
          <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 flex-1">
            <Search size={15} className="text-stone-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Cari nama, email atau HP..."
              className="bg-transparent text-sm outline-none w-full"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <select
              value={tierFilter}
              onChange={e => setTierFilter(e.target.value)}
              className="text-sm border border-stone-200 rounded-xl px-3 py-2 outline-none text-stone-600 bg-white flex-1 sm:flex-none"
            >
              <option value="all">Semua Tier</option>
              <option value="Bronze">Bronze</option>
              <option value="Silver">Silver</option>
              <option value="Gold">Gold</option>
              <option value="Platinum">Platinum</option>
            </select>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors shadow-sm shadow-amber-200 whitespace-nowrap"
            >
              <Plus size={16} /> Tambah
            </button>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map(c => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="border border-stone-100 rounded-2xl p-4 hover:border-amber-200 hover:shadow-md hover:shadow-amber-50 transition-all group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xl font-bold shadow-md shadow-amber-200">
                      {c.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-stone-800">{c.name}</p>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-lg border ${tierColors[c.tier]}`}>
                        {tierIcon[c.tier]} {c.tier}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openView(c)} className="p-1.5 rounded-lg hover:bg-amber-50 text-stone-400 hover:text-amber-600 transition-colors">
                      <Eye size={15} />
                    </button>
                    <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-400 hover:text-stone-600 transition-colors">
                      <Edit2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center gap-2 text-stone-500">
                    <Phone size={12} className="shrink-0" />
                    <span>{c.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-stone-500 truncate">
                    <Mail size={12} className="shrink-0" />
                    <span className="truncate">{c.email || '-'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-stone-100">
                  <div className="text-center">
                    <p className="text-sm font-bold text-stone-800">{c.transactions}</p>
                    <p className="text-xs text-stone-400">Transaksi</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-amber-600">{c.points.toLocaleString()}</p>
                    <p className="text-xs text-stone-400">Poin</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-bold text-stone-800">{formatCurrency(c.totalSpent)}</p>
                    <p className="text-xs text-stone-400">Total</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center py-16 text-stone-400">
            <Users size={40} className="mb-2 opacity-30" />
            <p>Tidak ada pelanggan ditemukan</p>
          </div>
        )}

        <div className="px-4 py-3 border-t border-stone-100 text-xs text-stone-500">
          {filtered.length} dari {customers.length} pelanggan
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editCustomer ? 'Edit Pelanggan' : 'Tambah Pelanggan Baru'} size="md">
        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-stone-500 block mb-1">Nama Lengkap *</label>
            <input
              autoFocus
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Masukkan nama lengkap"
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-500 block mb-1">Nomor HP *</label>
            <input
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              placeholder="08xx-xxxx-xxxx"
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-500 block mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="email@contoh.com"
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-500 block mb-1">Alamat</label>
            <textarea
              value={form.address}
              onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
              rows={2}
              placeholder="Alamat lengkap"
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-400 resize-none"
            />
          </div>
        </div>
        <div className="p-4 border-t border-stone-100 flex gap-3">
          <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 border border-stone-200 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">
            Batal
          </button>
          <button onClick={handleSave} className="flex-1 py-2.5 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600 transition-colors">
            {editCustomer ? 'Simpan' : 'Tambah'}
          </button>
        </div>
      </Modal>

      {/* View Detail Modal */}
      <Modal isOpen={showView} onClose={() => setShowView(false)} title="Detail Pelanggan" size="md">
        {viewCustomer && (
          <div className="p-5 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-amber-200">
                {viewCustomer.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-lg font-bold text-stone-800">{viewCustomer.name}</h3>
                <span className={`text-sm font-medium px-2.5 py-1 rounded-xl border inline-flex items-center gap-1 ${tierColors[viewCustomer.tier]}`}>
                  {tierIcon[viewCustomer.tier]} {viewCustomer.tier} Member
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Transaksi', value: viewCustomer.transactions },
                { label: 'Total Poin', value: viewCustomer.points.toLocaleString() },
                { label: 'Total Belanja', value: formatCurrency(viewCustomer.totalSpent) },
              ].map(s => (
                <div key={s.label} className="bg-amber-50 rounded-xl p-3 text-center">
                  <p className="text-base font-bold text-amber-700">{s.value}</p>
                  <p className="text-xs text-stone-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              {[
                { icon: Phone, label: 'Telepon', value: viewCustomer.phone },
                { icon: Mail, label: 'Email', value: viewCustomer.email || '-' },
                { icon: MapPin, label: 'Alamat', value: viewCustomer.address || '-' },
                { icon: Award, label: 'Bergabung', value: formatDate(viewCustomer.joinDate) },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3 text-sm">
                  <Icon size={15} className="text-stone-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-stone-400">{label}</p>
                    <p className="text-stone-700">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
