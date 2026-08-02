import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { str, imgSrc } from "../api/helpers";

// Same masonry stagger used everywhere a post grid appears: cards have no
// fixed height, so a deterministic-but-varied top padding (cycling by
// index) reveals more or less of the background image per card. Without
// this, short/similar-length posts all end up the same height and the
// masonry columns look like a plain grid instead of a staggered feed.
const MASONRY_PAD = [0, 70, 140, 40, 200, 100, 170, 20];

export function pickTrust(post) {
  const v = str(post, "trustPercent", "-1");
  const n = parseInt(v, 10);
  return isNaN(n) ? -1 : n;
}

export function masonryStyle(post, i) {
  const img = str(post, "postImage");
  const extra = MASONRY_PAD[i % MASONRY_PAD.length];
  const style = { paddingTop: `calc(1.1rem + ${extra}px)` };
  if (img) style.backgroundImage = `url(${imgSrc(img)})`;
  return style;
}

// A single post card: post image as background, author row (when the post
// carries avatar/profileName), title + short blurb, and a views/comment
// action bar. Category, location, and post ID are deliberately left off the
// front - they show up in PostDetailModal once someone taps in. Used by the
// news feed, personal feed, and search results so every place a post shows
// up looks and behaves the same way.
export default function PostCard({
  post,
  index,
  onOpenDetail,
  onOpenComments,
  extraActions,
  badge,
  // Liking only exists for personal posts (NewsPost has no LikedBy field),
  // so these are only ever passed in from PersonalPostFeed - leaving them
  // undefined on the news feed hides the like button entirely.
  onLike,
  liked,
  likeCount,
}) {
  const title = str(post, "title", "Untitled");
  const description = str(post, "description");
  const profileName = str(post, "profileName");
  const profileId = str(post, "profileId");
  const avatar = str(post, "avatar");
  const evaluation = str(post, "messageEvaluation");
  const short = description.length > 140 ? description.slice(0, 140) + "…" : description;
  // News posts return this as ViewedCount, personal posts as ViewesCount
  // (typo in the API DTO) - check every variant so the count actually shows.
  const viewCount = str(post, "viewedCount", null) ?? str(post, "viewesCount", null) ?? str(post, "viewCount", "0");

  return (
    <div className="card post-card" style={masonryStyle(post, index)}>
      {badge}

      <div className="post-card-clickable" onClick={() => onOpenDetail(post)}>
        {profileName && (
          <div className="post-card-author">
            {profileId ? (
              <Link
                to={`/profile/${profileId}`}
                className="post-card-author-link"
                onClick={(e) => e.stopPropagation()}
                title={`View ${profileName}'s profile`}
              >
                <div className="avatar-circle" style={{ overflow: "hidden" }}>
                  {avatar
                    ? <img src={imgSrc(avatar)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    : (profileName[0]?.toUpperCase() || "?")}
                </div>
                <span className="post-card-author-name">{profileName}</span>
              </Link>
            ) : (
              <>
                <div className="avatar-circle" style={{ overflow: "hidden" }}>
                  {avatar
                    ? <img src={imgSrc(avatar)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    : (profileName[0]?.toUpperCase() || "?")}
                </div>
                <span className="post-card-author-name">{profileName}</span>
              </>
            )}
            {evaluation && <span className="eval-badge">⭐ {evaluation}</span>}
          </div>
        )}
        <h5 className="card-title">{title}</h5>
        <p className="text-muted">{short}</p>
      </div>

      <div className="post-card-actions">
        <span className="post-card-action">
          👁 {viewCount}
        </span>
        <button className="post-card-action" onClick={onOpenComments}>
          💬
        </button>
        {onLike && (
          <button
            className="post-card-action"
            onClick={(e) => { e.stopPropagation(); onLike(); }}
            style={liked ? { color: "var(--np-accent)" } : undefined}
          >
            {liked ? "❤️" : "🤍"} {likeCount ?? 0}
          </button>
        )}
      </div>

      {extraActions}
    </div>
  );
}
