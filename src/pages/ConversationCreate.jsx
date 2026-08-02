import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import client, { rootClient } from "../api/client";
import { asArray, str } from "../api/helpers";
import { useAuth } from "../context/AuthContext";

export default function ConversationCreate() {
  const [title, setTitle] = useState("");
  const [searchWord, setSearchWord] = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState([]); // [{id, name}]
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  // Search the people directory (the "profile" picker) instead of asking
  // the user to type/paste a raw user ID.
  useEffect(() => {
    const handle = setTimeout(() => {
      client.get("User", { params: { PageNumber: 1, PageSize: 10, SearchWord: searchWord } })
        .then((res) => setResults(asArray(res.data)))
        .catch(() => setResults([]));
    }, 250);
    return () => clearTimeout(handle);
  }, [searchWord]);

  function addPerson(person) {
    const id = str(person, "id");
    if (!id || selected.some((p) => p.id === id)) return;
    setSelected((s) => [...s, { id, name: str(person, "name", "Unknown") }]);
  }

  function removePerson(id) {
    setSelected((s) => s.filter((p) => p.id !== id));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (selected.length === 0) {
      setError("Add at least one person to the conversation.");
      return;
    }
    const userIds = Array.from(new Set([...selected.map((p) => p.id), user.userId]));
    setLoading(true);
    try {
      const res = await rootClient.post("CreateConversation", { title, userId: userIds });
      const id = str(res.data, "id");
      navigate(id ? `/conversations/${id}` : "/conversations");
    } catch {
      setError("Could not create conversation.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 600, margin: "0 auto" }}>
      <h3>Start a conversation</h3>
      {error && <div className="alert alert-warning">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Weekend plans" required />
        </div>

        <div className="form-group">
          <label>Add people</label>
          {selected.length > 0 && (
            <div className="people-picker-chips">
              {selected.map((p) => (
                <span className="people-picker-chip" key={p.id}>
                  {p.name}
                  <button type="button" onClick={() => removePerson(p.id)} aria-label={`Remove ${p.name}`}>×</button>
                </span>
              ))}
            </div>
          )}
          <input
            value={searchWord}
            onChange={(e) => setSearchWord(e.target.value)}
            placeholder="Search people by name..."
          />
          {searchWord.trim() && (
            <div className="people-picker-results">
              {results.length === 0 && <p className="text-muted small" style={{ padding: ".6rem .75rem", margin: 0 }}>No matches.</p>}
              {results.map((person, i) => {
                const id = str(person, "id");
                const name = str(person, "name", "Unknown");
                const already = selected.some((p) => p.id === id);
                return (
                  <div className="people-picker-row" key={id || i} onClick={() => !already && addPerson(person)}>
                    <div className="avatar-circle">{name[0]?.toUpperCase() || "?"}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: ".88rem" }}>{name}</div>
                      <div className="text-muted small">{str(person, "email")}</div>
                    </div>
                    {already && <span className="text-muted small">Added</span>}
                  </div>
                );
              })}
            </div>
          )}
          <div className="text-muted small" style={{ marginTop: ".4rem" }}>
            You're added automatically once the conversation is created.
          </div>
        </div>

        <button className="btn btn-brand" disabled={loading}>{loading ? "Creating..." : "Create"}</button>
      </form>
    </div>
  );
}
