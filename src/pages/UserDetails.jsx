import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import client from "../api/client";
import { str } from "../api/helpers";
import { useAuth } from "../context/AuthContext";
import ManageSideNav from "../components/ManageSideNav";

export default function UserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState(null);

  useEffect(() => {
    client.get(`User/${id}`).then((res) => setUser(res.data));
  }, [id]);

  async function del() {
    if (!confirm("Delete this user?")) return;
    await client.delete(`User/${id}`);
    navigate("/users");
  }

  if (!user) return <div className="page-loading">Loading...</div>;

  return (
    <div className="manage-layout">
      {currentUser?.role === "Admin" && <ManageSideNav />}
      <div className="manage-layout-content">
        <div className="card" style={{ maxWidth: 600, margin: "0 auto" }}>
          <h2>{str(user, "name")}</h2>
          <table>
            <tbody>
              <tr><td><strong>Email</strong></td><td>{str(user, "email")}</td></tr>
              <tr><td><strong>Phone</strong></td><td>{str(user, "phoneNo")}</td></tr>
              <tr><td><strong>Role</strong></td><td>{str(user, "role")}</td></tr>
              <tr><td><strong>Status</strong></td><td>{str(user, "status")}</td></tr>
              <tr><td><strong>Date of birth</strong></td><td>{str(user, "dateOfBirth")}</td></tr>
              <tr><td><strong>Reward count</strong></td><td>{str(user, "rewardCount")}</td></tr>
            </tbody>
          </table>
          <div className="d-flex gap-2" style={{ marginTop: "1rem" }}>
            <Link to={`/users/${id}/edit`} className="btn btn-outline-dark btn-sm">Edit</Link>
            {currentUser?.role === "Admin" && (
              <button className="btn btn-outline-danger btn-sm" onClick={del}>Delete user</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
