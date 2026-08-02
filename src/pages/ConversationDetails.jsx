import { Link, useParams } from "react-router-dom";
import { str } from "../api/helpers";
import { useConversationThread } from "../hooks/useConversationThread";

const CONN_LABEL = { connecting: "Connecting...", live: "Live", offline: "Offline" };
const CONN_BADGE = { connecting: "badge-secondary", live: "badge-success", offline: "badge-danger" };

export default function ConversationDetails() {
  const { id } = useParams();
  const { messages, text, setText, send, error, connState, retryConnection, bottomRef } = useConversationThread(id);

  return (
    <div>
      <Link to="/conversations" className="small">&larr; Back to conversations</Link>
      <div className="card" style={{ margin: "1rem 0" }}>
        <div className="d-flex justify-between align-center" style={{ marginBottom: "0.5rem" }}>
          <h4 className="mb-0">Conversation</h4>
          <div className="d-flex gap-2 align-center">
            <span className={`badge ${CONN_BADGE[connState]}`}>{CONN_LABEL[connState]}</span>
            {connState === "offline" && (
              <button className="btn btn-outline-dark btn-sm" onClick={retryConnection}>Retry</button>
            )}
          </div>
        </div>

        {error && <div className="alert alert-warning">{error}</div>}

        <div style={{ maxHeight: 420, overflowY: "auto", marginBottom: "1rem" }}>
          {messages.length === 0 && <p className="text-muted">No messages yet - say hello.</p>}
          {messages.map((m, i) => (
            <div className="comment-bubble" key={str(m, "id") || i} style={{ opacity: m.pending ? 0.6 : 1 }}>
              <strong>{str(m, "senderName")}</strong>{" "}
              <span className="text-muted small">{m.pending ? "Sending..." : formatTime(str(m, "sentAt"))}</span>
              <p className="mb-0">{str(m, "content") || str(m, "message")}</p>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={send} className="d-flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." required />
          <button className="btn btn-brand">Send</button>
        </form>
      </div>
    </div>
  );
}

function formatTime(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}
