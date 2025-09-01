import React, { useEffect, useRef, useState } from "react";
import axios from "axios";

// Backend base URL – change via REACT_APP_API_BASE if needed
const BACKEND_BASE = process.env.REACT_APP_API_BASE || "http://localhost:5000";

// Inline default avatar icon (self-contained, no extra assets)
const DEFAULT_AVATAR = 'data:image/svg+xml;utf8,\
<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">\
  <rect width="80" height="80" rx="40" fill="%23e9ecef"/>\
  <circle cx="40" cy="30" r="14" fill="%2399a1ab"/>\
  <path d="M20 66c0-11 9-20 20-20s20 9 20 20" fill="%2399a1ab"/>\
</svg>';

// Ensure we use an absolute image URL and optionally add a cache buster
const buildImageUrl = (url, cacheBust = false) => {
  if (!url) return null;
  const absolute = /^https?:\/\//i.test(url) ? url : `${BACKEND_BASE}${url.startsWith("/") ? url : `/${url}`}`;
  return cacheBust ? `${absolute}${absolute.includes("?") ? "&" : "?"}t=${Date.now()}` : absolute;
};

export default function Header({ toggleSidebar }) {
  const [adminName, setAdminName] = useState("Admin");
  const [profilePic, setProfilePic] = useState(DEFAULT_AVATAR);
  const fileInputRef = useRef(null);

  // Load from API/localStorage on mount and on login change
  useEffect(() => {
    const applyFromStorage = () => {
      const token = localStorage.getItem("adminToken");
      const storedName = localStorage.getItem("adminUsername");
      const storedUrl = localStorage.getItem("adminImageUrl");
      if (storedName) setAdminName(storedName);
      if (storedUrl) setProfilePic(buildImageUrl(storedUrl) || DEFAULT_AVATAR);
      if (token) fetchMe(token);
    };
    applyFromStorage();
    const handler = () => applyFromStorage();
    window.addEventListener("adminLoginStateChange", handler);
    return () => window.removeEventListener("adminLoginStateChange", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMe = async (token) => {
    try {
      const res = await axios.get(`${BACKEND_BASE}/api/auth/superadmin/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const { username, image_url } = res.data || {};
      if (username) {
        setAdminName(username);
        localStorage.setItem("adminUsername", username);
      }
      if (image_url) {
        const absolute = buildImageUrl(image_url);
        setProfilePic(absolute || DEFAULT_AVATAR);
        localStorage.setItem("adminImageUrl", image_url); // store relative from API, rebuild later
      }
    } catch (e) {
      // ignore if not logged in
    }
  };

  const handleClickUpload = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const token = localStorage.getItem("adminToken");
    if (!token) {
      alert("Not authenticated. Please log in again.");
      return;
    }

    // Confirm update action
    const ok = window.confirm("Are you sure you want to update your profile photo?");
    if (!ok) {
      e.target.value = "";
      return;
    }

    const form = new FormData();
    form.append("profile", file);
    try {
      const res = await axios.put(`${BACKEND_BASE}/api/auth/superadmin/photo`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.image_url) {
        const abs = buildImageUrl(res.data.image_url, true);
        setProfilePic(abs || DEFAULT_AVATAR);
        localStorage.setItem("adminImageUrl", res.data.image_url);
        // Re-fetch to ensure state aligns with DB
        await fetchMe(token);
        alert("Profile photo updated successfully.");
      } else {
        alert("Upload succeeded but no image URL returned.");
      }
    } catch (err) {
      console.error("Upload failed", err);
      alert(err.response?.data?.msg || "Upload failed.");
    } finally {
      e.target.value = "";
    }
  };

  const handleDelete = async () => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      alert("Not authenticated. Please log in again.");
      return;
    }

    // Confirm delete action
    const ok = window.confirm("Are you sure you want to delete your profile photo?");
    if (!ok) return;

    try {
      const res = await axios.delete(`${BACKEND_BASE}/api/auth/superadmin/photo`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.removed) {
        setProfilePic(DEFAULT_AVATAR);
        localStorage.removeItem("adminImageUrl");
        await fetchMe(token);
        alert("Profile photo deleted.");
      } else {
        alert("Delete request sent, but no confirmation received.");
      }
    } catch (err) {
      console.error("Delete failed", err);
      alert(err.response?.data?.msg || "Delete failed.");
    }
  };

  const handleImgError = () => {
    // Graceful fallback if photo not found or broken
    if (profilePic !== DEFAULT_AVATAR) {
      setProfilePic(DEFAULT_AVATAR);
    }
  };

  return (
    <nav className="navbar adminnavbar navbar-expand-lg shadow-sm bg-white fixed-top">
      <div className="container-fluid">
        {/* Hamburger (left) */}
        <button className="btn adminbtn-outline-primary me-2" onClick={toggleSidebar}>
          <i className="fas fa-bars"></i>
        </button>

        {/* Right side: Admin name + profile */}
        <div className="ms-auto d-flex align-items-center gap-2">
          <span className="fw-semibold text-dark">{adminName}</span>

          <div className="dropdown">
            <button className="btn p-0 border-0 bg-transparent" data-bs-toggle="dropdown">
              <img
                src={profilePic}
                alt="Profile"
                onError={handleImgError}
                className="rounded-circle"
                style={{
                  width: 40,
                  height: 40,
                  objectFit: "cover",
                  border: "2px solid #0d6efd",
                  cursor: "pointer",
                }}
              />
            </button>

            <ul className="dropdown-menu dropdown-menu-end admindropdown-menu">
              <li>
                <button
                  className="dropdown-item admindropdown-item d-flex align-items-center"
                  onClick={handleClickUpload}
                >
                  <i className="fas fa-upload text-primary me-2"></i> Update Profile Photo
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleFileChange}
                />
              </li>
              <li>
                <button
                  className="dropdown-item admindropdown-item d-flex align-items-center text-danger"
                  onClick={handleDelete}
                >
                  <i className="fas fa-trash-alt me-2"></i> Delete Profile Photo
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
}