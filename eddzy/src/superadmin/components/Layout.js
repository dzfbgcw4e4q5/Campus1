import React, { useState, useEffect, useRef } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";

import "../css/superAdmin.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const navigate = useNavigate();
  const sidebarRef = useRef(null);

  const toggleSidebar = () => setCollapsed(!collapsed);

  // Check if we're in mobile view
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 991.98);
      if (window.innerWidth <= 991.98) {
        setCollapsed(true); // auto-collapse on mobile
      }
    };

    // Initial check
    checkMobile();

    // Add resize listener
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Handle clicks outside sidebar in mobile view
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMobile && !collapsed && 
          sidebarRef.current && 
          !sidebarRef.current.contains(event.target)) {
        setCollapsed(true);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobile, collapsed]);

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
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUsername');
    localStorage.removeItem('adminImageUrl');
    window.dispatchEvent(new Event('adminLoginStateChange'));
    navigate('/superadmin/login', { replace: true });
  };

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/superadmin/login', { replace: true });
      return;
    }

    resetTimer();

    const events = ['mousemove', 'keydown', 'scroll', 'click', 'touchstart', 'touchmove'];
    events.forEach(event => window.addEventListener(event, resetTimer));

    return () => {
      if (inactivityTimer) {
        clearTimeout(inactivityTimer);
      }
      events.forEach(event => window.removeEventListener(event, resetTimer));
    };
  }, [navigate]);

  return (
    <div className="adminbody d-flex">
      {/* Sidebar */}
      <Sidebar ref={sidebarRef} collapsed={collapsed} isMobile={isMobile} />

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