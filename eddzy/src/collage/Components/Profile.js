import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import { BASE_URL } from "../../config";

import "../Styles/Profile.css";

function Profile() {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  // Load admin profile saved at login: { id, fullName, email }
  const adminProfile = useMemo(() => {
    try {
      const raw = localStorage.getItem("adminProfile");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const [profile, setProfile] = useState(null);

  const fullName = profile?.fullName || adminProfile?.fullName || "Admin";
  const email = profile?.email || adminProfile?.email || "-";
  const phone = profile?.phone || "-";
  const degree = profile?.degree || "-";
  const university = profile?.university || "-";
  const gradYear = profile?.graduation_year ? String(profile.graduation_year) : "-";

  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    fullName
  )}&background=1976d2&color=fff&size=128`;

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css";
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  // Fetch full profile from backend if we have an admin id
  useEffect(() => {
    const fetchProfile = async () => {
      if (!adminProfile?.id) return;
      try {
        const baseUrl = process.env.REACT_APP_API_BASE_URL || `${BASE_URL}`;
        const res = await fetch(`${baseUrl}/api/admin/${adminProfile.id}`);
        if (!res.ok) return; // silent fallback to local data
        const data = await res.json();
        if (data?.admin) setProfile(data.admin);
      } catch (_) {
        // ignore and keep local profile
      }
    };
    fetchProfile();
    // run once when admin id is available
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminProfile?.id]);

  return (
    <div className="dashboard-root">
      <Sidebar />
      <main className="main-content">
        <header className="main-header">
          <h1>Profile</h1>
          <div className="main-search">
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button>
              <i className="fa-solid fa-magnifying-glass"></i>
            </button>
          </div>
          <div className="main-actions">
            <button>
              <i className="fa-solid fa-bell"></i>
            </button>
            <button onClick={() => navigate("/collage/profile")}>
              <i className="fa-solid fa-user"></i>
            </button>
          </div>
        </header>
        <section className="profile-section">
          <div className=" profile-card">
            <img src={avatarUrl} alt={fullName} className="profile-avatar" />
            <h2 className="profile-name">{fullName}</h2>
            <div className="profile-detail profile-email">
              <i className="fa-solid fa-envelope"></i> {email}
            </div>
            <div className="profile-detail profile-contact">
              <i className="fa-solid fa-phone"></i> {phone}
            </div>
            <div className="profile-detail profile-degree">
              <i className="fa-solid fa-graduation-cap"></i> {degree}
            </div>
            <div className="profile-detail profile-university">
              <i className="fa-solid fa-university"></i> {university}
            </div>
            <div className="profile-detail profile-year">
              <i className="fa-solid fa-calendar"></i> Year: {gradYear}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Profile;