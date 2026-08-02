import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";
import { asArray, str } from "../api/helpers";
import { useAuth } from "../context/AuthContext";

export default function Friends() {
  const { user, hasProfile } = useAuth();
  const [friends, setFriends] = useState([]);
  const [pending, setPending] = useState([]);
  const [receiverName, setReceiverName] = useState("");
  const [sendMsg, setSendMsg] = useState("");

  // Search profiles (moved here from Discover)
  const [searchName, setSearchName] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [searchError, setSearchError] = useState("");

  // "People you may know" - backed by Recommendation/friends/{userId}.
  const [recommended, setRecommended] = useState([]);
  const [recError, setRecError] = useState("");
  const [recLoading, setRecLoading] = useState(false);

  function load() {
    if (!hasProfile) return;
    client.get(`FriendRequests/${user.profileId}`).then((res) => setFriends(asArray(res.data))).catch(() => {});
    client.get(`FriendRequests/pending/${user.profileId}`).then((res) => setPending(asArray(res.data))).catch(() => {});
  }
  useEffect(load, [hasProfile, user]);

  function loadRecommended() {
    if (!hasProfile) return;
    setRecLoading(true);
    setRecError("");
    client.get(`Recommendation/friends/${user.profileId}`, { params: { topN: 6 } })
      .then((res) => setRecommended(asArray(res.data)))
      .catch((err) => setRecError(`Could not load suggestions (${err.response?.status ?? "network error"}).`))
      .finally(() => setRecLoading(false));
  }
  useEffect(loadRecommended, [hasProfile, user]);

  // Backend takes just the recipient's name (Send(string receiverName)) -
  // the sender is resolved from the authenticated user server-side.
  async function send(e, name) {
    e.preventDefault();
    const target = (name || receiverName).trim();
    if (!target) return;
    setSendMsg("");
    try {
      await client.post("FriendRequests/send", null, { params: { receiverName: target } });
      setSendMsg(`Friend request sent to ${target}.`);
      if (!name) setReceiverName("");
    } catch (err) {
      setSendMsg(`Could not send that request (${err.response?.status ?? "network error"}).`);
    }
  }

  async function accept(id) {
    await client.post(`FriendRequests/accept/${id}`);
    load();
    loadRecommended();
  }
  async function reject(id) {
    await client.post(`FriendRequests/reject/${id}`);
    load();
  }

  async function searchProfiles(e) {
    e.preventDefault();
    setSearchError("");
    if (!searchName.trim()) return;
    try {
      const res = await client.get("Recommendation/search-profiles", { params: { name: searchName } });
      setSearchResults(asArray(res.data));
    } catch (err) {
      setSearchError(`No matches (${err.response?.status ?? "network error"}).`);
      setSearchResults([]);
    }
  }

  if (!hasProfile) return <div className="alert alert-warning">Create a profile first to use friends.</div>;

  return (
    <div>
      <h2 style={{ marginBottom: "1.5rem" }}>Friends</h2>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h5>People you may know</h5>
        {recLoading && <p className="text-muted mb-0">Loading suggestions...</p>}
        {recError && <div className="alert alert-warning mb-0">{recError}</div>}
        {!recLoading && !recError && recommended.length === 0 && (
          <p className="text-muted mb-0">No suggestions right now - add a few friends to get recommendations.</p>
        )}
        {!recLoading && recommended.length > 0 && (
          <div className="grid grid-3" style={{ marginTop: ".5rem" }}>
            {recommended.map((p, i) => {
              const pid = str(p, "id") || str(p, "profileId");
              const name = str(p, "name");
              return (
                <div className="comment-bubble d-flex justify-between align-center" key={pid || i}>
                  <div className="d-flex gap-2 align-center">
                    <div className="avatar-circle" style={{ width: 30, height: 30, fontSize: ".75rem" }}>{name[0]?.toUpperCase() || "?"}</div>
                    <span>{name}</span>
                  </div>
                  <div className="d-flex gap-2">
                    <Link to={`/profile/${pid}`} className="btn btn-outline-dark btn-sm">View</Link>
                    <button className="btn btn-outline-dark btn-sm" onClick={(e) => send(e, name)}>Add</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h5>Search profiles</h5>
        <form onSubmit={searchProfiles} className="d-flex gap-2" style={{ marginTop: ".5rem", marginBottom: searchResults ? "1rem" : 0 }}>
          <input value={searchName} onChange={(e) => setSearchName(e.target.value)} placeholder="Search by name..." required />
          <button className="btn btn-outline-dark">Search</button>
        </form>
        {searchError && <div className="alert alert-warning mb-0">{searchError}</div>}
        {searchResults && searchResults.length === 0 && !searchError && (
          <p className="text-muted mb-0">No matching profiles.</p>
        )}
        {searchResults && searchResults.length > 0 && (
          <div className="grid grid-3">
            {searchResults.map((p, i) => {
              const id = str(p, "id") || str(p, "profileId");
              const name = str(p, "name");
              return (
                <div className="comment-bubble d-flex justify-between align-center" key={i}>
                  <div className="d-flex gap-2 align-center">
                    <div className="avatar-circle" style={{ width: 30, height: 30, fontSize: ".75rem" }}>{name[0]?.toUpperCase() || "?"}</div>
                    <span>{name}</span>
                  </div>
                  <div className="d-flex gap-2">
                    <Link to={`/profile/${id}`} className="btn btn-outline-dark btn-sm">View</Link>
                    <button className="btn btn-outline-dark btn-sm" onClick={(e) => send(e, name)}>Add</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h5>Send a friend request</h5>
        {sendMsg && <div className="alert alert-success mb-0" style={{ marginBottom: ".75rem" }}>{sendMsg}</div>}
        <form onSubmit={send} className="d-flex gap-2">
          <input value={receiverName} onChange={(e) => setReceiverName(e.target.value)} placeholder="Recipient's name" required />
          <button className="btn btn-brand">Send request</button>
        </form>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h5>Pending requests</h5>
          {pending.length === 0 && <p className="text-muted">No pending requests.</p>}
          {pending.map((r, i) => {
            const senderId = str(r, "senderProfileId");
            const senderName = str(r, "senderName") || "Unknown";
            return (
              <div className="comment-bubble d-flex justify-between align-center" key={i}>
                {senderId ? (
                  <Link to={`/profile/${senderId}`} className="d-flex align-center gap-2" style={{ textDecoration: "none", color: "inherit" }}>
                    <div className="avatar-circle" style={{ width: 26, height: 26, fontSize: ".75rem" }}>{senderName[0]?.toUpperCase() || "?"}</div>
                    {senderName}
                  </Link>
                ) : <span>{senderName}</span>}
                <div className="d-flex gap-2">
                  <button className="btn btn-outline-success btn-sm" onClick={() => accept(str(r, "id"))}>Accept</button>
                  <button className="btn btn-outline-danger btn-sm" onClick={() => reject(str(r, "id"))}>Reject</button>
                </div>
              </div>
            );
          })}
        </div>
        <div className="card">
          <h5>My friends</h5>
          {friends.length === 0 && <p className="text-muted">No friends yet.</p>}
          {friends.map((f, i) => {
            const friendId = str(f, "friendProfileId");
            const friendName = str(f, "friendName") || str(f, "name") || "Unknown";
            return (
              <div className="comment-bubble" key={i}>
                {friendId ? (
                  <Link to={`/profile/${friendId}`} className="d-flex align-center gap-2" style={{ textDecoration: "none", color: "inherit" }}>
                    <div className="avatar-circle" style={{ width: 26, height: 26, fontSize: ".75rem" }}>{friendName[0]?.toUpperCase() || "?"}</div>
                    {friendName}
                  </Link>
                ) : friendName}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
