import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_BASE = 'http://192.168.43.187:5000/api';
const TOKEN_KEY = 'everywhere_access_token';

export async function apiFetch(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await response.json(); } catch (e) { /* empty body */ }
  if (!response.ok) throw new Error((data && data.error) || `Request failed (${response.status})`);
  return data;
}

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(TOKEN_KEY);
        if (saved) {
          const data = await apiFetch('/auth/me', { token: saved });
          setToken(saved);
          setUser(data.user);
        }
      } catch (e) {
        await AsyncStorage.removeItem(TOKEN_KEY);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const authenticate = useCallback(async (mode, payload) => {
    const data = await apiFetch(`/auth/${mode === 'register' ? 'register' : 'login'}`, { method: 'POST', body: payload });
    await AsyncStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
  }, []);

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, ready, authenticate, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
