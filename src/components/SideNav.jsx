import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function isActive(path, current) {
  return current === path || current.startsWith(path + "/");
}

// Floating vertical icon bar, pinned to the right edge - Friends/Chat/
// Notifications live here instead of the top navbar so they're reachable
// from anywhere without competing for navbar space.
export default function SideNav() {
  const { user } = useAuth();
  const location = useLocation();
  const path = location.pathname;

  if (!user) return null;

  const items = [
    {
      to: "/friends",
      label: "Friends",
      icon: (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="8" r="3" />
          <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
          <path d="M16 8.5c1.4.3 2.5 1.6 2.5 3s-1.1 2.7-2.5 3" />
          <path d="M17.5 14.3c1.9.5 3.5 2 3.5 4.2" />
        </svg>
      ),
    },
    {
      to: "/conversations",
      label: "Chat",
      icon: (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 5.5h16v10H9l-4 3.5v-3.5H4v-10Z" />
        </svg>
      ),
    },
    {
      to: "/notifications",
      label: "Notifications",
      icon: (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 10a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5H4.5S6 14 6 10Z" />
          <path d="M10.3 19a1.8 1.8 0 0 0 3.4 0" />
        </svg>
      ),
    },
  ];

  return (
    <div className="side-nav">
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className={`side-nav-item ${isActive(item.to, path) ? "active" : ""}`}
          title={item.label}
        >
          <span className="side-nav-icon">{item.icon}</span>
          <span className="side-nav-label">{item.label}</span>
        </Link>
      ))}
    </div>
  );
}
