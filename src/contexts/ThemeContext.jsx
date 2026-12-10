import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const ThemeContext = createContext(null);
const STORAGE_KEY = "multistream-theme";

function resolveTheme(theme) {
  if (theme !== "system") return theme === "light" ? "light" : "dark";
  return window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function applyTheme(theme) {
  const resolved = resolveTheme(theme);
  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.colorScheme = resolved;
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    if (typeof window === "undefined") return "dark";
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return ["dark", "light", "system"].includes(saved) ? saved : "dark";
  });

  const setTheme = useCallback((nextTheme) => {
    const normalized = ["dark", "light", "system"].includes(nextTheme) ? nextTheme : "dark";
    setThemeState(normalized);
    window.localStorage.setItem(STORAGE_KEY, normalized);
    applyTheme(normalized);
    window.dispatchEvent(new CustomEvent("multistream-theme-change", { detail: normalized }));
  }, []);

  useEffect(() => {
    applyTheme(theme);
    const media = window.matchMedia?.("(prefers-color-scheme: light)");
    const onSystemChange = () => { if (theme === "system") applyTheme("system"); };
    media?.addEventListener?.("change", onSystemChange);
    const onExternalChange = (event) => {
      if (["dark", "light", "system"].includes(event.detail)) {
        setThemeState(event.detail);
        window.localStorage.setItem(STORAGE_KEY, event.detail);
        applyTheme(event.detail);
      }
    };
    window.addEventListener("multistream-theme-change", onExternalChange);
    return () => {
      media?.removeEventListener?.("change", onSystemChange);
      window.removeEventListener("multistream-theme-change", onExternalChange);
    };
  }, [theme]);

  const value = useMemo(() => ({ theme, resolvedTheme: resolveTheme(theme), setTheme }), [theme, setTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
