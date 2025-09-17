import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  const handleLogout = () => {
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
            👥 Payment History
          </NavLink>
          <NavLink
            to="/partner/contact"
            style={({ isActive }) => ({
              ...styles.navLink,
              backgroundColor: isActive ? "#b3d9ff" : "transparent",
              color: isActive ? "#fff" : "#333",
            })}
          >
            📞 Profile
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
    "&:hover": {
      backgroundColor: "#b3d9ff",
      color: "#fff",
    },
  },
  logoutButton: {
    marginTop: "450px",
    padding: "10px",
    background: "#dc3545",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    fontSize: "14px",
    cursor: "pointer",
    transition: "background 0.3s",
    "&:hover": {
      background: "#c82333",
    },
  },
};

export default Navbar;