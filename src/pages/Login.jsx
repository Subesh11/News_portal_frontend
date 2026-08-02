import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import client from "../api/client";
import { useAuth, hasRealProfileId } from "../context/AuthContext";

export default function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await client.post("Auth/LogIn", { identifier, password });
      const token = res.data?.token || res.data?.Token;
      if (!token) {
        setError("Login succeeded but no token was returned by the API.");
        return;
      }
      const decoded = signIn(token);
      const dest = hasRealProfileId(decoded.profileId) ? (location.state?.from?.pathname || "/news") : "/profile/create";
      navigate(dest, { replace: true });
    } catch {
      setError("Invalid username/email or password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-intro">
        <div className="auth-intro-top">
          <div className="brand">
            <span className="brand-mark">N</span>News<span className="accent">Portal</span>
          </div>
          <h1 className="auth-intro-headline">Stories worth trusting, from people worth listening to.</h1>
          <p className="auth-intro-sub">
            NewsPortal blends verified local reporting with the everyday moments people
            choose to share — one feed, built by the community reading it.
          </p>
          <div className="auth-stats">
            
          </div>
        </div>

        
      </div>

      <div className="auth-form-side">
        <div className="card auth-card">
          <div className="auth-card-mobile-brand">
            <span className="brand-mark">N</span>News<span className="accent">Portal</span>
          </div>
          <h2>Welcome back</h2>
          <p className="text-muted">Log in to read and share news.</p>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email or username</label>
              <input value={identifier} onChange={(e) => setIdentifier(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <div style={{ textAlign: "right", marginTop: 4 }}>
                <Link to="/forgot-password" className="small">Forgot password?</Link>
              </div>
            </div>
            <button className="btn btn-brand" style={{ width: "100%" }} disabled={loading}>
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>
          <p style={{ textAlign: "center", marginTop: "1.5rem" }}>
            New here? <Link to="/signup">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
