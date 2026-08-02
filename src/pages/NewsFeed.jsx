import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import client from "../api/client";
import { asArray, str } from "../api/helpers";
import { useAuth } from "../context/AuthContext";
import PostCard, { pickTrust } from "../components/PostCard";
import PostDetailModal from "../components/PostDetailModal";
import CommentsModal from "../components/CommentsModal";

const CATEGORIES = ["Technology", "Sports", "Politics", "Business", "Entertainment", "Health", "World", "Science"];
const RECOMMENDED = "Recommended";

export default function NewsFeed() {
  const { user, hasProfile } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "Technology";
  const page = parseInt(params.get("page") || "1", 10);
  const pageSize = 10;
  const [searchTerm, setSearchTerm] = useState("");

  function searchNews(e) {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    navigate(`/discover/posts?query=${encodeURIComponent(searchTerm)}&type=News`);
  }

  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [detailPost, setDetailPost] = useState(null);
  const [commentsPostId, setCommentsPostId] = useState(null);

  const [ads, setAds] = useState([]);

  const isRecommended = category === RECOMMENDED;

  const [allRecommended, setAllRecommended] = useState([]);
  const RECOMMENDATION_POOL_SIZE = 50;

  function loadPosts() {
    if (isRecommended) return; // handled by the dedicated effect below
    setLoading(true);
    setError("");
    client
      .get(`NewsPost/FilteredContent${encodeURIComponent(category)}`, { params: { page, pageSize } })
      .then((res) => setPosts(asArray(res.data)))
      .catch((err) => setError(`Could not load news (${err.response?.status ?? "network error"}).`))
      .finally(() => setLoading(false));
  }

  useEffect(loadPosts, [category, page, user, hasProfile]);

  // The recommendation endpoint's `topN` caps the *total* number of
  // recommendations returned - it isn't a per-page slice like `pageSize`
  // is elsewhere. Requesting `topN: pageSize` on every page change meant we
  // always got back (at most) one page's worth of results, so there was
  // never anything left over for a "Next" button. Instead, fetch a larger
  // pool once per category/user and paginate through it locally.
  useEffect(() => {
    if (!isRecommended) return;
    setLoading(true);
    setError("");
    client
      .get(`Recommendation/news/${user?.profileId}`, { params: { page: 1, pageSize: RECOMMENDATION_POOL_SIZE, topN: RECOMMENDATION_POOL_SIZE } })
      .then((res) => setAllRecommended(asArray(res.data)))
      .catch((err) => setError(`Could not load recommendations (${err.response?.status ?? "network error"}).`))
      .finally(() => setLoading(false));
  }, [isRecommended, user, hasProfile]);

  // Slice the fetched recommendation pool into pages on the client.
  useEffect(() => {
    if (!isRecommended) return;
    setPosts(allRecommended.slice((page - 1) * pageSize, page * pageSize));
  }, [allRecommended, page, isRecommended]);

  // Ads are fetched once into their own rail, independent of whichever news
  // category the main grid is currently filtered to.
  useEffect(() => {
    client
      .get("NewsPost/FilteredContentAd", { params: { page: 1, pageSize: 3 } })
      .then((res) => setAds(asArray(res.data)))
      .catch(() => {});
  }, []);

  function setCategory(cat) {
    setParams({ category: cat, page: "1" });
  }

  return (
    <div className="feed-layout">
      <div className="feed-main">
        <div className="d-flex justify-between align-center" style={{ marginBottom: "1rem" }}>
          <h2 className="mb-0">News feed</h2>
          {hasProfile && <Link to="/news/create" className="btn btn-brand btn-sm">+ New post</Link>}
        </div>

        <form onSubmit={searchNews} className="d-flex gap-2" style={{ marginBottom: "1rem" }}>
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search news posts..."
            style={{ maxWidth: 320 }}
          />
          <button className="btn btn-outline-dark btn-sm">Search</button>
        </form>

        <div className="pills">
          {hasProfile && (
            <button
              className={`pill pill-accent ${isRecommended ? "active" : ""}`}
              onClick={() => setCategory(RECOMMENDED)}
            >
              ✨ Recommended
            </button>
          )}
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`pill ${cat === category ? "active" : ""}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
          <button
            className="pill pill-accent"
            onClick={() => navigate("/matches")}
          >
             Matches
          </button>
        </div>

        {loading && <div className="page-loading">Loading...</div>}
        {error && <div className="alert alert-warning">{error}</div>}
        {!loading && !error && posts.length === 0 && (
          <div className="alert alert-light">
            {isRecommended ? "No recommendations right now." : <>No posts found in <strong>{category}</strong> yet. Be the first to post!</>}
          </div>
        )}

        {!loading && !error && posts.length > 0 && (
          <>
            <div className="grid-dynamic">
              {posts.map((post, i) => {
                const postId = str(post, "postId");
                const trust = pickTrust(post);

                return (
                  <PostCard
                    key={postId || i}
                    post={post}
                    index={i}
                    onOpenDetail={setDetailPost}
                    onOpenComments={() => postId && setCommentsPostId(postId)}
                    badge={trust >= 0 && (
                      <span
                        className={`badge ${trust >= 70 ? "badge-success" : trust >= 40 ? "badge-warning" : "badge-danger"}`}
                        style={{ position: "absolute", top: "1.1rem", right: "1.1rem" }}
                      >
                        Trust {trust}%
                      </span>
                    )}
                  />
                );
              })}
            </div>

            <div className="d-flex gap-2" style={{ marginTop: "1.5rem" }}>
              {page > 1 && (
                <button className="btn btn-outline-dark btn-sm" onClick={() => setParams({ category, page: String(page - 1) })}>
                  Previous
                </button>
              )}
              <span className="btn btn-sm page-chip">{page}</span>
              {(isRecommended ? page * pageSize < allRecommended.length : posts.length === pageSize) && (
                <button className="btn btn-outline-dark btn-sm" onClick={() => setParams({ category, page: String(page + 1) })}>
                  Next
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* Ads get their own right-hand section, entirely separate from the
          post grid, so they never mix in with content. */}
      <aside className="feed-aside">
        <h6 className="feed-aside-heading">Sponsored</h6>
        {hasProfile && (
          <Link to="/news/create-ad" className="btn btn-outline-warning btn-sm feed-aside-create-ad">+ Create ad</Link>
        )}
        {ads.length === 0 && <p className="text-muted small">No ads right now.</p>}
        {ads.map((ad, i) => {
          const desc = str(ad, "description");
          const shortDesc = desc.length > 50 ? desc.slice(0, 50) + "…" : desc;
          return (
            <div className="card ad-card" key={i}>
              <span className="badge badge-ad">Ad</span>
              <h6 className="card-title" style={{ marginTop: ".3rem" }}>{str(ad, "title", "Untitled")}</h6>
              <p className="text-muted small mb-0">{shortDesc}</p>
            </div>
          );
        })}
      </aside>

      {detailPost && <PostDetailModal post={detailPost} onClose={() => setDetailPost(null)} />}
      {commentsPostId && <CommentsModal postId={commentsPostId} postType="News" onClose={() => setCommentsPostId(null)} />}
    </div>
  );
}
