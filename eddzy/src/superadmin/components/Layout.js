// Updated Layout.js with session timer implementation

import React, { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom"; // Import useNavigate
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";

import "../css/superAdmin.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate(); // Hook for navigation

  const toggleSidebar = () => setCollapsed(!collapsed);

  // Session timer logic
  const INACTIVITY_TIMEOUT = 2 * 60 * 60 * 1000; // 2 hours in milliseconds
  let inactivityTimer = null;

  const resetTimer = () => {
    if (inactivityTimer) {
      clearTimeout(inactivityTimer);
    }
    inactivityTimer = setTimeout(handleLogout, INACTIVITY_TIMEOUT);
  };

  const handleLogout = () => {
    // Clear all admin-related localStorage items
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUsername');
    localStorage.removeItem('adminImageUrl');
    // Dispatch event if needed (optional, based on your existing login logic)
    window.dispatchEvent(new Event('adminLoginStateChange'));
    // Redirect to login
    navigate('/superadmin/login', { replace: true });
  };

  useEffect(() => {
    // Check if authenticated (redundant safety, but good practice)
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/superadmin/login', { replace: true });
      return;
    }

    // Start the timer
    resetTimer();

    // Add event listeners for user activity
    const events = ['mousemove', 'keydown', 'scroll', 'click', 'touchstart', 'touchmove'];
    events.forEach(event => window.addEventListener(event, resetTimer));

    // Cleanup on unmount
    return () => {
      if (inactivityTimer) {
        clearTimeout(inactivityTimer);
      }
      events.forEach(event => window.removeEventListener(event, resetTimer));
    };
  }, [navigate]); // Dependency on navigate

  useEffect(() => {
    if (window.innerWidth <= 991.98) {
      setCollapsed(true); // auto-collapse on mobile
    }
  }, []);

  return (
    <div className="adminbody d-flex">
      {/* Sidebar */}
      <Sidebar collapsed={collapsed} />

      {/* Main Content Area */}
      <div
        className="main-content-wrapper d-flex flex-column"
        style={{
          marginLeft: collapsed ? "0" : "260px",
          transition: "margin-left 0.3s ease",
          minHeight: "100vh",
          width: "100%",
        }}
      >
        {/* Header */}
        <Header toggleSidebar={toggleSidebar} />

        {/* Page Content */}
        <main className="adminmain-content flex-grow-1">
          <Outlet />
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}