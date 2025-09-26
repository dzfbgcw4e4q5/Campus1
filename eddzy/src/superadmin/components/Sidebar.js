import React, { useState, forwardRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logo from "../Assets/university-logo.jpg";

const Sidebar = forwardRef(({ collapsed, isMobile }, ref) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Check active route
  const isActive = (path) => location.pathname === path;

  // Handle Logout confirmation
  const handleLogout = () => {
    setShowLogoutModal(false);
    localStorage.removeItem('adminToken');
    navigate("/superadmin/login", { replace: true });
  };

  return (
    <>
      <div 
        ref={ref}
        className={`sidebar adminsidebar ${collapsed ? "collapsed" : ""} ${isMobile ? "mobile-sidebar" : ""}`}
      >
        {/* Logo */}
        <div className="sidebar-logo text-center mb-4">
          <img src="/Campus1.png" alt="University Logo" className="sidebar-logo-circle" />
        </div>

        {/* Menu Links */}
        <nav className="nav flex-column flex-grow-1">
          <Link
            to="/superadmin/dashboard"
            className={`nav-item adminnav-item ${isActive("/superadmin/dashboard") ? "active" : ""}`}
          >
            <i className="fas fa-tachometer-alt"></i>
            <span className="ms-2">Dashboard</span>
          </Link>

          <Link
            to="/superadmin/colleges"
            className={`nav-item adminnav-item ${isActive("/superadmin/colleges") ? "active" : ""}`}
          >
            <i className="fas fa-university"></i>
            <span className="ms-2">Colleges</span>
          </Link>

          <Link
            to="/superadmin/study-abroad"
            className={`nav-item adminnav-item ${isActive("/superadmin/study-abroad") ? "active" : ""}`}
          >
            <i className="fas fa-globe"></i>
            <span className="ms-2">Study Abroad</span>
          </Link>

          <Link
            to="/superadmin/users"
            className={`nav-item adminnav-item ${isActive("/superadmin/users") ? "active" : ""}`}
          >
            <i className="fas fa-users"></i>
            <span className="ms-2">Users</span>
          </Link>

          <Link
            to="/superadmin/add-program"
            className={`nav-item adminnav-item ${isActive("/superadmin/add-program") ? "active" : ""}`}
          >
            <i className="fas fa-plus-circle"></i>
            <span className="ms-2">Add Programs</span>
          </Link>

          <Link
            to="/superadmin/manage-jobs"
            className={`nav-item adminnav-item ${isActive("/superadmin/manage-jobs") ? "active" : ""}`}
          >
            <i className="fas fa-briefcase"></i>
            <span className="ms-2">Manage Jobs</span>
          </Link>

          <Link
            to="/superadmin/partners"
            className={`nav-item adminnav-item ${isActive("/superadmin/partners") ? "active" : ""}`}
          >
            <i className="fas fa-university"></i>
            <span className="ms-2">Partners</span>
          </Link>

          <Link
            to="/superadmin/notifications"
            className={`nav-item adminnav-item ${isActive("/superadmin/notifications") ? "active" : ""}`}
          >
            <i className="fas fa-bell"></i>
            <span className="ms-2">Notifications</span>
          </Link>
        </nav>

        {/* Logout at bottom */}
        <div className="mt-auto p-3">
          <button
            className="nav-item adminnav-item logout-link w-100 text-start"
            onClick={() => setShowLogoutModal(true)}
          >
            <i className="fas fa-sign-out-alt"></i>
            <span className="ms-2">Logout</span>
          </button>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="modal fade show" style={{ display: "block" }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Confirm Logout</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowLogoutModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to logout?</p>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowLogoutModal(false)}
                >
                  No
                </button>
                <button className="btn btn-danger" onClick={handleLogout}>
                  Yes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal backdrop */}
      {showLogoutModal && <div className="modal-backdrop fade show"></div>}
    </>
  );
});

export default Sidebar;