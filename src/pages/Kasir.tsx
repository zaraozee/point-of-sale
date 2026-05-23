import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Scan, Plus, Minus, Trash2, ShoppingCart, User, X, CreditCard,
  Banknote, Smartphone, ArrowLeftRight, ChevronDown, CheckCircle, Printer,
  Tag, Package

} from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency, generateId, generateInvoiceNumber } from '../utils/format';
import { PRODUCT_CATEGORIES } from '../data/dummy';
import type { Transaction } from '../types';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import toast from 'react-hot-toast';

const paymentMethods = [
  { id: 'cash', label: 'Tunai', icon: Banknote, color: 'text-green-600 bg-green-50 border-green-200' },
  { id: 'card', label: 'Kartu', icon: CreditCard, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  { id: 'qris', label: 'QRIS', icon: Smartphone, color: 'text-purple-600 bg-purple-50 border-purple-200' },
  { id: 'transfer', label: 'Transfer', icon: ArrowLeftRight, color: 'text-amber-600 bg-amber-50 border-amber-200' },
];

export default function Kasir() {
  const {
    products, cart, customers, selectedCustomer,
    addToCart, removeFromCart, updateQuantity, clearCart, setSelectedCustomer,
    addTransaction, settings
  } = useStore();

  const [searchProd, setSearchProd] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [showCustomerSelect, setShowCustomerSelect] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'qris' | 'transfer'>('cash');
  const [amountPaid, setAmountPaid] = useState('');
  const [discount, setDiscount] = useState(0);
  const [searchCustomer, setSearchCustomer] = useState('');
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null);
  const barcodeRef = useRef<HTMLInputElement>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const taxAmount = Math.round(subtotal * (settings.taxRate / 100));
  const total = subtotal - discount + taxAmount;
  const change = Number(amountPaid) - total;

  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchProd.toLowerCase()) ||
      p.barcode.includes(searchProd);
    const matchCat = activeCategory === 'Semua' || p.category === activeCategory;
    return matchSearch && matchCat && p.isActive;
  });

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchCustomer.toLowerCase()) ||
    c.phone.includes(searchCustomer)
  );

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find(p => p.barcode === barcodeInput);
    if (product) {
      addToCart(product);
      toast.success(`${product.image} ${product.name} ditambahkan`);
    } else {
      toast.error('Produk tidak ditemukan');
    }
    setBarcodeInput('');
  };

  const quickAmounts = [10000, 20000, 50000, 100000, 150000, 200000];

  const handleCheckout = () => {
    if (cart.length === 0) { toast.error('Keranjang masih kosong'); return; }
    if (paymentMethod === 'cash' && change < 0) {
      toast.error('Uang pembayaran kurang');
      return;
    }
    const transaction: Transaction = {
      id: generateId('T'),
      invoiceNumber: generateInvoiceNumber(),
      date: new Date().toISOString(),
      customer: selectedCustomer,
      customerName: selectedCustomer?.name || 'Walk-in Customer',
      items: cart,
      subtotal,
      discount,
      tax: taxAmount,
      total,
      paymentMethod,
      amountPaid: paymentMethod === 'cash' ? Number(amountPaid) : total,
      change: paymentMethod === 'cash' ? change : 0,
      status: 'completed',
      cashierId: 'U001',
      cashierName: 'Andi Kasir',
      notes: '',
    };
    addTransaction(transaction);
    setLastTransaction(transaction);
    setShowCheckout(false);
    setShowSuccess(true);
  };

  const handleNewTransaction = () => {
    clearCart();
    setDiscount(0);
    setAmountPaid('');
    setPaymentMethod('cash');
    setShowSuccess(false);
  };

  return (
    <div className="flex h-full bg-stone-50">
      {/* Product Grid */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="bg-white border-b border-stone-100 p-4 space-y-3">
          {/* Search & Barcode */}
          <div className="flex gap-3">
            <div className="flex-1 flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5">
              <Search size={16} className="text-stone-400 shrink-0" />
              <input
                value={searchProd}
                onChange={e => setSearchProd(e.target.value)}
                placeholder="Cari produk..."
                className="bg-transparent text-sm outline-none w-full text-stone-700 placeholder-stone-400"
              />
              {searchProd && (
                <button onClick={() => setSearchProd('')}>
                  <X size={14} className="text-stone-400" />
                </button>
              )}
            </div>
            <form onSubmit={handleBarcodeSubmit} className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 w-48">
              <Scan size={16} className="text-amber-500 shrink-0" />
              <input
                ref={barcodeRef}
                value={barcodeInput}
                onChange={e => setBarcodeInput(e.target.value)}
                placeholder="Scan barcode..."
                className="bg-transparent text-sm outline-none w-full text-stone-700 placeholder-stone-400"
              />
            </form>
          </div>

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {PRODUCT_CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap text-sm px-4 py-1.5 rounded-xl font-medium transition-all shrink-0 ${
                  activeCategory === cat
                    ? 'bg-amber-500 text-white shadow-sm shadow-amber-200'
                    : 'bg-white border border-stone-200 text-stone-600 hover:border-amber-200 hover:text-amber-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-stone-400">
              <Package size={48} className="mb-3 opacity-30" />
              <p className="font-medium">Produk tidak ditemukan</p>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3"
            >
              <AnimatePresence>
                {filteredProducts.map(product => {
                  const inCart = cart.find(i => i.product.id === product.id);
                  return (
                    <motion.div
                      key={product.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      whileHover={{ y: -2 }}
                      onClick={() => {
                        addToCart(product);
                        toast.success(`${product.name} ditambahkan`, { duration: 1500 });
                      }}
                      className={`bg-white rounded-2xl p-4 border cursor-pointer transition-all duration-200 select-none ${
                        inCart
                          ? 'border-amber-300 shadow-md shadow-amber-100'
                          : 'border-stone-100 hover:border-amber-200 hover:shadow-md hover:shadow-amber-50'
                      } ${product.stock === 0 ? 'opacity-50 pointer-events-none' : ''}`}
                    >
                      <div className="text-4xl mb-3 text-center">{product.image}</div>
                      <p className="text-sm font-semibold text-stone-800 leading-tight mb-1 line-clamp-2">{product.name}</p>
                      <p className="text-xs text-stone-400 mb-2">{product.category}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-amber-600">{formatCurrency(product.price)}</span>
                        {inCart && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-5 h-5 rounded-full bg-amber-500 text-white text-xs flex items-center justify-center font-bold"
                          >
                            {inCart.quantity}
                          </motion.span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        <div className={`w-1.5 h-1.5 rounded-full ${product.stock > 15 ? 'bg-green-400' : product.stock > 5 ? 'bg-amber-400' : 'bg-red-400'}`} />
                        <span className="text-xs text-stone-400">Stok: {product.stock}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>

      {/* Cart Panel */}
      <div className="w-80 xl:w-96 bg-white border-l border-stone-100 flex flex-col shrink-0">
        {/* Cart Header */}
        <div className="p-4 border-b border-stone-100">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <ShoppingCart size={18} className="text-amber-600" />
              <span className="font-semibold text-stone-800">Keranjang</span>
              {cart.length > 0 && (
                <span className="bg-amber-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </div>
            {cart.length > 0 && (
              <button onClick={clearCart} className="text-xs text-red-400 hover:text-red-600 flex items-center gap-1 transition-colors">
                <Trash2 size={12} /> Kosongkan
              </button>
            )}
          </div>

          {/* Customer Select */}
          <button
            onClick={() => setShowCustomerSelect(true)}
            className="w-full flex items-center gap-2 px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl hover:border-amber-300 hover:bg-amber-50 transition-all text-left"
          >
            <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
              <User size={13} className="text-amber-600" />
            </div>
            <span className="text-sm text-stone-600 flex-1 truncate">
              {selectedCustomer ? selectedCustomer.name : 'Pilih Pelanggan'}
            </span>
            {selectedCustomer ? (
              <button onClick={e => { e.stopPropagation(); setSelectedCustomer(null); }} className="text-stone-400 hover:text-red-500">
                <X size={14} />
              </button>
            ) : (
              <ChevronDown size={14} className="text-stone-400" />
            )}
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-stone-300 p-6">
              <ShoppingCart size={56} className="mb-3" />
              <p className="font-medium text-stone-400">Keranjang kosong</p>
              <p className="text-sm text-stone-300 text-center mt-1">Klik produk untuk menambahkan</p>
            </div>
          ) : (
            <div className="divide-y divide-stone-50">
              <AnimatePresence>
                {cart.map(item => (
                  <motion.div
                    key={item.product.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="p-4 hover:bg-stone-50 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">{item.product.image}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-stone-800 truncate">{item.product.name}</p>
                        <p className="text-xs text-stone-400">{formatCurrency(item.product.price)}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="w-7 h-7 rounded-lg border border-stone-200 flex items-center justify-center hover:bg-red-50 hover:border-red-200 hover:text-red-500 transition-all"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="text-sm font-bold text-stone-800 w-8 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            className="w-7 h-7 rounded-lg border border-stone-200 flex items-center justify-center hover:bg-green-50 hover:border-green-200 hover:text-green-500 transition-all"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-stone-800">{formatCurrency(item.subtotal)}</p>
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="mt-1 text-stone-300 hover:text-red-500 transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Cart Footer */}
        {cart.length > 0 && (
          <div className="border-t border-stone-100 p-4 space-y-3">
            {/* Discount */}
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2">
              <Tag size={14} className="text-amber-600" />
              <span className="text-sm text-amber-700 flex-1">Diskon</span>
              <input
                type="number"
                value={discount || ''}
                onChange={e => setDiscount(Number(e.target.value))}
                placeholder="0"
                className="w-24 text-right text-sm font-semibold text-amber-700 bg-transparent outline-none"
              />
            </div>

            {/* Summary */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-stone-500">
                <span>Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} item)</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Diskon</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-stone-500">
                <span>Pajak ({settings.taxRate}%)</span>
                <span>{formatCurrency(taxAmount)}</span>
              </div>
              <div className="flex justify-between font-bold text-stone-800 text-base pt-2 border-t border-stone-100">
                <span>Total</span>
                <span className="text-amber-600">{formatCurrency(total)}</span>
              </div>
            </div>

            <button
              onClick={() => setShowCheckout(true)}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold py-3.5 rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg shadow-amber-200 flex items-center justify-center gap-2"
            >
              <CreditCard size={18} />
              Bayar {formatCurrency(total)}
            </button>
          </div>
        )}
      </div>

      {/* Customer Select Modal */}
      <Modal isOpen={showCustomerSelect} onClose={() => setShowCustomerSelect(false)} title="Pilih Pelanggan" size="md">
        <div className="p-4">
          <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 mb-4">
            <Search size={15} className="text-stone-400" />
            <input
              autoFocus
              value={searchCustomer}
              onChange={e => setSearchCustomer(e.target.value)}
              placeholder="Cari nama atau nomor HP..."
              className="bg-transparent text-sm outline-none w-full"
            />
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {filteredCustomers.map(customer => (
              <button
                key={customer.id}
                onClick={() => { setSelectedCustomer(customer); setShowCustomerSelect(false); toast.success(`Pelanggan: ${customer.name}`); }}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-amber-50 hover:border-amber-200 border border-transparent transition-all text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold shrink-0">
                  {customer.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-stone-800 text-sm">{customer.name}</p>
                  <p className="text-xs text-stone-400">{customer.phone} · {customer.points} poin</p>
                </div>
                <Badge variant={customer.tier === 'Gold' ? 'warning' : customer.tier === 'Platinum' ? 'info' : customer.tier === 'Silver' ? 'default' : 'amber'}>
                  {customer.tier}
                </Badge>
              </button>
            ))}
          </div>
        </div>
      </Modal>

      {/* Checkout Modal */}
      <Modal isOpen={showCheckout} onClose={() => setShowCheckout(false)} title="Pembayaran" size="md">
        <div className="p-5 space-y-5">
          {/* Total */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-4 text-center">
            <p className="text-sm text-stone-500 mb-1">Total Pembayaran</p>
            <p className="text-3xl font-bold text-amber-600">{formatCurrency(total)}</p>
            {selectedCustomer && (
              <p className="text-xs text-stone-500 mt-1">Pelanggan: {selectedCustomer.name}</p>
            )}
          </div>

          {/* Payment Method */}
          <div>
            <p className="text-sm font-semibold text-stone-700 mb-2">Metode Pembayaran</p>
            <div className="grid grid-cols-2 gap-2">
              {paymentMethods.map(m => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id as any)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all font-medium text-sm ${
                      paymentMethod === m.id
                        ? m.color + ' border-current'
                        : 'border-stone-200 text-stone-500 hover:border-stone-300'
                    }`}
                  >
                    <Icon size={16} />
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cash Input */}
          {paymentMethod === 'cash' && (
            <div>
              <p className="text-sm font-semibold text-stone-700 mb-2">Uang Diterima</p>
              <input
                type="number"
                value={amountPaid}
                onChange={e => setAmountPaid(e.target.value)}
                placeholder="0"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-xl font-bold text-stone-800 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 text-right"
              />
              <div className="grid grid-cols-3 gap-2 mt-2">
                {quickAmounts.map(amt => (
                  <button
                    key={amt}
                    onClick={() => setAmountPaid(String(total <= amt ? amt : total % amt === 0 ? amt : Math.ceil(total / amt) * amt))}
                    className="text-xs font-medium px-2 py-1.5 bg-stone-50 border border-stone-200 rounded-lg hover:bg-amber-50 hover:border-amber-300 hover:text-amber-700 transition-all"
                  >
                    {formatCurrency(amt)}
                  </button>
                ))}
              </div>
              {Number(amountPaid) >= total && (
                <div className="mt-3 p-3 bg-green-50 border border-green-100 rounded-xl flex justify-between items-center">
                  <span className="text-sm text-green-700 font-medium">Kembalian</span>
                  <span className="text-lg font-bold text-green-700">{formatCurrency(change)}</span>
                </div>
              )}
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={paymentMethod === 'cash' && (Number(amountPaid) < total || !amountPaid)}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold py-4 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg shadow-amber-200 flex items-center justify-center gap-2 text-base"
          >
            <CheckCircle size={20} />
            Konfirmasi Pembayaran
          </button>
        </div>
      </Modal>

      {/* Success Modal */}
      <Modal isOpen={showSuccess} onClose={handleNewTransaction} size="sm">
        <div className="p-6 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <CheckCircle size={40} className="text-green-500" />
          </motion.div>
          <h3 className="text-xl font-bold text-stone-800 mb-1">Pembayaran Berhasil!</h3>
          <p className="text-stone-500 text-sm mb-4">{lastTransaction?.invoiceNumber}</p>

          <div className="bg-stone-50 rounded-xl p-4 text-left space-y-2 mb-5">
            <div className="flex justify-between text-sm">
              <span className="text-stone-500">Total</span>
              <span className="font-bold">{formatCurrency(lastTransaction?.total || 0)}</span>
            </div>
            {lastTransaction?.paymentMethod === 'cash' && (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Dibayar</span>
                  <span className="font-semibold">{formatCurrency(lastTransaction.amountPaid)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Kembalian</span>
                  <span className="font-bold text-green-600">{formatCurrency(lastTransaction.change)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-stone-500">Metode</span>
              <span className="font-semibold uppercase">{lastTransaction?.paymentMethod}</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button className="flex-1 flex items-center justify-center gap-2 py-3 border border-stone-200 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">
              <Printer size={15} /> Cetak
            </button>
            <button
              onClick={handleNewTransaction}
              className="flex-1 bg-amber-500 text-white py-3 rounded-xl text-sm font-semibold hover:bg-amber-600 transition-colors"
            >
              Transaksi Baru
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
