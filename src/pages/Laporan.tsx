import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import { TrendingUp, Download } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/format';
import { SALES_STATS, CATEGORY_STATS } from '../data/dummy';
import toast from 'react-hot-toast';

const PIE_COLORS = ['#f59e0b', '#fb923c', '#a78bfa', '#34d399', '#60a5fa'];

const topProducts = [
  { name: 'Sourdough Artisan', sales: 145, revenue: 7975000, emoji: '🫓' },
  { name: 'Croissant Butter', sales: 312, revenue: 5616000, emoji: '🥐' },
  { name: 'Box Pastry Mix', sales: 89, revenue: 6675000, emoji: '📦' },
  { name: 'Kopi Latte', sales: 267, revenue: 7476000, emoji: '☕' },
  { name: 'Danish Coklat', sales: 198, revenue: 4356000, emoji: '🍩' },
];

export default function Laporan() {
  const [period, setPeriod] = useState('14h');

  const weekData = SALES_STATS.slice(-7).map(s => ({
    date: formatDate(s.date).split(' ').slice(0, 2).join(' '),
    revenue: s.revenue,
    transactions: s.transactions,
    items: s.items,
  }));

  const allData = SALES_STATS.map(s => ({
    date: formatDate(s.date).split(' ').slice(0, 2).join(' '),
    revenue: s.revenue,
    transactions: s.transactions,
    items: s.items,
  }));

  const chartData = period === '7h' ? weekData : allData;

  const totalRevenue = SALES_STATS.reduce((s, d) => s + d.revenue, 0);
  const totalTransactions = SALES_STATS.reduce((s, d) => s + d.transactions, 0);
  const totalItems = SALES_STATS.reduce((s, d) => s + d.items, 0);
  const avgDaily = Math.round(totalRevenue / SALES_STATS.length);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white rounded-xl p-3 shadow-lg border border-stone-100 text-sm">
          <p className="text-stone-500 text-xs mb-1">{label}</p>
          {payload.map((p: any) => (
            <p key={p.name} className="font-semibold" style={{ color: p.color }}>
              {p.name === 'revenue' ? formatCurrency(p.value) : `${p.value} ${p.name}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-4 lg:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-stone-800 text-lg">Laporan Penjualan</h2>
          <p className="text-sm text-stone-500">Analitik performa toko roti BreadHub</p>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-stone-100 rounded-xl p-1">
            {[{ id: '7h', label: '7 Hari' }, { id: '14h', label: '14 Hari' }].map(p => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                  period === p.id ? 'bg-white text-stone-800 shadow-sm' : 'text-stone-500'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => toast.success('Mengunduh laporan PDF...')}
            className="flex items-center gap-2 text-sm px-4 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors font-medium shadow-sm shadow-amber-200"
          >
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Pendapatan', value: formatCurrency(totalRevenue), icon: '💰', change: '+15.2%', up: true },
          { label: 'Total Transaksi', value: totalTransactions, icon: '🧾', change: '+8.7%', up: true },
          { label: 'Total Item Terjual', value: totalItems, icon: '🍞', change: '+11.3%', up: true },
          { label: 'Rata-rata/Hari', value: formatCurrency(avgDaily), icon: '📊', change: '+5.1%', up: true },
        ].map(kpi => (
          <motion.div key={kpi.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-4 border border-stone-100"
          >
            <div className="flex items-start justify-between mb-3">
              <span className="text-2xl">{kpi.icon}</span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${kpi.up ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                {kpi.change}
              </span>
            </div>
            <p className="text-xl font-bold text-stone-800">{kpi.value}</p>
            <p className="text-xs text-stone-500 mt-1">{kpi.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Revenue Chart */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl p-5 border border-stone-100"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-semibold text-stone-800">Tren Pendapatan</h3>
            <p className="text-sm text-stone-500">{period === '7h' ? 'Minggu ini' : '14 hari terakhir'}</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-green-600 font-medium bg-green-50 px-2.5 py-1 rounded-lg">
            <TrendingUp size={13} /> +15.2% vs sebelumnya
          </div>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#a8a29e' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#a8a29e' }} tickLine={false} axisLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="revenue" name="revenue" stroke="#f59e0b" strokeWidth={2.5} fill="url(#revGrad)" dot={{ fill: '#f59e0b', r: 3 }} />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Transactions Chart */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-5 border border-stone-100"
        >
          <h3 className="font-semibold text-stone-800 mb-1">Jumlah Transaksi</h3>
          <p className="text-sm text-stone-500 mb-4">Perbandingan harian</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#a8a29e' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#a8a29e' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="transactions" name="transaksi" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Category Breakdown */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-white rounded-2xl p-5 border border-stone-100"
        >
          <h3 className="font-semibold text-stone-800 mb-1">Penjualan per Kategori</h3>
          <p className="text-sm text-stone-500 mb-4">Distribusi pendapatan</p>
          <div className="flex items-center">
            <ResponsiveContainer width={140} height={180}>
              <PieChart>
                <Pie data={CATEGORY_STATS} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={3} dataKey="revenue">
                  {CATEGORY_STATS.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} stroke="none" />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {CATEGORY_STATS.map((cat, i) => (
                <div key={cat.category} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: PIE_COLORS[i] }} />
                    <span className="text-xs text-stone-600">{cat.category}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-stone-700">{cat.percentage}%</p>
                    <p className="text-xs text-stone-400">{formatCurrency(cat.revenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Top Products */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl border border-stone-100 overflow-hidden"
      >
        <div className="p-5 border-b border-stone-100">
          <h3 className="font-semibold text-stone-800">Produk Terlaris</h3>
          <p className="text-sm text-stone-500">Berdasarkan pendapatan</p>
        </div>
        <div className="divide-y divide-stone-50">
          {topProducts.map((p, i) => (
            <div key={p.name} className="flex items-center gap-4 px-5 py-4 hover:bg-amber-50/30 transition-colors">
              <span className="font-bold text-stone-300 text-lg w-6 shrink-0">{i + 1}</span>
              <span className="text-2xl">{p.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-stone-800 text-sm">{p.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1.5 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"
                      style={{ width: `${(p.revenue / topProducts[0].revenue) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-stone-400">{p.sales} terjual</span>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-stone-800 text-sm">{formatCurrency(p.revenue)}</p>
                <p className="text-xs text-stone-400">pendapatan</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Payment Method Breakdown */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="bg-white rounded-2xl p-5 border border-stone-100"
      >
        <h3 className="font-semibold text-stone-800 mb-4">Metode Pembayaran</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { method: 'Tunai', icon: '💵', count: 42, amount: 3250000, color: 'bg-green-50 border-green-100', textColor: 'text-green-700' },
            { method: 'QRIS', icon: '📱', count: 38, amount: 2980000, color: 'bg-purple-50 border-purple-100', textColor: 'text-purple-700' },
            { method: 'Kartu', icon: '💳', count: 25, amount: 2100000, color: 'bg-blue-50 border-blue-100', textColor: 'text-blue-700' },
            { method: 'Transfer', icon: '🏦', count: 15, amount: 1780000, color: 'bg-amber-50 border-amber-100', textColor: 'text-amber-700' },
          ].map(m => (
            <div key={m.method} className={`rounded-2xl p-4 border ${m.color}`}>
              <span className="text-2xl mb-2 block">{m.icon}</span>
              <p className={`font-bold text-base ${m.textColor}`}>{m.method}</p>
              <p className="text-xs text-stone-500 mt-1">{m.count} transaksi</p>
              <p className="text-sm font-semibold text-stone-700 mt-1">{formatCurrency(m.amount)}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
