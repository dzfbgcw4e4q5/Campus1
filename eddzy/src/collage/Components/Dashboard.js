import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Dashboard.css";
import Sidebar from "./Sidebar";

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
  
  // Mock data for fallback
  const mockUsersSummary = [
    { label: "Total Users", value: 1200 },
    { label: "Active Users", value: 950 },
    { label: "Admins", value: 12 },
    { label: "Faculty", value: 80 },
    { label: "Students", value: 1050 },
  ];
  
  const mockProgramsSummary = [
    { label: "Total Programs", value: 18 },
    { label: "Undergraduate", value: 10 },
    { label: "Postgraduate", value: 6 },
    { label: "Diploma", value: 2 },
  ];
  
  const mockNotifications = [
    { title: "Welcome to Eddze!", date: "Jan 1, 2025" },
    { title: "New Program: BSc Data Science", date: "Feb 15, 2025" },
    { title: "Profile Update Available", date: "Mar 10, 2025" },
  ];
  
  // Font Awesome CDN
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css";
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);
  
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
            const response = await fetch(`http://localhost:5000/api/dashboard/college-name/${parsedAdminData.colg_id}`);
            
            if (response.ok) {
              const data = await response.json();
              console.log("College name from API:", data);
              setCollegeName(data.collegeName);
            } else {
              console.error("Failed to fetch college name, status:", response.status);
              setCollegeName(parsedAdminData.colg_id);
            }
            
            // Fetch dashboard data with college ID
            const [usersResponse, programsResponse, notificationsResponse] = await Promise.all([
              fetch(`http://localhost:5000/api/dashboard/users-summary?colg_id=${parsedAdminData.colg_id}`),
              fetch(`http://localhost:5000/api/dashboard/programs-summary?colg_id=${parsedAdminData.colg_id}`),
              fetch('http://localhost:5000/api/dashboard/notifications')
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
            
            if (notificationsResponse.ok) {
              const notificationsData = await notificationsResponse.json();
              setNotifications(notificationsData);
            } else {
              throw new Error('Failed to fetch notifications');
            }
            
            setLoading(false);
          } else {
            console.error("No colg_id found in admin data");
            setCollegeName("Eddze College");
            // Use mock data as fallback
            setUsersSummary(mockUsersSummary);
            setProgramsSummary(mockProgramsSummary);
            setNotifications(mockNotifications);
            setLoading(false);
          }
        } else {
          console.error("No admin profile found in localStorage");
          setCollegeName("Eddze College");
          // Use mock data as fallback
          setUsersSummary(mockUsersSummary);
          setProgramsSummary(mockProgramsSummary);
          setNotifications(mockNotifications);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load dashboard data. Using mock data instead.');
        // Use mock data as fallback
        setUsersSummary(mockUsersSummary);
        setProgramsSummary(mockProgramsSummary);
        setNotifications(mockNotifications);
        
        // Try to get college name from localStorage as fallback
        const adminProfile = localStorage.getItem('adminProfile');
        if (adminProfile) {
          const parsedAdminData = JSON.parse(adminProfile);
          setCollegeName(parsedAdminData?.colg_id || "Eddze College");
        } else {
          setCollegeName("Eddze College");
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
      const date = notice.querySelector(".dashboard-notification-date").textContent.toLowerCase();
      if (title.includes(searchLower) || date.includes(searchLower)) {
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
            <div className="dashboard-layout">
              {/* Users Summary */}
              <div className="dashboard-users">
                <div className="section-header">
                  <h2>User Summary</h2>
                  <i className="fa-solid fa-users"></i>
                </div>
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
                <div className="section-header">
                  <h2>Eddze Notifications</h2>
                  <i className="fa-solid fa-bell"></i>
                </div>
                <ul className="dashboard-notification-list">
                  {notifications.map((n, idx) => (
                    <li key={idx}>
                      <div className="notification-content">
                        <span className="dashboard-notification-title">
                          {n.title}
                        </span>
                        <span className="dashboard-notification-date">
                          {n.date}
                        </span>
                      </div>
                      <div className="notification-icon">
                        <i className="fa-solid fa-circle-chevron-right"></i>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              
              {/* Programs */}
              <div className="dashboard-programs">
                <div className="section-header">
                  <h2>Programs Summary</h2>
                  <i className="fa-solid fa-layer-group"></i>
                </div>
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
                <div className="section-header">
                  <h2>Quick Actions</h2>
                  <i className="fa-solid fa-bolt"></i>
                </div>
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