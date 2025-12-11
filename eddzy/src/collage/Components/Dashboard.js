import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Dashboard.css";
import Sidebar from "./Sidebar";
import { BASE_URL } from "../../config";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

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
  
// In the Dashboard component's fetchData useEffect
useEffect(() => {
  const fetchData = async () => {
    try {
      const adminProfile = localStorage.getItem('adminProfile');
      
      if (adminProfile) {
        const parsedAdminData = JSON.parse(adminProfile);
        
        if (parsedAdminData && parsedAdminData.colg_id) {
          setAdminData(parsedAdminData);
          
          const response = await fetch(`${BASE_URL}/api/dashboard/college-name/${parsedAdminData.colg_id}`);
          
          if (response.ok) {
            const data = await response.json();
            setCollegeName(data.collegeName);
          } else {
            setCollegeName(parsedAdminData.colg_id);
          }
          
          const [usersResponse, programsResponse] = await Promise.all([
            fetch(`${BASE_URL}/api/dashboard/users-summary?colg_id=${parsedAdminData.colg_id}`),
            fetch(`${BASE_URL}/api/dashboard/programs-summary?colg_id=${parsedAdminData.colg_id}`)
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

          // Fetch notifications using the admin's email
          let superadminNotifications = [];
          if (parsedAdminData.email) {
            try {
              const notificationsResponse = await fetch(`${BASE_URL}/api/admin-notifications/user?email=${encodeURIComponent(parsedAdminData.email)}`);
              
              if (notificationsResponse.ok) {
                const allNotifications = await notificationsResponse.json();
                console.log("All notifications:", allNotifications);
                
                // Filter for superadmin notifications only
                superadminNotifications = allNotifications
                  .filter(n => n.sender_type === 'superadmin')
                  .map(n => ({
                    id: `superadmin-${n.id}`,
                    title: n.subject,
                    date: new Date(n.created_at).toLocaleDateString(),
                    body: n.body,
                    sender: "Superadmin",
                    type: 'superadmin'
                  }));
              } else {
                console.error("Failed to fetch notifications:", notificationsResponse.status);
              }
            } catch (error) {
              console.error("Error fetching notifications:", error);
            }
          } else {
            console.warn("Admin email not found in profile");
          }

          const sortedNotifications = superadminNotifications
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 5);

          setNotifications(sortedNotifications);
          setLoading(false);
        } else {
          setCollegeName("Campus College");
          setError("College ID not found. Please contact support.");
          setLoading(false);
        }
      } else {
        setCollegeName("Campus College");
        setError("Admin profile not found. Please log in again.");
        setLoading(false);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load dashboard data. Please try again later.');
      
      const adminProfile = localStorage.getItem('adminProfile');
      if (adminProfile) {
        const parsedAdminData = JSON.parse(adminProfile);
        setCollegeName(parsedAdminData?.colg_id || "Campus College");
      } else {
        setCollegeName("Campus College");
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
    document.querySelectorAll(".stat-card").forEach((card) => {
      if (card.textContent.toLowerCase().includes(searchLower)) {
        card.classList.add("highlight");
      }
    });
  }, [searchTerm]);
  
  if (loading) {
    return (
      <div className="dashboard-root">
        <Sidebar />
        <div className="frame-root">
          <header className="main-header">
            <div className="header-left">
              <h1>Dashboard</h1>
            </div>
            <div className="main-actions">
              <button onClick={() => navigate("/college/notifications")} title="Notifications">
                <i className="fa-solid fa-bell"></i>
              </button>
              <button onClick={() => navigate("/college/profile")} title="Profile">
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
            <div className="header-left">
              <h1>Dashboard</h1>
            </div>
            <div className="main-actions">
              <button onClick={() => navigate("/college/notifications")} title="Notifications">
                <i className="fa-solid fa-bell"></i>
              </button>
              <button onClick={() => navigate("/college/profile")} title="Profile">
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
  
  // Prepare chart data
  const userChartData = usersSummary.length > 0 ? usersSummary.map(item => ({
    name: item.label,
    value: parseInt(item.value) || 0
  })) : [];

  const programChartData = programsSummary.length > 0 ? programsSummary.map(item => ({
    name: item.label,
    value: parseInt(item.value) || 0
  })) : [];

  // Enhanced color palette
  const PIE_COLORS = ["#0d6efd", "#6f42c1", "#20c997", "#fd7e14", "#dc3545", "#0dcaf0", "#6c757d", "#198754", "#0099ff"];
  
  // Icon mapping for stat cards
  const getIconForStatCard = (index) => {
    const icons = [
      "fa-users",           // Total Users - Blue
      "fa-user-check",      // Active Users - Green
      "fa-user-shield",     // Admins - Orange
      "fa-book",            // Program 1
      "fa-book-open",       // Program 2
      "fa-graduation-cap",  // Program 3
      "fa-user-graduate",      // Program 4
      "fa-file-alt",          // Program 5
      "fa-flask"            // Program 6
    ];
    return icons[index] || "fa-cube";
  };

  return (
    <div className="dashboard-root">
      <Sidebar />
      <div className="frame-root">
        {/* Header */}
        <header className="main-header">
          <div className="header-left">
            <h1>📊 Dashboard</h1>
          </div>
          
          {/* <div className="header-center">
            <div className="search-container">
              <i className="fa-solid fa-magnifying-glass"></i>
              <input 
                type="text" 
                placeholder="Search statistics..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div> */}
          
          <div className="main-actions">
            <button onClick={() => navigate("/college/notifications")} title="Notifications">
              <i className="fa-solid fa-bell"></i>
            </button>
            <button onClick={() => navigate("/college/profile")} title="Profile">
              <i className="fa-solid fa-user"></i>
            </button>
          </div>
        </header>
        
        <main className="main-content">
          {/* Welcome Section */}
          <div className="welcome-section">
            <div className="welcome-container">
              <div className="welcome-text">
                <h2>Welcome to <span className="college-name">{collegeName}</span> 🎓</h2>
                <p>Manage your institution with ease and efficiency</p>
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
            {/* Key Metrics Cards Row - 5 in first row, 4 in second */}
            <div className="dashboard-metrics-row">
              {usersSummary.length > 0 && usersSummary.map((item, idx) => (
                <div className="stat-card" key={idx} title={item.label}>
                  <div className="stat-icon">
                    <i className={`fa-solid ${getIconForStatCard(idx)}`}></i>
                  </div>
                  <h6>{item.label}</h6>
                  <h3>{item.value}</h3>
                </div>
              ))}
              {programsSummary.length > 0 && programsSummary.map((item, idx) => (
                <div className="stat-card" key={`prog-${idx}`} title={item.label}>
                  <div className="stat-icon">
                    <i className={`fa-solid ${getIconForStatCard(usersSummary.length + idx)}`}></i>
                  </div>
                  <h6>{item.label}</h6>
                  <h3>{item.value}</h3>
                </div>
              ))}
            </div>
            
            {/* Charts Row */}
            <div className="dashboard-charts-row">
              {/* Users Area Chart (Wave Graph) */}
              {userChartData.length > 0 && (
                <div className="dashboard-card chart-card">
                  <div className="card-header">
                    <div>
                      <h3>👥 User Distribution</h3>
                      <p className="card-subtitle">Distribution breakdown</p>
                    </div>
                    <i className="fa-solid fa-chart-area"></i>
                  </div>
                  <div className="card-content chart-content">
                    <ResponsiveContainer width="100%" height={260}>
                      <AreaChart data={userChartData} margin={{ top: 8, right: 20, left: 0, bottom: 20 }}>
                        <defs>
                          <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0d6efd" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#0d6efd" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                        <XAxis 
                          dataKey="name" 
                          tick={{ fontSize: 13, fill: "black" }} 
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis 
                          tick={{ fontSize: 12, fill: "black" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: "rgba(255,255,255,0.95)", 
                            border: "2px solid #0d6efd",
                            borderRadius: "10px",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
                          }}
                          cursor={{ stroke: '#0d6efd', strokeWidth: 2 }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="value" 
                          stroke="#0d6efd" 
                          strokeWidth={2.5}
                          fillOpacity={1} 
                          fill="url(#colorArea)"
                          dot={{ fill: '#0d6efd', r: 4, strokeWidth: 0 }}
                          activeDot={{ r: 6, fill: '#0d6efd' }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Programs Donut Pie Chart */}
              {programChartData.length > 0 && (
                <div className="dashboard-card chart-card">
                  <div className="card-header">
                    <div>
                      <h3>📚 Programs Overview</h3>
                      <p className="card-subtitle">Programs breakdown</p>
                    </div>
                    <i className="fa-solid fa-chart-pie"></i>
                  </div>
                  <div className="card-content pie-chart-content">
                    <ResponsiveContainer width="100%" height={260}>
                      <PieChart>
                        <Pie
                          data={programChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={85}
                          paddingAngle={1.5}
                          dataKey="value"
                          label={false}
                        >
                          {programChartData.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={PIE_COLORS[index % PIE_COLORS.length]}
                              opacity={0.95}
                            />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: "rgba(255,255,255,0.95)", 
                            border: "2px solid #0d6efd",
                            borderRadius: "10px",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
                          }}
                          formatter={(value, name, props) => [`${value}`, props.payload.name]}
                        />
                        <Legend 
                          verticalAlign="bottom" 
                          height={28}
                          wrapperStyle={{ paddingTop: '12px', fontSize: '12px' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
            
            {/* Notifications and Quick Actions Row */}
            <div className="dashboard-content-row">
              {/* Notifications */}
              <div className="dashboard-card notifications-card">
                <div className="card-header">
                  <div>
                    <h3>🔔 Recent Notifications</h3>
                    <p className="card-subtitle">Latest updates</p>
                  </div>
                  <i className="fa-solid fa-bell"></i>
                </div>
                <div className="card-content notifications-content">
                  <ul className="dashboard-notification-list">
                    {notifications.length > 0 ? (
                      notifications.map((n) => (
                        <li key={n.id} className="notification-item">
                          <div className="notification-icon">
                            <i className="fa-solid fa-bell"></i>
                          </div>
                          <div className="notification-content">
                            <span className="notification-title">{n.title}</span>
                            <div className="notification-meta">
                              <span className="notification-sender">{n.sender}</span>
                              <span className="notification-date">{n.date}</span>
                            </div>
                          </div>
                        </li>
                      ))
                    ) : (
                      <div className="no-data-message">
                        <p>No notifications</p>
                      </div>
                    )}
                  </ul>
                </div>
              </div>
              
              {/* Quick Actions */}
              <div className="dashboard-card actions-card">
                <div className="card-header">
                  <div>
                    <h3>⚡ Quick Actions</h3>
                    <p className="card-subtitle">Fast access</p>
                  </div>
                  <i className="fa-solid fa-bolt"></i>
                </div>
                <div className="card-content">
                  <div className="dashboard-action-buttons">
                    <button onClick={() => navigate("/college/users")} className="action-btn" title="View Users">
                      <i className="fa-solid fa-users"></i> 
                      <span>View Users</span>
                    </button>
                    <button onClick={() => navigate("/college/programs")} className="action-btn" title="View Programs">
                      <i className="fa-solid fa-book"></i> 
                      <span>View Programs</span>
                    </button>
                    <button onClick={() => navigate("/college/exam-papers")} className="action-btn" title="Exam Papers">
                      <i className="fa-solid fa-file-lines"></i> 
                      <span>Exam Papers</span>
                    </button>
                    <button onClick={() => navigate("/college/notifications")} className="action-btn" title="Notifications">
                      <i className="fa-solid fa-envelope"></i> 
                      <span>Notifications</span>
                    </button>
                    <button onClick={() => navigate("/college/contactus")} className="action-btn" title="Support">
                      <i className="fa-solid fa-headset"></i> 
                      <span>Contact Support</span>
                    </button>
                  </div>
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