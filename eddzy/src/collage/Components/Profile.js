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
  
  // NEW: Use direct URL for admin photo
  const [adminPhotoUrl, setAdminPhotoUrl] = useState(null);
  
  // Prefer backend profile image, fallback to UI Avatars
  const imageUrl = adminPhotoUrl || 
    (profile?.image_url || adminProfile?.image_url)
    ? (adminPhotoUrl || profile?.image_url || adminProfile?.image_url)
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1976d2&color=fff&size=128`;

  // Fetch admin photo directly - NEW APPROACH
  useEffect(() => {
    if (!adminProfile?.id) return;
    
    const fetchAdminPhoto = async () => {
      try {
        const baseUrl = process.env.REACT_APP_API_BASE_URL || `${BASE_URL}`;
        const timestamp = Date.now(); // Cache busting
        const photoUrl = `${baseUrl}/api/auth/admin/photo/${adminProfile.id}?t=${timestamp}`;
        
        // Check if the photo exists by making a HEAD request first
        const headResponse = await fetch(photoUrl, {
          method: 'HEAD',
          credentials: 'include'
        });
        
        if (headResponse.ok) {
          // Photo exists, use the URL directly
          setAdminPhotoUrl(photoUrl);
        } else {
          // Photo doesn't exist, try to get from programs
          const colgId = adminProfile?.colg_id;
          if (colgId) {
            const res = await fetch(`${baseUrl}/api/programs?colg_id=${encodeURIComponent(colgId)}&t=${timestamp}`);
            const data = await res.json();
            const logo = data.find(p => p.university_logo)?.university_logo;
            
            if (logo) {
              // Convert Buffer to base64 if it's a Buffer
              if (logo.type === 'Buffer') {
                const base64String = btoa(
                  new Uint8Array(logo.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
                );
                setAdminPhotoUrl(`data:image/jpeg;base64,${base64String}`);
              } else {
                setAdminPhotoUrl(logo);
              }
            } else {
              // No logo found, clear the URL
              setAdminPhotoUrl(null);
            }
          } else {
            setAdminPhotoUrl(null);
          }
        }
      } catch (error) {
        console.error('Error fetching admin photo:', error);
        // Fallback to default
        setAdminPhotoUrl(null);
      }
    };
    
    fetchAdminPhoto();
  }, [adminProfile?.id]);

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

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState(null);

  // Password validation function
  const validatePassword = (password) => {
    const errors = [];
    
    // Check length
    if (password.length < 8) {
      errors.push("Password must be at least 8 characters long");
    }
    
    // Check for at least one uppercase letter
    if (!/[A-Z]/.test(password)) {
      errors.push("Password must contain at least one uppercase letter");
    }
    
    // Check for at least one lowercase letter
    if (!/[a-z]/.test(password)) {
      errors.push("Password must contain at least one lowercase letter");
    }
    
    // Check for at least one special character
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push("Password must contain at least one special character");
    }
    
    return errors;
  };

  // Change password handler
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordStatus(null);
    
    // Basic validation
    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordStatus({ error: true, msg: "All fields are required." });
      return;
    }
    
    // Check if new password is the same as old password
    if (oldPassword === newPassword) {
      setPasswordStatus({ error: true, msg: "New password must be different from current password." });
      return;
    }
    
    if (newPassword !== confirmPassword) {
      setPasswordStatus({ error: true, msg: "New passwords do not match." });
      return;
    }
    
    // Validate password complexity
    const passwordErrors = validatePassword(newPassword);
    if (passwordErrors.length > 0) {
      setPasswordStatus({ error: true, msg: passwordErrors.join(". ") });
      return;
    }
    
    try {
      const baseUrl = process.env.REACT_APP_API_BASE_URL || `${BASE_URL}`;
      const res = await fetch(`${baseUrl}/api/auth/admin/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          oldPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (res.status === 401 || data?.error === "Unauthorized") {
        // Session expired or unauthorized, force logout
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("adminProfile");
        window.location.href = "/college/login";
        return;
      }
      if (!res.ok) {
        setPasswordStatus({ error: true, msg: data?.msg || data?.error || "Failed to change password." });
      } else {
        setPasswordStatus({ error: false, msg: "Password changed successfully." });
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setShowChangePassword(false);
      }
    } catch (e) {
      setPasswordStatus({ error: true, msg: "Server error. Please try again." });
    }
  };

  return (
    <div className="dashboard-root">
      <Sidebar />
      <main className="main-content">
        <header className="main-header">
          <h1>Profile</h1>

          <div className="main-actions">
            <button onClick={() => navigate("/college/notifications")}>
              <i className="fa-solid fa-bell"></i>
            </button>
            <button onClick={() => navigate("/college/profile")}>
              <i className="fa-solid fa-user"></i>
            </button>
          </div>
        </header>
        <section className="profile-section">
          <div className="profile-card">
            {adminPhotoUrl ? (
              <img 
                src={adminPhotoUrl} 
                alt={name} 
                className="profile-avatar" 
                onError={(e) => {
                  // If direct URL fails, fallback to UI avatar
                  e.target.onerror = null;
                  e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1976d2&color=fff&size=128`;
                }}
              />
            ) : (
              <img 
                src={imageUrl} 
                alt={name} 
                className="profile-avatar" 
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1976d2&color=fff&size=128`;
                }}
              />
            )}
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
            {/* Change Password Button */}
            <button
              className="profile-change-password-btn"
              style={{ marginTop: 20, padding: "8px 16px", borderRadius: 6, background: "#1976d2", color: "#fff", border: "none", cursor: "pointer" }}
              onClick={() => setShowChangePassword((v) => !v)}
            >
              {showChangePassword ? "Cancel" : "Change Password"}
            </button>
            {/* Refresh Photo Button */}

            {/* Change Password Form */}
            {showChangePassword && (
              <form className="profile-change-password-form" style={{ marginTop: 16, width: "100%", maxWidth: 350 }} onSubmit={handleChangePassword}>
                <div style={{ marginBottom: 10 }}>
                  <label style={{ fontWeight: 500 }}>Old Password</label>
                  <input
                    type="password"
                    value={oldPassword}
                    onChange={e => setOldPassword(e.target.value)}
                    style={{ width: "100%", padding: 8, borderRadius: 4, border: "1px solid #ccc" }}
                  />
                </div>
                <div style={{ marginBottom: 10 }}>
                  <label style={{ fontWeight: 500 }}>New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    style={{ width: "100%", padding: 8, borderRadius: 4, border: "1px solid #ccc" }}
                  />
                  <div style={{ fontSize: "12px", color: "#666", marginTop: "4px" }}>
                    Password must be at least 8 characters with one uppercase, one lowercase, and one special character.
                  </div>
                </div>
                <div style={{ marginBottom: 10 }}>
                  <label style={{ fontWeight: 500 }}>Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    style={{ width: "100%", padding: 8, borderRadius: 4, border: "1px solid #ccc" }}
                  />
                </div>
                {passwordStatus && (
                  <div style={{
                    color: passwordStatus.error ? "#d32f2f" : "#388e3c",
                    marginBottom: 10,
                    fontWeight: 500
                  }}>
                    {passwordStatus.msg}
                  </div>
                )}
                <button
                  type="submit"
                  style={{
                    background: "#388e3c",
                    color: "#fff",
                    padding: "8px 16px",
                    borderRadius: 6,
                    border: "none",
                    cursor: "pointer",
                    fontWeight: 600
                  }}
                >
                  Update Password
                </button>
              </form>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Profile;