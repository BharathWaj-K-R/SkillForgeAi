import { createContext, useContext, useState, useEffect, useCallback } from "react";

const ThemeContext = createContext(null);

const STORAGE_KEYS = {
  theme: "sf_theme",
  fontSize: "sf_fontSize",
  responseStyle: "sf_responseStyle",
};

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() =>
    localStorage.getItem(STORAGE_KEYS.theme) || "light"
  );
  const [fontSize, setFontSizeState] = useState(() =>
    localStorage.getItem(STORAGE_KEYS.fontSize) || "medium"
  );
  const [responseStyle, setResponseStyleState] = useState(() =>
    localStorage.getItem(STORAGE_KEYS.responseStyle) || "beginner"
  );

  // Apply theme to <html> attribute on change
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-font-size", fontSize);
    localStorage.setItem(STORAGE_KEYS.fontSize, fontSize);
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.responseStyle, responseStyle);
  }, [responseStyle]);

  const setTheme = useCallback((t) => setThemeState(t), []);
  const setFontSize = useCallback((f) => setFontSizeState(f), []);
  const setResponseStyle = useCallback((s) => setResponseStyleState(s), []);
  const toggleTheme = useCallback(
    () => setThemeState((t) => (t === "light" ? "dark" : "light")),
    []
  );

  return (
    <ThemeContext.Provider
      value={{ theme, fontSize, responseStyle, setTheme, setFontSize, setResponseStyle, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
