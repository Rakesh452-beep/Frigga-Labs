import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('cd_token') || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [incomingRequestCount, setIncomingRequestCount] = useState(0);

  useEffect(() => {
    let ignore = false;
    async function load() {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const data = await api('/auth/me', { token });
        if (!ignore) setUser(data.user);
      } catch {
        localStorage.removeItem('cd_token');
        if (!ignore) { setToken(''); setUser(null); }
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => { ignore = true; };
  }, [token]);

  const refreshNotifications = async (tokenOverride, userOverride) => {
    const t = tokenOverride || token;
    const u = userOverride || user;
    if (!t || !u?._id) { setIncomingRequestCount(0); return; }
    try {
      const data = await api('/connections?status=pending', { token: t });
      const myId = String(u._id);
      const count = (data.connections || []).filter((c) => String(c.recipient?._id || c.recipient) === myId).length;
      setIncomingRequestCount(count);
    } catch {
      // ignore notification fetch errors
    }
  };

  useEffect(() => {
    if (!token || !user?._id) { setIncomingRequestCount(0); return; }
    refreshNotifications(token, user);
    const id = setInterval(() => refreshNotifications(token, user), 30000);
    return () => clearInterval(id);
  }, [token, user?._id]); // eslint-disable-line

  const login = (nextToken, nextUser) => {
    localStorage.setItem('cd_token', nextToken);
    setToken(nextToken);
    setUser(nextUser);
  };
  const logout = () => {
    localStorage.removeItem('cd_token');
    setToken('');
    setUser(null);
    setIncomingRequestCount(0);
  };
  const refreshUser = async () => {
    if (!token) return;
    const data = await api('/auth/me', { token });
    setUser(data.user);
  };

  return (
    <AuthContext.Provider value={{ token, user, loading, login, logout, refreshUser, setUser, incomingRequestCount, refreshNotifications }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
