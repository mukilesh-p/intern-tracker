import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Renders the child route only if logged in; otherwise redirects to /login.
export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <p className="muted center">Loading…</p>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
