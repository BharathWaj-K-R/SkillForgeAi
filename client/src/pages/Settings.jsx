import { useTheme } from "../context/ThemeContext";
import { ThemeToggle } from "../components/ThemeToggle";
import { useState, useEffect } from "react";
import "./Settings.css";

export default function Settings() {
  const { fontSize, setFontSize, responseStyle, setResponseStyle } = useTheme();
  const [provider, setProvider] = useState("Loading…");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => setProvider(d.provider || "Unknown"))
      .catch(() => setProvider("Could not reach server"));
  }, []);

  const clearChatHistory = () => {
    if (window.confirm("Clear all chat history? This cannot be undone.")) {
      localStorage.removeItem("sf_chat_history");
      flash();
    }
  };

  const clearStudyPlans = () => {
    if (window.confirm("Delete all saved study plans? This cannot be undone.")) {
      localStorage.removeItem("sf_study_plans");
      flash();
    }
  };

  const flash = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="page settings-page">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Customize your learning experience.</p>
      </div>

      {saved && (
        <div className="alert alert-success" role="status">
          ✅ Done!
        </div>
      )}

      {/* Appearance */}
      <section className="settings-section card" aria-labelledby="appearance-heading">
        <h2 className="settings-section-title" id="appearance-heading">
          🎨 Appearance
        </h2>

        <div className="setting-row">
          <div className="setting-info">
            <span className="setting-label">Theme</span>
            <span className="setting-desc">Switch between light and dark mode</span>
          </div>
          <ThemeToggle />
        </div>

        <div className="divider" />

        <div className="setting-row">
          <div className="setting-info">
            <span className="setting-label">Font Size</span>
            <span className="setting-desc">Adjust text size across the app</span>
          </div>
          <div className="option-group" role="group" aria-label="Font size">
            {["small", "medium", "large"].map((s) => (
              <button
                key={s}
                className={`option-btn ${fontSize === s ? "active" : ""}`}
                onClick={() => setFontSize(s)}
                type="button"
                aria-pressed={fontSize === s}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Tutor Defaults */}
      <section className="settings-section card" aria-labelledby="tutor-heading">
        <h2 className="settings-section-title" id="tutor-heading">
          🧠 Tutor Defaults
        </h2>

        <div className="setting-row">
          <div className="setting-info">
            <span className="setting-label">Default Response Style</span>
            <span className="setting-desc">
              Sets the initial depth toggle in the Tutor page
            </span>
          </div>
          <div className="option-group" role="group" aria-label="Response style">
            <button
              className={`option-btn ${responseStyle === "beginner" ? "active" : ""}`}
              onClick={() => setResponseStyle("beginner")}
              type="button"
              aria-pressed={responseStyle === "beginner"}
            >
              🟢 Beginner
            </button>
            <button
              className={`option-btn ${responseStyle === "detailed" ? "active" : ""}`}
              onClick={() => setResponseStyle("detailed")}
              type="button"
              aria-pressed={responseStyle === "detailed"}
            >
              🔵 Detailed
            </button>
          </div>
        </div>
      </section>

      {/* Data Management */}
      <section className="settings-section card" aria-labelledby="data-heading">
        <h2 className="settings-section-title" id="data-heading">
          🗂️ Data
        </h2>

        <div className="setting-row">
          <div className="setting-info">
            <span className="setting-label">Chat History</span>
            <span className="setting-desc">
              Stored locally in your browser. Includes all tutor conversations.
            </span>
          </div>
          <button className="btn btn-danger btn-sm" onClick={clearChatHistory} type="button">
            Clear History
          </button>
        </div>

        <div className="divider" />

        <div className="setting-row">
          <div className="setting-info">
            <span className="setting-label">Study Plans</span>
            <span className="setting-desc">
              All generated plans and your progress checkboxes.
            </span>
          </div>
          <button className="btn btn-danger btn-sm" onClick={clearStudyPlans} type="button">
            Delete All Plans
          </button>
        </div>
      </section>

      {/* About */}
      <section className="settings-section card" aria-labelledby="about-heading">
        <h2 className="settings-section-title" id="about-heading">
          ℹ️ About
        </h2>

        <div className="setting-row">
          <div className="setting-info">
            <span className="setting-label">AI Provider</span>
            <span className="setting-desc">
              The model powering explanations and study plans
            </span>
          </div>
          <span className="provider-badge">✨ {provider}</span>
        </div>

        <div className="divider" />

        <div className="setting-row">
          <div className="setting-info">
            <span className="setting-label">Version</span>
            <span className="setting-desc">SkillForgeAI</span>
          </div>
          <span className="setting-value">v1.0.0</span>
        </div>

        <div className="divider" />

        <div className="setting-row">
          <div className="setting-info">
            <span className="setting-label">Data Storage</span>
            <span className="setting-desc">
              All data is saved locally in your browser's localStorage — nothing is sent to any server except your AI queries.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
