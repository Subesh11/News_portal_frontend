import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import client from "../api/client";
import { asArray, str } from "../api/helpers";
import { useAuth } from "../context/AuthContext";

export default function NewsComments() {
  const { postId } = useParams();
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    client.get(`NewsPost/GetMessage${postId}`)
      .then((res) => setComments(asArray(res.data)))
      .catch((err) => setError(`Could not load comments (${err.response?.status ?? "network error"}).`))
      .finally(() => setLoading(false));
  }

  useEffect(load, [postId]);

  async function sendComment(e) {
    e.preventDefault();
    if (!message.trim()) return;
    await client.post(`NewsPost/SendMessage${postId}`, { message, sender: user?.name || "Anonymous" });
    setMessage("");
    load();
  }

  return (
    <div>
      <Link to="/news/manage" className="small">&larr; Back to manage</Link>
      <div className="card" style={{ marginTop: "1rem" }}>
        <h4>Comments on post</h4>
        <form onSubmit={sendComment} className="d-flex gap-2" style={{ marginBottom: "1.5rem" }}>
          <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Add a comment..." required />
          <button className="btn btn-brand">Post</button>
        </form>

        {loading && <div className="page-loading">Loading...</div>}
        {error && <div className="alert alert-warning">{error}</div>}
        {!loading && !error && comments.length === 0 && <p className="text-muted">No comments yet.</p>}
        {!loading && !error && comments.map((c, i) => (
          <div className="comment-bubble" key={i}>
            <strong>{str(c, "sender", "Someone")}</strong> <span className="text-muted small">{str(c, "sendTime")}</span>
            <p className="mb-0">{str(c, "message")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
