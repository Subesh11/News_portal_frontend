import { useEffect, useState } from "react";
import client from "../api/client";
import { asArray, str } from "../api/helpers";
import { useAuth } from "../context/AuthContext";

export default function Notifications() {
  const { user, hasProfile } = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  function load() {
    if (!hasProfile) return;
    client.get(`Notifications/${user.profileId}`)
      .then((res) => setItems(asArray(res.data)))
      .catch((err) => setError(`Could not load notifications (${err.response?.status ?? "network error"}).`));
  }
  useEffect(load, [hasProfile, user]);

  async function markRead(id) {
    await client.post(`Notifications/mark-read/${id}`);
    load();
  }

  if (!hasProfile) return <div className="alert alert-warning">Create a profile first to receive notifications.</div>;

  return (
    <div>
      <h2 style={{ marginBottom: "1.5rem" }}>Notifications</h2>
      {error && <div className="alert alert-warning">{error}</div>}
      {!error && items.length === 0 && <div className="alert alert-light">You're all caught up.</div>}
      {items.map((n, i) => {
        const isRead = str(n, "isRead") === "true";
        return (
          <div className="comment-bubble d-flex justify-between align-center" key={i} style={{ opacity: isRead ? 0.5 : 1 }}>
            <div>
              <span className="badge badge-secondary" style={{ marginRight: 8 }}>{str(n, "type")}</span>
              {str(n, "message")}
              <div className="text-muted small">{str(n, "createdAt")}</div>
            </div>
            {!isRead && <button className="btn btn-outline-dark btn-sm" onClick={() => markRead(str(n, "id"))}>Mark read</button>}
          </div>
        );
      })}
    </div>
  );
}
