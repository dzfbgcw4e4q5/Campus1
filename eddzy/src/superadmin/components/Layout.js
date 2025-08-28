import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";

import "../css/superAdmin.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);

  const toggleSidebar = () => setCollapsed(!collapsed);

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
