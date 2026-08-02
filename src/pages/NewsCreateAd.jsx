import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function NewsCreateAd() {
  const { user, hasProfile } = useAuth();
  const [form, setForm] = useState({ title: "", locationString: "", description: "", category: "Ad" });
  const [imageFile, setImageFile] = useState(null);
  const [rewardCount, setRewardCount] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!hasProfile) return;
    client.get(`Reward/${user.profileId}/count`)
      .then((res) => setRewardCount(res.data?.rewardCount ?? res.data?.RewardCount ?? 0))
      .catch(() => {});
  }, [hasProfile, user]);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!hasProfile) {
      setError("Create a profile first.");
      return;
    }
    setLoading(true);
    try {
      const payload = { ...form };
      if (imageFile) payload.postImage = await fileToBase64(imageFile);
      await client.post(`Reward/${user.profileId}/create-ad`, payload);
      navigate("/news");
    } catch (err) {
      setError(err.response?.data || "Could not publish ad. You may not have enough reward points (100 required).");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 700, margin: "0 auto" }}>
      <h2>Publish an ad</h2>
      <p className="text-muted">Ads cost <strong>100 reward points</strong> and appear in the feed's separate "Sponsored" section.</p>
      {rewardCount !== null && (
        <p>
          Your balance: <span className={`badge ${rewardCount >= 100 ? "badge-success" : "badge-danger"}`}>{rewardCount} points</span>
          {rewardCount < 100 && <span className="text-muted small"> — not enough to publish an ad yet.</span>}
        </p>
      )}
      {error && <div className="alert alert-danger">{String(error)}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input value={form.title} onChange={update("title")} required />
        </div>
        <div className="form-group">
          <label>Location *</label>
          <input value={form.locationString} onChange={update("locationString")} placeholder="Must match an existing location, e.g. Kathmandu" required />
          <div className="text-muted small">The ad won't publish if this location doesn't already exist in the system.</div>
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea rows={6} value={form.description} onChange={update("description")} required />
        </div>
        <div className="form-group">
          <label>Image (optional)</label>
          <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
        </div>
        <button className="btn btn-brand" disabled={loading}>{loading ? "Publishing..." : "Publish ad (100 points)"}</button>
      </form>
    </div>
  );
}
