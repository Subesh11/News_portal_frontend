import { useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client";

const CATEGORIES = ["Technology", "Sports", "Politics", "Business", "Entertainment", "Health", "World", "Science"];

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function NewsCreate() {
  const [form, setForm] = useState({ title: "", category: CATEGORIES[0], locationString: "", description: "" });
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = { ...form };
      if (imageFile) payload.postImage = await fileToBase64(imageFile);
      await client.post("NewsPost/CreatePost", payload);
      navigate(`/news?category=${encodeURIComponent(form.category)}`);
    } catch {
      setError("Could not publish this post. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 700, margin: "0 auto" }}>
      <h2>Publish a news post</h2>
      <p className="text-muted">Share breaking news with the community. Posts are reviewed before they're marked trusted.</p>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input value={form.title} onChange={update("title")} required />
        </div>
        <div className="form-group">
          <label>Category</label>
          <select value={form.category} onChange={update("category")}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Location</label>
          <input value={form.locationString} onChange={update("locationString")} placeholder="e.g. Kathmandu" />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea rows={6} value={form.description} onChange={update("description")} required />
        </div>
        <div className="form-group">
          <label>Image (optional)</label>
          <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
        </div>
        <button className="btn btn-brand" disabled={loading}>{loading ? "Publishing..." : "Publish"}</button>
      </form>
    </div>
  );
}
