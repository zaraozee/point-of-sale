import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, TrendingDown, ShoppingBag, Users, Package, DollarSign,
  Clock, AlertTriangle, ChevronRight
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import { useStore } from '../store/useStore';
import { formatCurrency, formatDate } from '../utils/format';
import { SALES_STATS, CATEGORY_STATS } from '../data/dummy';
import Badge from '../components/ui/Badge';
import { SkeletonCard } from '../components/ui/Skeleton';
import { useNavigate } from 'react-router-dom';

const PIE_COLORS = ['#f59e0b', '#fb923c', '#a78bfa', '#34d399', '#60a5fa'];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

export default function Dashboard() {
  const { transactions, products, customers } = useStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(t);
  }, []);

  const todayRevenue = 1248000;
  const todayTransactions = 32;
  const totalProducts = products.length;
  const totalCustomers = customers.length;

  const stats = [
    {
      label: 'Pendapatan Hari Ini',
      value: formatCurrency(todayRevenue),
      change: '+12.5%',
      up: true,
      icon: DollarSign,
      color: 'from-amber-500 to-orange-500',
      bg: 'bg-amber-50',
      iconBg: 'bg-gradient-to-br from-amber-500 to-orange-500',
    },
    {
      label: 'Total Transaksi',
      value: todayTransactions.toString(),
      change: '+8.2%',
      up: true,
      icon: ShoppingBag,
      color: 'from-violet-500 to-purple-600',
      bg: 'bg-violet-50',
      iconBg: 'bg-gradient-to-br from-violet-500 to-purple-600',
    },
    {
      label: 'Total Pelanggan',
      value: totalCustomers.toString(),
      change: '+3.1%',
      up: true,
      icon: Users,
      color: 'from-blue-500 to-cyan-500',
      bg: 'bg-blue-50',
      iconBg: 'bg-gradient-to-br from-blue-500 to-cyan-500',
    },
    {
      label: 'Total Produk',
      value: totalProducts.toString(),
      change: '-2.0%',
      up: false,
      icon: Package,
      color: 'from-emerald-500 to-teal-500',
      bg: 'bg-emerald-50',
      iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-500',
    },
  ];

  const lowStockProducts = products.filter(p => p.stock <= 15).slice(0, 4);
  const recentTransactions = transactions.slice(0, 5);

  const chartData = SALES_STATS.map(s => ({
    date: formatDate(s.date).split(' ').slice(0, 2).join(' '),
    revenue: s.revenue / 1000,
    transactions: s.transactions,
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white rounded-xl p-3 shadow-lg border border-stone-100">
          <p className="text-xs text-stone-500 mb-1">{label}</p>
          <p className="text-sm font-semibold text-stone-800">
            Rp {payload[0].value.toFixed(0)}K
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Stats Cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          : stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <motion.div key={stat.label} variants={itemVariants}>
                  <div className="bg-white rounded-2xl p-5 border border-stone-100 hover:border-amber-200 hover:shadow-lg hover:shadow-amber-50 transition-all duration-300 group cursor-pointer">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-11 h-11 rounded-xl ${stat.iconBg} flex items-center justify-center text-white shadow-lg`}>
                        <Icon size={20} />
                      </div>
                      <span className={`flex items-center gap-1 text-xs font-semibold ${stat.up ? 'text-green-600' : 'text-red-500'}`}>
                        {stat.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {stat.change}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-stone-800">{stat.value}</p>
                    <p className="text-sm text-stone-500 mt-1">{stat.label}</p>
                  </div>
                </motion.div>
              );
            })}
      </motion.div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="xl:col-span-2 bg-white rounded-2xl p-5 border border-stone-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-semibold text-stone-800">Pendapatan 14 Hari</h2>
              <p className="text-sm text-stone-500">Trend penjualan terbaru</p>
            </div>
            <div className="flex gap-2">
              {['7H', '14H', '1B'].map((t) => (
                <button key={t} className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${t === '14H' ? 'bg-amber-500 text-white shadow-sm' : 'text-stone-500 hover:bg-stone-50'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#a8a29e' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#a8a29e' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="#f59e0b" strokeWidth={2.5} fill="url(#revGrad)" dot={{ fill: '#f59e0b', r: 3 }} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Category Pie */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-5 border border-stone-100"
        >
          <div className="mb-4">
            <h2 className="font-semibold text-stone-800">Kategori Penjualan</h2>
            <p className="text-sm text-stone-500">Berdasarkan pendapatan</p>
          </div>
          <div className="flex justify-center mb-4">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie
                  data={CATEGORY_STATS}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="percentage"
                >
                  {CATEGORY_STATS.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} stroke="none" />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            {CATEGORY_STATS.map((cat, i) => (
              <div key={cat.category} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i] }} />
                  <span className="text-xs text-stone-600">{cat.category}</span>
                </div>
                <span className="text-xs font-semibold text-stone-700">{cat.percentage}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Recent Transactions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="xl:col-span-2 bg-white rounded-2xl border border-stone-100 overflow-hidden"
        >
          <div className="flex items-center justify-between p-5 border-b border-stone-100">
            <div>
              <h2 className="font-semibold text-stone-800">Transaksi Terbaru</h2>
              <p className="text-sm text-stone-500">Aktivitas kasir hari ini</p>
            </div>
            <button
              onClick={() => navigate('/transaksi')}
              className="flex items-center gap-1 text-xs font-medium text-amber-600 hover:text-amber-700 transition-colors"
            >
              Lihat Semua <ChevronRight size={14} />
            </button>
          </div>
          <div className="divide-y divide-stone-50">
            {recentTransactions.map((t) => (
              <div key={t.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-stone-50 transition-colors cursor-pointer">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 font-bold text-sm shrink-0">
                  {t.customerName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-stone-800 truncate">{t.customerName}</p>
                  <p className="text-xs text-stone-500">{t.invoiceNumber} · {t.items.length} item</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-stone-800">{formatCurrency(t.total)}</p>
                  <Badge variant={
                    t.paymentMethod === 'cash' ? 'amber' :
                    t.paymentMethod === 'card' ? 'info' :
                    t.paymentMethod === 'qris' ? 'success' : 'default'
                  }>
                    {t.paymentMethod.toUpperCase()}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Low Stock & Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="space-y-4"
        >
          {/* Quick Actions */}
          <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-5 text-white">
            <h3 className="font-semibold mb-1">Mulai Kasir</h3>
            <p className="text-amber-100 text-sm mb-4">Proses transaksi baru sekarang</p>
            <button
              onClick={() => navigate('/kasir')}
              className="bg-white text-amber-600 font-semibold text-sm px-4 py-2.5 rounded-xl hover:bg-amber-50 transition-colors w-full flex items-center justify-center gap-2"
            >
              <ShoppingBag size={16} />
              Buka Kasir
            </button>
          </div>

          {/* Low Stock */}
          <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3.5 border-b border-stone-100">
              <AlertTriangle size={15} className="text-amber-500" />
              <h3 className="font-semibold text-stone-800 text-sm">Stok Hampir Habis</h3>
            </div>
            <div className="divide-y divide-stone-50">
              {lowStockProducts.map((p) => (
                <div key={p.id} className="flex items-center gap-3 px-4 py-3 hover:bg-stone-50 transition-colors">
                  <span className="text-2xl">{p.image}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-stone-700 truncate">{p.name}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <div className="h-1 bg-stone-100 rounded-full flex-1 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${p.stock <= 5 ? 'bg-red-400' : 'bg-amber-400'}`}
                          style={{ width: `${Math.min((p.stock / 50) * 100, 100)}%` }}
                        />
                      </div>
                      <span className={`text-xs font-semibold ${p.stock <= 5 ? 'text-red-500' : 'text-amber-600'}`}>
                        {p.stock}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Sales by Hour Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-white rounded-2xl p-5 border border-stone-100"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-semibold text-stone-800">Penjualan Per Jam</h2>
            <p className="text-sm text-stone-500">Hari ini, {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-stone-500">
            <Clock size={13} />
            Jam operasional: 07:00 - 21:00
          </div>
        </div>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={[
            { hour: '07', sales: 12 }, { hour: '08', sales: 28 }, { hour: '09', sales: 45 },
            { hour: '10', sales: 38 }, { hour: '11', sales: 52 }, { hour: '12', sales: 67 },
            { hour: '13', sales: 48 }, { hour: '14', sales: 35 }, { hour: '15', sales: 29 },
            { hour: '16', sales: 42 }, { hour: '17', sales: 55 }, { hour: '18', sales: 63 },
            { hour: '19', sales: 47 }, { hour: '20', sales: 22 },
          ]} barSize={22}>
            <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#a8a29e' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}:00`} />
            <YAxis hide />
            <Tooltip formatter={(v: any) => [`${v} transaksi`, '']} contentStyle={{ borderRadius: 12, border: '1px solid #f5f5f4', fontSize: 12 }} />
            <Bar dataKey="sales" fill="#f59e0b" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
