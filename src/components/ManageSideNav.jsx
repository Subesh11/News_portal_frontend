import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function isActive(path, current) {
  return current === path || current.startsWith(path + "/");
}

// Docked left sidebar for admin moderation tools. Shown alongside the News
// Manage and Users pages so an admin can jump straight between "approve /
// delete a post" and "delete a user" without going back through the navbar.
// Only ever rendered for Admins (each page importing this also checks role,
// but we guard here too so it's safe to drop in anywhere).
export default function ManageSideNav() {
  const { user } = useAuth();
  const location = useLocation();
  const path = location.pathname;

  if (user?.role !== "Admin") return null;

  const items = [
    {
      to: "/admin",
      icon: "🛠️",
      label: "Admin dashboard",
      hint: "Post moderation, users, notifications, rewards",
    },
    {
      to: "/news/manage",
      icon: "✅",
      label: "Approve posts",
      hint: "Approve or disapprove a news post",
    },
    {
      to: "/news/manage",
      icon: "🗑️",
      label: "Delete post",
      hint: "Remove a news post",
    },
    {
      to: "/users",
      icon: "🚫",
      label: "Delete user",
      hint: "Find a user and remove their account",
    },
  ];

  return (
    <nav className="manage-side-nav" aria-label="Manage">
      <div className="manage-side-nav-heading">Manage</div>
      {items.map((item, i) => (
        <Link
          key={item.label + i}
          to={item.to}
          className={`manage-side-nav-item ${isActive(item.to, path) ? "active" : ""}`}
          title={item.hint}
        >
          <span className="manage-side-nav-icon">{item.icon}</span>
          <span className="manage-side-nav-label">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
