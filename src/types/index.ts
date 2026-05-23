export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
  barcode: string;
  description: string;
  cost: number;
  isActive: boolean;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  points: number;
  totalSpent: number;
  joinDate: string;
  transactions: number;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
}

export interface CartItem {
  product: Product;
  quantity: number;
  subtotal: number;
  discount: number;
}

export interface Transaction {
  id: string;
  invoiceNumber: string;
  date: string;
  customer: Customer | null;
  customerName: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'qris' | 'transfer';
  amountPaid: number;
  change: number;
  status: 'completed' | 'pending' | 'cancelled' | 'refunded';
  cashierId: string;
  cashierName: string;
  notes: string;
}

export interface SalesStat {
  date: string;
  revenue: number;
  transactions: number;
  items: number;
}

export interface CategoryStat {
  category: string;
  revenue: number;
  quantity: number;
  percentage: number;
}

export interface StoreSettings {
  storeName: string;
  address: string;
  phone: string;
  email: string;
  taxRate: number;
  currency: string;
  receiptFooter: string;
  logo: string;
  openHour: string;
  closeHour: string;
}
