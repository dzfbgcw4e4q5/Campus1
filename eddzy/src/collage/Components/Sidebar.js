import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import image from "../assets/ai.jpg";
import "../Styles/Sidebar.css";
import { BASE_URL } from "../../config";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const sidebarRef = useRef(null);
  const [universityLogo, setUniversityLogo] = useState(null);
  const [showLogoEditModal, setShowLogoEditModal] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [adminProfile, setAdminProfile] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(null);
  const [logoUrl, setLogoUrl] = useState(null); // Direct URL to the logo

  // Load admin profile from localStorage
  useEffect(() => {
    const profile = JSON.parse(localStorage.getItem("adminProfile") || "{}");
    setAdminProfile(profile);
  }, []);

  // Handle clicks outside sidebar to close it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target) &&
        !event.target.closest('.colg_toggle_btn') &&
        !event.target.closest('.logo-modal')
      ) {
        sidebarRef.current.classList.remove('active');
        setShowLogoEditModal(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  // Session expiration check
  useEffect(() => {
    const checkSessionExpiration = () => {
      const isLoggedIn = localStorage.getItem("isLoggedIn");
      const tokenExpiration = localStorage.getItem("tokenExpiration");
      
      if (isLoggedIn === "true" && tokenExpiration && new Date(tokenExpiration) <= new Date()) {
        handleLogout();
      }
    };
    
    checkSessionExpiration();
    const sessionCheckInterval = setInterval(checkSessionExpiration, 60000);
    
    return () => {
      clearInterval(sessionCheckInterval);
    };
  }, []);
  
  // Unified logout function
  const handleLogout = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BASE_URL || BASE_URL}/api/auth/admin/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ adminId: adminProfile?.id })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error("Backend logout failed:", errorData.error);
        throw new Error(errorData.error || "Logout failed");
      }
      
      const data = await response.json();
      console.log("Logout successful:", data.msg);
    } catch (error) {
      console.error("Error during logout:", error);
    } finally {
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("adminProfile");
      localStorage.removeItem("tokenExpiration");
      localStorage.removeItem("adminToken");
      navigate("/");
    }
  };
  
    const handleSidebarNav = (route) => () => {
      if (route) {
        if (route === "/exam-papers") {
          navigate("/college/exam-papers");
        } else {
          navigate(`/college${route}`);
        }
        document.querySelector(".colg_menu")?.classList.remove("active");
      }
    };

  // Fetch admin photo directly
  useEffect(() => {
    if (!adminProfile?.id) return;
    
    const fetchAdminPhoto = async () => {
      try {
        const baseUrl = process.env.REACT_APP_API_BASE_URL || BASE_URL;
        const timestamp = Date.now(); // Cache busting
        const photoUrl = `${baseUrl}/api/auth/admin/photo/${adminProfile.id}?t=${timestamp}`;
        
        // Check if the photo exists by making a HEAD request first
        const headResponse = await fetch(photoUrl, {
          method: 'HEAD',
          credentials: 'include'
        });
        
        if (headResponse.ok) {
          // Photo exists, use the URL directly
          setLogoUrl(photoUrl);
          setUniversityLogo(null); // Clear the fallback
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
                setUniversityLogo(`data:image/jpeg;base64,${base64String}`);
              } else {
                setUniversityLogo(logo);
              }
            } else {
              // No logo found, use default
              setUniversityLogo(null);
              setLogoUrl(null);
            }
          } else {
            setUniversityLogo(null);
            setLogoUrl(null);
          }
        }
      } catch (error) {
        console.error('Error fetching admin photo:', error);
        // Fallback to default
        setUniversityLogo(null);
        setLogoUrl(null);
      }
    };
    
    fetchAdminPhoto();
  }, [adminProfile?.id, showLogoEditModal]); // Only re-fetch when admin ID changes or modal opens

  // Handle logo upload
  const handleLogoUpload = async (e) => {
    e.preventDefault();
    
    // Reset states
    setUploading(true);
    setUploadError(null);
    setUploadSuccess(null);
    
    // Check if file is selected
    if (!logoFile) {
      setUploadError("Please select a file to upload");
      setUploading(false);
      return;
    }
    
    // Check admin profile
    if (!adminProfile?.id) {
      setUploadError("Admin ID not found. Please log in again.");
      setUploading(false);
      return;
    }
    
    console.log("Starting logo upload...");
    console.log("File details:", {
      name: logoFile.name,
      size: logoFile.size,
      type: logoFile.type
    });
    console.log("Admin ID:", adminProfile.id);
    
    try {
      const baseUrl = process.env.REACT_APP_API_BASE_URL || BASE_URL;
      
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('profile_photo', logoFile);
      
      console.log("FormData created. Preparing to send request...");
      
      // Log the exact URL we're trying to hit
      const uploadUrl = `${baseUrl}/api/auth/admin/photo`;
      console.log("Upload URL:", uploadUrl);
      
      // Send the request
      const response = await fetch(uploadUrl, {
        method: 'PUT',
        credentials: 'include',
        body: formData
      });
      
      console.log("Response received. Status:", response.status);
      console.log("Response headers:", response.headers);
      
      // Check if response is OK
      if (response.ok) {
        console.log("Response is OK. Parsing JSON...");
        const data = await response.json();
        console.log('Logo uploaded successfully:', data);
        setUploadSuccess("Logo uploaded successfully!");
        
        // Create a new URL with timestamp to force refresh
        const newLogoUrl = `${baseUrl}/api/auth/admin/photo/${adminProfile.id}?t=${Date.now()}`;
        console.log("New logo URL:", newLogoUrl);
        
        // Set the new URL directly
        setLogoUrl(newLogoUrl);
        setUniversityLogo(null); // Clear any fallback
        
        // Close modal after successful upload
        setTimeout(() => {
          setShowLogoEditModal(false);
          setLogoFile(null);
        }, 1500);
      } else {
        // Handle error response
        console.log("Response not OK. Getting response text...");
        const contentType = response.headers.get('content-type');
        console.log("Content-Type:", contentType);
        
        let errorMessage = `Server returned ${response.status}`;
        
        if (contentType && contentType.includes('application/json')) {
          try {
            const errorData = await response.json();
            console.error("Error response JSON:", errorData);
            errorMessage = errorData.error || errorData.message || errorMessage;
          } catch (e) {
            console.error("Failed to parse error JSON:", e);
          }
        } else {
          try {
            const errorText = await response.text();
            console.error("Error response text:", errorText);
            errorMessage = `${errorMessage}: ${errorText.substring(0, 100)}`;
          } catch (e) {
            console.error("Failed to get error text:", e);
          }
        }
        
        setUploadError(errorMessage);
      }
    } catch (error) {
      console.error('Error uploading logo:', error);
      setUploadError(error.message || 'Failed to upload logo');
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <button
        className="colg_toggle_btn"
        onClick={() => {
          document.querySelector(".colg_menu")?.classList.toggle("active");
        }}
      >
        <i className="fa-solid fa-bars"></i>
      </button>
      <aside ref={sidebarRef} className="colg_menu">
        <div className="colg_logo">
          {logoUrl ? (
            <img 
              src={logoUrl} 
              alt="University Logo" 
              style={{width: 80, height: 80, objectFit: 'contain', borderRadius: '50%'}} 
              onClick={() => setShowLogoEditModal(true)}
              onError={(e) => {
                // If direct URL fails, fallback to university logo
                e.target.onerror = null;
                e.target.src = universityLogo || image;
              }}
            />
          ) : (
            <img 
              src={universityLogo || image} 
              alt="University Logo" 
              style={{width: 80, height: 80, objectFit: 'contain', borderRadius: '50%'}} 
              onClick={() => setShowLogoEditModal(true)}
            />
          )}
        </div>
        {showLogoEditModal && (
          <div className="logo-modal">
            <div className="logo-modal-content">
              <h3>Update University Logo</h3>
              {uploadSuccess && (
                <div className="success-message" style={{color: 'green', marginBottom: '10px'}}>
                  {uploadSuccess}
                </div>
              )}
              {uploadError && (
                <div className="error-message" style={{color: 'red', marginBottom: '10px'}}>
                  {uploadError}
                </div>
              )}
              <form onSubmit={handleLogoUpload}>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={e => {
                    setLogoFile(e.target.files[0]);
                    setUploadError(null);
                    setUploadSuccess(null);
                  }} 
                />
                <div className="logo-modal-actions">
                  <button type="submit" disabled={uploading}>
                    {uploading ? 'Uploading...' : 'Upload'}
                  </button>
                  <button type="button" onClick={() => {
                    setShowLogoEditModal(false);
                    setUploadError(null);
                    setUploadSuccess(null);
                  }}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
        <nav className="colg_menu_items">
          <ul>
            <li
              id="dashboardMenu"
              onClick={handleSidebarNav("/dashboard")}
              className={location.pathname === "/college/dashboard" ? "active" : ""}
            >
              <i className="fa-solid fa-gauge"></i>
              <span>Dashboard</span>
            </li>
            <li
              id="usersMenu"
              onClick={handleSidebarNav("/users")}
              className={location.pathname === "/college/users" ? "active" : ""}
            >
              <i className="fa-solid fa-users"></i>
              <span>Users</span>
            </li>
            <li
              id="programsMenu"
              onClick={handleSidebarNav("/programs")}
              className={location.pathname === "/college/programs" ? "active" : ""}
            >
              <i className="fa-solid fa-layer-group"></i>
              <span>Programs</span>
            </li>

            <li
              id="examPapersMenu"
              onClick={handleSidebarNav("/exam-papers")}
              className={location.pathname === "/college/exam-papers" ? "active" : ""}
            >
              <i className="fa-solid fa-file-lines"></i>
              <span>Exam Papers</span>
            </li>
    
            <li
              id="notificationsMenu"
              onClick={handleSidebarNav("/notifications")}
              className={location.pathname === "/college/notifications" ? "active" : ""}
            >
              <i className="fa-solid fa-bell"></i>
              <span>Notifications</span>
            </li>
            <li className="colg_signout" onClick={handleLogout}>
              <i className="fa-solid fa-sign-out-alt"></i>
              <span>Sign Out</span>
            </li>
          </ul>
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;