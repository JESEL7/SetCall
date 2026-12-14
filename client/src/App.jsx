import { BrowserRouter, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CastCrewPortal from './pages/CastCrewPortal';
import CastPortal from './pages/CastPortal';
import ProductionManagerDashboard from './pages/ProductionManagerDashboard';
import PlaceholderPage from './pages/PlaceholderPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/cast-crew" element={<CastCrewPortal />} />
        <Route path="/cast" element={<CastPortal />} />
        <Route path="/manager" element={<ProductionManagerDashboard />} />
        <Route
          path="/crew"
          element={
            <PlaceholderPage
              title="Crew Portal"
              description="This section will be built in the next step."
              backTo="/cast-crew"
            />
          }
        />
        <Route
          path="/cast/:id"
          element={
            <PlaceholderPage
              title="Cast Call Details"
              description="Individual cast call details and scenes will be built in the next step."
              backTo="/cast"
            />
          }
        />
        <Route
          path="/call-sheet"
          element={
            <PlaceholderPage
              title="Complete Call Sheet"
              description="The complete call sheet view will be built in the next step."
              backTo="/cast"
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
