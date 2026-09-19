import { NavLink } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

const NAV_ITEMS = [
  { to: "/", label: "Tutor", icon: "🧠" },
  { to: "/study-plan", label: "Study Plan", icon: "📋" },
  { to: "/settings", label: "Settings", icon: "⚙️" },
];

function NavLinks() {
  return (
    <>
      {NAV_ITEMS.map(({ to, label, icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
        >
          <span className="nav-icon" aria-hidden="true">{icon}</span>
          <span className="nav-label">{label}</span>
        </NavLink>
      ))}
    </>
  );
}

export function Sidebar() {
  return (
    <nav className="sidebar" aria-label="Main navigation">
      <div className="sidebar-logo">
        <span className="logo-icon">⚡</span>
        <span className="logo-text">
          Skill<span>Forge</span>AI
        </span>
      </div>
      <div className="sidebar-nav">
        <NavLinks />
      </div>
    </nav>
  );
}

export function MobileNav() {
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="mobile-nav" aria-label="Main navigation">
      <div className="mobile-nav-header">
        <span className="logo-text" style={{ fontSize: "1.1rem", fontWeight: 700 }}>
          ⚡ Skill<span style={{ color: "var(--accent)" }}>Forge</span>AI
        </span>
        <button
          className="btn btn-ghost btn-sm"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {theme === "light" ? "🌙" : "☀️"}
        </button>
      </div>
      <div className="mobile-nav-links">
        <NavLinks />
      </div>
    </nav>
  );
}
