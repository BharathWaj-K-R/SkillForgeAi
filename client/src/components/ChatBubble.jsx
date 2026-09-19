import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./ChatBubble.css";

export function ChatBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`bubble-wrapper ${isUser ? "bubble-user" : "bubble-ai"}`}>
      <div className={`bubble ${isUser ? "bubble-user-inner" : "bubble-ai-inner"}`}>
        {isUser ? (
          <p className="bubble-text">{message.content}</p>
        ) : (
          <div className="bubble-markdown">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>
        )}
        {message.provider && (
          <div className="bubble-meta">
            <span className="provider-badge">✨ {message.provider}</span>
          </div>
        )}
      </div>
      <div className="bubble-avatar" aria-hidden="true">
        {isUser ? "🧑" : "🤖"}
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className="bubble-wrapper bubble-ai">
      <div className="bubble bubble-ai-inner">
        <div className="loading-dots" aria-label="AI is thinking">
          <span />
          <span />
          <span />
        </div>
      </div>
      <div className="bubble-avatar" aria-hidden="true">🤖</div>
    </div>
  );
}
