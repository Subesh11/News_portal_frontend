import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import client from "../api/client";
import { str, pick, imgSrc } from "../api/helpers";
import { useAuth } from "../context/AuthContext";

export default function MatchDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [match, setMatch] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [score, setScore] = useState({ playerName: "", points: "" });
  const [newTeam, setNewTeam] = useState("");
  const [newPlayer, setNewPlayer] = useState({ teamName: "", playerName: "" });
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: "", image: "", countDown: "" });
  const [editMsg, setEditMsg] = useState("");

  function load() {
    client.get(`Matches/${id}`)
      .then((res) => setMatch(res.data))
      .catch(() => setNotFound(true));
  }
  useEffect(load, [id]);

  function reportError(err, fallback) {
    setError(err.response?.status === 401 || err.response?.status === 403
      ? "Only the host of this match can do that."
      : fallback);
  }

  async function updateScore(e) {
    e.preventDefault();
    setError("");
    try {
      await client.put(`Matches/players/${encodeURIComponent(score.playerName)}/score`, null, {
        params: { points: parseInt(score.points, 10) || 0 },
      });
      setScore({ playerName: "", points: "" });
      load();
    } catch (err) {
      reportError(err, "Could not update that score.");
    }
  }

  async function addTeam(e) {
    e.preventDefault();
    setError("");
    try {
      await client.post(`Matches/${id}/teams`, { teamName: newTeam, totalScore: 0 });
      setNewTeam("");
      load();
    } catch (err) {
      reportError(err, "Could not add that team.");
    }
  }

  async function addPlayer(e) {
    e.preventDefault();
    setError("");
    try {
      await client.post(`Matches/teams/${encodeURIComponent(newPlayer.teamName)}/players`, {
        playerName: newPlayer.playerName,
        points: 0,
      });
      setNewPlayer({ teamName: "", playerName: "" });
      load();
    } catch (err) {
      reportError(err, "Could not add that player.");
    }
  }

  async function endMatch() {
    setError("");
    try {
      await client.post(`Matches/${id}/end`);
      load();
    } catch (err) {
      reportError(err, "Could not end this match.");
    }
  }

  function startEdit() {
    setEditForm({ title: str(match, "title"), image: str(match, "image"), countDown: str(match, "countDown") });
    setEditMsg("");
    setEditing(true);
  }

  async function saveEdit(e) {
    e.preventDefault();
    setEditMsg("");
    try {
      await client.put(`Matches/${id}`, {
        title: editForm.title,
        image: editForm.image,
        countDown: editForm.countDown === "" ? null : Number(editForm.countDown),
      });
      setEditing(false);
      load();
    } catch (err) {
      setEditMsg(
        err.response?.status === 401 || err.response?.status === 403
          ? "Only the host of this match can do that."
          : "Could not update this match."
      );
    }
  }

  if (notFound) return <div className="alert alert-warning">Match not found.</div>;
  if (!match) return <div className="page-loading">Loading...</div>;

  const hostName = str(match, "hostName");
  const hostProfileId = str(match, "hostProfileId");
  const teams = pick(match, "teams") || [];
  const image = str(match, "image");
  const countDown = str(match, "countDown");
  const ended = !!str(match, "endTime");
  const isHost = !!user?.profileId && !!hostProfileId
    && user.profileId.toLowerCase() === hostProfileId.toLowerCase();

  return (
    <div>
      <Link to="/matches" className="small">&larr; Back to matches</Link>

      <div className="card match-hero" style={{ margin: "1rem 0" }}>
        {image && (
          <div className="match-hero-image">
            <img src={imgSrc(image)} alt={str(match, "title")} />
          </div>
        )}
        <div className="d-flex justify-between align-center flex-wrap gap-2">
          <div>
            <h2 style={{ marginBottom: ".2rem" }}>{str(match, "title")}</h2>
            <p className="text-muted mb-0">Host: {hostName} · Started {str(match, "startTime")}{countDown ? ` · Countdown: ${countDown}s` : ""}</p>
          </div>
          <span className={`badge ${ended ? "badge-secondary" : "badge-success"}`}>{ended ? "Ended" : "Live"}</span>
        </div>

        {teams.length > 0 && (
          <div className="grid grid-2" style={{ marginTop: "1.25rem" }}>
            {teams.map((t, i) => {
              const players = pick(t, "players") || [];
              return (
                <div className="comment-bubble" key={i}>
                  <strong>{str(t, "teamName")}</strong> — {str(t, "totalScore")} pts
                  {players.length > 0 && (
                    <ul className="mb-0 small text-muted">
                      {players.map((p, j) => (
                        <li key={j}>{str(p, "playerName")}: {str(p, "points")} pts</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {teams.length === 0 && (
          <div className="alert alert-light" style={{ marginTop: "1.25rem" }}>No teams added yet.</div>
        )}

        {error && <div className="alert alert-warning" style={{ marginTop: "1rem" }}>{error}</div>}

        {isHost ? (
          <>
            <div className="d-flex gap-2 flex-wrap" style={{ marginTop: "1.5rem" }}>
              <button className="btn btn-outline-dark btn-sm" onClick={startEdit} disabled={ended}>
                Edit match
              </button>
              <button className="btn btn-outline-warning btn-sm" onClick={endMatch} disabled={ended}>
                {ended ? "Match ended" : "End match"}
              </button>
            </div>

            {editing && (
              <form onSubmit={saveEdit} className="card" style={{ marginTop: "1rem", padding: "1rem" }}>
                <h6>Edit match</h6>
                {editMsg && <div className="alert alert-warning">{editMsg}</div>}
                <div className="form-group">
                  <label>Title</label>
                  <input
                    value={editForm.title}
                    onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Image URL</label>
                  <input
                    value={editForm.image}
                    onChange={(e) => setEditForm((f) => ({ ...f, image: e.target.value }))}
                    placeholder="https://..."
                  />
                </div>
                <div className="form-group">
                  <label>Countdown (seconds)</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.countDown}
                    onChange={(e) => setEditForm((f) => ({ ...f, countDown: e.target.value }))}
                    placeholder="e.g. 60"
                  />
                </div>
                <div className="d-flex gap-2">
                  <button className="btn btn-brand btn-sm">Save changes</button>
                  <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            )}


            <hr />
            <p className="text-muted small">You're the host of this match - you're the only one who can manage it below.</p>

            <h6>Add a team</h6>
            <form onSubmit={addTeam} className="d-flex gap-2 flex-wrap" style={{ marginBottom: "1.5rem" }}>
              <input placeholder="Team name" value={newTeam} onChange={(e) => setNewTeam(e.target.value)} required style={{ flex: 1, minWidth: 160 }} disabled={ended} />
              <button className="btn btn-outline-dark btn-sm" disabled={ended}>Add team</button>
            </form>

            <h6>Add a player</h6>
            <form onSubmit={addPlayer} className="d-flex gap-2 flex-wrap" style={{ marginBottom: "1.5rem" }}>
              <input placeholder="Team name" value={newPlayer.teamName} onChange={(e) => setNewPlayer((s) => ({ ...s, teamName: e.target.value }))} required style={{ flex: 1, minWidth: 140 }} disabled={ended} />
              <input placeholder="Player name" value={newPlayer.playerName} onChange={(e) => setNewPlayer((s) => ({ ...s, playerName: e.target.value }))} required style={{ flex: 1, minWidth: 140 }} disabled={ended} />
              <button className="btn btn-outline-dark btn-sm" disabled={ended}>Add player</button>
            </form>

            <h6>Update a player's score</h6>
            <form onSubmit={updateScore} className="d-flex gap-2 flex-wrap">
              <input placeholder="Player name" value={score.playerName} onChange={(e) => setScore((s) => ({ ...s, playerName: e.target.value }))} required style={{ flex: 1, minWidth: 140 }} disabled={ended} />
              <input type="number" placeholder="Points" value={score.points} onChange={(e) => setScore((s) => ({ ...s, points: e.target.value }))} required style={{ width: 90 }} disabled={ended} />
              <button className="btn btn-outline-dark btn-sm" disabled={ended}>Save</button>
            </form>
          </>
        ) : (
          <div className="alert alert-light" style={{ marginTop: "1.5rem" }}>
            Only <strong>{hostName || "the host"}</strong> can add teams, add players, update scores, or end this match.
          </div>
        )}
      </div>
    </div>
  );
}
