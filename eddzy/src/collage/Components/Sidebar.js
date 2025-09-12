import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import image from "../assets/ai.jpg";
import "../Styles/Sidebar.css";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const sidebarRef = useRef(null);
  const [universityLogo, setUniversityLogo] = useState(null);
  const [showLogoEditModal, setShowLogoEditModal] = useState(false);
  const [logoFile, setLogoFile] = useState(null);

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
      const adminProfile = JSON.parse(localStorage.getItem("adminProfile") || "{}");
      const adminId = adminProfile.id;
      
      if (!adminId) {
        console.error("No admin ID found in localStorage");
        throw new Error("No admin ID found");
      }
      
      const response = await fetch(`${process.env.REACT_APP_BASE_URL || 'http://localhost:5000'}/api/auth/admin/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ adminId })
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
      navigate("/collage/login");
    }
  };
  
    const handleSidebarNav = (route) => () => {
      if (route) {
        // Special handling for exam-papers route
        if (route === "/exam-papers") {
          navigate("/collage/exam-papers");
        } else {
          navigate(`/collage${route}`);
        }
        document.querySelector(".colg_menu")?.classList.remove("active");
      }
    };

  // Fetch university logo
  useEffect(() => {
    const adminProfile = JSON.parse(localStorage.getItem("adminProfile") || "{}");
    const colgId = adminProfile?.colg_id;
    if (!colgId) return;
    const fetchLogo = async () => {
      try {
        const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
        const res = await fetch(`${baseUrl}/api/programs?colg_id=${encodeURIComponent(colgId)}`);
        const data = await res.json();
        const logo = data.find(p => p.university_logo)?.university_logo;
        setUniversityLogo(logo || null);
      } catch {
        setUniversityLogo(null);
      }
    };
    fetchLogo();
  }, [showLogoEditModal]);

  // Handle logo upload
  const handleLogoUpload = async (e) => {
    e.preventDefault();
    if (!logoFile) return;
    const adminProfile = JSON.parse(localStorage.getItem("adminProfile") || "{}");
    const colgId = adminProfile?.colg_id;
    if (!colgId) return;
    try {
      const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
      const res = await fetch(`${baseUrl}/api/programs?colg_id=${encodeURIComponent(colgId)}`);
      const data = await res.json();
      if (!data.length) return;
      const programId = data[0].id;
      const formData = new FormData();
      formData.append('university_logo', logoFile);
      await fetch(`${baseUrl}/api/programs/${programId}`, {
        method: 'PUT',
        body: formData
      });
      setShowLogoEditModal(false);
      setLogoFile(null);
    } catch {}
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
          <img 
            src={universityLogo || image} 
            alt="University Logo" 
            style={{width: 80, height: 80, objectFit: 'contain', borderRadius: '50%'}} 
            onClick={() => setShowLogoEditModal(true)}
          />
        </div>
        {showLogoEditModal && (
          <div className="logo-modal">
            <div className="logo-modal-content">
              <h3>Update University Logo</h3>
              <form onSubmit={handleLogoUpload}>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={e => setLogoFile(e.target.files[0])} 
                />
                <div className="logo-modal-actions">
                  <button type="submit">Upload</button>
                  <button type="button" onClick={() => setShowLogoEditModal(false)}>Cancel</button>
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
              className={location.pathname === "/collage/dashboard" ? "active" : ""}
            >
              <i className="fa-solid fa-gauge"></i>
              <span>Dashboard</span>
            </li>
            <li
              id="usersMenu"
              onClick={handleSidebarNav("/users")}
              className={location.pathname === "/collage/users" ? "active" : ""}
            >
              <i className="fa-solid fa-users"></i>
              <span>Users</span>
            </li>
            <li
              id="programsMenu"
              onClick={handleSidebarNav("/programs")}
              className={location.pathname === "/collage/programs" ? "active" : ""}
            >
              <i className="fa-solid fa-layer-group"></i>
              <span>Programs</span>
            </li>
            <li
              id="contentMenu"
              onClick={handleSidebarNav("/content")}
              className={location.pathname === "/collage/content" ? "active" : ""}
            >
              <i className="fa-solid fa-book-open"></i>
              <span>Content</span>
            </li>

            <li
              id="examPapersMenu"
              onClick={handleSidebarNav("/exam-papers")}
              className={location.pathname === "/collage/exam-papers" ? "active" : ""}
            >
              <i className="fa-solid fa-file-lines"></i>
              <span>Exam Papers</span>
            </li>
    
            <li
              id="notificationsMenu"
              onClick={handleSidebarNav("/notifications")}
              className={location.pathname === "/collage/notifications" ? "active" : ""}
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