import { useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client";

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function PersonalPostCreate() {
  const [form, setForm] = useState({
    title: "", description: "", specificLocation: "", dateOfExperience: "", locationName: "", privacy: "0",
  });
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
      await client.post("PersonalPost/create", payload);
      navigate("/personal-posts");
    } catch {
      setError("Could not publish this post. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 700, margin: "0 auto" }}>
      <h2>Share a personal experience</h2>
      <p className="text-muted">Tell the community about something that happened to you.</p>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input value={form.title} onChange={update("title")} required />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea rows={6} value={form.description} onChange={update("description")} required />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Specific location</label>
            <input value={form.specificLocation} onChange={update("specificLocation")} placeholder="e.g. Pokhara Lakeside" />
          </div>
          <div className="form-group">
            <label>Date of experience</label>
            <input type="date" value={form.dateOfExperience} onChange={update("dateOfExperience")} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Location name</label>
            <input value={form.locationName} onChange={update("locationName")} placeholder="e.g. Kathmandu" />
          </div>
          <div className="form-group">
            <label>Privacy</label>
            <select value={form.privacy} onChange={update("privacy")}>
              <option value="0">Public</option>
              <option value="1">Friends</option>
              <option value="2">Private</option>
            </select>
          </div>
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
