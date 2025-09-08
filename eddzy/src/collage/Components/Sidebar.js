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
  
  const handleSidebarNav = (route) => () => {
    if (route) {
      navigate(`/collage${route}`);
      document.querySelector(".colg_menu")?.classList.remove("active");
    }
  };
  
  const handleSignOut = () => {
    localStorage.removeItem("isLoggedIn");
    alert("You have been signed out.");
    navigate("/collage/login");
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
              id="notificationsMenu"
              onClick={handleSidebarNav("/notifications")}
              className={location.pathname === "/collage/notifications" ? "active" : ""}
            >
              <i className="fa-solid fa-bell"></i>
              <span>Notifications</span>
            </li>
            <li className="colg_signout" onClick={handleSignOut}>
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