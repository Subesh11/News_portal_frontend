import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import client from "../api/client";
import { asArray, str } from "../api/helpers";
import PostCard from "../components/PostCard";
import PostDetailModal from "../components/PostDetailModal";
import CommentsModal from "../components/CommentsModal";

const TYPES = [
  { value: "All", label: "All posts" },
  { value: "News", label: "News posts" },
  { value: "Personal", label: "Personal posts" },
];

export default function SearchPosts() {
  const [params, setParams] = useSearchParams();
  const query = params.get("query") || "";
  const type = params.get("type") || "All";
  const [input, setInput] = useState(query);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [detailPost, setDetailPost] = useState(null);
  const [commentsTarget, setCommentsTarget] = useState(null); // {postId, postType}

  useEffect(() => {
    if (!query) return;
    setLoading(true);
    setError("");
    client
      .get("PostSearch/search", { params: { query, topN: 10, postType: type } })
      .then((res) => setItems(asArray(res.data)))
      .catch((err) => setError(`Search failed (${err.response?.status ?? "network error"}).`))
      .finally(() => setLoading(false));
  }, [query, type]);

  function runSearch(e) {
    e.preventDefault();
    setParams({ query: input, type });
  }

  function setType(nextType) {
    setParams({ query, type: nextType });
  }

  return (
    <div>
      <Link to="/news" className="small">&larr; Back to news</Link>
      <h2 style={{ margin: "1rem 0" }}>Search posts</h2>

      <form onSubmit={runSearch} className="d-flex gap-2" style={{ marginBottom: "1rem" }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Keyword..." required />
        <button className="btn btn-brand">Search</button>
      </form>

      <div className="pills pills-sm" style={{ marginBottom: "1.5rem" }}>
        {TYPES.map((t) => (
          <button
            key={t.value}
            className={`pill ${t.value === type ? "active" : ""}`}
            onClick={() => setType(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {query && <p className="text-muted">Results for "{query}"</p>}

      {loading && <div className="page-loading">Loading...</div>}
      {error && <div className="alert alert-warning">{error}</div>}
      {!loading && !error && query && items.length === 0 && (
        <div className="alert alert-light">No matching posts.</div>
      )}

      <div className="grid-dynamic">
        {!loading && !error && items.map((p, i) => {
          const postType = str(p, "postType", "News");
          const postId = str(p, "postId");
          return (
            <PostCard
              key={postId || i}
              post={p}
              index={i}
              onOpenDetail={setDetailPost}
              onOpenComments={() => postId && setCommentsTarget({ postId, postType })}
              badge={
                <span className="badge badge-secondary" style={{ position: "absolute", top: "1.1rem", right: "1.1rem" }}>
                  {postType === "Personal" ? "Personal" : "News"}
                </span>
              }
            />
          );
        })}
      </div>

      {detailPost && <PostDetailModal post={detailPost} onClose={() => setDetailPost(null)} />}
      {commentsTarget && (
        <CommentsModal
          postId={commentsTarget.postId}
          postType={commentsTarget.postType}
          onClose={() => setCommentsTarget(null)}
        />
      )}
    </div>
  );
}
