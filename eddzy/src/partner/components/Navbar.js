import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { BASE_URL } from "../../config"; 
import { FiMenu, FiX } from "react-icons/fi";
import '../styles/Dashboard.css';

// Helper to decode JWT and get expiration time
function getTokenExpiration(token) {
  if (!token) return 0;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000; // ms
  } catch {
    return 0;
  }
}

function isTokenExpired(token) {
  const exp = getTokenExpiration(token);
  // Add a 5-second buffer to account for clock discrepancies
  return exp < Date.now() - 5000;
}

const Navbar = ({ isMobileMenuOpen, setIsMobileMenuOpen }) => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [partnerId, setPartnerId] = useState(null);
  const [tokenChecked, setTokenChecked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  

  // Initialize authentication state
  useEffect(() => {
    const checkAuthStatus = () => {
      const loggedIn = localStorage.getItem("isLoggedIn") === "true";
      setIsLoggedIn(loggedIn);
      
      if (loggedIn) {
        const partnerData = JSON.parse(localStorage.getItem("partnerData") || "{}");
        if (partnerData && partnerData.id) {
          setPartnerId(partnerData.id);
        }
      }
      
      setIsAuthenticating(false);
    };
    
    checkAuthStatus();
  }, []);

  // Token validation and expiration handling
  useEffect(() => {
    if (!isLoggedIn) return;
    
    const token = localStorage.getItem('partnerToken');
    if (!token) {
      handleLogout();
      setTokenChecked(true);
      return;
    }
    
    if (isTokenExpired(token)) {
      handleLogout();
      setTokenChecked(true);
      return;
    }
    
    // Set up expiration timer
    const expTime = getTokenExpiration(token);
    const timeLeft = expTime - Date.now();
    
    if (timeLeft > 0) {
      const logoutTimer = setTimeout(() => {
        handleLogout();
      }, timeLeft);
      
      setTokenChecked(true);
      return () => clearTimeout(logoutTimer);
    } else {
      handleLogout();
      setTokenChecked(true);
    }
  }, [isLoggedIn, navigate]);

  // Fetch notification count
  useEffect(() => {
    if (partnerId && isLoggedIn) {
      fetchNotificationCount();
    }
  }, [partnerId, isLoggedIn]);

  const fetchNotificationCount = async () => {
  try {
    const token = localStorage.getItem('partnerToken');
    if (!token) return;
    
    const response = await fetch(`${BASE_URL}/api/partner-notifications?partnerId=${partnerId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (response.status === 401) {
      handleLogout();
      return;
    }
    
    if (!response.ok) throw new Error("Failed to fetch notifications");
    const data = await response.json();
    
    // Only count unread notifications
    const unreadNotifications = data.filter(notification => 
      notification.status === 'unread' || notification.read_status === 'unread'
    );
    setUnreadCount(unreadNotifications.length);
  } catch (error) {
    console.error("Error fetching notification count:", error);
    setUnreadCount(0);
  }
};

const markNotificationAsRead = async (notificationId) => {
  try {
    const token = localStorage.getItem('partnerToken');
    if (!token) return;
    
    const response = await fetch(`${BASE_URL}/api/partner-notifications/${notificationId}/read-status`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ readStatus: 'read' })
    });
    
    if (response.status === 401) {
      handleLogout();
      return;
    }
    
    if (!response.ok) throw new Error("Failed to mark notification as read");
    
    // Decrease the unread count
    setUnreadCount(prev => Math.max(0, prev - 1));
  } catch (error) {
    console.error("Error marking notification as read:", error);
  }
};



  // Periodic partner existence check
  useEffect(() => {
    let interval;
    
    const checkPartnerExists = async () => {
      const token = localStorage.getItem('partnerToken');
      const partnerData = JSON.parse(localStorage.getItem("partnerData") || '{}');
      if (!token || !partnerData?.id) return;
      
      try {
        const res = await fetch(`${BASE_URL}/api/partners/${partnerData.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (res.status === 404) {
          // Partner deleted, logout immediately
          handleLogout();
        }
      } catch (e) {
        console.error("Error checking partner existence:", e);
      }
    };
    
    // Only start checking after token has been validated
    if (tokenChecked && isLoggedIn) {
      interval = setInterval(checkPartnerExists, 30000); // every 30 seconds
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [navigate, tokenChecked, isLoggedIn]);

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("partnerToken");
    localStorage.removeItem("partnerData");
    setIsLoggedIn(false);
    navigate("/");
  };
  
  // Handle window resize to close mobile menu on desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setIsMobileMenuOpen(false);
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setIsMobileMenuOpen]);
  
  // Close mobile menu on route change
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
  
  // Close mobile menu when clicking outside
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

  // Show loading state while authenticating
  if (isAuthenticating) {
    return (
      <div className="navbar-loading">
        <div className="loading-spinner">Verifying session...</div>
      </div>
    );
  }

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
              {unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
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
              // Add this to the notification link in the navbar
            <NavLink
              to="/partner/notifications"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              🔔 Notifications
              {unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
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