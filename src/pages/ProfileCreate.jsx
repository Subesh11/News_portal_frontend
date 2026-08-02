import { useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client";
import { fileToBase64 } from "../api/helpers";
import { useAuth } from "../context/AuthContext";

export default function ProfileCreate() {
  const [form, setForm] = useState({ name: "", bio: "", gender: "", age: "", loacationName: "", interest: "", status: "Active" });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [profilePicFile, setProfilePicFile] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function pickAvatar(e) {
    const file = e.target.files?.[0] || null;
    setAvatarFile(file);
    setAvatarPreview(file ? URL.createObjectURL(file) : null);
  }

  function pickProfilePic(e) {
    const file = e.target.files?.[0] || null;
    setProfilePicFile(file);
    setProfilePicPreview(file ? URL.createObjectURL(file) : null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = { ...form };
      if (avatarFile) payload.avatar = await fileToBase64(avatarFile);
      if (profilePicFile) payload.profilePic = await fileToBase64(profilePicFile);

      const res = await client.post("Profile/Create", payload);
      // ProfileService.CreateProfileAsync re-issues a JWT with the profileId
      // claim now populated, and returns it via ServiceResponseDto(true, newToken)
      // - so the token lands in `message`, not `data`. There's no profile "id"
      // field in the response at all; the new token is the only source of it.
      const newToken = res.data?.message || res.data?.Message;
      if (res.data?.success === false || !newToken) {
        setError("Profile creation did not return a new session token. Please log out and back in.");
        return;
      }
      signIn(newToken);
      navigate("/news");
    } catch {
      setError("Could not create profile. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 700, margin: "0 auto" }}>
      <h2>Set up your profile</h2>
      <p className="text-muted">This is what other members will see.</p>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label>Avatar</label>
            <div className="d-flex gap-2 align-center">
              <div className="avatar-circle" style={{ width: 56, height: 56, overflow: "hidden", fontSize: "1.4rem" }}>
                {avatarPreview
                  ? <img src={avatarPreview} alt="Avatar preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : (form.name[0]?.toUpperCase() || "?")}
              </div>
              <input type="file" accept="image/*" onChange={pickAvatar} />
            </div>
          </div>
          <div className="form-group">
            <label>Profile picture</label>
            <div className="d-flex gap-2 align-center">
              <div className="avatar-circle" style={{ width: 56, height: 56, overflow: "hidden", fontSize: "1.4rem", background: "#6b6d78" }}>
                {profilePicPreview
                  ? <img src={profilePicPreview} alt="Profile picture preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : "🖼"}
              </div>
              <input type="file" accept="image/*" onChange={pickProfilePic} />
            </div>
          </div>
        </div>
        <div className="form-group">
          <label>Display name</label>
          <input value={form.name} onChange={update("name")} required />
        </div>
        <div className="form-group">
          <label>Bio</label>
          <textarea rows={3} value={form.bio} onChange={update("bio")} placeholder="Tell us about yourself" />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Gender</label>
            <select value={form.gender} onChange={update("gender")}>
              <option value="">Prefer not to say</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label>Age</label>
            <input type="number" min="13" max="120" value={form.age} onChange={update("age")} />
          </div>
          <div className="form-group">
            <label>Location</label>
            <input value={form.loacationName} onChange={update("loacationName")} placeholder="e.g. Kathmandu" />
          </div>
        </div>
        <div className="form-group">
          <label>Interests</label>
          <input value={form.interest} onChange={update("interest")} placeholder="e.g. Sports, Technology" />
        </div>
        <button className="btn btn-brand" disabled={loading}>{loading ? "Creating..." : "Create profile"}</button>
      </form>
    </div>
  );
}
