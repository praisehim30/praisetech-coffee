import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Products from './pages/Products';
import Facility from './pages/Facility';
import Reviews from './pages/Reviews';
import Visit from './pages/Visit';
import Admin from './pages/Admin';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/facility" element={<Facility />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/visit" element={<Visit />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Layout>
  );
}
