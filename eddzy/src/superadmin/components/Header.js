import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../../config";
// Backend base URL – change via REACT_APP_API_BASE if needed
const BACKEND_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}`;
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
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordError, setPasswordError] = useState('');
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
    if (!token) return;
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
        // Add cache buster so the browser fetches the new image
        const abs = buildImageUrl(res.data.image_url, true);
        setProfilePic(abs || DEFAULT_AVATAR);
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
    // Confirm delete action
    const ok = window.confirm("Are you sure you want to delete your profile photo?");
    if (!ok) return;
    try {
      await axios.delete(`${BACKEND_BASE}/api/auth/superadmin/photo`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfilePic(DEFAULT_AVATAR);
      localStorage.removeItem("adminImageUrl");
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const handleImgError = () => {
    // Graceful fallback if photo not found or broken
    if (profilePic !== DEFAULT_AVATAR) {
      setProfilePic(DEFAULT_AVATAR);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
    setPasswordError('');
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    
    // Validate passwords
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setPasswordError('All fields are required');
      return;
    }
    
    // Check if current password and new password are the same
    if (passwordData.currentPassword === passwordData.newPassword) {
      setPasswordError('New password must be different from current password');
      return;
    }
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    
    // Enhanced password validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(passwordData.newPassword)) {
      setPasswordError('Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character');
      return;
    }
    
    const token = localStorage.getItem("adminToken");
    if (!token) {
      setPasswordError('Authentication error. Please log in again.');
      return;
    }
    
    try {
      const res = await axios.post(
        `${BACKEND_BASE}/api/auth/superadmin/change-password`,
        {
          oldPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      if (res.data && res.data.msg) {
        alert('Password updated successfully!');
        setShowChangePasswordModal(false);
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      }
    } catch (err) {
      console.error("Change password failed", err);
      setPasswordError(err.response?.data?.msg || 'Failed to change password');
    }
  };

  return (
    <>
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
                <li>
                  <button
                    className="dropdown-item admindropdown-item d-flex align-items-center"
                    onClick={() => setShowChangePasswordModal(true)}
                  >
                    <i className="fas fa-key text-primary me-2"></i> Change Password
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>

      {/* Change Password Modal - Mobile Optimized and Centered */}
      {showChangePasswordModal && (
        <div 
          className="modal fade show d-block" 
          tabIndex="-1" 
          style={{ 
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <div 
            className="modal-dialog modal-dialog-centered" 
            style={{ 
              maxWidth: '500px',
              width: '90%',
              margin: '0 auto'
            }}
          >
            <div className="modal-content">
              <div className="modal-header border-bottom-0 pb-0">
                <h5 className="modal-title fw-bold">Change Password</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setShowChangePasswordModal(false)}
                  aria-label="Close"
                ></button>
              </div>
              <div className="modal-body pt-2">
                {passwordError && (
                  <div className="alert alert-danger d-flex align-items-center" role="alert">
                    <i className="fas fa-exclamation-circle me-2"></i>
                    <div>{passwordError}</div>
                  </div>
                )}
                <form onSubmit={handleChangePasswordSubmit}>
                  <div className="mb-4">
                    <label htmlFor="currentPassword" className="form-label fw-medium">
                      Current Password
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="fas fa-lock text-muted"></i>
                      </span>
                      <input
                        type="password"
                        className="form-control border-start-0"
                        id="currentPassword"
                        name="currentPassword"
                        value={passwordData.currentPassword}
                        onChange={handlePasswordChange}
                        placeholder="Enter current password"
                        required
                        style={{ fontSize: '16px' }} /* Prevents zoom on iOS */
                      />
                    </div>
                  </div>
                  <div className="mb-4">
                    <label htmlFor="newPassword" className="form-label fw-medium">
                      New Password
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="fas fa-key text-muted"></i>
                      </span>
                      <input
                        type="password"
                        className="form-control border-start-0"
                        id="newPassword"
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        placeholder="Enter new password"
                        required
                        style={{ fontSize: '16px' }} /* Prevents zoom on iOS */
                      />
                    </div>
                    <div className="form-text text-muted mt-1">
                      Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character
                    </div>
                  </div>
                  <div className="mb-4">
                    <label htmlFor="confirmPassword" className="form-label fw-medium">
                      Confirm New Password
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="fas fa-check-circle text-muted"></i>
                      </span>
                      <input
                        type="password"
                        className="form-control border-start-0"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        placeholder="Confirm new password"
                        required
                        style={{ fontSize: '16px' }} /* Prevents zoom on iOS */
                      />
                    </div>
                  </div>
                  <div className="d-flex flex-column flex-sm-row gap-2 justify-content-end mt-4">
                    <button 
                      type="button" 
                      className="btn btn-secondary w-100 w-sm-auto" 
                      onClick={() => setShowChangePasswordModal(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary w-100 w-sm-auto">
                      <i className="fas fa-save me-2"></i>
                      Update Password
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}