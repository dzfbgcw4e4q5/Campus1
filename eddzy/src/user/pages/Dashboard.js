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
  MdTrendingUp,
  MdSchool,
  MdAccessTime,
  MdStar,
  MdPlayCircle,
  MdTrendingDown,
  MdBook,
  MdRefresh,
  MdCameraAlt,
  MdDelete,
  MdCancel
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

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: <MdSpaceDashboard /> },
  { id: "courses", label: "Courses", icon: <MdMenuBook /> },
  { id: "programs", label: "Programs", icon: <MdLibraryBooks /> }, 
  { id: "notifications", label: "Notifications", icon: <MdNotifications /> },
  { id: "tests_exams", label: "Test/Exams", icon: <MdChecklist /> },
  { id: "certifications", label: "Certifications", icon: <MdWorkspacePremium /> },
  { id: "profile", label: "Profile", icon: <MdAccountCircle /> },
];

function isTokenExpired(token) {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

function UserDashboard() {
  const [activeItem, setActiveItem] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [forceLogout, setForceLogout] = useState(false);
  const navigate = useNavigate();
  const navigateRef = React.useRef(navigate);
  useEffect(() => { navigateRef.current = navigate; }, [navigate]);
  
  // Profile picture states
  const [profilePicture, setProfilePicture] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState(null);
  const [profileSuccess, setProfileSuccess] = useState(null);
  const [editProfilePic, setEditProfilePic] = useState(false); // New state for edit mode
  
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

  const [currentCourse, setCurrentCourse] = useState(null);
  const [completionPercentage, setCompletionPercentage] = useState(0);
  const [courseProgress, setCourseProgress] = useState({});
  const [refreshing, setRefreshing] = useState(false);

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

  // Fetch profile picture
  const fetchProfilePicture = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await fetch(`${BASE_URL}/api/dashboard/student/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch profile picture');
      }

      const data = await response.json();
      // Now data.photo is either a base64 string or null
      setProfilePicture(data.photo);
    } catch (err) {
      console.error('Error fetching profile picture:', err);
    }
  }, []);

  // Handle profile picture upload
  const handleProfilePictureUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file type
    if (!file.type.startsWith('image/')) {
      setProfileError('Please select an image file');
      return;
    }
    
    // Check file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setProfileError('File size must be less than 5MB');
      return;
    }

    const formData = new FormData();
    formData.append('photo', file);

    setProfileLoading(true);
    setProfileError(null);
    setProfileSuccess(null);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error('Authentication required');
      }

      console.log('Uploading file to:', `${BASE_URL}/api/dashboard/upload-profile-picture`);
      
      const response = await fetch(`${BASE_URL}/api/dashboard/upload-profile-picture`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData
      });

      console.log('Response status:', response.status);
      
      const data = await response.json();
      console.log('Response data:', data);
      
      if (!response.ok) {
        throw new Error(data.msg || 'Failed to upload profile picture');
      }

      // After successful upload, fetch the updated profile picture
      setProfileSuccess('Profile picture uploaded successfully');
      fetchProfilePicture(); // Refresh the profile picture
      setEditProfilePic(false); // Exit edit mode
    } catch (err) {
      console.error('Upload error:', err);
      setProfileError(err.message);
    } finally {
      setProfileLoading(false);
    }
  };

  // Handle profile picture deletion
  const handleProfilePictureDelete = async () => {
    if (!profilePicture) return;

    setProfileLoading(true);
    setProfileError(null);
    setProfileSuccess(null);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`${BASE_URL}/api/dashboard/delete-profile-picture`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.msg || 'Failed to delete profile picture');
      }

      setProfilePicture(null);
      setProfileSuccess('Profile picture deleted successfully');
      setEditProfilePic(false); // Exit edit mode
    } catch (err) {
      console.error('Delete error:', err);
      setProfileError(err.message);
    } finally {
      setProfileLoading(false);
    }
  };

  // Fetch detailed course progress data
  const fetchCourseProgressData = useCallback(async (courses) => {
    const token = localStorage.getItem("token");
    if (!token) return {};

    const progressData = {};
    
    // Fetch progress for each course
    for (const course of courses) {
      try {
        const response = await fetch(
          `${BASE_URL}/api/content/user/courses/${course.course_id}/content`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        if (!response.ok) continue;
        
        const contentData = await response.json();
        const content = contentData?.content ?? contentData ?? {};
        
        let totalVideos = 0;
        let completedVideos = 0;
        
        // Calculate videos and completions across all semesters
        Object.keys(content).forEach((semesterName) => {
          const sem = content[semesterName];
          if (sem) {
            if (sem.videos) {
              totalVideos += sem.videos.length;
              completedVideos += sem.videos.filter(v => v.is_completed).length;
            }
          }
        });
        
        // Calculate progress percentage for this course
        const progress = totalVideos > 0 ? Math.round((completedVideos / totalVideos) * 100) : 0;
        progressData[course.course_id] = {
          progress,
          totalVideos,
          completedVideos
        };
      } catch (err) {
        console.error(`Error fetching progress for course ${course.course_id}:`, err);
        progressData[course.course_id] = { progress: 0, totalVideos: 0, completedVideos: 0 };
      }
    }
    
    return progressData;
  }, []);

  const fetchAnalyticsData = useCallback(async () => {
    try {
      setRefreshing(true);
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
      
      // Fetch detailed progress data for each course
      const detailedProgress = await fetchCourseProgressData(coursesData);
      
      const totalCourses = coursesData.length;
      const completedCourses = coursesData.filter(course => course.course_completed === 1).length;
      const activeCourses = coursesData.filter(course => course.status === 'Active').length;
      const onHoldCourses = totalCourses - completedCourses;
      
      // Calculate overall progress based on actual video completions
      let totalVideosAllCourses = 0;
      let completedVideosAllCourses = 0;
      
      Object.values(detailedProgress).forEach(course => {
        totalVideosAllCourses += course.totalVideos || 0;
        completedVideosAllCourses += course.completedVideos || 0;
      });
      
      const percentage = totalVideosAllCourses > 0 
        ? Math.round((completedVideosAllCourses / totalVideosAllCourses) * 100) 
        : 0;
      
      setCompletionPercentage(percentage);
      setCourseProgress(detailedProgress);
      
      const current = coursesData.find(course => course.course_completed !== 1);
      setCurrentCourse(current);
      
      setAnalytics({
        totalCourses,
        activeCourses,
        completedCourses,
        onHoldCourses,
        weeklyEngagement: [65, 58, 72, 61, 70, 54, 68],
        Courses: totalCourses,
        Total: completedVideosAllCourses,
        Completed: completedVideosAllCourses,
        Pending: totalVideosAllCourses - completedVideosAllCourses,
      });
    } catch (err) {
      console.error("Error fetching analytics data:", err);
    } finally {
      setRefreshing(false);
    }
  }, [fetchCourseProgressData]);
  
  useEffect(() => {
    fetchAnalyticsData();
    fetchProfilePicture();
  }, [fetchAnalyticsData, fetchProfilePicture]);

  // Refresh data when dashboard becomes active
  useEffect(() => {
    if (activeItem === "dashboard") {
      fetchAnalyticsData();
    }
  }, [activeItem, fetchAnalyticsData]);

  const pieBreakdown = [
    { label: "Active", value: analytics.activeCourses, color: "#10b981" },
    { label: "Completed", value: analytics.completedCourses, color: "#8b5cf6" },
    { label: "Pending", value: analytics.Pending, color: "#f59e0b" },
  ];
  
  const remaining = Math.max(
    analytics.totalCourses - pieBreakdown.reduce((s, d) => s + d.value, 0),
    0
  );
  
  if (remaining > 0) {
    pieBreakdown.push({ label: "Not Started", value: remaining, color: "#3b82f6" });
  }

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

  const handleRefresh = () => {
    fetchAnalyticsData();
  };

  useEffect(() => {
    // Check token immediately on mount
    const token = localStorage.getItem("token");
    if (token && isTokenExpired(token)) {
      localStorage.removeItem("token");
      sessionStorage.removeItem("user");
      setForceLogout(true);
    }
    // Auto-logout if token is expired (check every minute)
    const intervalId = setInterval(() => {
      const token = localStorage.getItem("token");
      if (token && isTokenExpired(token)) {
        localStorage.removeItem("token");
        sessionStorage.removeItem("user");
        setForceLogout(true);
      }
    }, 60 * 1000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (forceLogout) {
      navigateRef.current("/");
    }
  }, [forceLogout]);

  return (
    <div style={styles.appWrapper}>
      {isMobile && (
        <button style={styles.mobileMenuBtn} onClick={toggleSidebar}>
          {sidebarOpen ? <MdClose size={24} /> : <MdMenu size={24} />}
        </button>
      )}

      {isMobile && sidebarOpen && (
        <div style={styles.sidebarOverlay} onClick={toggleSidebar}></div>
      )}

      <aside style={{
        ...styles.sidebar,
        ...(isMobile ? styles.sidebarMobile : {}),
        ...(isMobile && sidebarOpen ? styles.sidebarMobileOpen : {})
      }}>
        {/* Profile Picture Section - Now at the top */}
        <div style={styles.profileSection}>
          <div 
            style={{
              ...styles.profilePictureContainer,
              ...(editProfilePic ? styles.profilePictureContainerEdit : {}),
              cursor: 'pointer'
            }}
            onClick={() => setEditProfilePic(true)}
          >
            {profilePicture ? (
              <img 
                src={profilePicture} // Now using base64 data directly
                alt="Profile" 
                style={styles.profilePicture} 
              />
            ) : (
              <div style={styles.profilePlaceholder}>
                <div style={styles.profilePlaceholderIcon}>👤</div>
              </div>
            )}
            
            {/* Edit overlay that appears when in edit mode */}
            {editProfilePic && (
              <div style={styles.editOverlay}>
                <div style={styles.editOverlayText}>Click to edit</div>
              </div>
            )}
          </div>
          
          {/* Show buttons only in edit mode */}
          {editProfilePic && (
            <div style={styles.profileActionsEdit}>
              <label style={styles.uploadButton}>
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleProfilePictureUpload}
                  disabled={profileLoading}
                />
                <MdCameraAlt style={{ marginRight: 4 }} />
                {profileLoading ? 'Uploading...' : 'Upload'}
              </label>
              
              {profilePicture && (
                <button
                  style={styles.deleteButton}
                  onClick={handleProfilePictureDelete}
                  disabled={profileLoading}
                >
                  <MdDelete style={{ marginRight: 4 }} />
                  {profileLoading ? 'Deleting...' : 'Delete'}
                </button>
              )}
              
              <button
                style={styles.cancelButton}
                onClick={() => setEditProfilePic(false)}
                disabled={profileLoading}
              >
                <MdCancel style={{ marginRight: 4 }} />
                Cancel
              </button>
            </div>
          )}
          
          {profileError && <div style={styles.profileError}>{profileError}</div>}
          {profileSuccess && <div style={styles.profileSuccess}>{profileSuccess}</div>}
        </div>
        
        <nav style={styles.navWrapper}>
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
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                      e.currentTarget.style.transform = 'translateX(4px)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.transform = 'translateX(0)';
                    }
                  }}
                >
                  <span style={styles.menuIcon}>{item.icon}</span>
                  <span style={styles.menuLabel}>{item.label}</span>
                </li>
              );
            })}
          </ul>
        </nav>
        <div style={styles.logoutWrap}>
          <button 
            style={styles.logoutBtn} 
            onClick={() => handleClick("logout")}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.02)';
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(239, 68, 68, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.2)';
            }}
          >
            <MdLogout style={{ marginRight: 8 }} /> Logout
          </button>
        </div>
      </aside>
      
      <main style={{
        ...styles.main,
        ...(isMobile ? styles.mainMobile : {})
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
            <div style={styles.headerBlock}>
              <div style={styles.titleWrap}>
                <div style={styles.titleBadge}>
                  <MdBarChart />
                </div>
                <div>
                  <h1 style={{
                    ...styles.pageTitle,
                    fontSize: isMobile ? 22 : 28
                  }}>College User Dashboard</h1>
                  <p style={styles.pageSubtitle}>Welcome back! Here's your overview</p>
                </div>
              </div>
              <div style={styles.headerMeta}>
                <span style={styles.updateBadge}>● Updated just now</span>
                <button 
                  style={styles.refreshBtn}
                  onClick={handleRefresh}
                  disabled={refreshing}
                >
                  <MdRefresh style={{ marginRight: 6 }} />
                  {refreshing ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>
            </div>
            
            <section style={{
              ...styles.progressSection,
              gridTemplateColumns: isMobile ? "1fr" : "repeat(2, minmax(0, 1fr))"
            }}>
              <div style={styles.progressCard}>
                <div style={styles.progressCardHeader}>
                  <div style={styles.progressCardTitle}>
                    <div style={styles.iconBadge}>
                      <MdTrendingUp />
                    </div>
                    <div>
                      <h3 style={styles.cardHeading}>Overall Progress</h3>
                      <p style={styles.cardSubheading}>Your learning journey</p>
                    </div>
                  </div>
                </div>
                
                <div style={styles.simpleProgressContainer}>
                  <div style={styles.progressRing}>
                    {/* Conic gradient progress circle */}
                    <div style={{
                      ...styles.progressCircle,
                      background: `conic-gradient(#3b82f6 ${completionPercentage * 3.6}deg, #e5e7eb 0deg)`
                    }}>
                      <div style={styles.progressCircleInner}>
                        <div style={styles.percentageValue}>{completionPercentage}%</div>
                        <div style={styles.percentageLabel}>Complete</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div style={styles.currentCourseCard}>
                <div style={styles.currentCourseHeader}>
                  <div style={styles.progressCardTitle}>
                    <div style={{...styles.iconBadge, background: 'linear-gradient(135deg, #0ea5e9, #06b6d4)'}}>
                      <MdSchool />
                    </div>
                    <div>
                      <h3 style={styles.cardHeading}>Current Course</h3>
                      <p style={styles.cardSubheading}>Continue where you left off</p>
                    </div>
                  </div>
                  {currentCourse && (
                    <span style={styles.currentCourseStatus}>
                      <span style={styles.statusDot}></span>
                      Active
                    </span>
                  )}
                </div>
                
                {currentCourse ? (
                  <>
                    <div style={styles.currentCourseInfo}>
                      <h4 style={styles.currentCourseName}>{currentCourse.degree_courses}</h4>
                      <div style={styles.currentCourseMeta}>
                        <div style={styles.metaItem}>
                          <MdSchool style={styles.metaIcon} />
                          <span>{currentCourse.university_name || currentCourse.colg_id}</span>
                        </div>
                        <div style={styles.metaItem}>
                          <MdAccessTime style={styles.metaIcon} />
                          <span>{currentCourse.duration_value || 2} {currentCourse.duration_unit || "Years"}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div style={styles.currentCourseActions}>
                      <button 
                        style={styles.continueButton}
                        onClick={() => {
                          setActiveItem("courses");
                          if (isMobile) setSidebarOpen(false);
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 8px 20px rgba(14, 165, 233, 0.4)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(14, 165, 233, 0.3)';
                        }}
                      >
                        <MdPlayCircle size={20} /> Continue Learning
                      </button>
                    </div>
                  </>
                ) : (
                  <div style={styles.noCurrentCourse}>
                    <div style={styles.noCourseIcon}>
                      <MdCheckCircle size={48} />
                    </div>
                    <p style={styles.noCourseText}>All courses completed! 🎉</p>
                    <button 
                      style={styles.viewCertsButton}
                      onClick={() => {
                        setActiveItem("certifications");
                        if (isMobile) setSidebarOpen(false);
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 8px 20px rgba(139, 92, 246, 0.4)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(139, 92, 246, 0.3)';
                      }}
                    >
                      <MdWorkspacePremium /> View Certifications
                    </button>
                  </div>
                )}
              </div>
            </section>
            
            <section style={{
              ...styles.statsRow,
              gridTemplateColumns: isMobile ? "repeat(2, minmax(0, 1fr))" : "repeat(4, minmax(0, 1fr))"
            }}>
              {[
                { label: "Total Courses", value: analytics.Courses, icon: <MdLibraryBooks />, gradient: "linear-gradient(135deg, #3b82f6, #2563eb)" },
                { label: "Videos Watched", value: analytics.Total, icon: <MdCheckCircle />, gradient: "linear-gradient(135deg, #10b981, #059669)" },
                { label: "Completed", value: analytics.Completed, icon: <MdStar />, gradient: "linear-gradient(135deg, #f59e0b, #d97706)" },
                { label: "Remaining", value: analytics.Pending, icon: <MdPauseCircle />, gradient: "linear-gradient(135deg, #8b5cf6, #7c3aed)" },
              ].map((card, i) => (
                <div 
                  key={i} 
                  style={styles.statCard}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 12px 28px rgba(0,0,0,0.12)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)';
                  }}
                >
                  <div style={{ ...styles.statIcon, background: card.gradient }}>{card.icon}</div>
                  <div style={styles.statContent}>
                    <div style={{
                      ...styles.statLabel,
                      fontSize: isMobile ? 11 : 13
                    }}>{card.label}</div>
                    <div style={{
                      ...styles.statValue,
                      fontSize: isMobile ? 22 : 28
                    }}>{card.value.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </section>
            
            <section style={{
              ...styles.chartsRow,
              gridTemplateColumns: isMobile ? "1fr" : "repeat(2, minmax(0, 1fr))"
            }}>
              <div style={styles.chartCard}>
                <div style={styles.chartHeader}>
                  <div>
                    <div style={{
                      ...styles.chartTitle,
                      fontSize: isMobile ? 16 : 18
                    }}>Courses by Status</div>
                    <div style={styles.chartSubtitle}>Current distribution</div>
                  </div>
                </div>
                <div style={styles.chartBody}>
                  <div style={styles.statusList}>
                    {pieBreakdown.map((seg, idx) => {
                      const maxVal = 8;
                      const w = Math.min((seg.value / maxVal) * 100, 100);
                      return (
                        <div key={idx} style={styles.statusRow}>
                          <div style={styles.statusLabelWrapper}>
                            <span style={{...styles.statusDotSmall, background: seg.color}}></span>
                            <span style={{
                              ...styles.statusLabel,
                              fontSize: isMobile ? 12 : 14
                            }}>{seg.label}</span>
                          </div>
                          <div style={styles.statusBarTrack}>
                            <div style={{ 
                              ...styles.statusBarFill, 
                              width: `${w}%`, 
                              background: seg.color 
                            }} />
                          </div>
                          <div style={{
                            ...styles.statusValue,
                            fontSize: isMobile ? 13 : 15
                          }}>{seg.value}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              
              <div style={styles.chartCard}>
                <div style={styles.chartHeader}>
                  <div>
                    <div style={{
                      ...styles.chartTitle,
                      fontSize: isMobile ? 16 : 18
                    }}>Course Distribution</div>
                    <div style={styles.chartSubtitle}>Visual breakdown</div>
                  </div>
                </div>
                <div style={{ 
                  display: "flex", 
                  gap: 24, 
                  flexDirection: isMobile ? "column" : "row",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "20px 0"
                }}>
                  <svg width="200" height="200" viewBox="0 0 200 200" style={{ 
                    margin: isMobile ? "0 auto" : "0",
                    filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.08))'
                  }}>
                    <defs>
                      {pieBreakdown.map((seg, i) => (
                        <linearGradient key={i} id={`gradient-${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor={seg.color} stopOpacity="1" />
                          <stop offset="100%" stopColor={seg.color} stopOpacity="0.8" />
                        </linearGradient>
                      ))}
                    </defs>
                    {(() => {
                      const cx = 100;
                      const cy = 100;
                      const outerR = 85;
                      const total = pieBreakdown.reduce((s, d) => s + d.value, 0) || 1;
                      let start = -Math.PI / 2;
                      return pieBreakdown.map((seg, i) => {
                        const angle = (seg.value / total) * Math.PI * 2;
                        const end = start + angle;
                        const path = arcPath(cx, cy, outerR, start, end);
                        start = end;
                        return <path key={i} d={path} fill={`url(#gradient-${i})`} stroke="#fff" strokeWidth="3" />;
                      });
                    })()}
                    <circle cx="100" cy="100" r="55" fill="#fff" />
                    <text x="100" y="95" textAnchor="middle" dominantBaseline="middle" style={{ 
                      fontWeight: 700, 
                      fill: "#111827",
                      fontSize: 32
                    }}>
                      {analytics.totalCourses}
                    </text>
                    <text x="100" y="115" textAnchor="middle" dominantBaseline="middle" style={{ 
                      fontSize: 13, 
                      fill: "#6b7280",
                      fontWeight: 500
                    }}>
                      Total Courses
                    </text>
                  </svg>
                  
                  <div style={{ 
                    display: "flex", 
                    flexDirection: "column", 
                    gap: 12,
                    minWidth: isMobile ? "100%" : 180
                  }}>
                    {pieBreakdown.map((seg, i) => (
                      <div key={i} style={styles.legendItem}>
                        <div style={styles.legendColor}>
                          <span style={{ 
                            width: 12, 
                            height: 12, 
                            borderRadius: 3, 
                            background: seg.color, 
                            display: "inline-block",
                            boxShadow: `0 2px 4px ${seg.color}40`
                          }} />
                        </div>
                        <div style={styles.legendLabel}>{seg.label}</div>
                        <div style={styles.legendValue}>{seg.value}</div>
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

const styles = {
  appWrapper: {
    display: "flex",
    minHeight: "100vh",
    backgroundColor: "#f8fafc",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    color: "#0f172a",
  },
  mobileMenuBtn: {
    position: "fixed",
    top: "16px",
    left: "16px",
    zIndex: 1100,
    backgroundColor: "#1e293b",
    color: "white",
    border: "none",
    borderRadius: "12px",
    width: "44px",
    height: "44px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    transition: "all 0.3s ease",
  },
  sidebarOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    backdropFilter: "blur(4px)",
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
    background: "linear-gradient(180deg, #0f172a 0%, #1e293b 100%)",
    color: "#ffffff",
    padding: "24px 16px",
    boxShadow: "4px 0 24px rgba(0,0,0,0.12)",
    overflowY: "auto",
    zIndex: 1000,
    transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  },
  sidebarMobile: {
    transform: "translateX(-100%)",
  },
  sidebarMobileOpen: {
    transform: "translateX(0)",
  },
  profileSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '20px 0',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    marginBottom: '20px',
    marginTop: '0',
  },
  profilePictureContainer: {
    width: '120px',
    height: '120px',
    borderRadius: '50%',
    overflow: 'hidden',
    border: '4px solid #fff',
    boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
    marginBottom: '16px',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease',
  },
  profilePictureContainerEdit: {
    border: '4px solid #3b82f6',
    boxShadow: '0 0 0 4px rgba(59, 130, 246, 0.3)',
  },
  profilePicture: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  profilePlaceholder: {
    width: '100%',
    height: '100%',
    background: 'rgba(255, 255, 255, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
  },
  profilePlaceholderIcon: {
    fontSize: '48px',
    color: '#fff',
  },
  editOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    cursor: 'pointer',
  },
  editOverlayText: {
    color: 'white',
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    padding: '4px 8px',
    background: 'rgba(0, 0, 0, 0.7)',
    borderRadius: '4px',
  },
  profileActionsEdit: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    width: '100%',
    marginBottom: '12px',
    animation: 'fadeIn 0.3s ease',
  },
  uploadButton: {
    padding: '8px 12px',
    background: 'linear-gradient(135deg, #10b981, #059669)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '12px',
    transition: 'all 0.3s ease',
    boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButton: {
    padding: '8px 12px',
    background: 'linear-gradient(135deg, #ef4444, #dc2626)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '12px',
    transition: 'all 0.3s ease',
    boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    padding: '8px 12px',
    background: 'linear-gradient(135deg, #6b7280, #4b5563)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '12px',
    transition: 'all 0.3s ease',
    boxShadow: '0 2px 8px rgba(107, 114, 128, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileError: {
    padding: '6px 10px',
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    color: '#fecaca',
    borderRadius: '4px',
    fontSize: '12px',
    textAlign: 'center',
    width: '100%',
  },
  profileSuccess: {
    padding: '6px 10px',
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    color: '#bbf7d0',
    borderRadius: '4px',
    fontSize: '12px',
    textAlign: 'center',
    width: '100%',
  },
  navWrapper: {
    flex: 1,
    marginTop: 8,
  },
  menuList: {
    listStyle: "none",
    margin: 0,
    padding: 0,
  },
  menuItem: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "14px 16px",
    margin: "6px 0",
    borderRadius: 12,
    cursor: "pointer",
    userSelect: "none",
    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
    color: "#cbd5e1",
    fontWeight: 500,
    fontSize: 15,
  },
  menuItemActive: {
    backgroundColor: "#3b82f6",
    color: "#ffffff",
    fontWeight: 600,
    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.4)",
  },
  menuIcon: { 
    width: 22, 
    height: 22,
    display: "inline-flex", 
    justifyContent: "center",
    fontSize: 22,
  },
  menuLabel: {
    fontSize: 15,
  },
  logoutWrap: { 
    marginTop: "auto",
    paddingTop: 20,
  },
  logoutBtn: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #ef4444, #dc2626)",
    border: "none",
    color: "#fff",
    padding: "14px 20px",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 15,
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(239, 68, 68, 0.2)",
  },
  main: { 
    marginLeft: 280,
    flex: 1, 
    padding: "32px 24px",
    minHeight: "100vh",
    overflowY: "auto",
    transition: "margin-left 0.3s ease",
  },
  mainMobile: {
    marginLeft: 0,
    padding: "24px 16px",
  },
  headerBlock: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 32,
    flexWrap: "wrap",
    gap: 16,
  },
  titleWrap: { 
    display: "flex", 
    alignItems: "center", 
    gap: 16,
  },
  titleBadge: {
    width: 56,
    height: 56,
    borderRadius: 16,
    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontSize: 28,
    boxShadow: "0 8px 24px rgba(59, 99, 235, 0.3)",
  },
  pageTitle: { 
    margin: "0 0 4px 0", 
    fontWeight: 800,
    color: "#0f172a",
    letterSpacing: "-0.02em",
  },
  pageSubtitle: {
    margin: 0,
    fontSize: 14,
    color: "#64748b",
    fontWeight: 500,
  },
  headerMeta: { 
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  updateBadge: {
    backgroundColor: "#f0fdf4",
    color: "#16a34a",
    padding: "6px 14px",
    borderRadius: 20,
    fontSize: 13,
    fontWeight: 600,
    border: "1px solid #bbf7d0",
  },
  refreshBtn: {
    display: "flex",
    alignItems: "center",
    background: "linear-gradient(135deg, #f1f5f9, #e2e8f0)",
    border: "1px solid #e2e8f0",
    color: "#3b82f6",
    padding: "6px 14px",
    borderRadius: 20,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  progressSection: {
    display: "grid",
    gap: 20,
    marginBottom: 28,
  },
  progressCard: {
    background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
    borderRadius: 20,
    padding: 28,
    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
    border: "1px solid #e2e8f0",
    transition: "all 0.3s ease",
  },
  progressCardHeader: {
    marginBottom: 24,
  },
  progressCardTitle: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontSize: 22,
    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
  },
  cardHeading: {
    margin: 0,
    fontSize: 18,
    fontWeight: 700,
    color: "#0f172a",
  },
  cardSubheading: {
    margin: "2px 0 0 0",
    fontSize: 13,
    color: "#64748b",
    fontWeight: 500,
  },
  simpleProgressContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px 0",
  },
  progressRing: {
    position: "relative",
    width: 140,
    height: 140,
  },
  progressCircle: {
    width: 140,
    height: 140,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    transition: "all 0.6s ease",
  },
  progressCircleInner: {
    width: 110,
    height: 110,
    borderRadius: "50%",
    backgroundColor: "#fff",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  },
  percentageValue: {
    fontSize: 36,
    fontWeight: 800,
    color: "#0f172a",
    lineHeight: 1,
    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  },
  percentageLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: 600,
    marginTop: 4,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  progressDetails: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
  },
  currentCourseCard: {
    background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)",
    borderRadius: 20,
    padding: 28,
    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
    border: "1px solid #bfdbfe",
    transition: "all 0.3s ease",
  },
  currentCourseHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
    gap: 12,
  },
  currentCourseStatus: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    background: "linear-gradient(135deg, #10b981, #059669)",
    color: "white",
    fontSize: 12,
    fontWeight: 600,
    padding: "6px 14px",
    borderRadius: 20,
    boxShadow: "0 2px 8px rgba(16, 185, 129, 0.3)",
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    backgroundColor: "white",
    animation: "pulse 2s infinite",
  },
  currentCourseInfo: {
    marginBottom: 24,
  },
  currentCourseName: {
    fontSize: 20,
    fontWeight: 700,
    color: "#0c4a6e",
    margin: "0 0 12px 0",
    lineHeight: 1.3,
  },
  currentCourseMeta: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  metaItem: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    color: "#0369a1",
    fontWeight: 500,
    fontSize: 14,
  },
  metaIcon: {
    fontSize: 18,
    color: "#0284c7",
  },
  currentCourseActions: {
    display: "flex",
    justifyContent: "center",
  },
  continueButton: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    background: "linear-gradient(135deg, #0ea5e9, #0284c7)",
    color: "white",
    border: "none",
    padding: "14px 28px",
    borderRadius: 12,
    fontWeight: 600,
    fontSize: 15,
    cursor: "pointer",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(14, 165, 233, 0.3)",
  },
  noCurrentCourse: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "32px 20px",
    textAlign: "center",
  },
  noCourseIcon: {
    color: "#10b981",
    marginBottom: 16,
  },
  noCourseText: {
    fontSize: 16,
    fontWeight: 600,
    color: "#0c4a6e",
    margin: "0 0 20px 0",
  },
  viewCertsButton: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
    color: "white",
    border: "none",
    padding: "12px 24px",
    borderRadius: 12,
    fontWeight: 600,
    fontSize: 14,
    cursor: "pointer",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(139, 92, 246, 0.3)",
  },
  
  statsRow: {
    display: "grid",
    gap: 20,
    margin: "0 0 28px 0",
  },
  statCard: {
    display: "flex",
    alignItems: "center",
    gap: 16,
    background: "#ffffff",
    borderRadius: 16,
    padding: 20,
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
    border: "1px solid #e2e8f0",
    transition: "all 0.3s ease",
    cursor: "pointer",
  },
  statIcon: {
    minWidth: 52,
    width: 52,
    height: 52,
    borderRadius: 14,
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 24,
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
  },
  statContent: {
    flex: 1,
  },
  statLabel: { 
    color: "#64748b", 
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.03em",
    marginBottom: 4,
  },
  statValue: { 
    fontWeight: 800, 
    color: "#0f172a",
    lineHeight: 1,
  },
  chartsRow: {
    display: "grid",
    gap: 20,
  },
  chartCard: {
    background: "#ffffff",
    borderRadius: 20,
    padding: 24,
    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
    border: "1px solid #e2e8f0",
  },
  chartHeader: {
    marginBottom: 24,
  },
  chartTitle: { 
    fontWeight: 700,
    color: "#0f172a",
    marginBottom: 2,
  },
  chartSubtitle: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: 500,
  },
  chartBody: {
    padding: "12px 0",
  },
  statusList: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  statusRow: {
    display: "grid",
    gridTemplateColumns: "160px 1fr 50px",
    alignItems: "center",
    gap: 16,
  },
  statusLabelWrapper: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  statusDotSmall: {
    width: 10,
    height: 10,
    borderRadius: "50%",
    flexShrink: 0,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  statusLabel: { 
    color: "#475569", 
    fontWeight: 600,
  },
  statusBarTrack: {
    position: "relative",
    height: 14,
    background: "#f1f5f9",
    borderRadius: 9999,
    overflow: "hidden",
    boxShadow: "inset 0 1px 3px rgba(0,0,0,0.08)",
  },
  statusBarFill: {
    height: "100%",
    borderRadius: 9999,
    transition: "width 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  statusValue: { 
    textAlign: "center", 
    color: "#0f172a", 
    fontWeight: 700,
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "10px 14px",
    background: "#f8fafc",
    borderRadius: 10,
    transition: "all 0.2s ease",
    cursor: "pointer",
  },
  legendColor: {
    display: "flex",
    alignItems: "center",
  },
  legendLabel: {
    flex: 1,
    color: "#475569",
    fontWeight: 600,
    fontSize: 14,
  },
  legendValue: {
    color: "#0f172a",
    fontWeight: 700,
    fontSize: 16,
    minWidth: 32,
    textAlign: "right",
  },
};

export default UserDashboard;