import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Eye, RefreshCcw, Download } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency, formatDateTime } from '../utils/format';
import type { Transaction } from '../types';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import toast from 'react-hot-toast';

const statusMap = {
  completed: { label: 'Selesai', variant: 'success' as const },
  pending: { label: 'Pending', variant: 'warning' as const },
  cancelled: { label: 'Dibatalkan', variant: 'error' as const },
  refunded: { label: 'Dikembalikan', variant: 'info' as const },
};

const paymentMap = {
  cash: { label: 'Tunai', color: 'text-green-700 bg-green-50' },
  card: { label: 'Kartu', color: 'text-blue-700 bg-blue-50' },
  qris: { label: 'QRIS', color: 'text-purple-700 bg-purple-50' },
  transfer: { label: 'Transfer', color: 'text-amber-700 bg-amber-50' },
};

export default function Transaksi() {
  const { transactions } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [showDetail, setShowDetail] = useState(false);


  const filtered = transactions.filter(t => {
    const matchSearch = t.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      t.customerName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchPayment = paymentFilter === 'all' || t.paymentMethod === paymentFilter;
    return matchSearch && matchStatus && matchPayment;
  });

  const totalRevenue = filtered.filter(t => t.status === 'completed').reduce((s, t) => s + t.total, 0);
  const avgTransaction = filtered.length > 0 ? totalRevenue / filtered.filter(t => t.status === 'completed').length : 0;

  const openDetail = (t: Transaction) => {
    setSelectedTx(t);
    setShowDetail(true);
  };

  return (
    <div className="p-4 lg:p-6 space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Transaksi', value: filtered.length, suffix: '' },
          { label: 'Total Pendapatan', value: formatCurrency(totalRevenue), suffix: '' },
          { label: 'Rata-rata Transaksi', value: formatCurrency(Math.round(avgTransaction)), suffix: '' },
          { label: 'Berhasil', value: filtered.filter(t => t.status === 'completed').length, suffix: `/${filtered.length}` },
        ].map(s => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-4 border border-stone-100"
          >
            <p className="text-xs text-stone-500 mb-1">{s.label}</p>
            <p className="text-xl font-bold text-stone-800">{s.value}<span className="text-stone-400 text-base">{s.suffix}</span></p>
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
              placeholder="Cari invoice atau nama pelanggan..."
              className="bg-transparent text-sm outline-none w-full"
            />
          </div>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="text-sm border border-stone-200 rounded-xl px-3 py-2 outline-none text-stone-600 bg-white"
            >
              <option value="all">Semua Status</option>
              <option value="completed">Selesai</option>
              <option value="pending">Pending</option>
              <option value="cancelled">Dibatalkan</option>
              <option value="refunded">Dikembalikan</option>
            </select>
            <select
              value={paymentFilter}
              onChange={e => setPaymentFilter(e.target.value)}
              className="text-sm border border-stone-200 rounded-xl px-3 py-2 outline-none text-stone-600 bg-white"
            >
              <option value="all">Semua Metode</option>
              <option value="cash">Tunai</option>
              <option value="card">Kartu</option>
              <option value="qris">QRIS</option>
              <option value="transfer">Transfer</option>
            </select>
            <button
              onClick={() => toast.success('Mengunduh laporan...')}
              className="flex items-center gap-1.5 text-sm px-3 py-2 border border-stone-200 rounded-xl text-stone-600 hover:bg-stone-50 transition-colors"
            >
              <Download size={14} /> Export
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100">
                {['Invoice', 'Pelanggan', 'Tanggal & Waktu', 'Items', 'Total', 'Pembayaran', 'Status', 'Aksi'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-stone-500 px-4 py-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              <AnimatePresence>
                {filtered.map(t => {
                  const status = statusMap[t.status];
                  const payment = paymentMap[t.paymentMethod];
                  return (
                    <motion.tr
                      key={t.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-amber-50/30 transition-colors group"
                    >
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-lg">
                          {t.invoiceNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-stone-100 flex items-center justify-center text-sm font-bold text-stone-600 shrink-0">
                            {t.customerName.charAt(0)}
                          </div>
                          <span className="text-sm text-stone-700 font-medium">{t.customerName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-stone-600">{formatDateTime(t.date)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-stone-600">{t.items.reduce((s, i) => s + i.quantity, 0)} item</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-stone-800 text-sm">{formatCurrency(t.total)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2 py-1 rounded-lg ${payment.color}`}>
                          {payment.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openDetail(t)}
                            className="p-1.5 rounded-lg hover:bg-amber-50 text-stone-400 hover:text-amber-600 transition-colors"
                          >
                            <Eye size={15} />
                          </button>
                          {t.status === 'completed' && (
                            <button
                              onClick={() => toast.success('Refund diproses')}
                              className="p-1.5 rounded-lg hover:bg-red-50 text-stone-400 hover:text-red-500 transition-colors"
                            >
                              <RefreshCcw size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="flex flex-col items-center py-16 text-stone-400">
              <p>Tidak ada transaksi ditemukan</p>
            </div>
          )}
        </div>
        <div className="px-4 py-3 border-t border-stone-100 text-xs text-stone-500">
          {filtered.length} transaksi · Total: {formatCurrency(totalRevenue)}
        </div>
      </div>

      {/* Detail Modal */}
      <Modal isOpen={showDetail} onClose={() => setShowDetail(false)} title="Detail Transaksi" size="lg">
        {selectedTx && (
          <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between bg-amber-50 rounded-xl p-4">
              <div>
                <p className="text-xs text-stone-500">Invoice</p>
                <p className="font-mono font-bold text-amber-700">{selectedTx.invoiceNumber}</p>
              </div>
              <Badge variant={statusMap[selectedTx.status].variant} size="md">
                {statusMap[selectedTx.status].label}
              </Badge>
            </div>

            {/* Info */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Tanggal', value: formatDateTime(selectedTx.date) },
                { label: 'Kasir', value: selectedTx.cashierName },
                { label: 'Pelanggan', value: selectedTx.customerName },
                { label: 'Pembayaran', value: selectedTx.paymentMethod.toUpperCase() },
              ].map(info => (
                <div key={info.label}>
                  <p className="text-xs text-stone-400">{info.label}</p>
                  <p className="text-sm font-medium text-stone-700">{info.value}</p>
                </div>
              ))}
            </div>

            {/* Items */}
            <div>
              <p className="text-xs font-semibold text-stone-500 mb-2">Item Pesanan</p>
              <div className="border border-stone-100 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-stone-50">
                    <tr>
                      <th className="text-left text-xs text-stone-500 px-3 py-2">Produk</th>
                      <th className="text-right text-xs text-stone-500 px-3 py-2">Qty</th>
                      <th className="text-right text-xs text-stone-500 px-3 py-2">Harga</th>
                      <th className="text-right text-xs text-stone-500 px-3 py-2">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-50">
                    {selectedTx.items.map(item => (
                      <tr key={item.product.id}>
                        <td className="px-3 py-2 font-medium">{item.product.image} {item.product.name}</td>
                        <td className="px-3 py-2 text-right text-stone-600">{item.quantity}</td>
                        <td className="px-3 py-2 text-right text-stone-600">{formatCurrency(item.product.price)}</td>
                        <td className="px-3 py-2 text-right font-semibold">{formatCurrency(item.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Summary */}
            <div className="bg-stone-50 rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between text-stone-500"><span>Subtotal</span><span>{formatCurrency(selectedTx.subtotal)}</span></div>
              {selectedTx.discount > 0 && <div className="flex justify-between text-green-600"><span>Diskon</span><span>-{formatCurrency(selectedTx.discount)}</span></div>}
              <div className="flex justify-between text-stone-500"><span>Pajak</span><span>{formatCurrency(selectedTx.tax)}</span></div>
              <div className="flex justify-between font-bold text-stone-800 pt-2 border-t border-stone-200">
                <span>Total</span><span className="text-amber-600">{formatCurrency(selectedTx.total)}</span>
              </div>
              {selectedTx.paymentMethod === 'cash' && (
                <>
                  <div className="flex justify-between text-stone-500"><span>Dibayar</span><span>{formatCurrency(selectedTx.amountPaid)}</span></div>
                  <div className="flex justify-between text-green-600"><span>Kembalian</span><span>{formatCurrency(selectedTx.change)}</span></div>
                </>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
