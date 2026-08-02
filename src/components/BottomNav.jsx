import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function isActive(path, current) {
  return current === path || current.startsWith(path + "/");
}

// Just the two core content tabs. Creating a post happens from inside the
// News/Personal pages themselves (a "+ New post" / "+ Share" button in their
// header) rather than as a separate bottom-nav destination.
export default function BottomNav() {
  const { user } = useAuth();
  const location = useLocation();
  const path = location.pathname;

  if (!user) return null;

  return (
    <nav className="bottom-nav">
      <div className="bottom-nav-inner bottom-nav-inner-2">
        <Link to="/news" className={`bottom-nav-item ${isActive("/news", path) ? "active" : ""}`}>
          <span className="bottom-nav-icon">📰</span>
          News
        </Link>
        <Link to="/personal-posts" className={`bottom-nav-item ${isActive("/personal-posts", path) ? "active" : ""}`}>
          <span className="bottom-nav-icon">🧑‍🤝‍🧑</span>
          Personal
        </Link>
      </div>
    </nav>
  );
}
