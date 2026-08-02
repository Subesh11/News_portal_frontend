import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    setMenuOpen(false);
    signOut();
    navigate("/news");
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/news" className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 4 C18 9 15 13 10.5 16.5 C8.5 18 6 19.5 4 20 C4.5 18 6 15.5 7.5 13.5 C11 9 15 6 20 4 Z" />
              <path d="M8.5 15.5 L4 20" />
            </svg>
          </span>
          News<span className="accent">Portal</span>
        </Link>

        {/* Full text links - visible on wide screens, hidden under the
            hamburger below 860px (see .nav-links-secondary in index.css).
            Friends/Chat/Notifications live in the floating SideNav instead;
            Matches lives inside the News feed as a category. */}
        <div className="nav-links nav-links-secondary">
          <Link to="/profiles">Profiles</Link>
          {user && (
            <>
              {user.role === "Admin" && <Link to="/news/manage">Manage</Link>}
              {user.role === "Admin" && <Link to="/admin">Admin</Link>}
              {user.role === "Moderator" && <Link to="/moderator">Moderate</Link>}
              <Link to="/users">Users</Link>
            </>
          )}
        </div>

        <div style={{ flex: 1 }} />

        <div className="nav-actions">
          {user ? (
            <>
              <Link to="/profile/mine" className="nav-user">{user.name || "Me"}</Link>
              <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline-light btn-sm">Log in</Link>
              <Link to="/signup" className="btn btn-warning btn-sm">Sign up</Link>
            </>
          )}
          <ThemeToggle className="nav-theme-toggle" />
          <button className="nav-hamburger" onClick={() => setMenuOpen((o) => !o)} aria-label="Menu">
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      <div className={`nav-more-panel ${menuOpen ? "open" : ""}`}>
        <Link to="/profiles" onClick={closeMenu}>Profiles</Link>
        {user && (
          <>
            {user.role === "Admin" && <Link to="/news/manage" onClick={closeMenu}>Manage</Link>}
            {user.role === "Admin" && <Link to="/admin" onClick={closeMenu}>Admin</Link>}
            {user.role === "Moderator" && <Link to="/moderator" onClick={closeMenu}>Moderate</Link>}
            <Link to="/users" onClick={closeMenu}>Users</Link>
          </>
        )}
      </div>
    </nav>
  );
}
