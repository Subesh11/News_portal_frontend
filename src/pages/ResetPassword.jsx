import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import client from "../api/client";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get("token") || "");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await client.post("Reset/reset-password", { token: token.trim(), newPassword });
      setSuccess(true);
      setTimeout(() => navigate("/login", { state: { signUpSuccess: true } }), 1200);
    } catch {
      setError("Could not reset password. The link may have expired.");
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--np-bg)" }}>
      <div className="card auth-card">
        <div className="auth-card-mobile-brand" style={{ display: "flex" }}>
          <span className="brand-mark">N</span>News<span className="accent">Portal</span>
        </div>
        <h2>Reset your password</h2>
        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">Password reset! Redirecting to log in...</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Reset token</label>
            <input value={token} onChange={(e) => setToken(e.target.value)} required disabled={success} />
          </div>
          <div className="form-group">
            <label>New password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required disabled={success} />
          </div>
          <button className="btn btn-brand" style={{ width: "100%" }} disabled={success}>Reset password</button>
        </form>
        <p style={{ textAlign: "center", marginTop: "1.5rem" }}>
          <Link to="/login">Back to log in</Link>
        </p>
      </div>
    </div>
  );
}
