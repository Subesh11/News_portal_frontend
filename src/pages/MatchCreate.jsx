import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import client from "../api/client";
import { fileToBase64 } from "../api/helpers";

export default function MatchCreate() {
  const [title, setTitle] = useState("");
  const [countDown, setCountDown] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  function onPickImage(file) {
    setImageFile(file || null);
    setPreview(file ? URL.createObjectURL(file) : "");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const payload = { title, startTime: new Date().toISOString() };
      if (countDown !== "") payload.countDown = Number(countDown);
      if (imageFile) payload.image = await fileToBase64(imageFile);
      const res = await client.post("Matches", payload);
      const id = res.data?.id ?? res.data?.Id;
      navigate(id ? `/matches/${id}` : "/matches");
    } catch {
      setError("Could not create match.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 520, margin: "0 auto" }}>
      <Link to="/matches" className="small">&larr; Back to matches</Link>
      <h3 style={{ marginTop: ".5rem" }}>Create a match</h3>
      <p className="text-muted small">You'll be the host - only you will be able to add teams, add players, and update the score once it's live.</p>
      {error && <div className="alert alert-warning">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Falcons vs Titans" />
        </div>
        <div className="form-group">
          <label>Countdown (seconds, optional)</label>
          <input
            type="number"
            min="0"
            value={countDown}
            onChange={(e) => setCountDown(e.target.value)}
            placeholder="e.g. 60"
          />
        </div>
        <div className="form-group">
          <label>Cover image (optional)</label>
          <input type="file" accept="image/*" onChange={(e) => onPickImage(e.target.files?.[0] || null)} />
          {preview && (
            <img src={preview} alt="Preview" className="match-image-preview" />
          )}
        </div>
        <button className="btn btn-brand" disabled={saving}>{saving ? "Creating..." : "Create match"}</button>
      </form>
    </div>
  );
}
