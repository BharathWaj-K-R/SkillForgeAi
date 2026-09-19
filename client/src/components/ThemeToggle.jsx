import { useTheme } from "../context/ThemeContext";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
    >
      <span className="toggle-track" data-theme={theme}>
        <span className="toggle-thumb">
          {theme === "light" ? "☀️" : "🌙"}
        </span>
      </span>
      <span className="toggle-label">
        {theme === "light" ? "Light Mode" : "Dark Mode"}
      </span>
    </button>
  );
}
