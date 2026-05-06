import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../utils/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('em_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const saveSession = (token, userData) => {
    localStorage.setItem('em_token', token);
    localStorage.setItem('em_user', JSON.stringify(userData));
    setUser(userData);
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await authAPI.login({ email, password });
      saveSession(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}! 👋`);
      return { success: true };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  const register = async (formData) => {
    setLoading(true);
    try {
      const { data } = await authAPI.register(formData);
      saveSession(data.token, data.user);
      toast.success('Account created! Welcome to EbonyMarket 🎉');
      return { success: true };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('em_token');
    localStorage.removeItem('em_user');
    setUser(null);
    toast.success('Logged out successfully');
  };

  const updateUser = (updated) => {
    const merged = { ...user, ...updated };
    localStorage.setItem('em_user', JSON.stringify(merged));
    setUser(merged);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
