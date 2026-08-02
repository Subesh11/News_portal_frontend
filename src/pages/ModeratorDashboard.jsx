import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import client from "../api/client";
import { asArray, str } from "../api/helpers";
import { useAuth } from "../context/AuthContext";

// Moderator-only view: intentionally a single action. A Moderator can
// approve a pending news post and nothing else - no disapprove, no delete,
// no user/profile/notification tools. Those stay behind the full Admin
// dashboard (role === "Admin").
export default function ModeratorDashboard() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  function load() {
    setLoading(true);
    setError("");
    client
      .get("NewsPost/admin/all", { params: { page: 1, pageSize: 30 } })
      .then((res) => setPosts(asArray(res.data)))
      .catch((err) => setError(`Could not load posts (${err.response?.status ?? "network error"}).`))
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function approvePost(id) {
    setMsg("");
    try {
      await client.put(`NewsPost/ApprovalByAdmin${id}`, null, { params: { approval: true } });
      setMsg("Post approved.");
      // Update in place - approved posts drop out of the pending list below.
      setPosts((prev) => prev.map((p) => (str(p, "postId") === id ? { ...p, approval: "true" } : p)));
    } catch (err) {
      setMsg(`Could not approve that post (${err.response?.status ?? "network error"}).`);
    }
  }

  if (user?.role !== "Moderator" && user?.role !== "Admin") {
    return <Navigate to="/news" replace />;
  }

  const pending = posts.filter((p) => str(p, "approval").toLowerCase() !== "true");

  return (
    <div className="manage-layout">
      <div className="manage-layout-content">
        <h2 style={{ marginBottom: ".25rem" }}>Moderator dashboard</h2>
        <p className="text-muted small" style={{ marginBottom: "1.5rem" }}>
          Review pending news posts and approve them. Moderators can only approve
          posts here - disapproving, deleting, and everything else stays with Admins.
        </p>

        {msg && <div className="alert alert-success">{msg}</div>}
        {error && <div className="alert alert-warning">{error}</div>}
        {loading && <div className="page-loading">Loading...</div>}

        {!loading && !error && (
          <div className="card" style={{ padding: ".5rem" }}>
            <table>
              <thead>
                <tr>
                  <th>Author</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {pending.map((p, i) => {
                  const postId = str(p, "postId");
                  const profileId = str(p, "profileId");
                  const profileName = str(p, "profileName", "Unknown");
                  return (
                    <tr key={postId || i}>
                      <td>
                        {profileId ? (
                          <Link to={`/profile/${profileId}`} className="d-flex align-center gap-2" style={{ textDecoration: "none", color: "inherit" }}>
                            <span className="avatar-circle" style={{ width: 26, height: 26, fontSize: ".75rem" }}>
                              {profileName[0]?.toUpperCase() || "?"}
                            </span>
                            {profileName}
                          </Link>
                        ) : profileName}
                      </td>
                      <td>{str(p, "title", "Untitled")}</td>
                      <td>{str(p, "category")}</td>
                      <td>
                        <span className="badge badge-secondary">Pending</span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <button className="btn btn-outline-success btn-sm" onClick={() => approvePost(postId)}>
                          Approve
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {pending.length === 0 && (
                  <tr><td colSpan={5} className="text-muted">No pending posts to review.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
