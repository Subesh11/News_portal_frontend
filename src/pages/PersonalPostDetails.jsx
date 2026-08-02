import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import client from "../api/client";
import { asArray, pick, str } from "../api/helpers";
import { useAuth } from "../context/AuthContext";

export default function PersonalPostDetails() {
  const { id } = useParams();
  const { user, hasProfile } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [level, setLevel] = useState("0");
  const [error, setError] = useState("");

  // "Liked by" - PersonalPost only (NewsPost has no LikedBy field). The API
  // gives back raw profile-id guids, so each id is resolved to a name
  // separately via Profile/GetProfileThroughId.
  const [likedByIds, setLikedByIds] = useState([]);
  const [likedByNames, setLikedByNames] = useState({});
  const [showLikedBy, setShowLikedBy] = useState(false);

  function load() {
    client.get(`PersonalPost/${id}`).then((res) => {
      setPost(res.data);
      setLikedByIds((pick(res.data, "likedBy") || []).filter(Boolean));
    }).catch(() => setError("Could not load post."));
    client.get(`PersonalPost/${id}/comments`).then((res) => setComments(asArray(res.data))).catch(() => {});
  }

  useEffect(load, [id]);

  // Resolve liked-by names lazily, only for ids not already resolved -
  // avoids re-fetching everyone every time the like count changes.
  useEffect(() => {
    const missing = likedByIds.filter((pid) => !(pid in likedByNames));
    if (missing.length === 0) return;
    missing.forEach((pid) => {
      client.get(`Profile/GetProfileThroughId/${pid}`)
        .then((res) => setLikedByNames((prev) => ({ ...prev, [pid]: str(res.data, "name", "Someone") })))
        .catch(() => setLikedByNames((prev) => ({ ...prev, [pid]: "Someone" })));
    });
  }, [likedByIds]);

  async function toggleLike() {
    if (!hasProfile) return;
    try {
      const res = await client.post(`PersonalPost/${id}/like`, null, { params: { likedByUserId: user.profileId } });
      const nowLiked = pick(res.data, "likes");
      setLikedByIds((prev) => {
        const already = prev.includes(user.profileId);
        if (nowLiked === false || (nowLiked === undefined && already)) {
          return prev.filter((pid) => pid !== user.profileId);
        }
        return already ? prev : [...prev, user.profileId];
      });
    } catch {
      // like is low-stakes, fail quietly
    }
  }

  async function comment(e) {
    e.preventDefault();
    if (!content.trim()) return;
    await client.post("PersonalPost/comment", { personalPostId: id, content, user: user?.name || "Anonymous" });
    setContent("");
    load();
  }

  async function setPrivacy(e) {
    e.preventDefault();
    await client.put(`PersonalPost/${id}/privacy/${level}`);
    load();
  }

  async function del() {
    if (!confirm("Delete this post?")) return;
    await client.delete(`PersonalPost/${id}`);
    navigate("/personal-posts");
  }

  if (error) return <div className="alert alert-warning">{error}</div>;
  if (!post) return <div className="page-loading">Loading...</div>;

  const viewCount = str(post, "viewedCount", null) ?? str(post, "viewesCount", null);
  const isLiked = likedByIds.includes(user?.profileId);

  return (
    <div>
      <Link to="/personal-posts" className="small">&larr; Back to personal posts</Link>
      <div className="card" style={{ margin: "1rem 0" }}>
        {str(post, "privacy") && <span className="badge badge-secondary">{str(post, "privacy")}</span>}
        <h2>{str(post, "title", "Untitled")}</h2>
        <p className="text-muted small">
          {str(post, "specificLocation") && <span>📍 {str(post, "specificLocation")}</span>}
          {str(post, "dateOfExperience") && <span> · {str(post, "dateOfExperience")}</span>}
          {viewCount !== null && <span> · 👁 {viewCount} views</span>}
        </p>
        <p style={{ whiteSpace: "pre-wrap" }}>{str(post, "description")}</p>

        <div className="d-flex gap-2 align-center flex-wrap" style={{ marginTop: "1rem" }}>
          <button
            className="btn btn-outline-dark btn-sm"
            onClick={toggleLike}
            disabled={!hasProfile}
            style={isLiked ? { color: "var(--np-accent)", borderColor: "var(--np-accent)" } : undefined}
          >
            {isLiked ? "❤️ Liked" : "🤍 Like"} · {likedByIds.length}
          </button>
          {likedByIds.length > 0 && (
            <button className="btn btn-outline-dark btn-sm" onClick={() => setShowLikedBy((s) => !s)}>
              {showLikedBy ? "Hide" : "Show"} liked by
            </button>
          )}
          <form onSubmit={setPrivacy} className="d-flex gap-2">
            <select value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="0">Public</option>
              <option value="1">Friends</option>
              <option value="2">Private</option>
            </select>
            <button className="btn btn-outline-dark btn-sm">Update privacy</button>
          </form>
          <button className="btn btn-outline-danger btn-sm" onClick={del}>Delete</button>
        </div>

        {showLikedBy && likedByIds.length > 0 && (
          <div className="d-flex gap-2 flex-wrap" style={{ marginTop: ".75rem" }}>
            {likedByIds.map((pid) => (
              <Link key={pid} to={`/profile/${pid}`} className="badge badge-secondary" style={{ textDecoration: "none" }}>
                {likedByNames[pid] || "…"}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h5>Comments</h5>
        <form onSubmit={comment} className="d-flex gap-2" style={{ marginBottom: "1.5rem" }}>
          <input value={content} onChange={(e) => setContent(e.target.value)} placeholder="Add a comment..." required />
          <button className="btn btn-brand">Post</button>
        </form>
        {comments.length === 0 && <p className="text-muted">No comments yet.</p>}
        {comments.map((c, i) => (
          <div className="comment-bubble" key={i}>
            <strong>{str(c, "user", "Someone")}</strong>
            <p className="mb-0">{str(c, "content")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
