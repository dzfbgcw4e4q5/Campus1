import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Dashboard.css";
import Sidebar from "./Sidebar";

// Example data for users, programs, notifications
const usersSummary = [
  { label: "Total Users", value: 1200 },
  { label: "Active Users", value: 950 },
  { label: "Admins", value: 12 },
  { label: "Faculty", value: 80 },
  { label: "Students", value: 1050 },
];

const programsSummary = [
  { label: "Total Programs", value: 18 },
  { label: "Undergraduate", value: 10 },
  { label: "Postgraduate", value: 6 },
  { label: "Diploma", value: 2 },
];

const notifications = [
  { title: "Welcome to Eddze!", date: "Jan 1, 2025" },
  { title: "New Program: BSc Data Science", date: "Feb 15, 2025" },
  { title: "Profile Update Available", date: "Mar 10, 2025" },
];

function Dashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  // Font Awesome CDN
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css";
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  // Highlight search matches
  useEffect(() => {
    document.querySelectorAll(".highlight").forEach((el) => el.classList.remove("highlight"));
    if (!searchTerm) return;
    const searchLower = searchTerm.trim().toLowerCase();
    document.querySelectorAll(".dashboard-stat-label").forEach((label) => {
      if (label.textContent.toLowerCase().includes(searchLower)) {
        label.parentElement.classList.add("highlight");
      }
    });
    document.querySelectorAll(".dashboard-program-label").forEach((label) => {
      if (label.textContent.toLowerCase().includes(searchLower)) {
        label.parentElement.classList.add("highlight");
      }
    });
    document.querySelectorAll(".dashboard-notification-list li").forEach((notice) => {
      const title = notice.querySelector(".dashboard-notification-title").textContent.toLowerCase();
      const date = notice.querySelector(".dashboard-notification-date").textContent.toLowerCase();
      if (title.includes(searchLower) || date.includes(searchLower)) {
        notice.classList.add("highlight");
      }
    });
  }, [searchTerm]);

  return (
    <div className="dashboard-root">
      <Sidebar />

      <div className="frame-root">
        {/* 🔹 Header sits outside main-content so it spans full width */}
        <header className="main-header">
          <h1>Dashboard</h1>

          <div className="main-search">
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button>
              <i className="fa-solid fa-magnifying-glass"></i>
            </button>
          </div>

          <div className="main-actions">
            <button>
              <i className="fa-solid fa-bell"></i>
            </button>
            <button onClick={() => navigate("/collage/profile")}>
              <i className="fa-solid fa-user"></i>
            </button>
          </div>
        </header>

        <main className="main-content">
          <section className="dashboard-section">
            <div className="dashboard-layout">
              {/* Users Summary */}
              <div className="dashboard-users">
                <h2>User Summary</h2>
                <div className="dashboard-stats">
                  {usersSummary.map((item, idx) => (
                    <div className="dashboard-stat-card" key={idx}>
                      <span className="dashboard-stat-value">{item.value}</span>
                      <span className="dashboard-stat-label">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notifications */}
              <div className="dashboard-notifications">
                <h2>Eddze Notifications</h2>
                <ul className="dashboard-notification-list">
                  {notifications.map((n, idx) => (
                    <li key={idx}>
                      <span className="dashboard-notification-title">
                        {n.title}
                      </span>
                      <span className="dashboard-notification-date">
                        {n.date}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Programs */}
              <div className="dashboard-programs">
                <h2>Programs Summary</h2>
                <div className="dashboard-stats">
                  {programsSummary.map((item, idx) => (
                    <div className="dashboard-stat-card" key={idx}>
                      <span className="dashboard-stat-value">{item.value}</span>
                      <span className="dashboard-program-label">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="dashboard-actions">
                <h2>Quick Actions</h2>
                <div className="dashboard-action-buttons">
                  <button onClick={() => navigate("/collage/users")}>
                    <i className="fa-solid fa-users"></i> View Users
                  </button>
                  <button onClick={() => navigate("/collage/programs")}>
                    <i className="fa-solid fa-layer-group"></i> View Programs
                  </button>
                  <button onClick={() => navigate("/collage/contactus")}>
                    <i className="fa-solid fa-envelope"></i> Contact Support
                  </button>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;