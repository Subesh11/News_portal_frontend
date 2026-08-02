import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import client from "../api/client";
import { str } from "../api/helpers";

// Fixes a real gap from earlier: PUT /api/User/{id} was never wired up before.
// The endpoint takes the full User entity, so we fetch it first and only
// change the editable fields, preserving whatever else (password hash, etc.)
// the API returned.
export default function UserEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [original, setOriginal] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    client.get(`User/${id}`).then((res) => {
      setOriginal(res.data);
      setForm({
        name: str(res.data, "name"),
        email: str(res.data, "email"),
        phoneNo: str(res.data, "phoneNo"),
        dateOfBirth: str(res.data, "dateOfBirth")?.slice(0, 10),
        role: str(res.data, "role"),
        status: str(res.data, "status"),
      });
    });
  }, [id]);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await client.put(`User/${id}`, { ...original, ...form, id });
      navigate(`/users/${id}`);
    } catch {
      setError("Could not update user.");
    }
  }

  if (!form) return <div className="page-loading">Loading...</div>;

  return (
    <div className="card" style={{ maxWidth: 600, margin: "0 auto" }}>
      <h2>Edit user</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group"><label>Name</label><input value={form.name} onChange={update("name")} /></div>
        <div className="form-group"><label>Email</label><input type="email" value={form.email} onChange={update("email")} /></div>
        <div className="form-group"><label>Phone</label><input value={form.phoneNo} onChange={update("phoneNo")} /></div>
        <div className="form-group"><label>Date of birth</label><input type="date" value={form.dateOfBirth} onChange={update("dateOfBirth")} /></div>
        <div className="form-row">
          <div className="form-group">
            <label>Role</label>
            <select value={form.role} onChange={update("role")}>
              <option value="User">User</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          <div className="form-group">
            <label>Status</label>
            <select value={form.status} onChange={update("status")}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
        <button className="btn btn-brand">Save changes</button>
      </form>
    </div>
  );
}
