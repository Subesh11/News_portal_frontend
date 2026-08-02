import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import client from "../api/client";
import { str, fileToBase64 } from "../api/helpers";

export default function ProfileEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [existingAvatar, setExistingAvatar] = useState("");
  const [existingProfilePic, setExistingProfilePic] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [profilePicFile, setProfilePicFile] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    client.get(`Profile/GetProfileThroughId/${id}`).then((res) => {
      const p = res.data;
      setForm({
        name: str(p, "name"), bio: str(p, "bio"), gender: str(p, "gender"),
        interest: str(p, "interest"), status: str(p, "status") || "Active",
      });
      setExistingAvatar(str(p, "avatar"));
      setExistingProfilePic(str(p, "profilePic"));
    });
  }, [id]);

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
    try {
      const payload = { id, ...form };
      if (avatarFile) payload.avatar = await fileToBase64(avatarFile);
      if (profilePicFile) payload.profilePic = await fileToBase64(profilePicFile);
      await client.put(`Profile/UpdateProfile/${id}`, payload);
      navigate(`/profile/${id}`);
    } catch {
      setError("Could not update profile.");
    }
  }

  if (!form) return <div className="page-loading">Loading...</div>;

  const avatarSrc = avatarPreview || (existingAvatar ? `data:image/jpeg;base64,${existingAvatar}` : null);
  const profilePicSrc = profilePicPreview || (existingProfilePic ? `data:image/jpeg;base64,${existingProfilePic}` : null);

  return (
    <div className="card" style={{ maxWidth: 700, margin: "0 auto" }}>
      <h2>Edit your profile</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label>Avatar</label>
            <div className="d-flex gap-2 align-center">
              <div className="avatar-circle" style={{ width: 56, height: 56, overflow: "hidden", fontSize: "1.4rem" }}>
                {avatarSrc
                  ? <img src={avatarSrc} alt="Avatar preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : (form.name[0]?.toUpperCase() || "?")}
              </div>
              <input type="file" accept="image/*" onChange={pickAvatar} />
            </div>
          </div>
          <div className="form-group">
            <label>Profile picture</label>
            <div className="d-flex gap-2 align-center">
              <div className="avatar-circle" style={{ width: 56, height: 56, overflow: "hidden", fontSize: "1.4rem", background: "#6b6d78" }}>
                {profilePicSrc
                  ? <img src={profilePicSrc} alt="Profile picture preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : "🖼"}
              </div>
              <input type="file" accept="image/*" onChange={pickProfilePic} />
            </div>
          </div>
        </div>
        <div className="form-group">
          <label>Display name</label>
          <input value={form.name} onChange={update("name")} />
        </div>
        <div className="form-group">
          <label>Bio</label>
          <textarea rows={3} value={form.bio} onChange={update("bio")} />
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
            <label>Interests</label>
            <input value={form.interest} onChange={update("interest")} />
          </div>
        </div>
        <button className="btn btn-brand">Save changes</button>
      </form>
    </div>
  );
}
