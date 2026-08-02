import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import client from "../api/client";

export default function SignUp() {
  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmPassword: "",
    dateOfBirth: "", phoneNo: "", status: "Active",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await client.post("Auth/SignUp", form);
      navigate("/login", { state: { signUpSuccess: true } });
    } catch (err) {
      setError(err.response?.data || "Sign up failed. Please check your details and try again.");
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
          <h1 className="auth-intro-headline">Your neighborhood has a story. Bring it here.</h1>
          <p className="auth-intro-sub">
            Publish news, share a personal moment, or just follow along — NewsPortal
            is built around the categories and locations that matter to you.
          </p>
          
        </div>

        
      </div>

      <div className="auth-form-side">
        <div className="card auth-card">
          <div className="auth-card-mobile-brand">
            <span className="brand-mark">N</span>News<span className="accent">Portal</span>
          </div>
          <h2>Create your account</h2>
          <p className="text-muted">Join the News Portal community.</p>
          {error && <div className="alert alert-danger">{String(error)}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full name</label>
              <input value={form.name} onChange={update("name")} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email} onChange={update("email")} required />
            </div>
            <div className="form-group">
              <label>Phone number</label>
              <input value={form.phoneNo} onChange={update("phoneNo")} placeholder="+9779800000000" />
            </div>
            <div className="form-group">
              <label>Date of birth</label>
              <input type="date" value={form.dateOfBirth} onChange={update("dateOfBirth")} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Password</label>
                <input type="password" value={form.password} onChange={update("password")} required />
              </div>
              <div className="form-group">
                <label>Confirm password</label>
                <input type="password" value={form.confirmPassword} onChange={update("confirmPassword")} required />
              </div>
            </div>
            <button className="btn btn-brand" style={{ width: "100%" }} disabled={loading}>
              {loading ? "Signing up..." : "Sign up"}
            </button>
          </form>
          <p style={{ textAlign: "center", marginTop: "1.5rem" }}>
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
