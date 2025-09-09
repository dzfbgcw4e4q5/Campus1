import React, { useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import image from "../assets/ai.jpg";
import "../Styles/Sidebar.css";
function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const sidebarRef = useRef(null);
  
  // Handle clicks outside sidebar to close it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sidebarRef.current && 
          !sidebarRef.current.contains(event.target) && 
          !event.target.closest('.colg_toggle_btn')) {
        sidebarRef.current.classList.remove('active');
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
      
      // If user is logged in but token has expired, perform logout
      if (isLoggedIn === "true" && tokenExpiration && new Date(tokenExpiration) <= new Date()) {
        handleLogout();
      }
    };
    
    // Check immediately on component mount
    checkSessionExpiration();
    
    // Setup interval to check every minute
    const sessionCheckInterval = setInterval(checkSessionExpiration, 60000);
    
    return () => {
      clearInterval(sessionCheckInterval);
    };
  }, []);
  
  // Unified logout function
  const handleLogout = async () => {
    try {
      // Get admin ID from localStorage to ensure we have it
      const adminProfile = JSON.parse(localStorage.getItem("adminProfile") || "{}");
      const adminId = adminProfile.id;
      
      if (!adminId) {
        console.error("No admin ID found in localStorage");
        throw new Error("No admin ID found");
      }
      
      // Call the backend logout endpoint to clear session token in database
      const response = await fetch(`${process.env.REACT_APP_BASE_URL || 'http://localhost:5000'}/api/auth/admin/logout`, {
        method: 'POST',
        credentials: 'include', // Important for session cookies
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ adminId }) // Send admin ID to backend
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
      // Always clear local storage and redirect, even if backend call fails
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("adminProfile");
      localStorage.removeItem("tokenExpiration");
      localStorage.removeItem("adminToken");
      
      // Redirect to login page
      navigate("/collage/login");
    }
  };
  
  const handleSidebarNav = (route) => () => {
    if (route) {
      navigate(`/collage${route}`);
      document.querySelector(".colg_menu")?.classList.remove("active");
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
          <img src={image} alt="Eddze Logo" />
        </div>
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