import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import client from "../api/client";
import { asArray, str } from "../api/helpers";
import { useAuth } from "../context/AuthContext";
import ManageSideNav from "../components/ManageSideNav";

const TABS = ["All content", "User management", "Profiles", "Notifications", "Rewards"];

// Single hub for everything an Admin needs day-to-day. Most of the actual
// moderation logic already lives on dedicated pages (News feed's inline
// approve/disapprove, /news/manage, /users) - this page links out to those
// for anything post-specific, and hosts the pieces that didn't have a home
// yet: a live, inline user table with ban/role controls, the system-wide
// announcement tool, and a quick reward-count bump for any profile.
export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState(TABS[0]);

  if (user?.role !== "Admin") {
    return <Navigate to="/news" replace />;
  }

  return (
    <div className="manage-layout">
      <ManageSideNav />
      <div className="manage-layout-content">
        <h2 style={{ marginBottom: "1rem" }}>Admin dashboard</h2>
        <div className="pills" style={{ marginBottom: "1.5rem" }}>
          {TABS.map((t) => (
            <button key={t} className={`pill ${t === tab ? "active" : ""}`} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>

        {tab === "All content" && <AllContentTab />}
        {tab === "User management" && <UserManagementTab />}
        {tab === "Profiles" && <ProfilesTab />}
        {tab === "Notifications" && <NotificationsTab />}
        {tab === "Rewards" && <RewardsTab />}
      </div>
    </div>
  );
}

function AllContentTab() {
  const [kind, setKind] = useState("News posts");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const isNews = kind === "News posts";

  function load() {
    setLoading(true);
    setError("");
    const req = isNews
      ? client.get("NewsPost/admin/all", { params: { page: 1, pageSize: 30 } })
      : client.get("PersonalPost/all", { params: { page: 1, pageSize: 30 } });
    req
      .then((res) => setPosts(asArray(res.data)))
      .catch((err) => setError(`Could not load ${kind.toLowerCase()} (${err.response?.status ?? "network error"}).`))
      .finally(() => setLoading(false));
  }
  useEffect(load, [kind]);

  async function approvePost(id, approval) {
    setMsg("");
    try {
      await client.put(`NewsPost/ApprovalByAdmin${id}`, null, { params: { approval } });
      setMsg(`Post ${approval ? "approved" : "disapproved"}.`);
      load();
    } catch (err) {
      setMsg(`Could not update that post (${err.response?.status ?? "network error"}).`);
    }
  }

  async function deletePost(id) {
    if (!confirm("Delete this post? This cannot be undone.")) return;
    setMsg("");
    const url = isNews ? `NewsPost/Delete${id}` : `PersonalPost/${id}`;
    try {
      await client.delete(url);
      setMsg("Post deleted.");
      // Update in place - no full reload, no re-fetch needed.
      setPosts((prev) => prev.filter((p) => str(p, "postId") !== id));
    } catch (err) {
      setMsg(`Could not delete that post (${err.response?.status ?? "network error"}).`);
    }
  }

  return (
    <div>
      <div className="pills" style={{ marginBottom: "1rem" }}>
        {["News posts", "Personal posts"].map((k) => (
          <button key={k} className={`pill ${k === kind ? "active" : ""}`} onClick={() => setKind(k)}>{k}</button>
        ))}
      </div>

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
                {isNews && <th>Category</th>}
                {isNews && <th>Status</th>}
                <th></th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p, i) => {
                const postId = str(p, "postId");
                const profileId = str(p, "profileId");
                const profileName = str(p, "profileName", "Unknown");
                const approved = str(p, "approval").toLowerCase();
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
                    {isNews && <td>{str(p, "category")}</td>}
                    {isNews && (
                      <td>
                        <span className={`badge ${approved === "true" ? "badge-success" : approved === "false" ? "badge-danger" : "badge-secondary"}`}>
                          {approved === "true" ? "Approved" : approved === "false" ? "Disapproved" : "Pending"}
                        </span>
                      </td>
                    )}
                    <td style={{ textAlign: "right" }}>
                      <div className="d-flex gap-2" style={{ justifyContent: "flex-end" }}>
                        {isNews && approved !== "true" && (
                          <button className="btn btn-outline-success btn-sm" onClick={() => approvePost(postId, true)}>Approve</button>
                        )}
                        {isNews && approved !== "false" && (
                          <button className="btn btn-outline-warning btn-sm" onClick={() => approvePost(postId, false)}>Disapprove</button>
                        )}
                        <button className="btn btn-outline-danger btn-sm" onClick={() => deletePost(postId)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {posts.length === 0 && (
                <tr><td colSpan={isNews ? 5 : 3} className="text-muted">No {kind.toLowerCase()} found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ProfilesTab() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  function load() {
    setLoading(true);
    setError("");
    client.get("Profile/GetAllProfile")
      .then((res) => setProfiles(asArray(res.data)))
      .catch((err) => setError(`Could not load profiles (${err.response?.status ?? "network error"}).`))
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function deleteProfile(p) {
    const id = str(p, "id");
    if (!confirm(`Delete ${str(p, "name")}'s profile? This cannot be undone.`)) return;
    setMsg("");
    try {
      await client.delete(`Profile/DeleteProfile/${id}`);
      setMsg(`Deleted ${str(p, "name")}'s profile.`);
      // Remove locally - the list updates immediately, no re-fetch/reload.
      setProfiles((prev) => prev.filter((x) => str(x, "id") !== id));
    } catch (err) {
      setMsg(`Could not delete that profile (${err.response?.status ?? "network error"}).`);
    }
  }

  return (
    <div>
      {msg && <div className="alert alert-success">{msg}</div>}
      {error && <div className="alert alert-warning">{error}</div>}
      {loading && <div className="page-loading">Loading...</div>}

      {!loading && !error && (
        <div className="card" style={{ padding: ".5rem" }}>
          <table>
            <thead>
              <tr><th>Profile</th><th>Location</th><th>Gender</th><th></th></tr>
            </thead>
            <tbody>
              {profiles.map((p, i) => {
                const id = str(p, "id");
                const name = str(p, "name", "Unknown");
                return (
                  <tr key={id || i}>
                    <td>
                      <Link to={`/profile/${id}`} className="d-flex align-center gap-2" style={{ textDecoration: "none", color: "inherit" }}>
                        <span className="avatar-circle" style={{ width: 26, height: 26, fontSize: ".75rem" }}>
                          {name[0]?.toUpperCase() || "?"}
                        </span>
                        {name}
                      </Link>
                    </td>
                    <td>{str(p, "loacationName") || str(p, "locationName")}</td>
                    <td>{str(p, "gender")}</td>
                    <td style={{ textAlign: "right" }}>
                      <button className="btn btn-outline-danger btn-sm" onClick={() => deleteProfile(p)}>Delete</button>
                    </td>
                  </tr>
                );
              })}
              {profiles.length === 0 && (
                <tr><td colSpan={4} className="text-muted">No profiles found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function UserManagementTab() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    client.get("User", { params: { PageNumber: 1, PageSize: 20, SearchWord: search } })
      .then((res) => setUsers(asArray(res.data)))
      .catch((err) => setError(`Could not load users (${err.response?.status ?? "network error"}).`))
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  const total = users.length;
  const adminCount = users.filter((u) => str(u, "role") === "Admin").length;
  const bannedCount = users.filter((u) => {
    const s = str(u, "status").toLowerCase();
    return s === "banned" || s === "inactive";
  }).length;
  const visibleUsers = roleFilter === "All" ? users : users.filter((u) => (str(u, "role") || "Consumer") === roleFilter);

  async function updateRole(u, newRole) {
    setMsg("");
    try {
      await client.put(`User/${str(u, "id")}/role`, JSON.stringify(newRole), {
        headers: { "Content-Type": "application/json" },
      });
      setMsg(`Updated ${str(u, "name")}'s role to ${newRole}.`);
      load();
    } catch (err) {
      setMsg(`Could not update ${str(u, "name")}'s role (${err.response?.status ?? "network error"}).`);
    }
  }

  async function updateUser(u, changes) {
    setMsg("");
    try {
      // GET /User returns a slimmer list DTO. PUT /User/{id} expects the full
      // User entity, so send that (with only the intended fields changed)
      // rather than the list row - otherwise fields the entity requires
      // (e.g. password hash) get wiped out and the update silently fails.
      const full = await client.get(`User/${str(u, "id")}`);
      await client.put(`User/${str(u, "id")}`, { ...full.data, ...changes, id: str(u, "id") });
      setMsg(`Updated ${str(u, "name")}.`);
      load();
    } catch (err) {
      setMsg(`Could not update ${str(u, "name")} (${err.response?.status ?? "network error"}).`);
    }
  }

  function nextRole(role) {
    if (role === "Consumer" || !role) return "Moderator";
    if (role === "Moderator") return "Admin";
    return null; // already Admin, nothing higher
  }

  async function promoteUser(u) {
    const current = str(u, "role") || "Consumer";
    const target = nextRole(current);
    if (!target) return;
    if (!confirm(`Promote ${str(u, "name")} from ${current} to ${target}?`)) return;
    await updateRole(u, target);
  }

  async function deleteUser(u) {
    if (!confirm(`Delete ${str(u, "name")}? This cannot be undone.`)) return;
    setMsg("");
    try {
      await client.delete(`User/${str(u, "id")}`);
      setMsg(`Deleted ${str(u, "name")}.`);
      load();
    } catch (err) {
      setMsg(`Could not delete ${str(u, "name")} (${err.response?.status ?? "network error"}).`);
    }
  }

  return (
    <div>
      <div className="stat-cards">
        <div className="card stat-card">
          <div className="stat-card-label">Total users</div>
          <div className="stat-card-value">{total}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-label">Admins</div>
          <div className="stat-card-value">{adminCount}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-label">Banned / inactive</div>
          <div className="stat-card-value">{bannedCount}</div>
        </div>
      </div>

      <form className="d-flex gap-2" style={{ marginBottom: "1rem" }} onSubmit={(e) => { e.preventDefault(); load(); }}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users by name or email..." style={{ flex: 1 }} />
        <button className="btn btn-outline-dark btn-sm">Search</button>
      </form>

      <div className="pills" style={{ marginBottom: "1rem" }}>
        {["All", "Consumer", "Moderator", "Admin"].map((r) => (
          <button key={r} className={`pill ${r === roleFilter ? "active" : ""}`} onClick={() => setRoleFilter(r)}>{r}</button>
        ))}
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}
      {error && <div className="alert alert-warning">{error}</div>}
      {loading && <div className="page-loading">Loading...</div>}

      {!loading && !error && (
        <div className="card" style={{ padding: ".5rem" }}>
          <table>
            <thead>
              <tr><th>User</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {visibleUsers.map((u, i) => {
                const banned = str(u, "status").toLowerCase() === "banned" || str(u, "status").toLowerCase() === "inactive";
                const name = str(u, "name", "Unknown");
                return (
                  <tr key={str(u, "id") || i}>
                    <td>
                      <Link to={`/users/${str(u, "id")}`} className="d-flex align-center gap-2" style={{ textDecoration: "none", color: "inherit" }}>
                        <span className="avatar-circle" style={{ width: 30, height: 30, fontSize: ".8rem" }}>
                          {name[0]?.toUpperCase() || "?"}
                        </span>
                        {name}
                      </Link>
                    </td>
                    <td className="text-muted small">{str(u, "email")}</td>
                    <td>
                      <select
                        value={str(u, "role") || "Consumer"}
                        onChange={(e) => updateRole(u, e.target.value)}
                      >
                        <option value="Consumer">Consumer</option>
                        <option value="Moderator">Moderator</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </td>
                    <td>
                      <span className={`badge ${banned ? "badge-danger" : "badge-success"}`}>{str(u, "status") || "Active"}</span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div className="d-flex gap-2" style={{ justifyContent: "flex-end" }}>
                        {nextRole(str(u, "role") || "Consumer") && (
                          <button
                            className="btn btn-outline-success btn-sm"
                            onClick={() => promoteUser(u)}
                            title={`Promote to ${nextRole(str(u, "role") || "Consumer")}`}
                          >
                            Promote to {nextRole(str(u, "role") || "Consumer")}
                          </button>
                        )}
                        <button
                          className="btn btn-outline-warning btn-sm"
                          onClick={() => updateUser(u, { status: banned ? "Active" : "Banned" })}
                        >
                          {banned ? "Unban" : "Ban"}
                        </button>
                        <button className="btn btn-outline-danger btn-sm" onClick={() => deleteUser(u)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {visibleUsers.length === 0 && (
                <tr><td colSpan={5} className="text-muted">No users found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function NotificationsTab() {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState("");
  const [sending, setSending] = useState(false);

  async function send(e) {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);
    setResult("");
    try {
      const res = await client.post("Notifications/broadcast", { message });
      setResult(`Sent to ${res.data?.recipients ?? res.data?.Recipients ?? "all"} users.`);
      setMessage("");
    } catch (err) {
      setResult(`Could not send announcement (${err.response?.status ?? "network error"}).`);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid grid-2">
      <div className="card">
        <h5>System-wide announcement</h5>
        <p className="text-muted small">
          Sends a notification to every user - use for new feature releases, policy
          changes, or urgent alerts like scheduled downtime.
        </p>
        {result && <div className="alert alert-success">{result}</div>}
        <form onSubmit={send}>
          <div className="form-group">
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g. New feature released: dark mode is here!"
              required
            />
          </div>
          <button className="btn btn-brand" disabled={sending}>{sending ? "Sending..." : "Broadcast to all users"}</button>
        </form>
      </div>
      <div className="card">
        <h5>Notification templates</h5>
        <p className="text-muted small">
          The API doesn't currently expose saved/reusable notification templates -
          only sending a one-off message and marking notifications as read. Each
          announcement above goes out as plain text; there's nowhere yet to store
          and re-use a template.
        </p>
        <Link to="/notifications" className="btn btn-outline-dark btn-sm">View notifications</Link>
      </div>
    </div>
  );
}

function RewardsTab() {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [profile, setProfile] = useState(null);
  const [count, setCount] = useState(null);
  const [msg, setMsg] = useState("");

  async function lookup(e) {
    e.preventDefault();
    setMsg("");
    setProfile(null);
    setCount(null);
    try {
      const res = await client.get("Profile/search", { params: { name } });
      const matches = asArray(res.data);
      if (matches.length === 0) {
        setMsg(`No profile found with name containing "${name}".`);
        return;
      }
      const match = matches[0];
      setProfile(match);
      const countRes = await client.get(`Reward/${str(match, "id")}/count`);
      setCount(countRes.data?.rewardCount ?? countRes.data?.RewardCount ?? 0);
    } catch (err) {
      setMsg(`Could not look up that profile (${err.response?.status ?? "network error"}).`);
    }
  }

  async function increase(e) {
    e.preventDefault();
    setMsg("");
    const profileId = str(profile, "id");
    try {
      await client.post(`Reward/${profileId}/increase/${amount}`);
      setMsg("Reward count increased.");
      setAmount("");
      const res = await client.get(`Reward/${profileId}/count`);
      setCount(res.data?.rewardCount ?? res.data?.RewardCount ?? 0);
    } catch (err) {
      setMsg(`Could not increase reward count (${err.response?.status ?? "network error"}).`);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 500 }}>
      <h5>Adjust a profile's reward count</h5>
      {msg && <div className="alert alert-warning">{msg}</div>}
      <form onSubmit={lookup} className="d-flex gap-2" style={{ marginBottom: "1rem" }}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Profile name" required />
        <button className="btn btn-outline-dark btn-sm">Look up</button>
      </form>
      {profile && (
        <p>
          Found <strong>{str(profile, "name")}</strong>
          {count !== null && <> — current reward count: <strong>{count}</strong></>}
        </p>
      )}
      <form onSubmit={increase} className="d-flex gap-2">
        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount to add" required />
        <button className="btn btn-brand btn-sm" disabled={!profile}>Increase</button>
      </form>
    </div>
  );
}
