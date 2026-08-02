import { useEffect, useState } from "react";
import client from "../api/client";
import { asArray, str } from "../api/helpers";
import { useAuth } from "../context/AuthContext";

// Facebook-style floating comment window, anchored bottom-right, so
// commenting never navigates the person away from whichever feed they're
// looking at. News posts and personal posts use different comment
// endpoints/field names under the hood, so postType picks the right one.
export default function CommentsModal({ postId, postType = "News", onClose }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const isPersonal = postType === "Personal";

  function load() {
    setLoading(true);
    const req = isPersonal
      ? client.get(`PersonalPost/${postId}/comments`)
      : client.get(`NewsPost/GetMessage${postId}`);
    req
      .then((res) => setComments(asArray(res.data)))
      .catch((err) => setError(`Could not load comments (${err.response?.status ?? "network error"}).`))
      .finally(() => setLoading(false));
  }

  useEffect(load, [postId, postType]);

  async function sendComment(e) {
    e.preventDefault();
    if (!text.trim()) return;
    if (isPersonal) {
      await client.post("PersonalPost/comment", { personalPostId: postId, content: text, user: user?.name || "Anonymous" });
    } else {
      await client.post(`NewsPost/SendMessage${postId}`, { message: text, sender: user?.name || "Anonymous" });
    }
    setText("");
    load();
  }

  return (
    <>
      <div className="comments-float-backdrop" onClick={onClose} />
      <div className="comments-float">
        <div className="comments-float-header">
          <span>Comments</span>
          <button onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="comments-float-body">
          {loading && <p className="text-muted small mb-0">Loading...</p>}
          {error && <p className="text-muted small mb-0">{error}</p>}
          {!loading && !error && comments.length === 0 && <p className="text-muted small mb-0">No comments yet.</p>}
          {!loading && !error && comments.map((c, i) => (
            <div className="comment-bubble" key={i}>
              <strong>{str(c, isPersonal ? "user" : "sender", "Someone")}</strong>{" "}
              {!isPersonal && <span className="text-muted small">{str(c, "sendTime")}</span>}
              <p className="mb-0">{str(c, isPersonal ? "content" : "message")}</p>
            </div>
          ))}
        </div>
        <form onSubmit={sendComment} className="comments-float-form">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a comment..." required />
          <button className="btn btn-brand btn-sm">Post</button>
        </form>
      </div>
    </>
  );
}
