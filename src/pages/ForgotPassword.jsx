import { Link } from "react-router-dom";
import { useState } from "react";
import client from "../api/client";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess(false);
    try {
      await client.post("Reset/forgot-password", JSON.stringify(email), {
        headers: { "Content-Type": "application/json" },
      });
      setSuccess(true);
    } catch {
      setError("Could not send a reset link. Check the email and try again.");
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--np-bg)" }}>
      <div className="card auth-card">
        <div className="auth-card-mobile-brand" style={{ display: "flex" }}>
          <span className="brand-mark">N</span>News<span className="accent">Portal</span>
        </div>
        <h2>Forgot your password?</h2>
        <p className="text-muted">We'll email you a reset link.</p>
        {error && <div className="alert alert-danger">{error}</div>}
        {success && (
          <div className="alert alert-success">
            Check your email for a reset link. Already have a token?{" "}
            <Link to="/reset-password">Enter it here</Link>.
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <button className="btn btn-brand" style={{ width: "100%" }}>Send reset link</button>
        </form>
        <p style={{ textAlign: "center", marginTop: "1.5rem" }}>
          <Link to="/login">Back to log in</Link>
        </p>
      </div>
    </div>
  );
}
