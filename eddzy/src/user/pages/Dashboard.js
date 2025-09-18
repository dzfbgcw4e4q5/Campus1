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
} from "react-icons/md";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import {BASE_URL} from "../../config";
import Courses from "./Courses";
import Notifications from "./Notifications";
import Classes from "./Classes";
import Programs from "./Programs";
import Certifications from "./Certifications"; // Import the new Certifications component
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
  const navigate = useNavigate(); // Initialize navigate function
  const [analytics, setAnalytics] = useState({
    totalCourses: 0,
    activeCourses: 0,
    completedCourses: 0,
    onHoldCourses: 0,
    weeklyEngagement: [65, 58, 72, 61, 70, 54, 68], // Sun..Sat in %
    // aliases to match updated summary card usage
    Courses: 0, // equals totalCourses
    Total: 0, // total classes attended (placeholder)
    Completed: 0, // equals completedCourses
    Pending: 0, // equals onHoldCourses
  });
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
        Total: 0, // Placeholder for total classes attended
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
  // Data for pie chart breakdown (donut chart)
  const pieBreakdown = [
    { label: "Active", value: analytics.activeCourses, color: "#10b981" },
    { label: "Completed", value: analytics.completedCourses, color: "#8b5cf6" },
    { label: "Pending", value: analytics.onHoldCourses, color: "#f59e0b" },
  ];
  // Include any remaining as "Not Started"
  const remaining = Math.max(
    analytics.totalCourses - pieBreakdown.reduce((s, d) => s + d.value, 0),
    0
  );
  
  if (remaining > 0) {
    pieBreakdown.push({ label: "Not Started", value: remaining, color: "#3b82f6" });
  }
  // Helpers to draw pie slices using SVG paths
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
      // Clear authentication data
      localStorage.removeItem("token");
      sessionStorage.removeItem("user");
      
      // Navigate to home page
      navigate("/");
      return;
    }
    setActiveItem(itemId);
  };
  
  return (
    <div style={styles.appWrapper}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.logoWrap}>
          <div style={styles.logoCircle}>
            {/* Logo served from public/images */}
            <img src="\campus1.png" alt="Campus1 logo" style={styles.logoImg} />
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
        {/* Logout pill at bottom (kept) */}
        <div style={styles.logoutWrap}>
          <button style={styles.logoutBtn} onClick={() => handleClick("logout")}>
            <MdLogout style={{ marginRight: 8 }} /> Logout
          </button>
        </div>
      </aside>
      
      {/* Main content */}
      <main style={styles.main}>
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
          ) : activeItem === "profile" ? ( // Changed from "payment" to "profile"
          <Payment />
        ) : (
          <>
            {/* Header */}
            <div style={styles.headerBlock}>
              <div style={styles.titleWrap}>
                <div style={styles.titleBadge}>
                  <MdBarChart />
                </div>
                <h1 style={styles.pageTitle}>College User Dashboard</h1>
              </div>
              <div style={styles.headerMeta}>Updated just now</div>
            </div>
            
            {/* Summary cards (theme like screenshot, same course data) */}
            <section style={styles.statsRow}>
              {[{ label: "COURSES", value: analytics.Courses, icon: <MdLibraryBooks />, bg: "#2563eb" },
                { label: "TOTAL CLASSES ATTENDED", value: analytics.Total, icon: <MdCheckCircle />, bg: "#10b981" },
                { label: "COMPLETED", value: analytics.Completed, icon: <MdPauseCircle />, bg: "#f59e0b" },
                { label: "PENDING", value: analytics.Pending, icon: <MdWorkspacePremium />, bg: "#8b5cf6" },
              ].map((card, i) => (
                <div key={i} style={styles.statCard}>
                  <div style={{ ...styles.statIcon, background: card.bg }}>{card.icon}</div>
                  <div>
                    <div style={styles.statLabel}>{card.label}</div>
                    <div style={styles.statValue}>{card.value.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </section>
            
            {/* Charts row: bar chart + donut pie chart */}
            <section style={styles.chartsRow}>
              {/* Courses distribution bar graph */}
              <div style={{ ...styles.chartCard, flex: 1 }}>
                <div style={styles.chartHeader}>
                  <div style={styles.chartTitle}>Courses by Status</div>
                  <div style={styles.chartLegend}></div>
                </div>
                <div>
                  <div style={{ ...styles.plotAreaH }}>
                    {(() => {
                      const fixedMax = 8; // match screenshot scale
                      const maxVal = fixedMax;
                      const ticks = 4; // for background grid only
                      return (
                        <div style={styles.statusList}>
                          {pieBreakdown.map((seg, idx) => {
                            const w = Math.min((seg.value / maxVal) * 100, 100);
                            return (
                              <div key={idx} style={styles.statusRow}>
                                <div style={styles.statusLabel}>{seg.label}</div>
                                <div style={styles.statusBarTrack}>
                                  <div style={{ ...styles.statusBarFill, width: `${w}%`, background: seg.color }} />
                                </div>
                                <div style={styles.statusValue}>{seg.value}</div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
              
              {/* Donut pie chart for course distribution */}
              <div style={{ ...styles.chartCard, flex: 1 }}>
                <div style={styles.chartHeader}>
                  <div style={styles.chartTitle}>Course Distribution</div>
                  <div style={styles.chartLegend}></div>
                </div>
                <div style={{ display: "flex", gap: 16 }}>
                  {/* Donut chart */}
                  <svg width="200" height="200" viewBox="0 0 200 200">
                    {(() => {
                      const cx = 100;
                      const cy = 100;
                      const outerR = 90;
                      const total = pieBreakdown.reduce((s, d) => s + d.value, 0) || 1;
                      let start = -Math.PI / 2; // start at top
                      return pieBreakdown.map((seg, i) => {
                        const angle = (seg.value / total) * Math.PI * 2;
                        const end = start + angle;
                        const path = arcPath(cx, cy, outerR, start, end);
                        start = end;
                        return <path key={i} d={path} fill={seg.color} stroke="#fff" strokeWidth="2" />;
                      });
                    })()}
                    {/* Donut hole */}
                    <circle cx="100" cy="100" r="60" fill="#fff" />
                    {/* Center label */}
                    <text x="100" y="100" textAnchor="middle" dominantBaseline="middle" style={{ fontWeight: 700, fill: "#111827" }}>
                      {analytics.totalCourses}
                    </text>
                    <text x="100" y="118" textAnchor="middle" dominantBaseline="middle" style={{ fontSize: 12, fill: "#6b7280" }}>
                      Total
                    </text>
                  </svg>
                  
                  {/* Legend */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, justifyContent: "center" }}>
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
// Inline style theme to match the screenshot
const styles = {
  appWrapper: {
    display: "flex",
    minHeight: "100vh",
    backgroundColor: "#eef2f7",
    fontFamily: "Inter, system-ui, Arial, sans-serif",
    color: "#111827",
  },
  sidebar: {
    position: "fixed", // Changed to fixed positioning
    top: 0,
    left: 0,
    height: "100vh", // Full viewport height
    width: 280,
    display: "flex",
    flexDirection: "column",
    background: "linear-gradient(180deg, #0b1f4a 0%, #0e2b6c 60%, #0d3d82 100%)",
    color: "#ffffff",
    padding: 16,
    boxShadow: "2px 0 12px rgba(0,0,0,0.08)",
    overflowY: "auto", // Enable scrolling for sidebar content if needed
    zIndex: 100, // Ensure sidebar stays above content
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
    objectFit: "contain", // ensure full logo is visible inside the circle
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
    paddingBottom: 20, // Add padding at bottom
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
    marginLeft: 280, // Match sidebar width
    flex: 1, 
    padding: 20,
    minHeight: "100vh", // Full viewport height
    overflowY: "auto", // Enable scrolling for main content
  },
  // Header
  headerBlock: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  titleWrap: { display: "flex", alignItems: "center", gap: 12 },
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
  pageTitle: { margin: 0, fontSize: 28, fontWeight: 800 },
  headerMeta: { color: "#6b7280", fontSize: 12 },
  // Stats row (cards like screenshot)
  statsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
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
  statLabel: { color: "#6b7280", fontSize: 12, fontWeight: 700 },
  statValue: { fontSize: 24, fontWeight: 800, color: "#0f172a" },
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
  chartTitle: { fontWeight: 600 },
  chartsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 16,
    marginBottom: 20
  },
  chartLegend: { color: "#6b7280", fontSize: 12, display: "flex", alignItems: "center", gap: 6 },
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
  // Simple cartesian axes plot area to mimic screenshot style
  plotArea: {
    position: "relative",
    display: "grid",
    gridTemplateColumns: "40px repeat(4, 1fr)", // space for Y ticks
    alignItems: "end",
    gap: 16,
    height: 180,
    padding: "8px 8px 24px 8px",
    background: "#fff",
    borderRadius: 8,
  },
  // New horizontal bar area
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
  yAxis: { display: "none" },
  xAxis: { display: "none" },
  // Horizontal gridlines for horizontal bars
  hGridH: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundImage: "linear-gradient(to bottom, rgba(229,231,235,0.8) 1px, transparent 1px)",
    backgroundSize: "100% calc((100%) / 4)", // 4 horizontal levels
    pointerEvents: "none",
  },
  // Vertical gridlines (not used in horizontal chart)
  vGrid: { display: "none" },
  barItemPlot: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-end",
    gridColumn: "span 1",
  },
  barItem: { flex: 1, textAlign: "center" },
  bar: {
    width: 28,
    background: "#3b82f6",
    borderRadius: 6,
    transition: "height .2s ease",
  },
  barValue: { marginTop: 6, fontSize: 12, fontWeight: 600, color: "#111827" },
  xLabelsRow: { display: "none" },
  xLabel: { display: "none" },
  // Horizontal bar styles (legacy)
  yCatsWrap: { display: "none" },
  yCat: { display: "none" },
  barsColumn: { display: "none" },
  hBarRow: { display: "none" },
  hBar: { display: "none" },
  hBarValue: { display: "none" },
  // New non-overlapping status list styles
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
  statusLabel: { color: "#6b7280", textAlign: "right" },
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
  statusValue: { textAlign: "left", color: "#111827", fontWeight: 600 },
  // Old numeric ticks (removed from new chart)
  yTicksWrap: { display: "none" },
  yTick: { display: "none" },
  barLabel: { marginTop: 2, fontSize: 12, color: "#6b7280" },
};
export default UserDashboard;