import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Login/register pages: if already logged in, go to the dashboard instead.
export default function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <p className="muted center">Loading…</p>;
  return user ? <Navigate to="/" replace /> : <Outlet />;
}
