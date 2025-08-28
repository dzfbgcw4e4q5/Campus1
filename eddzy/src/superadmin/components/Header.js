import React, { useEffect, useRef, useState } from "react";
import axios from "axios";

export default function Header({ toggleSidebar }) {
  const [adminName, setAdminName] = useState("Admin");
  const [profilePic, setProfilePic] = useState("https://via.placeholder.com/80");
  const fileInputRef = useRef(null);

  // Load from API/localStorage on mount and on login change
  useEffect(() => {
    const applyFromStorage = () => {
      const token = localStorage.getItem("adminToken");
      const storedName = localStorage.getItem("adminUsername");
      const storedUrl = localStorage.getItem("adminImageUrl");
      if (storedName) setAdminName(storedName);
      if (storedUrl) setProfilePic(storedUrl);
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
      const res = await axios.get("http://localhost:5000/api/auth/superadmin/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const { username, image_url } = res.data || {};
      if (username) {
        setAdminName(username);
        localStorage.setItem("adminUsername", username);
      }
      if (image_url) {
        setProfilePic(image_url);
        localStorage.setItem("adminImageUrl", image_url);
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
    if (!token) return;

    const form = new FormData();
    form.append("profile", file);
    try {
      const res = await axios.put("http://localhost:5000/api/auth/superadmin/photo", form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.image_url) {
        setProfilePic(res.data.image_url);
        localStorage.setItem("adminImageUrl", res.data.image_url);
      }
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      e.target.value = "";
    }
  };

  const handleDelete = async () => {
    const token = localStorage.getItem("adminToken");
    if (!token) return;
    try {
      await axios.delete("http://localhost:5000/api/auth/superadmin/photo", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfilePic("https://via.placeholder.com/80");
      localStorage.removeItem("adminImageUrl");
    } catch (err) {
      console.error("Delete failed", err);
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
                  <i className="fas fa-upload text-primary me-2"></i> Upload Profile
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
                  <i className="fas fa-trash-alt me-2"></i> Delete Profile
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
}
