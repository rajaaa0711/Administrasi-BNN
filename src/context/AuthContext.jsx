import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const roleLabels = {
  petugas_rehab: 'Petugas Rehabilitasi',
  super_user: 'Super User (Kasi Rehab)',
  admin: 'Administrator Sistem',
  dokter: 'Dokter / Tenaga Medis',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      localStorage.removeItem('simRehabUser');
      localStorage.removeItem('simRehabToken');
      const savedUser = sessionStorage.getItem('simRehabUser');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (e) {
      return null;
    }
  });

  const [token, setToken] = useState(() => sessionStorage.getItem('simRehabToken') || null);

  const login = async (username, password) => {
    const trimmedU = String(username || '').trim();
    if (!trimmedU || !password) {
      return { success: false, message: 'Mohon lengkapi NIP/Username dan Kata Sandi.' };
    }

    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: trimmedU, password }),
      });

      const json = await res.json();

      if (!res.ok || !json.success || !json.data) {
        return { success: false, message: json.message || 'Username atau kata sandi salah!' };
      }

      const { token: newToken, user: userData } = json.data;
      sessionStorage.setItem('simRehabToken', newToken);
      sessionStorage.setItem('simRehabUser', JSON.stringify(userData));
      setToken(newToken);
      setUser(userData);

      return { success: true, message: json.message || 'Login berhasil!' };
    } catch (err) {
      console.error('Error login:', err);
      return {
        success: false,
        message: 'Gagal terhubung ke server backend (pastikan server port 5000 aktif).',
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('simRehabToken');
    localStorage.removeItem('simRehabUser');
    sessionStorage.removeItem('simRehabToken');
    sessionStorage.removeItem('simRehabUser');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam komponen AuthProvider');
  }
  return context;
}