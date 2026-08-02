import { useState } from "react";
import { useNavigate, useSearchParams, Navigate } from "react-router-dom";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";
import ManageSideNav from "../components/ManageSideNav";

export default function NewsManage() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [postId, setPostId] = useState(params.get("postId") || "");
  const [inputId, setInputId] = useState(postId);
  const [rating, setRating] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  function load(e) {
    e.preventDefault();
    setPostId(inputId);
  }

  async function approve(approval) {
    await client.put(`NewsPost/ApprovalByAdmin${postId}`, null, { params: { approval } });
    setMessage(`Post approval set to ${approval}.`);
  }

  async function setTrust(e) {
    e.preventDefault();
    await client.put(`NewsPost/TrustStrtus${postId}`, null, { params: { rating } });
    setMessage(`Trust rating set to ${rating}.`);
  }

  async function del() {
    if (!confirm("Delete this post?")) return;
    await client.delete(`NewsPost/Delete${postId}`);
    navigate("/news");
  }

  if (user?.role !== "Admin") {
    return <Navigate to="/news" replace />;
  }

  return (
    <div className="manage-layout">
      <ManageSideNav />
      <div className="manage-layout-content">
        <div className="card" style={{ maxWidth: 700, margin: "0 auto" }}>
          <h2>Manage a news post</h2>
          <p className="text-muted">
            Use this page if you already know a Post ID (e.g. from the
            database) and want to moderate it directly - or find the post
            from the Admin dashboard's All content tab.
          </p>
          <form onSubmit={load} className="d-flex gap-2" style={{ marginBottom: "1.5rem" }}>
            <input value={inputId} onChange={(e) => setInputId(e.target.value)} placeholder="Post ID (GUID)" required />
            <button className="btn btn-outline-dark">Load</button>
          </form>

          {message && <div className="alert alert-success">{message}</div>}

          {postId && (
            <>
              <hr />
              <div className="d-flex gap-2 mb-0" style={{ marginBottom: "1rem" }}>
                <button className="btn btn-outline-dark btn-sm" onClick={() => navigate(`/news/comments/${postId}`)}>
                  View comments
                </button>
              </div>

              <form onSubmit={setTrust} className="d-flex gap-2" style={{ marginBottom: ".5rem" }}>
                <input type="number" min="0" max="100" value={rating} onChange={(e) => setRating(e.target.value)} placeholder="0-100" style={{ width: 120 }} />
                <button className="btn btn-outline-dark btn-sm">Set trust rating</button>
              </form>

              <div className="d-flex gap-2">
                <button className="btn btn-outline-success btn-sm" onClick={() => approve(true)}>Approve</button>
                <button className="btn btn-outline-warning btn-sm" onClick={() => approve(false)}>Disapprove</button>
                <button className="btn btn-outline-danger btn-sm" onClick={del}>Delete</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
