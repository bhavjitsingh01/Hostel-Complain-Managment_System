/**
 * AppContext — central state using the React Context API
 *
 * Provides:
 *   - theme + toggleTheme  (dark/light, saved to localStorage)
 *   - session              (the signed-in user, WITHOUT credentials) or null
 *   - loading              (true until the saved session has been checked)
 *   - login(user) / logout() / refreshSession()
 *
 * Note: sessions here are a demonstration only. They live in this browser's
 * localStorage; see utils/storage.js for what that does and does not protect.
 */

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  getSession, saveSession, clearSession, getThemeSync, saveTheme, migrateLegacyData, KEYS,
} from '../utils/storage';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(getThemeSync);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const refreshSession = useCallback(async () => {
    const current = await getSession();
    setSession(current);
    return current;
  }, []);

  // On mount: upgrade data saved by older versions, then restore the session.
  useEffect(() => {
    let active = true;
    (async () => {
      await migrateLegacyData();
      const current = await getSession();
      if (active) {
        setSession(current);
        setLoading(false);
      }
    })();

    // Keep tabs in sync: signing out (or in) in one tab updates the others.
    function onStorage(e) {
      if (e.key === null || e.key === KEYS.SESSION || e.key === KEYS.USERS) {
        getSession().then((s) => { if (active) setSession(s); });
      }
    }
    window.addEventListener('storage', onStorage);
    return () => {
      active = false;
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const login = useCallback(async (user) => {
    await saveSession(user);
    setSession(user);
  }, []);

  const logout = useCallback(async () => {
    await clearSession();
    setSession(null);
  }, []);

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    saveTheme(next).catch(() => {});
  }, [theme]);

  const value = useMemo(
    () => ({ theme, toggleTheme, session, loading, login, logout, refreshSession }),
    [theme, toggleTheme, session, loading, login, logout, refreshSession],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside <AppProvider>');
  return ctx;
}
