import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import { BASE_URL } from "../../config";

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

  // Prefer backend profile, fallback to localStorage
  const name = profile?.name || adminProfile?.name || "Admin";
  const email = profile?.email || adminProfile?.email || "-";
  const phone = profile?.phone_no || adminProfile?.phone_no || "-";
  const colgId = profile?.colg_id || adminProfile?.colg_id || "-";
  // Prefer backend profile image, fallback to UI Avatars
  const imageUrl = (profile?.image_url || adminProfile?.image_url)
    ? (profile?.image_url || adminProfile?.image_url)
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1976d2&color=fff&size=128`;

  // Fetch university logo from programs table by admin colg_id
  const [universityLogo, setUniversityLogo] = useState(null);
  useEffect(() => {
    const adminProfile = localStorage.getItem("adminProfile") ? JSON.parse(localStorage.getItem("adminProfile")) : {};
    const colgId = adminProfile?.colg_id;
    if (!colgId) return;
    const fetchLogo = async () => {
      try {
        const baseUrl = process.env.REACT_APP_API_BASE_URL || `${BASE_URL}`;
        const res = await fetch(`${baseUrl}/api/programs?colg_id=${encodeURIComponent(colgId)}`);
        const data = await res.json();
        const logo = data.find(p => p.university_logo)?.university_logo;
        setUniversityLogo(logo || null);
      } catch {
        setUniversityLogo(null);
      }
    };
    fetchLogo();
  }, []);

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
        const res = await fetch(`${baseUrl}/api/admin/${adminProfile.id}`, { credentials: 'include' });
        if (!res.ok) return; // silent fallback to local data
        const data = await res.json();
        if (data) setProfile(data);
      } catch (_) {
        // ignore and keep local profile
      }
    };
    fetchProfile();
  }, [adminProfile?.id]);

  return (
    <div className="dashboard-root">
      <Sidebar />
      <main className="main-content">
        <header className="main-header">
          <h1>Profile</h1>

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
            <img src={universityLogo || imageUrl} alt={name} className="profile-avatar" onError={e => { e.target.onerror=null; e.target.src=`https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1976d2&color=fff&size=128`; }} />
            <h2 className="profile-name">{name}</h2>
            <div className="profile-detail profile-email">
              <i className="fa-solid fa-envelope"></i> {email}
            </div>
            <div className="profile-detail profile-contact">
              <i className="fa-solid fa-phone"></i> {phone}
            </div>
            <div className="profile-detail profile-university">
              <i className="fa-solid fa-university"></i> College ID: {colgId}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Profile;