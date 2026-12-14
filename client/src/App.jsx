import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CastCrewPortal from './pages/CastCrewPortal';
import CastPortal from './pages/CastPortal';
import ProductionManagerDashboard from './pages/ProductionManagerDashboard';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/cast-crew" element={<CastCrewPortal />} />
        <Route path="/cast" element={<CastPortal />} />
        <Route path="/manager" element={<ProductionManagerDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
