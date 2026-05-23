import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Search, Edit2, Trash2, Package,
  ToggleLeft, ToggleRight
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency, generateId } from '../utils/format';
import { PRODUCT_CATEGORIES } from '../data/dummy';
import type { Product } from '../types';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import toast from 'react-hot-toast';

const CATEGORIES = PRODUCT_CATEGORIES.filter(c => c !== 'Semua');

const emptyProduct: Omit<Product, 'id' | 'createdAt'> = {
  name: '',
  category: 'Roti',
  price: 0,
  stock: 0,
  image: '🍞',
  barcode: '',
  description: '',
  cost: 0,
  isActive: true,
};

const EMOJIS = ['🍞', '🥐', '🥖', '🫓', '🧁', '🎂', '🍰', '🍩', '🍫', '☕', '🧋', '📦', '🌾', '🍴', '🌀'];

export default function Produk() {
  const { products, addProduct, updateProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua');
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyProduct);
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);


  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search);
    const matchCat = category === 'Semua' || p.category === category;
    return matchSearch && matchCat;
  });

  const openAdd = () => {
    setEditProduct(null);
    setForm(emptyProduct);
    setShowModal(true);
  };

  const openEdit = (p: Product) => {
    setEditProduct(p);
    setForm({ name: p.name, category: p.category, price: p.price, stock: p.stock, image: p.image, barcode: p.barcode, description: p.description, cost: p.cost, isActive: p.isActive });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.name) { toast.error('Nama produk wajib diisi'); return; }
    if (form.price <= 0) { toast.error('Harga harus lebih dari 0'); return; }
    if (editProduct) {
      updateProduct(editProduct.id, form);
      toast.success('Produk berhasil diperbarui ✅');
    } else {
      addProduct({
        ...form,
        id: generateId('P'),
        createdAt: new Date().toISOString().split('T')[0],
        barcode: form.barcode || String(Math.floor(Math.random() * 9000000000000) + 1000000000000),
      });
      toast.success('Produk baru berhasil ditambahkan 🎉');
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    deleteProduct(id);
    setShowDeleteModal(null);
    toast.success('Produk dihapus');
  };

  const handleToggle = (p: Product) => {
    updateProduct(p.id, { isActive: !p.isActive });
    toast.success(`Produk ${p.isActive ? 'dinonaktifkan' : 'diaktifkan'}`);
  };

  const totalValue = products.reduce((s, p) => s + p.price * p.stock, 0);
  const activeCount = products.filter(p => p.isActive).length;
  const lowStock = products.filter(p => p.stock <= 15).length;

  return (
    <div className="p-4 lg:p-6 space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Produk', value: products.length, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Produk Aktif', value: activeCount, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Stok Rendah', value: lowStock, color: 'text-red-500', bg: 'bg-red-50' },
          { label: 'Nilai Inventori', value: formatCurrency(totalValue), color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map(s => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-4 border border-stone-100"
          >
            <p className="text-xs text-stone-500 mb-1">{s.label}</p>
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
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
              placeholder="Cari produk atau barcode..."
              className="bg-transparent text-sm outline-none w-full text-stone-700"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="text-sm border border-stone-200 rounded-xl px-3 py-2 outline-none text-stone-600 bg-white flex-1 sm:flex-none"
            >
              <option value="Semua">Semua Kategori</option>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors shadow-sm shadow-amber-200 whitespace-nowrap"
            >
              <Plus size={16} /> Tambah Produk
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100">
                {['Produk', 'Kategori', 'Harga Jual', 'HPP', 'Stok', 'Status', 'Aksi'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-stone-500 px-4 py-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              <AnimatePresence>
                {filtered.map(p => (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="hover:bg-amber-50/30 transition-colors group"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-2xl shrink-0">
                          {p.image}
                        </div>
                        <div>
                          <p className="font-medium text-stone-800 text-sm">{p.name}</p>
                          <p className="text-xs text-stone-400">{p.barcode}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="default">{p.category}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-sm text-stone-800">{formatCurrency(p.price)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-stone-500">{formatCurrency(p.cost)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-semibold ${p.stock <= 5 ? 'text-red-500' : p.stock <= 15 ? 'text-amber-600' : 'text-stone-700'}`}>
                          {p.stock}
                        </span>
                        {p.stock <= 15 && <span className="text-xs text-amber-500">⚠️</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleToggle(p)} className="transition-all">
                        {p.isActive
                          ? <Badge variant="success">Aktif</Badge>
                          : <Badge variant="error">Nonaktif</Badge>
                        }
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-amber-50 text-stone-400 hover:text-amber-600 transition-colors">
                          <Edit2 size={15} />
                        </button>
                        <button onClick={() => setShowDeleteModal(p.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-stone-400 hover:text-red-500 transition-colors">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="flex flex-col items-center py-16 text-stone-400">
              <Package size={40} className="mb-2 opacity-30" />
              <p>Tidak ada produk ditemukan</p>
            </div>
          )}
        </div>
        <div className="px-4 py-3 border-t border-stone-100 text-xs text-stone-500">
          Menampilkan {filtered.length} dari {products.length} produk
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editProduct ? 'Edit Produk' : 'Tambah Produk Baru'} size="lg">
        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Image/Emoji */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="w-16 h-16 rounded-2xl bg-amber-50 border-2 border-dashed border-amber-200 flex items-center justify-center text-4xl hover:bg-amber-100 transition-colors relative"
            >
              {form.image}
              {showEmojiPicker && (
                <div className="absolute top-full left-0 mt-2 bg-white rounded-2xl shadow-xl border border-stone-100 p-3 grid grid-cols-5 gap-2 z-10 w-44">
                  {EMOJIS.map(e => (
                    <button key={e} onClick={() => { setForm(f => ({ ...f, image: e })); setShowEmojiPicker(false); }}
                      className="text-2xl hover:bg-amber-50 rounded-lg p-1 transition-colors"
                    >{e}</button>
                  ))}
                </div>
              )}
            </button>
            <div className="flex-1">
              <label className="text-xs font-semibold text-stone-500 block mb-1">Nama Produk *</label>
              <input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Croissant Butter"
                className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-stone-500 block mb-1">Kategori</label>
              <select
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-400"
              >
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-stone-500 block mb-1">Barcode</label>
              <input
                value={form.barcode}
                onChange={e => setForm(f => ({ ...f, barcode: e.target.value }))}
                placeholder="Auto-generate jika kosong"
                className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-stone-500 block mb-1">Harga Jual (Rp) *</label>
              <input
                type="number"
                value={form.price || ''}
                onChange={e => setForm(f => ({ ...f, price: Number(e.target.value) }))}
                placeholder="0"
                className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-stone-500 block mb-1">HPP / Modal (Rp)</label>
              <input
                type="number"
                value={form.cost || ''}
                onChange={e => setForm(f => ({ ...f, cost: Number(e.target.value) }))}
                placeholder="0"
                className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-stone-500 block mb-1">Stok Awal</label>
              <input
                type="number"
                value={form.stock || ''}
                onChange={e => setForm(f => ({ ...f, stock: Number(e.target.value) }))}
                placeholder="0"
                className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-500 block mb-1">Deskripsi</label>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              rows={2}
              placeholder="Deskripsi singkat produk..."
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-400 resize-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => setForm(f => ({ ...f, isActive: !f.isActive }))} className="transition-colors">
              {form.isActive
                ? <ToggleRight size={28} className="text-amber-500" />
                : <ToggleLeft size={28} className="text-stone-300" />
              }
            </button>
            <span className="text-sm text-stone-600">{form.isActive ? 'Produk Aktif' : 'Produk Nonaktif'}</span>
          </div>

          {form.price > 0 && form.cost > 0 && (
            <div className="bg-green-50 border border-green-100 rounded-xl p-3">
              <p className="text-xs text-green-700">
                Margin: {formatCurrency(form.price - form.cost)} ({Math.round(((form.price - form.cost) / form.price) * 100)}%)
              </p>
            </div>
          )}
        </div>
        <div className="p-4 border-t border-stone-100 flex gap-3">
          <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 border border-stone-200 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">
            Batal
          </button>
          <button onClick={handleSave} className="flex-1 py-2.5 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600 transition-colors">
            {editProduct ? 'Simpan Perubahan' : 'Tambah Produk'}
          </button>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!showDeleteModal} onClose={() => setShowDeleteModal(null)} title="Hapus Produk?" size="sm">
        <div className="p-5">
          <p className="text-sm text-stone-600 mb-5">Apakah Anda yakin ingin menghapus produk ini? Tindakan ini tidak dapat dibatalkan.</p>
          <div className="flex gap-3">
            <button onClick={() => setShowDeleteModal(null)} className="flex-1 py-2.5 border border-stone-200 rounded-xl text-sm font-medium hover:bg-stone-50 transition-colors">
              Batal
            </button>
            <button onClick={() => showDeleteModal && handleDelete(showDeleteModal)} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-semibold hover:bg-red-600 transition-colors">
              Hapus
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
