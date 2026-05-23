import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Kasir from './pages/Kasir';
import Produk from './pages/Produk';
import Transaksi from './pages/Transaksi';
import Pelanggan from './pages/Pelanggan';
import Laporan from './pages/Laporan';
import Settings from './pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/kasir" element={<Kasir />} />
          <Route path="/produk" element={<Produk />} />
          <Route path="/transaksi" element={<Transaksi />} />
          <Route path="/pelanggan" element={<Pelanggan />} />
          <Route path="/laporan" element={<Laporan />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
