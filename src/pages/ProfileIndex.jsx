import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";
import { asArray, str } from "../api/helpers";

export default function ProfileIndex() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get("Profile/GetAllProfile")
      .then((res) => setProfiles(asArray(res.data)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 style={{ marginBottom: "1.5rem" }}>Community Profiles</h2>
      {loading && <div className="page-loading">Loading...</div>}
      {!loading && profiles.length === 0 && <div className="alert alert-light">No profiles to show yet.</div>}
      <div className="grid grid-2">
        {profiles.map((p, i) => {
          const name = str(p, "name", "Unknown");
          const bio = str(p, "bio");
          const id = str(p, "id") || str(p, "profileId");
          const avatar = str(p, "avatar");
          const shortBio = bio.length > 60 ? bio.slice(0, 60) + "…" : bio;
          return (
            <div className="card d-flex gap-2 align-center" key={i}>
              <div className="avatar-circle" style={{ overflow: "hidden" }}>
                {avatar
                  ? <img src={`data:image/jpeg;base64,${avatar}`} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : (name[0]?.toUpperCase() || "?")}
              </div>
              <div style={{ flex: 1 }}>
                <h6 className="mb-0">{name}</h6>
                <p className="text-muted small mb-0">{shortBio}</p>
              </div>
              {id && <Link to={`/profile/${id}`} className="btn btn-outline-dark btn-sm">View</Link>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
