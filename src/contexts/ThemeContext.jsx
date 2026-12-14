import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

const ThemeContext = createContext(null);
const validThemes = ["dark", "light"];
const storageKey = (userId) => `multistream-theme:${userId}`;

function applyTheme(theme) {
  const resolved = validThemes.includes(theme) ? theme : "dark";
  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.colorScheme = resolved;
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("dark");
  const [accountId, setAccountId] = useState(null);

  const setAccount = useCallback(async (user) => {
    const id = user?.id ? String(user.id) : null;
    setAccountId(id);
    if (!id) {
      setThemeState("dark");
      applyTheme("dark");
      return;
    }

    const cached = window.localStorage.getItem(storageKey(id));
    const initial = validThemes.includes(cached) ? cached : "dark";
    setThemeState(initial);
    applyTheme(initial);

    try {
      const response = await api.getUserPreferences();
      const saved = response?.data?.theme;
      const resolved = validThemes.includes(saved) ? saved : initial;
      window.localStorage.setItem(storageKey(id), resolved);
      // Ignore a late response if another account has since logged in.
      setAccountId((currentId) => {
        if (currentId === id) {
          setThemeState(resolved);
          applyTheme(resolved);
        }
        return currentId;
      });
    } catch (error) {
      console.error("Failed to load account theme preference:", error);
    }
  }, []);

  const setTheme = useCallback(async (nextTheme) => {
    if (!validThemes.includes(nextTheme)) return;
    setThemeState(nextTheme);
    applyTheme(nextTheme);
    if (!accountId) return;
    window.localStorage.setItem(storageKey(accountId), nextTheme);
    try {
      await api.updateUserPreferences({ theme: nextTheme });
    } catch (error) {
      console.error("Failed to save account theme preference:", error);
    }
  }, [accountId]);

  useEffect(() => { applyTheme(theme); }, [theme]);

  const value = useMemo(() => ({ theme, setTheme, setAccount }), [theme, setTheme, setAccount]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
