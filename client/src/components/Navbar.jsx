import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">InternTrack</Link>
        {user && (
          <nav className="nav-links">
            <NavLink to="/" end>Dashboard</NavLink>
            <NavLink to="/applications">Applications</NavLink>
            <span className="muted">Hi, {user.name.split(' ')[0]}</span>
            <button type="button" className="btn btn-ghost" onClick={logout}>Log out</button>
          </nav>
        )}
      </div>
    </header>
  );
}
