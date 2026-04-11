import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await authAPI.getMe();
      if (res.data.success) setUser(res.data.data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (identifier, password) => {
    const res = await authAPI.login({ identifier, password });
    if (res.data.success) {
      setUser(res.data.data);
      return res.data.data;
    }
    throw new Error(res.data.error || 'Login failed');
  };

  const logout = async () => {
    await authAPI.logout();
    setUser(null);
  };

  const register = async (data) => {
    const res = await authAPI.registerStudent(data);
    if (res.data.success) return res.data.data;
    throw new Error(res.data.error || 'Registration failed');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
