import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import BackgroundWatermark from './components/BackgroundWatermark';
import QuickNavWidget from './components/QuickNavWidget';
import HomePage from './pages/HomePage';
import CastCrewPortal from './pages/CastCrewPortal';
import MemberPortal from './pages/MemberPortal';
import PersonalSchedulePage from './pages/PersonalSchedulePage';
import CompleteCallSheetPage from './pages/CompleteCallSheetPage';
import ProductionManagerDashboard from './pages/ProductionManagerDashboard';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <div key={location.pathname} className="animate-page relative z-10">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/cast-crew" element={<CastCrewPortal />} />
        <Route path="/cast" element={<MemberPortal type="cast" />} />
        <Route path="/crew" element={<MemberPortal type="crew" />} />
        <Route path="/schedule/:id" element={<PersonalSchedulePage />} />
        <Route path="/call-sheet" element={<CompleteCallSheetPage />} />
        <Route path="/call-sheet/:id" element={<CompleteCallSheetPage />} />
        <Route path="/manager" element={<ProductionManagerDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="relative min-h-screen bg-[#f8f9fb]">
        <BackgroundWatermark />
        <AnimatedRoutes />
        <QuickNavWidget />
      </div>
    </BrowserRouter>
  );
}
