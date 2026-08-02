import { Link } from "react-router-dom";
import { str, imgSrc } from "../api/helpers";
import { pickTrust } from "./PostCard";

// Full-detail view: everything the card front hides (category, location,
// post ID, trust score) shows up here once the person clicks in. Shared by
// every place a post card appears (news feed, personal feed, search).
export default function PostDetailModal({ post, onClose }) {
  const title = str(post, "title", "Untitled");
  const description = str(post, "description");
  const profileName = str(post, "profileName");
  const profileId = str(post, "profileId");
  const avatar = str(post, "avatar");
  const image = str(post, "postImage");
  const category = str(post, "category");
  const location = str(post, "locationString") || str(post, "specificLocation");
  const postId = str(post, "postId");
  const trust = pickTrust(post);
  const evaluation = str(post, "messageEvaluation");
  const privacy = str(post, "privacy");
  const viewCount = str(post, "viewedCount", null) ?? str(post, "viewesCount", null) ?? str(post, "viewCount", null);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        {image && <img className="modal-detail-image" src={imgSrc(image)} alt="" />}

        {profileName && (
          profileId ? (
            <Link
              to={`/profile/${profileId}`}
              className="post-card-author post-card-author-link"
              style={{ marginBottom: ".6rem" }}
              onClick={onClose}
            >
              <div className="avatar-circle" style={{ overflow: "hidden", background: "var(--np-tint)", color: "var(--np-ink)" }}>
                {avatar
                  ? <img src={imgSrc(avatar)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : (profileName[0]?.toUpperCase() || "?")}
              </div>
              <span style={{ fontWeight: 600, color: "var(--np-ink)" }}>{profileName}</span>
            </Link>
          ) : (
            <div className="post-card-author" style={{ marginBottom: ".6rem" }}>
              <div className="avatar-circle" style={{ overflow: "hidden", background: "var(--np-tint)", color: "var(--np-ink)" }}>
                {avatar
                  ? <img src={imgSrc(avatar)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : (profileName[0]?.toUpperCase() || "?")}
              </div>
              <span style={{ fontWeight: 600, color: "var(--np-ink)" }}>{profileName}</span>
            </div>
          )
        )}

        <h3 style={{ marginTop: 0 }}>{title}</h3>

        <div className="modal-detail-meta">
          {category && <span className="badge badge-category">{category}</span>}
          {privacy && <span className="badge badge-secondary">{privacy}</span>}
          {location && <span className="badge badge-secondary">📍 {location}</span>}
          {trust >= 0 && (
            <span className={`badge ${trust >= 70 ? "badge-success" : trust >= 40 ? "badge-warning" : "badge-danger"}`}>
              Trust {trust}%
            </span>
          )}
          {evaluation && <span className="badge badge-secondary">⭐ Evaluation: {evaluation}</span>}
          {viewCount !== null && <span className="badge badge-secondary">👁 {viewCount} views</span>}
        </div>

        <p style={{ whiteSpace: "pre-wrap" }}>{description}</p>

        {postId && <p className="text-muted small">Post ID: {postId}</p>}
      </div>
    </div>
  );
}
