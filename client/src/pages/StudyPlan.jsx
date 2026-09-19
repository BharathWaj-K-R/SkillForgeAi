import { useState, useEffect } from "react";
import "./StudyPlan.css";

const STORAGE_KEY = "sf_study_plans";

function loadPlans() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function savePlans(plans) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
  } catch {
    /* quota */
  }
}

const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const TIME_OPTIONS = ["30 minutes", "1 hour", "2 hours", "3 hours", "4+ hours"];
const DURATION_OPTIONS = [
  "3 days", "1 week", "2 weeks", "1 month", "2 months", "3 months",
];

export default function StudyPlan() {
  const [form, setForm] = useState({
    topic: "",
    level: "Beginner",
    timePerDay: "1 hour",
    duration: "1 week",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [plans, setPlans] = useState(loadPlans);
  const [activePlanIndex, setActivePlanIndex] = useState(null);

  useEffect(() => {
    savePlans(plans);
  }, [plans]);

  // When a new plan is added, select it
  useEffect(() => {
    if (plans.length > 0 && activePlanIndex === null) {
      setActivePlanIndex(0);
    }
  }, [plans.length]);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.topic.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/study-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate plan");
      }

      const newPlan = {
        id: Date.now(),
        createdAt: new Date().toISOString(),
        formData: { ...form },
        ...data,
        // Track checked state per day index
        checked: {},
      };

      setPlans((prev) => [newPlan, ...prev]);
      setActivePlanIndex(0);
      setForm((f) => ({ ...f, topic: "" }));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleCheck = (planId, dayIndex, topicIndex) => {
    setPlans((prev) =>
      prev.map((p) => {
        if (p.id !== planId) return p;
        const key = `${dayIndex}-${topicIndex}`;
        return {
          ...p,
          checked: { ...p.checked, [key]: !p.checked?.[key] },
        };
      })
    );
  };

  const deletePlan = (planId) => {
    if (!window.confirm("Delete this study plan?")) return;
    setPlans((prev) => {
      const next = prev.filter((p) => p.id !== planId);
      return next;
    });
    setActivePlanIndex(null);
  };

  const activePlan = activePlanIndex !== null ? plans[activePlanIndex] : null;

  const completionPercent = (plan) => {
    if (!plan?.plan?.length) return 0;
    const total = plan.plan.reduce((s, d) => s + (d.topics?.length || 1), 0);
    const done = Object.values(plan.checked || {}).filter(Boolean).length;
    return Math.round((done / total) * 100);
  };

  return (
    <div className="page study-plan-page">
      <div className="page-header">
        <h1 className="page-title">Study Plan Generator</h1>
        <p className="page-subtitle">
          Tell us your goal — get a personalized, day-by-day learning plan.
        </p>
      </div>

      {/* Generator Form */}
      <div className="card plan-form-card">
        <form onSubmit={handleSubmit} className="plan-form">
          <div className="plan-form-grid">
            <div className="form-group plan-topic-group">
              <label className="form-label" htmlFor="topic">
                Subject / Topic *
              </label>
              <input
                id="topic"
                name="topic"
                className="form-input"
                type="text"
                placeholder="e.g. JavaScript, Calculus, Spanish…"
                value={form.topic}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="level">
                Current Level
              </label>
              <select
                id="level"
                name="level"
                className="form-select"
                value={form.level}
                onChange={handleChange}
                disabled={isLoading}
              >
                {LEVELS.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="timePerDay">
                Time Per Day
              </label>
              <select
                id="timePerDay"
                name="timePerDay"
                className="form-select"
                value={form.timePerDay}
                onChange={handleChange}
                disabled={isLoading}
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="duration">
                Duration
              </label>
              <select
                id="duration"
                name="duration"
                className="form-select"
                value={form.duration}
                onChange={handleChange}
                disabled={isLoading}
              >
                {DURATION_OPTIONS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              ⚠️ {error}
            </div>
          )}

          <button
            className="btn btn-primary"
            type="submit"
            disabled={isLoading || !form.topic.trim()}
          >
            {isLoading ? (
              <>
                <span className="spinner" />
                Generating plan…
              </>
            ) : (
              "✨ Generate Study Plan"
            )}
          </button>
        </form>
      </div>

      {/* Saved Plans List + Active Plan */}
      {plans.length > 0 && (
        <div className="plans-section">
          {plans.length > 1 && (
            <div className="plans-list">
              <h2 className="section-title">Saved Plans</h2>
              <div className="plan-tabs">
                {plans.map((p, i) => (
                  <button
                    key={p.id}
                    className={`plan-tab ${activePlanIndex === i ? "active" : ""}`}
                    onClick={() => setActivePlanIndex(i)}
                    type="button"
                  >
                    <span className="plan-tab-title">{p.formData?.topic || p.title}</span>
                    <span className="plan-tab-meta">
                      {completionPercent(p)}% done
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activePlan && (
            <div className="plan-view card">
              <div className="plan-view-header">
                <div>
                  <h2 className="plan-title">{activePlan.title}</h2>
                  <p className="plan-summary">{activePlan.summary}</p>
                </div>
                <div className="plan-header-actions">
                  <div className="progress-ring-wrap" title={`${completionPercent(activePlan)}% complete`}>
                    <span className="progress-label">{completionPercent(activePlan)}%</span>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => deletePlan(activePlan.id)}
                    type="button"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {activePlan.provider && (
                <div style={{ marginBottom: "1rem" }}>
                  <span className="provider-badge">✨ {activePlan.provider} · {activePlan.model}</span>
                </div>
              )}

              <div className="progress-bar-wrap">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${completionPercent(activePlan)}%` }}
                />
              </div>

              <div className="plan-days">
                {activePlan.plan?.map((dayItem, dayIdx) => (
                  <div key={dayIdx} className="day-card">
                    <div className="day-header">
                      <span className="day-label">{dayItem.label || `Day ${dayItem.day}`}</span>
                    </div>
                    <p className="day-description">{dayItem.description}</p>
                    <ul className="topics-list">
                      {(dayItem.topics || []).map((topic, topicIdx) => {
                        const key = `${dayIdx}-${topicIdx}`;
                        const checked = !!activePlan.checked?.[key];
                        return (
                          <li key={topicIdx} className={`topic-item ${checked ? "checked" : ""}`}>
                            <label className="topic-label">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleCheck(activePlan.id, dayIdx, topicIdx)}
                                className="topic-checkbox"
                              />
                              <span className="topic-text">{topic}</span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                    {dayItem.resources?.length > 0 && (
                      <div className="day-resources">
                        <span className="resource-label">💡</span>
                        {dayItem.resources.map((r, i) => (
                          <span key={i} className="resource-item">{r}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
