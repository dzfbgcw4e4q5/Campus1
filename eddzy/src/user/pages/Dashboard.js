import React, { useState, useEffect, useCallback } from "react";
import {
  MdSpaceDashboard,
  MdMenuBook,
  MdNotifications,
  MdChecklist,
  MdWorkspacePremium,
  MdCastForEducation,
  MdMail,
  MdLogout,
  MdCheckCircle,
  MdPauseCircle,
  MdBarChart,
  MdLibraryBooks,
  MdAccountCircle,
  MdMenu,
  MdClose,
} from "react-icons/md";
import { useNavigate } from "react-router-dom";
import {BASE_URL} from "../../config";
import Courses from "./Courses";
import Notifications from "./Notifications";
import Classes from "./Classes";
import Programs from "./Programs";
import Certifications from "./Certifications";
import ExamPapersList from "./ExamPapersList";
import Payment from "./Payment";

// Left sidebar menu config with icons
const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: <MdSpaceDashboard /> },
  { id: "courses", label: "Courses", icon: <MdMenuBook /> },
  { id: "programs", label: "Programs", icon: <MdLibraryBooks /> }, 
  { id: "notifications", label: "Notifications", icon: <MdNotifications /> },
  { id: "tests_exams", label: "Test/Exams", icon: <MdChecklist /> },
  { id: "certifications", label: "Certifications", icon: <MdWorkspacePremium /> },
  { id: "profile", label: "Profile", icon: <MdAccountCircle /> },
];

function UserDashboard() {
  const [activeItem, setActiveItem] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const navigate = useNavigate();
  
  const [analytics, setAnalytics] = useState({
    totalCourses: 0,
    activeCourses: 0,
    completedCourses: 0,
    onHoldCourses: 0,
    weeklyEngagement: [65, 58, 72, 61, 70, 54, 68],
    Courses: 0,
    Total: 0,
    Completed: 0,
    Pending: 0,
  });

  // Check if mobile view
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setSidebarOpen(false);
      }
    };
    
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  // Fetch analytics data from backend
  const fetchAnalyticsData = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("Authentication required");
        return;
      }
      
      const response = await fetch(`${BASE_URL}/api/content/user/courses`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error("Failed to fetch courses");
      }
      
      const coursesData = await response.json();
      
      // Calculate analytics
      const totalCourses = coursesData.length;
      const completedCourses = coursesData.filter(course => course.course_completed === 1).length;
      const activeCourses = coursesData.filter(course => course.status === 'Active').length;
      const onHoldCourses = totalCourses - completedCourses;
      
      setAnalytics({
        totalCourses,
        activeCourses,
        completedCourses,
        onHoldCourses,
        weeklyEngagement: [65, 58, 72, 61, 70, 54, 68],
        Courses: totalCourses,
        Total: 0,
        Completed: completedCourses,
        Pending: onHoldCourses,
      });
    } catch (err) {
      console.error("Error fetching analytics data:", err);
    }
  }, []);
  
  useEffect(() => {
    fetchAnalyticsData();
  }, [fetchAnalyticsData]);

  // Data for pie chart breakdown
  const pieBreakdown = [
    { label: "Active", value: analytics.activeCourses, color: "#10b981" },
    { label: "Completed", value: analytics.completedCourses, color: "#8b5cf6" },
    { label: "Pending", value: analytics.onHoldCourses, color: "#f59e0b" },
  ];
  
  const remaining = Math.max(
    analytics.totalCourses - pieBreakdown.reduce((s, d) => s + d.value, 0),
    0
  );
  
  if (remaining > 0) {
    pieBreakdown.push({ label: "Not Started", value: remaining, color: "#3b82f6" });
  }

  // Helpers to draw pie slices
  const toPoint = (cx, cy, r, angleRad) => ({
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  });
  
  const arcPath = (cx, cy, r, startAngle, endAngle) => {
    const start = toPoint(cx, cy, r, startAngle);
    const end = toPoint(cx, cy, r, endAngle);
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
  };
  
  const handleClick = (itemId) => {
    if (itemId === "logout") {
      localStorage.removeItem("token");
      sessionStorage.removeItem("user");
      navigate("/");
      return;
    }
    setActiveItem(itemId);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div style={styles.appWrapper}>
      {/* Mobile menu button */}
      {isMobile && (
        <button style={styles.mobileMenuBtn} onClick={toggleSidebar}>
          {sidebarOpen ? <MdClose size={24} /> : <MdMenu size={24} />}
        </button>
      )}

      {/* Sidebar Overlay for mobile */}
      {isMobile && sidebarOpen && (
        <div style={styles.sidebarOverlay} onClick={toggleSidebar}></div>
      )}

      {/* Sidebar */}
      <aside style={{
        ...styles.sidebar,
        ...(isMobile ? styles.sidebarMobile : {}),
        ...(isMobile && sidebarOpen ? styles.sidebarMobileOpen : {})
      }}>
        <div style={styles.logoWrap}>
          <div style={styles.logoCircle}>
            <img src="\Campus1.png" alt="Campus1 logo" style={styles.logoImg} />
          </div>
        </div>
        <nav>
          <ul style={styles.menuList}>
            {menuItems.map((item) => {
              const isActive = activeItem === item.id;
              return (
                <li
                  key={item.id}
                  style={{
                    ...styles.menuItem,
                    ...(isActive ? styles.menuItemActive : {}),
                  }}
                  onClick={() => handleClick(item.id)}
                >
                  <span style={styles.menuIcon}>{item.icon}</span>
                  <span>{item.label}</span>
                </li>
              );
            })}
          </ul>
        </nav>
        {/* Logout pill at bottom */}
        <div style={styles.logoutWrap}>
          <button style={styles.logoutBtn} onClick={() => handleClick("logout")}>
            <MdLogout style={{ marginRight: 8 }} /> Logout
          </button>
        </div>
      </aside>
      
      {/* Main content */}
      <main style={{
        ...styles.main,
        ...(isMobile ? styles.mainMobile : {}),
        ...(isMobile && sidebarOpen ? styles.mainMobileShift : {})
      }}>
         {activeItem === "programs" ? (
          <Programs />
        ) : activeItem === "courses" ? (
          <Courses />
        ) : activeItem === "certifications" ? (
          <Certifications />
        ) : activeItem === "notifications" ? (
          <Notifications />
        ) : activeItem === "classes" ? (
          <Classes />
        ) : activeItem === "tests_exams" ? (
          <section style={styles.chartCard}>
            <div style={styles.chartHeader}>
              <div style={styles.chartTitle}>Tests/Exams</div>
            </div>
            <div style={{ padding: '20px' }}>
              <ExamPapersList />
            </div>
          </section>
          ) : activeItem === "profile" ? (
          <Payment />
        ) : (
          <>
            {/* Header */}
            <div style={styles.headerBlock}>
              <div style={styles.titleWrap}>
                <div style={styles.titleBadge}>
                  <MdBarChart />
                </div>
                <h1 style={{
                  ...styles.pageTitle,
                  fontSize: isMobile ? 22 : 28
                }}>College User Dashboard</h1>
              </div>
              <div style={{
                ...styles.headerMeta,
                textAlign: isMobile ? "left" : "right",
                width: "100%"
              }}>Updated just now</div>
            </div>
            
            {/* Summary cards */}
            <section style={{
              ...styles.statsRow,
              gridTemplateColumns: isMobile ? "repeat(2, minmax(0, 1fr))" : "repeat(4, minmax(0, 1fr))"
            }}>
              {[
                { label: "COURSES", value: analytics.Courses, icon: <MdLibraryBooks />, bg: "#2563eb" },
                { label: "TOTAL CLASSES ATTENDED", value: analytics.Total, icon: <MdCheckCircle />, bg: "#10b981" },
                { label: "COMPLETED", value: analytics.Completed, icon: <MdPauseCircle />, bg: "#f59e0b" },
                { label: "PENDING", value: analytics.Pending, icon: <MdWorkspacePremium />, bg: "#8b5cf6" },
              ].map((card, i) => (
                <div key={i} style={styles.statCard}>
                  <div style={{ ...styles.statIcon, background: card.bg }}>{card.icon}</div>
                  <div>
                    <div style={{
                      ...styles.statLabel,
                      fontSize: isMobile ? 10 : 12
                    }}>{card.label}</div>
                    <div style={{
                      ...styles.statValue,
                      fontSize: isMobile ? 20 : 24
                    }}>{card.value.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </section>
            
            {/* Charts row */}
            <section style={{
              ...styles.chartsRow,
              gridTemplateColumns: isMobile ? "1fr" : "repeat(2, minmax(0, 1fr))"
            }}>
              {/* Courses distribution bar graph */}
              <div style={{ ...styles.chartCard, flex: 1 }}>
                <div style={styles.chartHeader}>
                  <div style={{
                    ...styles.chartTitle,
                    fontSize: isMobile ? 16 : 18
                  }}>Courses by Status</div>
                </div>
                <div>
                  <div style={{ ...styles.plotAreaH }}>
                    {(() => {
                      const fixedMax = 8;
                      const maxVal = fixedMax;
                      const ticks = 4;
                      return (
                        <div style={styles.statusList}>
                          {pieBreakdown.map((seg, idx) => {
                            const w = Math.min((seg.value / maxVal) * 100, 100);
                            return (
                              <div key={idx} style={styles.statusRow}>
                                <div style={{
                                  ...styles.statusLabel,
                                  fontSize: isMobile ? 12 : 14
                                }}>{seg.label}</div>
                                <div style={styles.statusBarTrack}>
                                  <div style={{ ...styles.statusBarFill, width: `${w}%`, background: seg.color }} />
                                </div>
                                <div style={{
                                  ...styles.statusValue,
                                  fontSize: isMobile ? 12 : 14
                                }}>{seg.value}</div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
              
              {/* Donut pie chart */}
              <div style={{ ...styles.chartCard, flex: 1 }}>
                <div style={styles.chartHeader}>
                  <div style={{
                    ...styles.chartTitle,
                    fontSize: isMobile ? 16 : 18
                  }}>Course Distribution</div>
                </div>
                <div style={{ 
                  display: "flex", 
                  gap: 16, 
                  flexDirection: isMobile ? "column" : "row" 
                }}>
                  {/* Donut chart */}
                  <svg width="200" height="200" viewBox="0 0 200 200" style={{ 
                    margin: isMobile ? "0 auto" : "0" 
                  }}>
                    {(() => {
                      const cx = 100;
                      const cy = 100;
                      const outerR = 90;
                      const total = pieBreakdown.reduce((s, d) => s + d.value, 0) || 1;
                      let start = -Math.PI / 2;
                      return pieBreakdown.map((seg, i) => {
                        const angle = (seg.value / total) * Math.PI * 2;
                        const end = start + angle;
                        const path = arcPath(cx, cy, outerR, start, end);
                        start = end;
                        return <path key={i} d={path} fill={seg.color} stroke="#fff" strokeWidth="2" />;
                      });
                    })()}
                    <circle cx="100" cy="100" r="60" fill="#fff" />
                    <text x="100" y="100" textAnchor="middle" dominantBaseline="middle" style={{ fontWeight: 700, fill: "#111827" }}>
                      {analytics.totalCourses}
                    </text>
                    <text x="100" y="118" textAnchor="middle" dominantBaseline="middle" style={{ fontSize: 12, fill: "#6b7280" }}>
                      Total
                    </text>
                  </svg>
                  
                  {/* Legend */}
                  <div style={{ 
                    display: "flex", 
                    flexDirection: isMobile ? "row" : "column", 
                    gap: 8, 
                    justifyContent: "center",
                    flexWrap: "wrap"
                  }}>
                    {pieBreakdown.map((seg, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ width: 10, height: 10, borderRadius: 2, background: seg.color, display: "inline-block" }} />
                        <span style={{ color: "#374151" }}>{seg.label}</span>
                        <span style={{ marginLeft: "auto", color: "#6b7280" }}>{seg.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

// Inline style theme with mobile responsiveness
const styles = {
  appWrapper: {
    display: "flex",
    minHeight: "100vh",
    backgroundColor: "#eef2f7",
    fontFamily: "Inter, system-ui, Arial, sans-serif",
    color: "#111827",
  },
  // Mobile menu button
  mobileMenuBtn: {
    position: "fixed",
    top: "15px",
    left: "15px",
    zIndex: 1100,
    backgroundColor: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "8px",
    width: "40px",
    height: "40px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  },
  // Sidebar overlay for mobile
  sidebarOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 999,
  },
  sidebar: {
    position: "fixed",
    top: 0,
    left: 0,
    height: "100vh",
    width: 280,
    display: "flex",
    flexDirection: "column",
    background: "linear-gradient(180deg, #0b1f4a 0%, #0e2b6c 60%, #0d3d82 100%)",
    color: "#ffffff",
    padding: 16,
    boxShadow: "2px 0 12px rgba(0,0,0,0.08)",
    overflowY: "auto",
    zIndex: 1000,
    transition: "transform 0.3s ease",
  },
  // Mobile sidebar styles
  sidebarMobile: {
    transform: "translateX(-100%)",
  },
  sidebarMobileOpen: {
    transform: "translateX(0)",
  },
  logoWrap: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "12px 0 20px 0",
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: "50%",
    backgroundColor: "#ffffff",
    color: "#0b1f4a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  logoImg: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
    objectPosition: "center",
    backgroundColor: "#ffffff",
  },
  menuList: {
    listStyle: "none",
    margin: 0,
    padding: 0,
  },
  menuItem: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "12px 14px",
    margin: "8px 0",
    borderRadius: 12,
    cursor: "pointer",
    userSelect: "none",
    transition: "background .15s ease, color .15s ease",
    color: "#dbeafe",
  },
  menuItemActive: {
    backgroundColor: "#10b981",
    color: "#06253b",
    boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
  },
  menuIcon: { width: 20, display: "inline-flex", justifyContent: "center" },
  logoutWrap: { 
    marginTop: "auto",
    paddingBottom: 20,
  },
  logoutBtn: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ef4444",
    border: "none",
    color: "#fff",
    padding: "14px 16px",
    borderRadius: 16,
    cursor: "pointer",
    fontWeight: 600,
  },
  main: { 
    marginLeft: 280,
    flex: 1, 
    padding: 20,
    minHeight: "100vh",
    overflowY: "auto",
    transition: "margin-left 0.3s ease",
  },
  // Mobile main content styles
  mainMobile: {
    marginLeft: 0,
  },
  mainMobileShift: {
    marginLeft: 0,
  },
  // Header
  headerBlock: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    flexWrap: "wrap",
  },
  titleWrap: { 
    display: "flex", 
    alignItems: "center", 
    gap: 12,
    marginBottom: 10,
  },
  titleBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    background: "#2563eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontSize: 22,
    boxShadow: "0 6px 24px rgba(37,99,235,0.35)",
  },
  pageTitle: { 
    margin: 0, 
    fontWeight: 800 
  },
  headerMeta: { 
    color: "#6b7280", 
    fontSize: 12,
  },
  // Stats row
  statsRow: {
    display: "grid",
    gap: 16,
    margin: "16px 0 24px 0",
  },
  statCard: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    background: "#fff",
    borderRadius: 16,
    padding: 16,
    boxShadow: "0 6px 24px rgba(17,24,39,0.06)",
    border: "1px solid rgba(226,232,240,0.9)",
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 22,
  },
  statLabel: { 
    color: "#6b7280", 
    fontWeight: 700 
  },
  statValue: { 
    fontWeight: 800, 
    color: "#0f172a" 
  },
  // Chart
  chartCard: {
    background: "linear-gradient(180deg, #ffffff 0%, #fafafa 100%)",
    borderRadius: 16,
    padding: 16,
    boxShadow: "0 8px 24px rgba(17,24,39,0.06)",
    border: "1px solid rgba(226,232,240,0.9)",
  },
  chartHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  chartTitle: { 
    fontWeight: 600,
  },
  chartsRow: {
    display: "grid",
    gap: 16,
    marginBottom: 20
  },
  chartLegend: { 
    color: "#6b7280", 
    fontSize: 12, 
    display: "flex", 
    alignItems: "center", 
    gap: 6 
  },
  legendDot: {
    display: "inline-block",
    width: 10,
    height: 10,
    borderRadius: 4,
    background: "#3b82f6",
  },
  chartBody: {
    display: "flex",
    alignItems: "flex-end",
    gap: 10,
    height: 160,
  },
  plotAreaH: {
    position: "relative",
    display: "grid",
    columnGap: 16,
    rowGap: 12,
    padding: "8px 12px 12px 8px",
    background: "#fff",
    borderRadius: 12,
    boxShadow: "0 6px 24px rgba(17,24,39,0.06)",
    border: "1px solid rgba(226,232,240,0.9)",
  },
  statusList: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  statusRow: {
    display: "grid",
    gridTemplateColumns: "140px 1fr 40px",
    alignItems: "center",
    gap: 12,
  },
  statusLabel: { 
    color: "#6b7280", 
    textAlign: "right",
  },
  statusBarTrack: {
    position: "relative",
    height: 12,
    background: "#e5e7eb",
    borderRadius: 9999,
    overflow: "hidden",
    boxShadow: "inset 0 1px 2px rgba(0,0,0,0.05)",
  },
  statusBarFill: {
    height: "100%",
    borderRadius: 9999,
    transition: "width .25s ease",
  },
  statusValue: { 
    textAlign: "left", 
    color: "#111827", 
    fontWeight: 600,
  },
};

export default UserDashboard;