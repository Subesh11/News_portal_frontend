import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { rootClient } from "../api/client";
import { asArray, pick, str } from "../api/helpers";
import { useAuth } from "../context/AuthContext";
import { useConversationThread } from "../hooks/useConversationThread";

const CONN_LABEL = { connecting: "Connecting...", live: "Live", offline: "Offline" };
const CONN_BADGE = { connecting: "badge-secondary", live: "badge-success", offline: "badge-danger" };

// Best-effort participant count: the list endpoint may return the member
// list under any of these names depending on how the conversation was
// loaded. If none are present we can't tell group from direct, so we treat
// it as direct (2 people) by default.
function participantCount(c) {
  const arr = pick(c, "participants", "participantIds", "userIds", "users", "members");
  if (Array.isArray(arr)) return arr.length;
  const n = pick(c, "participantCount", "memberCount");
  if (n !== undefined && n !== null) {
    const parsed = parseInt(n, 10);
    if (!isNaN(parsed)) return parsed;
  }
  return 2;
}

export default function ConversationsIndex() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState(null);

  function load() {
    rootClient.get("GetConversation", { params: { id: user.userId } })
      .then((res) => setItems(asArray(res.data)))
      .catch((err) => setError(`Could not load conversations (${err.response?.status ?? "network error"}).`));
  }
  useEffect(load, [user]);

  async function del(id) {
    if (!confirm("Delete this conversation?")) return;
    await rootClient.delete(`DelCOnv${id}`);
    if (activeId === id) setActiveId(null);
    load();
  }

  const direct = items.filter((c) => participantCount(c) <= 2);
  const groups = items.filter((c) => participantCount(c) > 2);

  return (
    <div>
      <div className="d-flex justify-between align-center" style={{ marginBottom: "1.5rem" }}>
        <h2 className="mb-0">Conversations</h2>
        <Link to="/conversations/create" className="btn btn-brand">+ New conversation</Link>
      </div>
      {error && <div className="alert alert-warning">{error}</div>}
      {!error && items.length === 0 && <div className="alert alert-light">No conversations yet.</div>}

      {!error && items.length > 0 && (
        <div className="messenger-layout">
          <ConvoList
            heading="Direct"
            items={direct}
            activeId={activeId}
            onSelect={setActiveId}
            onDelete={del}
          />

          <div className="card messenger-thread">
            {activeId ? (
              <Thread key={activeId} id={activeId} />
            ) : (
              <div className="messenger-empty">Pick a conversation to see and send messages.</div>
            )}
          </div>

          <ConvoList
            heading="Groups"
            items={groups}
            activeId={activeId}
            onSelect={setActiveId}
            onDelete={del}
          />
        </div>
      )}
    </div>
  );
}

function ConvoList({ heading, items, activeId, onSelect, onDelete }) {
  return (
    <div className="messenger-col">
      <h6 className="messenger-col-heading">{heading}</h6>
      {items.length === 0 && <p className="text-muted small">None yet.</p>}
      {items.map((c, i) => {
        const id = str(c, "id");
        return (
          <div
            className={`card messenger-convo-item ${id === activeId ? "active" : ""}`}
            key={id || i}
            onClick={() => id && onSelect(id)}
          >
            <span className="messenger-convo-title">{str(c, "title") || "Untitled"}</span>
            <button
              className="messenger-convo-delete"
              onClick={(e) => { e.stopPropagation(); onDelete(id); }}
              aria-label="Delete conversation"
            >
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
}

// The active thread: message history + live updates + send box, embedded
// directly in the hub so picking a conversation on either side doesn't
// navigate away from the list.
function Thread({ id }) {
  const { messages, text, setText, send, error, connState, retryConnection, bottomRef } = useConversationThread(id);

  return (
    <>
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

      <div className="messenger-thread-body">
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
    </>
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
