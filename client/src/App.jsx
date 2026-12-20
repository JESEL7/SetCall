import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import BackgroundWatermark from './components/BackgroundWatermark';
import QuickNavWidget from './components/QuickNavWidget';
import { AuthProvider, getRoleHome, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import HomePage from './pages/HomePage';
import CastCrewPortal from './pages/CastCrewPortal';
import MemberPortal from './pages/MemberPortal';
import PersonalSchedulePage from './pages/PersonalSchedulePage';
import CompleteCallSheetPage from './pages/CompleteCallSheetPage';
import ProductionManagerDashboard from './pages/ProductionManagerDashboard';

function RequireAuth({ allowedRoles, children }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/welcome" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHome(user.role)} replace />;
  }

  return children;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <div key={location.pathname} className="animate-page relative z-10">
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/welcome" element={<HomePage />} />
        <Route
          path="/cast-crew"
          element={
            <RequireAuth allowedRoles={['cast', 'crew']}>
              <CastCrewPortal />
            </RequireAuth>
          }
        />
        <Route
          path="/cast"
          element={
            <RequireAuth allowedRoles={['cast']}>
              <MemberPortal type="cast" />
            </RequireAuth>
          }
        />
        <Route
          path="/crew"
          element={
            <RequireAuth allowedRoles={['crew']}>
              <MemberPortal type="crew" />
            </RequireAuth>
          }
        />
        <Route
          path="/schedule/:id"
          element={
            <RequireAuth allowedRoles={['manager', 'cast', 'crew']}>
              <PersonalSchedulePage />
            </RequireAuth>
          }
        />
        <Route
          path="/call-sheet"
          element={
            <RequireAuth allowedRoles={['manager', 'cast', 'crew']}>
              <CompleteCallSheetPage />
            </RequireAuth>
          }
        />
        <Route
          path="/call-sheet/:id"
          element={
            <RequireAuth allowedRoles={['manager', 'cast', 'crew']}>
              <CompleteCallSheetPage />
            </RequireAuth>
          }
        />
        <Route
          path="/manager"
          element={
            <RequireAuth allowedRoles={['manager']}>
              <ProductionManagerDashboard />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="relative min-h-screen bg-[#f8f9fb]">
          <BackgroundWatermark />
          <AnimatedRoutes />
          <QuickNavWidget />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
