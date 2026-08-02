import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";
import { asArray, str, imgSrc } from "../api/helpers";

export default function MatchesIndex() {
  const [matches, setMatches] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get("Matches")
      .then((res) => setMatches(asArray(res.data)))
      .catch((err) => setError(`Could not load matches (${err.response?.status ?? "network error"}).`))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="d-flex justify-between align-center" style={{ marginBottom: "1.5rem" }}>
        <h2>Live Matches</h2>
        <Link to="/matches/create" className="btn btn-brand">+ New match</Link>
      </div>
      {loading && <div className="page-loading">Loading...</div>}
      {error && <div className="alert alert-warning">{error}</div>}
      {!loading && !error && matches.length === 0 && <div className="alert alert-light">No matches yet.</div>}
      <div className="grid grid-3">
        {matches.map((m, i) => {
          const image = str(m, "image");
          const ended = !!str(m, "endTime");
          return (
            <div className="card match-card" key={i}>
              <div className="match-card-image">
                {image && <img src={imgSrc(image)} alt={str(m, "title")} />}
                <span className={`badge match-card-status ${ended ? "badge-secondary" : "badge-success"}`}>
                  {ended ? "Ended" : "Live"}
                </span>
              </div>
              <h5 style={{ marginTop: ".75rem" }}>{str(m, "title")}</h5>
              <p className="text-muted small">Host: {str(m, "hostName")}</p>
              <Link to={`/matches/${str(m, "id")}`} className="btn btn-outline-dark btn-sm">View</Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
