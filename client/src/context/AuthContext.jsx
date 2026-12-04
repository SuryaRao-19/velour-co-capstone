import React, { createContext, useContext, useState } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('velour_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      localStorage.removeItem('velour_user');
      return null;
    }
  });

  const login = async (email, password) => {
    const { data } = await API.post('/api/auth/login', { email, password });
    setUser(data);
    localStorage.setItem('velour_user', JSON.stringify(data));
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await API.post('/api/auth/register', { name, email, password });
    setUser(data);
    localStorage.setItem('velour_user', JSON.stringify(data));
    return data;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('velour_user');
    localStorage.removeItem('velour_cart');
    window.dispatchEvent(new Event('velour:logout'));
  };

  const updateProfile = async (profileData) => {
    const { data } = await API.put('/api/auth/profile', profileData);
    setUser(data);
    localStorage.setItem('velour_user', JSON.stringify(data));
    return data;
  };

  const toggleWishlist = async (productId) => {
    if (!user) return false;
    const { data } = await API.post(`/api/auth/wishlist/${productId}`);
    setUser((prev) => {
      const updated = { ...prev, wishlist: data.wishlist };
      localStorage.setItem('velour_user', JSON.stringify(updated));
      return updated;
    });
    return data;
  };

  const isInWishlist = (productId) => {
    if (!user || !user.wishlist) return false;
    return user.wishlist.some((item) => (typeof item === 'string' ? item : item._id) === productId);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateProfile,
        toggleWishlist,
        isInWishlist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
