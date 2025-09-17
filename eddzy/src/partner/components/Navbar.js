import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { BASE_URL } from "../../config"; // Adjusted the import path

const Navbar = () => {
  const navigate = useNavigate();
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  // State for notifications
  const [unreadCount, setUnreadCount] = useState(0);
  const [partnerId, setPartnerId] = useState(null);

  // Get partner ID from localStorage
  useEffect(() => {
    if (isLoggedIn) {
      const partnerData = JSON.parse(localStorage.getItem("partnerData") || "{}");
      if (partnerData && partnerData.id) {
        setPartnerId(partnerData.id);
      }
    }
  }, [isLoggedIn]);

  // Fetch notification count when partnerId is available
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
  
  if (!isLoggedIn) {
    return null;
  }

  return (
    <nav style={styles.navbar}>
      <div style={styles.navContent}>
        <div style={styles.navLinks}>
          <NavLink
            to="/partner/dashboard"
            style={({ isActive }) => ({
              ...styles.navLink,
              backgroundColor: isActive ? "#b3d9ff" : "transparent",
              color: isActive ? "#fff" : "#333",
            })}
          >
            📊 Dashboard
          </NavLink>
          <NavLink
            to="/partner/administration"
            style={({ isActive }) => ({
              ...styles.navLink,
              backgroundColor: isActive ? "#b3d9ff" : "transparent",
              color: isActive ? "#fff" : "#333",
            })}
          >
            🏢 Administration
          </NavLink>
          <NavLink
            to="/partner/users"
            style={({ isActive }) => ({
              ...styles.navLink,
              backgroundColor: isActive ? "#b3d9ff" : "transparent",
              color: isActive ? "#fff" : "#333",
            })}
          >
            👥 Users
          </NavLink>
          <NavLink
            to="/partner/payment-history"
            style={({ isActive }) => ({
              ...styles.navLink,
              backgroundColor: isActive ? "#b3d9ff" : "transparent",
              color: isActive ? "#fff" : "#333",
            })}
          >
            💳 Payment History
          </NavLink>
          <NavLink
            to="/partner/contact"
            style={({ isActive }) => ({
              ...styles.navLink,
              backgroundColor: isActive ? "#b3d9ff" : "transparent",
              color: isActive ? "#fff" : "#333",
            })}
          >
            📞 Contact
          </NavLink>

          {/* Notifications Tab with Badge */}
          <NavLink
            to="/partner/notifications"
            style={({ isActive }) => ({
              ...styles.navLink,
              backgroundColor: isActive ? "#b3d9ff" : "transparent",
              color: isActive ? "#fff" : "#333",
              position: "relative",
            })}
          >
            🔔 Notifications
            {unreadCount > 0 && (
              <span style={styles.notificationBadge}>{unreadCount > 99 ? "99+" : unreadCount}</span>
            )}
          </NavLink>
        </div>
        <button style={styles.logoutButton} onClick={handleLogout}>
          🚪 Logout
        </button>
      </div>
    </nav>
  );
};

const styles = {
  navbar: {
    width: "15%",
    height: "100vh",
    backgroundColor: "#a3d9f7ff",
    boxShadow: "2px 0 4px rgba(0,0,0,0.1)",
    position: "fixed",
    top: 0,
    left: 0,
    display: "flex",
    flexDirection: "column",
    padding: "20px",
    overflow: "hidden",
  },
  navContent: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
  },
  navLinks: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },
  navLink: {
    textDecoration: "none",
    fontSize: "16px",
    padding: "10px 15px",
    borderRadius: "4px",
    transition: "background-color 0.3s, color 0.3s",
  },
  logoutButton: {
    marginTop: "auto", // Changed from fixed value to auto to push to bottom
    padding: "10px",
    background: "#dc3545",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    fontSize: "14px",
    cursor: "pointer",
    transition: "background 0.3s",
  },
  notificationBadge: {
    position: "absolute",
    top: "-5px",
    right: "-10px",
    backgroundColor: "red",
    color: "white",
    borderRadius: "50%",
    padding: "2px 6px",
    fontSize: "12px",
    minWidth: "20px",
    textAlign: "center",
  },
};

export default Navbar;