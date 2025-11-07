import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Dashboard.css";
import Sidebar from "./Sidebar";
import { BASE_URL } from "../../config";

function Dashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [usersSummary, setUsersSummary] = useState([]);
  const [programsSummary, setProgramsSummary] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [collegeName, setCollegeName] = useState("Loading...");
  const [adminData, setAdminData] = useState(null);
  const navigate = useNavigate();
  
  // Font Awesome CDN
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css";
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);
  
  // Function to normalize strings for comparison
  const normalizeString = (str) => {
    return str.replace(/[^\w\s]/g, '').toLowerCase().trim();
  };
  
  // Fetch admin data and college name
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get admin data from localStorage
        const adminProfile = localStorage.getItem('adminProfile');
        console.log("Admin profile from localStorage:", adminProfile);
        
        if (adminProfile) {
          const parsedAdminData = JSON.parse(adminProfile);
          console.log("Parsed admin data:", parsedAdminData);
          
          if (parsedAdminData && parsedAdminData.colg_id) {
            setAdminData(parsedAdminData);
            
            // Fetch college name from programs table
            console.log("Fetching college name for colg_id:", parsedAdminData.colg_id);
            const response = await fetch(`${BASE_URL}/api/dashboard/college-name/${parsedAdminData.colg_id}`);
            
            if (response.ok) {
              const data = await response.json();
              console.log("College name from API:", data);
              setCollegeName(data.collegeName);
            } else {
              console.error("Failed to fetch college name, status:", response.status);
              setCollegeName(parsedAdminData.colg_id);
            }
            
            // Get admin email for fetching notifications
            let adminEmail = "";
            try {
              adminEmail = parsedAdminData.email || "";
            } catch (e) {
              console.error("Error getting admin email:", e);
            }
            
            // Fetch dashboard data with college ID
            const [usersResponse, programsResponse, superadminNotificationsResponse] = await Promise.all([
              fetch(`${BASE_URL}/api/dashboard/users-summary?colg_id=${parsedAdminData.colg_id}`),
              fetch(`${BASE_URL}/api/dashboard/programs-summary?colg_id=${parsedAdminData.colg_id}`),
              fetch(`${BASE_URL}/api/notifications`) // Superadmin notifications - same as Notifications page
            ]);
            
            if (usersResponse.ok) {
              const usersData = await usersResponse.json();
              setUsersSummary(usersData);
            } else {
              throw new Error('Failed to fetch users data');
            }
            
            if (programsResponse.ok) {
              const programsData = await programsResponse.json();
              setProgramsSummary(programsData);
            } else {
              throw new Error('Failed to fetch programs data');
            }
            
            // Process superadmin notifications - same logic as Notifications page
            let superadminNotifications = [];
            if (superadminNotificationsResponse.ok) {
              const superadminNotificationsData = await superadminNotificationsResponse.json();
              console.log("Superadmin notifications data:", superadminNotificationsData);
              console.log("College name for comparison:", collegeName);
              
              superadminNotifications = superadminNotificationsData.map(n => ({
                id: `superadmin-${n.id}`,
                title: n.subject,
                date: new Date(n.created_at).toLocaleDateString(),
                body: n.body,
                sender: "Superadmin",
                type: 'superadmin'
              }));
              
              console.log("All superadmin notifications:", superadminNotifications);
            }
            
            // Sort notifications by date (newest first) and limit to 5
            const sortedNotifications = superadminNotifications
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .slice(0, 5); // Limit to 5 most recent notifications
            
            console.log("Final notifications to display:", sortedNotifications);
            setNotifications(sortedNotifications);
            setLoading(false);
          } else {
            console.error("No colg_id found in admin data");
            setCollegeName("Campus1 College");
            setError("College ID not found. Please contact support.");
            setLoading(false);
          }
        } else {
          console.error("No admin profile found in localStorage");
          setCollegeName("Campus1 College");
          setError("Admin profile not found. Please log in again.");
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load dashboard data. Please try again later.');
        
        // Try to get college name from localStorage as fallback
        const adminProfile = localStorage.getItem('adminProfile');
        if (adminProfile) {
          const parsedAdminData = JSON.parse(adminProfile);
          setCollegeName(parsedAdminData?.colg_id || "Campus1 College");
        } else {
          setCollegeName("Campus1 College");
        }
        
        setLoading(false);
      }
    };
    
    fetchData();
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
      const sender = notice.querySelector(".dashboard-notification-sender").textContent.toLowerCase();
      const date = notice.querySelector(".dashboard-notification-date").textContent.toLowerCase();
      if (title.includes(searchLower) || sender.includes(searchLower) || date.includes(searchLower)) {
        notice.classList.add("highlight");
      }
    });
  }, [searchTerm]);
  
  if (loading) {
    return (
      <div className="dashboard-root">
        <Sidebar />
        <div className="frame-root">
          <header className="main-header">
            <h1>Dashboard</h1>
            
            <div className="main-actions">
              <button onClick={() => navigate("/college/notifications")}>
                <i className="fa-solid fa-bell"></i>
              </button>
              <button onClick={() => navigate("/college/profile")}>
                <i className="fa-solid fa-user"></i>
              </button>
            </div>
          </header>
          <main className="main-content">
            <div className="loading-container">
              <div className="spinner"></div>
              <p>Loading dashboard data...</p>
            </div>
          </main>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="dashboard-root">
        <Sidebar />
        <div className="frame-root">
          <header className="main-header">
            <h1>Dashboard</h1>
            
            <div className="main-actions">
              <button onClick={() => navigate("/college/notifications")}>
                <i className="fa-solid fa-bell"></i>
              </button>
              <button onClick={() => navigate("/college/profile")}>
                <i className="fa-solid fa-user"></i>
              </button>
            </div>
          </header>
          <main className="main-content">
            <div className="error-container">
              <i className="fa-solid fa-exclamation-triangle"></i>
              <p>{error}</p>
              <button onClick={() => window.location.reload()}>Try Again</button>
            </div>
          </main>
        </div>
      </div>
    );
  }
  
  return (
    <div className="dashboard-root">
      <Sidebar />
      <div className="frame-root">
        {/* Header */}
        <header className="main-header">
          <h1>Dashboard</h1>
          
          <div className="main-actions">
            <button onClick={() => navigate("/college/notifications")}>
              <i className="fa-solid fa-bell"></i>
            </button>
            <button onClick={() => navigate("/college/profile")}>
              <i className="fa-solid fa-user"></i>
            </button>
          </div>
        </header>
        
        <main className="main-content">
          {/* Welcome Section */}
          <div className="welcome-section">
            <div className="welcome-container">
              <div className="welcome-text">
                <h1>Welcome to <span className="college-name">{collegeName}</span></h1>
                <p>Manage your educational institution with ease and efficiency</p>
              </div>
              <div className="welcome-image">
                <i className="fa-solid fa-graduation-cap"></i>
              </div>
            </div>
          </div>
          
          {error && (
            <div className="api-warning">
              <i className="fa-solid fa-exclamation-triangle"></i>
              <p>{error}</p>
            </div>
          )}
          
          <section className="dashboard-section">
            {/* Top Row: User Summary and Program Summary */}
            <div className="dashboard-top-row">
              {/* Users Summary */}
              <div className="dashboard-users">
                <div className="section-header">
                  <h2>User Summary</h2>
                  <i className="fa-solid fa-users"></i>
                </div>
                <div className="dashboard-stats">
                  {usersSummary.length > 0 ? (
                    usersSummary.map((item, idx) => (
                      <div className="dashboard-stat-card" key={idx}>
                        <span className="dashboard-stat-value">{item.value}</span>
                        <span className="dashboard-stat-label">{item.label}</span>
                      </div>
                    ))
                  ) : (
                    <div className="no-data-message">
                      <p>No user data available</p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Programs Summary */}
              <div className="dashboard-programs">
                <div className="section-header">
                  <h2>Programs Summary</h2>
                  <i className="fa-solid fa-layer-group"></i>
                </div>
                <div className="dashboard-stats">
                  {programsSummary.length > 0 ? (
                    programsSummary.map((item, idx) => (
                      <div className="dashboard-stat-card" key={idx}>
                        <span className="dashboard-stat-value">{item.value}</span>
                        <span className="dashboard-program-label">
                          {item.label}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="no-data-message">
                      <p>No program data available</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Bottom Row: Notifications and Quick Actions */}
            <div className="dashboard-bottom-row">
              {/* Notifications */}
              <div className="dashboard-notifications">
                <div className="section-header">
                  <h2>Notifications</h2>
                  <i className="fa-solid fa-bell"></i>
                </div>
                <ul className="dashboard-notification-list">
                  {notifications.length > 0 ? (
                    notifications.map((n) => (
                      <li key={n.id}>
                        <div className="notification-icon">
                          <i className="fa-solid fa-user-shield"></i>
                        </div>
                        <div className="notification-content">
                          <span className="dashboard-notification-title">
                            {n.title}
                          </span>
                          <span className="dashboard-notification-sender">
                            From: {n.sender}
                          </span>
                          <span className="dashboard-notification-date">
                            {n.date}
                          </span>
                        </div>
                        <div className="notification-chevron">
                          {/* <i className="fa-solid fa-circle-chevron-right"></i> */}
                        </div>
                      </li>
                    ))
                  ) : (
                    <div className="no-data-message">
                      <p>No superadmin notifications available</p>
                    </div>
                  )}
                </ul>
              </div>
              
              {/* Quick Actions */}
              <div className="dashboard-actions">
                <div className="section-header">
                  <h2>Quick Actions</h2>
                  <i className="fa-solid fa-bolt"></i>
                </div>
                <div className="dashboard-action-buttons">
                  <button onClick={() => navigate("/college/users")}>
                    <i className="fa-solid fa-users"></i> View Users
                  </button>
                  <button onClick={() => navigate("/college/programs")}>
                    <i className="fa-solid fa-layer-group"></i> View Programs
                  </button>
                  <button onClick={() => navigate("/college/exam-papers")}>
                    <i className="fa-solid fa-file-lines"></i> Exam Papers
                  </button>
                  <button onClick={() => navigate("/college/notifications")}>
                    <i className="fa-solid fa-envelope"></i> Notifications
                  </button>
                  <button onClick={() => navigate("/college/contactus")}>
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