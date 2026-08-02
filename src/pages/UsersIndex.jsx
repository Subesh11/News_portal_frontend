import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import client from "../api/client";
import { asArray, str } from "../api/helpers";
import { useAuth } from "../context/AuthContext";
import ManageSideNav from "../components/ManageSideNav";

export default function UsersIndex() {
  const { user: currentUser } = useAuth();
  const [params, setParams] = useSearchParams();
  const searchWord = params.get("searchWord") || "";
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [input, setInput] = useState(searchWord);

  useEffect(() => {
    client.get("User", { params: { PageNumber: 1, PageSize: 10, SearchWord: searchWord } })
      .then((res) => setUsers(asArray(res.data)))
      .catch((err) => setError(`Could not load users (${err.response?.status ?? "network error"}).`));
  }, [searchWord]);

  return (
    <div className="manage-layout">
      {currentUser?.role === "Admin" && <ManageSideNav />}
      <div className="manage-layout-content">
        <div className="d-flex justify-between align-center" style={{ marginBottom: "1.5rem" }}>
          <h2>Users</h2>
          <Link to="/users/find" className="btn btn-outline-dark btn-sm">Find by email</Link>
        </div>
        <form className="d-flex gap-2" style={{ marginBottom: "1.5rem" }} onSubmit={(e) => { e.preventDefault(); setParams({ searchWord: input }); }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search users..." />
          <button className="btn btn-outline-dark">Search</button>
        </form>

        {error && <div className="alert alert-warning">{error}</div>}
        {!error && users.length === 0 && <div className="alert alert-light">No users found.</div>}
        {!error && users.length > 0 && (
          <div className="card" style={{ padding: ".5rem" }}>
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={i}>
                    <td>{str(u, "name")}</td>
                    <td>{str(u, "email")}</td>
                    <td><span className="badge badge-secondary">{str(u, "role")}</span></td>
                    <td style={{ textAlign: "right" }}>
                      <Link to={`/users/${str(u, "id")}`} className="btn btn-outline-dark btn-sm">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
