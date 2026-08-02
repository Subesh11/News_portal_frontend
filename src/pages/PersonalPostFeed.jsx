import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import client from "../api/client";
import { asArray, pick, str } from "../api/helpers";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/PostCard";
import PostDetailModal from "../components/PostDetailModal";
import CommentsModal from "../components/CommentsModal";

// PersonalPost is the only post type with a LikedBy list (NewsPost has none),
// so likes only ever show up on this feed. LikedBy comes back as a raw
// array of profile-id guids (or nulls), not a count.
function likedByIds(post) {
  return (pick(post, "likedBy") || []).filter(Boolean);
}

export default function PersonalPostFeed() {
  const { user, hasProfile } = useAuth();
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [detailPost, setDetailPost] = useState(null);
  const [commentsPostId, setCommentsPostId] = useState(null);

  // postId -> array of profileIds who liked it. Seeded from each post's
  // LikedBy field, then updated locally after a like/unlike round-trip so
  // the heart + count react immediately without re-fetching the feed.
  const [likes, setLikes] = useState({});
  useEffect(() => {
    setLikes((prev) => {
      const next = { ...prev };
      for (const post of posts) {
        const id = str(post, "postId");
        if (id && !(id in next)) next[id] = likedByIds(post);
      }
      return next;
    });
  }, [posts]);

  async function toggleLike(postId) {
    if (!hasProfile) return;
    try {
      const res = await client.post(`PersonalPost/${postId}/like`, null, { params: { likedByUserId: user.profileId } });
      const nowLiked = pick(res.data, "likes");
      setLikes((prev) => {
        const current = prev[postId] || [];
        const already = current.includes(user.profileId);
        let updated;
        if (nowLiked === false || (nowLiked === undefined && already)) {
          updated = current.filter((id) => id !== user.profileId);
        } else {
          updated = already ? current : [...current, user.profileId];
        }
        return { ...prev, [postId]: updated };
      });
    } catch {
      // silently ignore - like is a low-stakes action
    }
  }

  function searchPersonalPosts(e) {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    navigate(`/discover/posts?query=${encodeURIComponent(searchTerm)}&type=Personal`);
  }

  useEffect(() => {
    client.get("PersonalPost/all", { params: { page: 1, pageSize: 100 } })
      .then((res) => setPosts(asArray(res.data)))
      .catch((err) => setError(`Could not load posts (${err.response?.status ?? "network error"}).`))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="d-flex justify-between align-center" style={{ marginBottom: "1.5rem" }}>
        <h2 className="mb-0">Personal posts</h2>
        {hasProfile && <Link to="/personal-posts/create" className="btn btn-brand btn-sm">+ Share</Link>}
      </div>

      <form onSubmit={searchPersonalPosts} className="d-flex gap-2" style={{ marginBottom: "1rem" }}>
        <input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search personal posts..."
          style={{ maxWidth: 320 }}
        />
        <button className="btn btn-outline-dark btn-sm">Search</button>
      </form>

      {loading && <div className="page-loading">Loading...</div>}
      {error && <div className="alert alert-warning">{error}</div>}
      {!loading && !error && posts.length === 0 && (
        <div className="alert alert-light">No personal posts yet. Share something!</div>
      )}

      <div className="grid-dynamic">
        {posts.map((post, i) => {
          const postId = str(post, "postId");
          const likedList = likes[postId] ?? likedByIds(post);
          return (
            <PostCard
              key={postId || i}
              post={post}
              index={i}
              onOpenDetail={setDetailPost}
              onOpenComments={() => postId && setCommentsPostId(postId)}
              onLike={hasProfile && postId ? () => toggleLike(postId) : undefined}
              liked={likedList.includes(user?.profileId)}
              likeCount={likedList.length}
            />
          );
        })}
      </div>

      {detailPost && <PostDetailModal post={detailPost} onClose={() => setDetailPost(null)} />}
      {commentsPostId && <CommentsModal postId={commentsPostId} postType="Personal" onClose={() => setCommentsPostId(null)} />}
    </div>
  );
}
