import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import client from "../api/client";

export default function ProfileRewards() {
  const { id } = useParams();
  const [count, setCount] = useState(null);
  const [error, setError] = useState("");

  function load() {
    client.get(`Reward/${id}/count`)
      .then((res) => setCount(res.data?.rewardCount ?? res.data?.RewardCount ?? 0))
      .catch(() => setError("Could not load reward count."));
  }
  useEffect(load, [id]);

  return (
    <div className="card" style={{ maxWidth: 500, margin: "0 auto" }}>
      <h3>Reward points</h3>
      {error ? <div className="alert alert-warning">{error}</div> : <p style={{ fontSize: "2.5rem", fontWeight: 700 }}>{count}</p>}
      <hr />
      <p className="text-muted small">Spend 100 points to publish an ad in the news feed.</p>
      <Link to="/news/create-ad" className="btn btn-outline-warning btn-sm">Publish an ad</Link>
    </div>
  );
}
