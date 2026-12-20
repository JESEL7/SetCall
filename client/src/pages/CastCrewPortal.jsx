import { Navigate } from 'react-router-dom';
import { getRoleHome, useAuth } from '../context/AuthContext';

export default function CastCrewPortal() {
  const { user } = useAuth();
  return <Navigate to={getRoleHome(user?.role)} replace />;
}
