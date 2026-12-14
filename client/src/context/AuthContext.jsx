import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchMe, loginUser, registerUser } from '../api/auth';

const AuthContext = createContext(null);

// Holds the logged-in user and exposes login / register / logout to the whole app.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check a saved token

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setUser(null);
  }, []);

  // On first load, if a token was saved, ask the API who it belongs to.
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    fetchMe()
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  // The axios interceptor fires this event when the API returns 401.
  useEffect(() => {
    window.addEventListener('auth:logout', logout);
    return () => window.removeEventListener('auth:logout', logout);
  }, [logout]);

  const saveSession = ({ user: loggedInUser, token }) => {
    localStorage.setItem('token', token);
    setUser(loggedInUser);
  };

  const login = async (credentials) => saveSession(await loginUser(credentials));
  const register = async (details) => saveSession(await registerUser(details));

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
