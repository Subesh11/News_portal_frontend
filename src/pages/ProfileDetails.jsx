import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import client from "../api/client";
import { asArray, str } from "../api/helpers";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/PostCard";
import PostDetailModal from "../components/PostDetailModal";
import CommentsModal from "../components/CommentsModal";

const TABS = ["News posts", "Personal posts"];

export default function ProfileDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  const [tab, setTab] = useState(TABS[0]);
  const [newsPosts, setNewsPosts] = useState([]);
  const [personalPosts, setPersonalPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState("");
  const [actionMsg, setActionMsg] = useState("");

  const [detailPost, setDetailPost] = useState(null);
  const [commentsPostId, setCommentsPostId] = useState(null);

  useEffect(() => {
    client.get(`Profile/GetProfileThroughId/${id}`)
      .then((res) => setProfile(res.data))
      .catch(() => setError("Profile not found."));
  }, [id]);

  function loadPosts() {
    setPostsLoading(true);
    setPostsError("");
    Promise.all([
      client.get(`NewsPost/byprofile/${id}`),
      client.get(`PersonalPost/byprofile/${id}`),
    ])
      .then(([newsRes, personalRes]) => {
        setNewsPosts(asArray(newsRes.data));
        setPersonalPosts(asArray(personalRes.data));
      })
      .catch((err) => setPostsError(`Could not load this person's posts (${err.response?.status ?? "network error"}).`))
      .finally(() => setPostsLoading(false));
  }
  useEffect(loadPosts, [id]);

  async function deleteNewsPost(postId) {
    if (!confirm("Delete this post?")) return;
    setActionMsg("");
    try {
      await client.delete(`NewsPost/Delete${postId}`);
      setActionMsg("Post deleted.");
      setNewsPosts((prev) => prev.filter((p) => str(p, "postId") !== postId));
    } catch (err) {
      setActionMsg(`Could not delete that post (${err.response?.status ?? "network error"}).`);
    }
  }

  async function deletePersonalPost(postId) {
    if (!confirm("Delete this post?")) return;
    setActionMsg("");
    try {
      await client.delete(`PersonalPost/${postId}`);
      setActionMsg("Post deleted.");
      setPersonalPosts((prev) => prev.filter((p) => str(p, "postId") !== postId));
    } catch (err) {
      setActionMsg(`Could not delete that post (${err.response?.status ?? "network error"}).`);
    }
  }

  if (error) return <div className="alert alert-warning">{error}</div>;
  if (!profile) return <div className="page-loading">Loading...</div>;

  const name = str(profile, "name", "Unknown");
  const bio = str(profile, "bio");
  const gender = str(profile, "gender");
  const interest = str(profile, "interest");
  const location = str(profile, "loacationName") || str(profile, "locationName");
  const age = str(profile, "age");
  const isMine = user?.profileId === id;
  const avatar = str(profile, "avatar");
  const profilePic = str(profile, "profilePic");

  const activePosts = tab === "News posts" ? newsPosts : personalPosts;

  return (
    <div>
      <div className="card" style={{ maxWidth: 700, margin: "0 auto 1.5rem" }}>
        {profilePic && (
          <img
            src={`data:image/jpeg;base64,${profilePic}`}
            alt=""
            style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 12, marginBottom: "1rem" }}
          />
        )}
        <div className="d-flex align-center gap-2" style={{ marginBottom: "1rem" }}>
          <div className="avatar-circle" style={{ width: 64, height: 64, fontSize: "1.5rem", overflow: "hidden" }}>
            {avatar
              ? <img src={`data:image/jpeg;base64,${avatar}`} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              : (name[0]?.toUpperCase() || "?")}
          </div>
          <div>
            <h2 className="mb-0">{name}</h2>
            {location && <p className="text-muted mb-0">📍 {location}</p>}
          </div>
        </div>
        {bio && <p>{bio}</p>}
        <div className="d-flex gap-2 text-muted small" style={{ marginBottom: "1rem" }}>
          {gender && <span>Gender: {gender}</span>}
          {age && age !== "0" && <span>Age: {age}</span>}
        </div>
        {interest && (
          <div style={{ marginBottom: "1rem" }}>
            {interest.split(",").map((t) => t.trim()).filter(Boolean).map((tag) => (
              <span className="badge badge-secondary" key={tag} style={{ marginRight: 4 }}>{tag}</span>
            ))}
          </div>
        )}
        {isMine && (
          <div className="d-flex gap-2">
            <Link to={`/profile/${id}/edit`} className="btn btn-outline-dark btn-sm">Edit profile</Link>
            <Link to={`/profile/${id}/rewards`} className="btn btn-outline-warning btn-sm">View rewards</Link>
          </div>
        )}
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <div className="d-flex justify-between align-center" style={{ marginBottom: "1rem" }}>
          <h3 className="mb-0">Posts by {name}</h3>
          <div className="pills">
            {TABS.map((t) => (
              <button key={t} className={`pill ${t === tab ? "active" : ""}`} onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {actionMsg && <div className="alert alert-success">{actionMsg}</div>}
        {postsLoading && <div className="page-loading">Loading posts...</div>}
        {postsError && <div className="alert alert-warning">{postsError}</div>}
        {!postsLoading && !postsError && activePosts.length === 0 && (
          <div className="alert alert-light">No {tab.toLowerCase()} yet.</div>
        )}

        {!postsLoading && !postsError && activePosts.length > 0 && (
          <div className="grid-dynamic">
            {activePosts.map((post, i) => {
              const postId = str(post, "postId");
              return (
                <PostCard
                  key={`${tab}-${postId || i}`}
                  post={post}
                  index={i}
                  onOpenDetail={setDetailPost}
                  onOpenComments={() => postId && setCommentsPostId(postId)}
                  extraActions={(isAdmin || isMine) && postId && (
                    <div className="d-flex gap-2 admin-actions">
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => (tab === "News posts" ? deleteNewsPost(postId) : deletePersonalPost(postId))}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                />
              );
            })}
          </div>
        )}
      </div>

      {detailPost && <PostDetailModal post={detailPost} onClose={() => setDetailPost(null)} />}
      {commentsPostId && (
        <CommentsModal
          postId={commentsPostId}
          postType={tab === "News posts" ? "News" : "Personal"}
          onClose={() => setCommentsPostId(null)}
        />
      )}
    </div>
  );
}
