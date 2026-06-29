import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

// ─── Storage helpers (sessionStorage = clears when tab/browser closes) ────────
const storage = {
  get: (key) => {
    try {
      const val = sessionStorage.getItem(key);
      return val ? JSON.parse(val) : null;
    } catch {
      return null;
    }
  },
  set: (key, value) => {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage quota exceeded — fail silently
    }
  },
  remove: (...keys) => keys.forEach((k) => sessionStorage.removeItem(k)),
  clear: () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
  },
};

// ─── Token stored as plain string, not JSON ────────────────────────────────
const getToken = () => sessionStorage.getItem('token');
const setToken = (t) => sessionStorage.setItem('token', t);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => storage.get('user'));
  const [loading, setLoading] = useState(true);

  // ── Verify token on app mount ──────────────────────────────────────────────
  useEffect(() => {
    const token = getToken();

    if (!token) {
      setLoading(false);
      return;
    }

    authAPI
      .getMe()
      .then((res) => {
        // Merge fresh server data while keeping the token in state
        const fresh = { ...res.data.data, token };
        setUser(fresh);
        storage.set('user', fresh);
      })
      .catch(() => {
        // Token is invalid / expired — wipe everything
        clearSession();
      })
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Shared session clear ───────────────────────────────────────────────────
  const clearSession = useCallback(() => {
    setUser(null);
    storage.clear();
  }, []);

  // ── Save a successful auth response ───────────────────────────────────────
  const saveSession = useCallback((userData) => {
    setToken(userData.token);
    storage.set('user', userData);
    setUser(userData);
    return userData;
  }, []);

  // ── Auth actions ──────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    return saveSession(res.data.data);
  };

  const registerPatient = async (data) => {
    const res = await authAPI.registerPatient(data);
    return saveSession(res.data.data);
  };

  const registerDoctor = async (data) => {
    const res = await authAPI.registerDoctor(data);
    return saveSession(res.data.data);
  };

  const logout = useCallback(() => {
    clearSession();
    toast.success('Logged out successfully');
    // Hard redirect so all component state is wiped clean
    window.location.replace('/login');
  }, [clearSession]);

  // ── Expose a way for the api interceptor to silently kill the session ──────
  // (called from api.js on 401 without showing a toast)
  const expireSession = useCallback(() => {
    clearSession();
    window.location.replace('/login');
  }, [clearSession]);

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        login,
        registerPatient,
        registerDoctor,
        logout,
        expireSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
