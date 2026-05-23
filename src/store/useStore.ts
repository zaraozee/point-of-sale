import { create } from 'zustand';
import type { Product, Customer, Transaction, CartItem, StoreSettings } from '../types';
import { PRODUCTS, CUSTOMERS, TRANSACTIONS, STORE_SETTINGS } from '../data/dummy';

interface StoreState {
  // Products
  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  // Customers
  customers: Customer[];
  addCustomer: (customer: Customer) => void;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;

  // Transactions
  transactions: Transaction[];
  addTransaction: (transaction: Transaction) => void;

  // Cart
  cart: CartItem[];
  selectedCustomer: Customer | null;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  updateDiscount: (productId: string, discount: number) => void;
  clearCart: () => void;
  setSelectedCustomer: (customer: Customer | null) => void;

  // Settings
  settings: StoreSettings;
  updateSettings: (settings: Partial<StoreSettings>) => void;

  // UI
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebarCollapse: () => void;
}

export const useStore = create<StoreState>((set, get) => ({
  products: PRODUCTS,
  customers: CUSTOMERS,
  transactions: TRANSACTIONS,
  cart: [],
  selectedCustomer: null,
  settings: STORE_SETTINGS,
  sidebarOpen: true,
  sidebarCollapsed: false,

  addProduct: (product) =>
    set((state) => ({ products: [...state.products, product] })),

  updateProduct: (id, product) =>
    set((state) => ({
      products: state.products.map((p) => (p.id === id ? { ...p, ...product } : p)),
    })),

  deleteProduct: (id) =>
    set((state) => ({ products: state.products.filter((p) => p.id !== id) })),

  addCustomer: (customer) =>
    set((state) => ({ customers: [...state.customers, customer] })),

  updateCustomer: (id, customer) =>
    set((state) => ({
      customers: state.customers.map((c) => (c.id === id ? { ...c, ...customer } : c)),
    })),

  addTransaction: (transaction) =>
    set((state) => ({ transactions: [transaction, ...state.transactions] })),

  addToCart: (product) => {
    const { cart } = get();
    const existing = cart.find((item) => item.product.id === product.id);
    if (existing) {
      set({
        cart: cart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.product.price - item.discount }
            : item
        ),
      });
    } else {
      set({
        cart: [...cart, { product, quantity: 1, subtotal: product.price, discount: 0 }],
      });
    }
  },

  removeFromCart: (productId) =>
    set((state) => ({ cart: state.cart.filter((item) => item.product.id !== productId) })),

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(productId);
      return;
    }
    set((state) => ({
      cart: state.cart.map((item) =>
        item.product.id === productId
          ? { ...item, quantity, subtotal: quantity * item.product.price - item.discount }
          : item
      ),
    }));
  },

  updateDiscount: (productId, discount) =>
    set((state) => ({
      cart: state.cart.map((item) =>
        item.product.id === productId
          ? { ...item, discount, subtotal: item.quantity * item.product.price - discount }
          : item
      ),
    })),

  clearCart: () => set({ cart: [], selectedCustomer: null }),

  setSelectedCustomer: (customer) => set({ selectedCustomer: customer }),

  updateSettings: (settings) =>
    set((state) => ({ settings: { ...state.settings, ...settings } })),

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebarCollapse: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
}));
