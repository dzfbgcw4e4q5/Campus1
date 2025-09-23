import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { BASE_URL } from "../../config"; 
import { FiMenu, FiX } from "react-icons/fi";
import '../styles/Dashboard.css';

const Navbar = ({ isMobileMenuOpen, setIsMobileMenuOpen }) => {
  const navigate = useNavigate();
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  const [unreadCount, setUnreadCount] = useState(0);
  const [partnerId, setPartnerId] = useState(null);

  useEffect(() => {
    if (isLoggedIn) {
      const partnerData = JSON.parse(localStorage.getItem("partnerData") || "{}");
      if (partnerData && partnerData.id) {
        setPartnerId(partnerData.id);
      }
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (partnerId) {
      fetchNotificationCount();
    }
  }, [partnerId]);

  const fetchNotificationCount = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/partner-notifications?partnerId=${partnerId}`);
      if (!response.ok) throw new Error("Failed to fetch notifications");
      const data = await response.json();
      setUnreadCount(data.length);
    } catch (error) {
      console.error("Error fetching notification count:", error);
      setUnreadCount(0);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("partnerToken");
    localStorage.removeItem("partnerData");
    navigate("/partner/login");
  };
  
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setIsMobileMenuOpen(false);
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setIsMobileMenuOpen]);
  
  useEffect(() => {
    const handleRouteChange = () => {
      if (window.innerWidth <= 768) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('popstate', handleRouteChange);
    
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, [setIsMobileMenuOpen]);
  
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (isMobileMenuOpen) {
        const navbar = document.querySelector('.mobile-navbar');
        const menuButton = document.querySelector('.mobile-menu-button');
        
        if (navbar && !navbar.contains(e.target) && menuButton && !menuButton.contains(e.target)) {
          setIsMobileMenuOpen(false);
        }
      }
    };

    if (isMobileMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isMobileMenuOpen, setIsMobileMenuOpen]);
  
  if (!isLoggedIn) {
    return null;
  }

  return (
    <>
      {/* Only show menu button when sidebar is closed */}
      {!isMobileMenuOpen && (
        <div className="mobile-menu-button" onClick={() => setIsMobileMenuOpen(true)}>
          <FiMenu size={24} />
        </div>
      )}
      
      <nav className="desktop-navbar">
        <div className="nav-content">
          <div className="nav-header">
            <div className="nav-logo">
              <span>Partner Portal</span>
            </div>
          </div>
          <div className="nav-links">
            <NavLink
              to="/partner/dashboard"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              📊 Dashboard
            </NavLink>
            <NavLink
              to="/partner/administration"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              🏢 Administration
            </NavLink>
            <NavLink
              to="/partner/users"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              👥 Users
            </NavLink>
            <NavLink
              to="/partner/payment-history"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              💳 Payment History
            </NavLink>
            <NavLink
              to="/partner/contact"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              📞 Contact
            </NavLink>

            <NavLink
              to="/partner/notifications"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              🔔 Notifications

            </NavLink>
          </div>
          <button className="logout-button" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </nav>
      
      {isMobileMenuOpen && (
        <nav className="mobile-navbar">
          <div className="nav-content">
            <div className="mobile-navbar-header">
              <div className="nav-logo">
                <span>Partner Portal</span>
              </div>
              <button 
                className="mobile-navbar-close" 
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <FiX size={24} />
              </button>
            </div>
            <div className="nav-links">
              <NavLink
                to="/partner/dashboard"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                📊 Dashboard
              </NavLink>
              <NavLink
                to="/partner/administration"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                🏢 Administration
              </NavLink>
              <NavLink
                to="/partner/users"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                👥 Users
              </NavLink>
              <NavLink
                to="/partner/payment-history"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                💳 Payment History
              </NavLink>
              <NavLink
                to="/partner/contact"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                📞 Contact
              </NavLink>

              <NavLink
                to="/partner/notifications"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                🔔 Notifications

              </NavLink>
            </div>
            <button className="logout-button" onClick={handleLogout}>
              🚪 Logout
            </button>
          </div>
        </nav>
      )}
      
      {isMobileMenuOpen && (
        <div 
          className="mobile-menu-overlay" 
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
};

export default Navbar;