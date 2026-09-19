import { useState, useEffect, useRef, useCallback } from "react";
import { ChatBubble, TypingIndicator } from "../components/ChatBubble";
import { useTheme } from "../context/ThemeContext";
import "./Tutor.css";

const STORAGE_KEY = "sf_chat_history";

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveHistory(messages) {
  try {
    // Keep only the last 100 messages to avoid bloating localStorage
    const trimmed = messages.slice(-100);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    /* storage quota — silently ignore */
  }
}

export default function Tutor() {
  const { responseStyle } = useTheme();
  const [messages, setMessages] = useState(loadHistory);
  const [input, setInput] = useState("");
  const [depth, setDepth] = useState(responseStyle === "detailed" ? "detailed" : "beginner");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Persist messages to localStorage whenever they change
  useEffect(() => {
    saveHistory(messages);
  }, [messages]);

  // Auto-scroll to the latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendMessage = useCallback(
    async (e) => {
      e.preventDefault();
      const question = input.trim();
      if (!question || isLoading) return;

      setInput("");
      setError(null);

      const userMsg = { id: Date.now(), role: "user", content: question };
      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      try {
        const res = await fetch("/api/tutor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, depth }),
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Something went wrong");
        }

        const aiMsg = {
          id: Date.now() + 1,
          role: "assistant",
          content: data.explanation,
          provider: data.provider,
          model: data.model,
        };
        setMessages((prev) => [...prev, aiMsg]);
      } catch (err) {
        setError(err.message);
        // Remove the user message that failed so they can retry
        setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
      } finally {
        setIsLoading(false);
        inputRef.current?.focus();
      }
    },
    [input, depth, isLoading]
  );

  const clearChat = () => {
    if (window.confirm("Clear all chat history?")) {
      setMessages([]);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  return (
    <div className="page tutor-page">
      <div className="page-header tutor-header">
        <div>
          <h1 className="page-title">AI Tutor</h1>
          <p className="page-subtitle">Ask anything — get clear, instant explanations.</p>
        </div>
        <div className="tutor-controls">
          <div className="depth-toggle" role="group" aria-label="Explanation depth">
            <button
              className={`depth-btn ${depth === "beginner" ? "active" : ""}`}
              onClick={() => setDepth("beginner")}
              type="button"
            >
              🟢 Beginner
            </button>
            <button
              className={`depth-btn ${depth === "detailed" ? "active" : ""}`}
              onClick={() => setDepth("detailed")}
              type="button"
            >
              🔵 In-Depth
            </button>
          </div>
          {messages.length > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={clearChat}>
              🗑️ Clear
            </button>
          )}
        </div>
      </div>

      <div className="chat-container card">
        <div className="chat-messages" aria-live="polite" aria-label="Chat messages">
          {messages.length === 0 ? (
            <div className="chat-empty">
              <div className="chat-empty-icon">🧠</div>
              <h2>What do you want to learn today?</h2>
              <p>Ask me to explain any concept, topic, or question.</p>
              <div className="starter-chips">
                {[
                  "Explain recursion in programming",
                  "What is machine learning?",
                  "How does the internet work?",
                  "What is the Pythagorean theorem?",
                ].map((s) => (
                  <button
                    key={s}
                    className="chip"
                    onClick={() => setInput(s)}
                    type="button"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => <ChatBubble key={msg.id} message={msg} />)
          )}
          {isLoading && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            ⚠️ {error}
          </div>
        )}

        <form className="chat-input-row" onSubmit={sendMessage}>
          <input
            ref={inputRef}
            className="form-input chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question or name a concept…"
            aria-label="Your question"
            disabled={isLoading}
            autoComplete="off"
          />
          <button
            className="btn btn-primary send-btn"
            type="submit"
            disabled={!input.trim() || isLoading}
            aria-label="Send"
          >
            {isLoading ? <span className="spinner" /> : "➤"}
          </button>
        </form>
      </div>
    </div>
  );
}
