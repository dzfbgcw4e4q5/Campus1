import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";

import "../Styles/Profile.css";

function Profile() {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  // Load admin profile saved at login: { id, name, email, phone_no, colg_id, image_url }
  const adminProfile = useMemo(() => {
    try {
      const raw = localStorage.getItem("adminProfile");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const [profile, setProfile] = useState(null);

  const name = profile?.name || adminProfile?.name || "Admin";
  const email = profile?.email || adminProfile?.email || "-";
  const phone = profile?.phone_no || adminProfile?.phone_no || "-";
  const collegeId = profile?.colg_id || adminProfile?.colg_id || "-";
  const imageUrl = profile?.image_url || adminProfile?.image_url;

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
        const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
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

  // Handle avatar rendering with cache-busting for fresh image fetch
  const avatar = imageUrl ? (
    <img
      src={`${imageUrl}?t=${Date.now()}`}
      alt={name}
      className="profile-avatar"
      onError={(e) => {
        e.target.onerror = null; // Prevent infinite loop
        e.target.style.display = 'none'; // Hide broken image
        e.target.nextSibling.style.display = 'block'; // Show fallback icon
      }}
    />
  ) : (
    <div className="profile-avatar profile-avatar-placeholder">
      <i className="fa-solid fa-user"></i>
    </div>
  );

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
          <div className="profile-card">
            {avatar}
            {imageUrl && (
              <div className="profile-avatar profile-avatar-placeholder" style={{ display: 'none' }}>
                <i className="fa-solid fa-user"></i>
              </div>
            )}
            <h2 className="profile-name">{name}</h2>
            <div className="profile-detail profile-email">
              <i className="fa-solid fa-envelope"></i> {email}
            </div>
            <div className="profile-detail profile-contact">
              <i className="fa-solid fa-phone"></i> {phone}
            </div>
            <div className="profile-detail profile-college">
              <i className="fa-solid fa-building"></i> College ID: {collegeId}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Profile;