import { useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client";
import { str } from "../api/helpers";

export default function FindByEmail() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const res = await client.get(`User/email/${encodeURIComponent(email)}`);
      const id = str(res.data, "id");
      if (id) navigate(`/users/${id}`);
    } catch {
      setError("No user found with that email.");
    }
  }

  return (
    <div className="card" style={{ maxWidth: 500, margin: "0 auto" }}>
      <h3>Find a user by email</h3>
      {error && <div className="alert alert-warning">{error}</div>}
      <form onSubmit={handleSubmit} className="d-flex gap-2">
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@example.com" required />
        <button className="btn btn-brand">Search</button>
      </form>
    </div>
  );
}
