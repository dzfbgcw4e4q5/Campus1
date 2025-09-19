import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaAngleDown } from "react-icons/fa"; // Import FaAngleDown for dropdown arrow
import { BASE_URL } from "../config";

function isTokenExpired(token) {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    // exp is in seconds, Date.now() in ms
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

export default function Navbar() {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [hoveredItem, setHoveredItem] = useState(null);
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false); // Track login state
  const [hasPaidEnrollment, setHasPaidEnrollment] = useState(false); // Track paid enrollment status
  const [isLoading, setIsLoading] = useState(true); // Track loading state
  const [courses, setCourses] = useState([]); // Fetched courses for Programs dropdown
  const dropdownRefs = useRef({}); // Map of refs for dropdown containers
  
  // Check login state on mount and when storage/login events change
  useEffect(() => {
    const updateLoginState = () => {
      const token = localStorage.getItem('token');
      const loggedIn = !!token && !isTokenExpired(token);
      setIsLoggedIn(loggedIn);

      // If logged in, check enrollment status
      if (loggedIn) {
        checkEnrollmentStatus();
      } else {
        setHasPaidEnrollment(false);
        setIsLoading(false);
        // If token exists but expired, force logout
        if (token) {
          localStorage.removeItem('token');
          localStorage.removeItem('isLoggedIn');
          localStorage.removeItem('user');
          window.location.href = '/student-login';
        }
      }
    };
    
    updateLoginState();
    
    const handleStorageChange = () => updateLoginState();
    const handleLoginEvent = () => updateLoginState();
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('loginStateChange', handleLoginEvent);

    // Add interval to check token expiry every 10 seconds
    const interval = setInterval(updateLoginState, 10000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('loginStateChange', handleLoginEvent);
      clearInterval(interval);
    };
  }, []);

  // Function to check if user has paid enrollment
  const checkEnrollmentStatus = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setHasPaidEnrollment(false);
        setIsLoading(false);
        return;
      }

      const response = await fetch(`${BASE_URL}/api/enroll/check-paid-status`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setHasPaidEnrollment(data.hasPaidEnrollment);
      } else {
        console.error('Failed to check enrollment status:', response.status);
        setHasPaidEnrollment(false);
      }
    } catch (error) {
      console.error('Error checking enrollment status:', error);
      setHasPaidEnrollment(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch courses for Programs dropdown
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/programs/courses`);
        const data = await res.json();
        setCourses(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error('Failed to load courses', e);
      }
    };
    fetchCourses();
  }, []);

  // Close any open dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!openDropdown) return;
      const ref = dropdownRefs.current[openDropdown];
      if (ref && !ref.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [openDropdown]);

  const toggleDropdown = (menu) => {
    setOpenDropdown(openDropdown === menu ? null : menu);
  };

  useEffect(() => {
    document.body.style.overflow = "auto";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const headerRef = useRef(null);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [careerLeft, setCareerLeft] = useState(0);

  useEffect(() => {
    const updateHeight = () => {
      if (headerRef.current) {
        setHeaderHeight(headerRef.current.getBoundingClientRect().height);
      }
    };
    updateHeight();
    window.addEventListener("resize", updateHeight);
    
    const applyVar = () => {
      document.documentElement.style.setProperty("--header-height", `${headerRef.current?.getBoundingClientRect().height || 0}px`);
    };
    applyVar();
    
    const ro = new ResizeObserver(applyVar);
    if (headerRef.current) ro.observe(headerRef.current);
    
    return () => {
      window.removeEventListener("resize", updateHeight);
      ro.disconnect();
    };
  }, []);

  const styles = {
    header: {
      backgroundColor: "white",
      padding: "10px 30px",
      borderBottom: "1px solid #ddd",
      boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
      position: "fixed",
      top: 0,
      left: 0,
      width: "100%",
      zIndex: 1000,
      boxSizing: "border-box",
    },
    nav: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      maxWidth: "1200px",
      margin: "0 auto",
      width: "100%",
      boxSizing: "border-box",
    },
    navLeft: {
      display: "flex",
      alignItems: "center",
    },
    logo: {
      height: "40px",
      width: "60px",
      marginRight: "30px",
      borderRadius:"50%"
    },
    navList: {
      display: "flex",
      listStyle: "none",
      gap: "30px",
      margin: 0,
      marginLeft: "50px",
      padding: 0,
      flexWrap: "nowrap",
    },
    navItem: {
      position: "relative",
      marginRight: "20px",
    },
    navLink: {
      textDecoration: "none",
      color: "black",
      fontSize: "16px",
      cursor: "pointer",
      whiteSpace: "nowrap",
      display: "flex",
      alignItems: "center",
    },
    dropdownArrow: {
      marginLeft: "5px",
      fontSize: "12px",
      fontWeight: "300",
    },
    suggestBtn: {
      backgroundColor: "red",
      color: "white",
      padding: "8px 15px",
      borderRadius: "6px",
      textDecoration: "none",
      fontWeight: "bold",
      border: "none",
      whiteSpace: "nowrap",
    },
    navRight: {
      display: "flex",
      gap: "20px",
      alignItems: "center",
      listStyle: "none",
      margin: 0,
      padding: 0,
      marginRight: "67px",
    },
    dropdown: {
      display: "none",
      position: "absolute",
      top: "100%",
      left: 0,
      background: "white",
      boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
      borderRadius: "4px",
      minWidth: "180px",
      zIndex: 10,
      padding: 0,
      margin: 0,
      borderBottom: "3px solid transparent",
    },
    dropdownShow: {
      display: "block",
      borderBottom: "3px solid #00A884",
      boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
    },
    dropdownItem: {
      listStyle: "none",
    },
    dropdownLink: {
      display: "block",
      padding: "12px 15px",
      textDecoration: "none",
      color: "black",
      transition: "all 0.3s ease",
    },
    dropdownLinkHover: {
      color: "#00A884",
    },
    megaDropdown: {
      position: "fixed",
      left: "50%",
      transform: "translateX(-50%)",
      top: 0,
      background: "#fff",
      boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
      borderRadius: "6px",
      padding: "24px 32px",
      zIndex: 999,
      borderBottom: "3px solid #00A884",
      display: "none",
      width: "80%",
      maxWidth: "1000px",
    },
    megaDropdownShow: {
      display: "block",
    },
    megaColumns: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "8px 80px",
    },
    megaColumn: {
      listStyle: "none",
      padding: 0,
      margin: 0,
    },
    // New styles for buttons
    loginButton: {
      backgroundColor: "#4A90E2",
      color: "white",
      padding: "10px 20px",
      borderRadius: "8px",
      fontWeight: "600",
      border: "none",
      cursor: "pointer",
      transition: "all 0.3s ease",
      display: "flex",
      alignItems: "center",
      boxShadow: "0 2px 5px rgba(74, 144, 226, 0.3)",
      textDecoration: "none",
    },
    loginButtonHover: {
      backgroundColor: "#3A7BC8",
      boxShadow: "0 4px 8px rgba(74, 144, 226, 0.4)",
    },
    registerButton: {
      backgroundColor: "#00A884",
      color: "white",
      padding: "10px 20px",
      borderRadius: "8px",
      fontWeight: "600",
      border: "none",
      cursor: "pointer",
      transition: "all 0.3s ease",
      display: "flex",
      alignItems: "center",
      boxShadow: "0 2px 5px rgba(0, 168, 132, 0.3)",
      textDecoration: "none",
    },
    registerButtonHover: {
      backgroundColor: "#008F6F",
      boxShadow: "0 4px 8px rgba(0, 168, 132, 0.4)",
    },
  };

  const getPathForMenuItem = (menu, item) => {
    switch (menu) {
      case "programs":
        return item === "Top Programs"
          ? "/programs"
          : `/programs?specialization=${item.toLowerCase().replace(/\s+/g, "-")}`;
      case "career":
        switch (item) {
          case "Job Internships":
            return "/job-internships";
          case "For Recruiter":
            return "/for-recruiter";
          case "Jobs":
            return "/jobs";
          case "About us":
            return "/about-us";
          default:
            return "/";
        }
      default:
        return "/";
    }
  };

  const renderDropdown = (menu, items, styleOverrides = {}) => (
    <ul
      ref={(el) => { if (el) dropdownRefs.current[menu] = el; }}
      style={{
        ...styles.dropdown,
        ...(openDropdown === menu ? styles.dropdownShow : {}),
        ...(styleOverrides || {}),
      }}
    >
      {items.map((item, index) => (
        <li key={index} style={styles.dropdownItem}>
          <Link
            to={getPathForMenuItem(menu, item)}
            style={{
              ...styles.dropdownLink,
              ...(hoveredItem === `${menu}-${index}` ? styles.dropdownLinkHover : {}),
            }}
            onMouseEnter={() => setHoveredItem(`${menu}-${index}`)}
            onMouseLeave={() => setHoveredItem(null)}
          >
            {item}
          </Link>
        </li>
      ))}
    </ul>
  );

  const handleLogout = () => {
    localStorage.removeItem('token'); // Remove token
    setIsLoggedIn(false); // Update state
    setHasPaidEnrollment(false); // Reset enrollment status
    window.location.href = '/'; // Redirect to home
  };

  return (
    <header style={styles.header} ref={headerRef}>
      <nav style={styles.nav}>
        <div style={styles.navLeft}>
          <img src="/campus1.png" alt="Campus1 Logo" style={styles.logo} />
          <ul style={styles.navList}>
            {location.pathname !== "/" && (
              <li style={styles.navItem}>
                <Link
                  to="/"
                  style={{
                    ...styles.navLink,
                    ...(hoveredItem === "home" ? styles.navLinkHover : {}),
                  }}
                  onMouseEnter={() => setHoveredItem("home")}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  Home
                </Link>
              </li>
            )}
            <li
              style={styles.navItem}
            >
              <span
                style={{
                  ...styles.navLink,
                  ...(hoveredItem === "programs" ? styles.navLinkHover : {}),
                }}
                onClick={() => toggleDropdown("programs")}
                onMouseEnter={() => setHoveredItem("programs")}
                onMouseLeave={() => setHoveredItem(null)}
              >
                Programs <FaAngleDown style={styles.dropdownArrow} />
              </span>
              {openDropdown === "programs" && (
                <div
                  ref={(el) => { if (el) dropdownRefs.current["programs"] = el; }}
                  style={{
                    ...styles.megaDropdown,
                    ...(openDropdown === "programs" ? styles.megaDropdownShow : {}),
                    top: headerHeight,
                  }}
                >
                  {(() => {
                    const items = ["Top Programs", ...courses];
                    const columnCount = 3;
                    const columns = Array.from({ length: columnCount }, (_, i) => items.filter((_, idx) => idx % columnCount === i));
                    return (
                      <div style={styles.megaColumns}>
                        {columns.map((col, colIdx) => (
                          <ul key={colIdx} style={styles.megaColumn}>
                            {col.map((item, idx) => (
                              <li key={`col${colIdx}-${idx}`} style={styles.dropdownItem}>
                                <Link
                                  to={item === "Top Programs" ? "/programs" : `/programs?course=${encodeURIComponent(item)}`}
                                  style={{
                                    ...styles.dropdownLink,
                                    ...(hoveredItem === `programs-${colIdx}-${idx}` ? styles.dropdownLinkHover : {}),
                                  }}
                                  onMouseEnter={() => setHoveredItem(`programs-${colIdx}-${idx}`)}
                                  onMouseLeave={() => setHoveredItem(null)}
                                >
                                  {item}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}
            </li>
            <li style={styles.navItem}>
              <span
                style={{
                  ...styles.navLink,
                  ...(hoveredItem === "career" ? styles.navLinkHover : {}),
                }}
                onClick={() => {
                  const left = document.querySelector('[data-career-anchor]')?.getBoundingClientRect()?.left || 0;
                  setCareerLeft(left);
                  toggleDropdown("career");
                }}
                onMouseEnter={() => setHoveredItem("career")}
                onMouseLeave={() => setHoveredItem(null)}
                data-career-anchor
              >
                Career Support <FaAngleDown style={styles.dropdownArrow} />
              </span>
              {openDropdown === "career" && renderDropdown(
                "career",
                ["Job Internships", "For Recruiter", "Jobs", "About us"],
                {
                  position: "fixed",
                  top: headerHeight,
                  left: careerLeft,
                }
              )}
            </li>
            <li style={styles.navItem}>
              <Link
                to="/institutes"
                style={{
                  ...styles.navLink,
                  ...(hoveredItem === "institutes" ? styles.navLinkHover : {}),
                }}
                onMouseEnter={() => setHoveredItem("institutes")}
                onMouseLeave={() => setHoveredItem(null)}
              >
                Institutes
              </Link>
            </li>
            <li style={styles.navItem}>
              <Link
                to="/study-abroad"
                style={{
                  ...styles.navLink,
                  ...(hoveredItem === "study-abroad" ? styles.navLinkHover : {}),
                }}
                onMouseEnter={() => setHoveredItem("study-abroad")}
                onMouseLeave={() => setHoveredItem(null)}
              >
                Study Abroad
              </Link>
            </li>
            <li style={styles.navItem}>
              <Link
                to="/suggest-university"
                style={styles.suggestBtn}
              >
                Suggest University
              </Link>
            </li>
          </ul>
        </div>
        <ul style={styles.navRight}>
          {isLoggedIn ? (
            <>
              {/* Only show Dashboard button if user has paid enrollment */}
              {!isLoading && hasPaidEnrollment && (
                <li style={styles.navItem}>
                  <Link to="/user/dashboard" style={{ 
                    ...styles.navLink, 
                    backgroundColor: '#00A884', 
                    color: 'white', 
                    padding: '8px 15px', 
                    borderRadius: '6px', 
                    textDecoration: 'none' 
                  }}>
                    Dashboard
                  </Link>
                </li>
              )}
              <li style={styles.navItem}>
                <button
                  style={{
                    ...styles.navLink,
                    backgroundColor: '#ff4444',
                    padding: '8px 15px',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'white',
                  }}
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li style={styles.navItem}>
                <Link
                  to="/student-login"
                  style={{
                    ...styles.loginButton,
                    ...(hoveredItem === "login" ? styles.loginButtonHover : {}),
                  }}
                  onMouseEnter={() => setHoveredItem("login")}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  Login
                </Link>
              </li>
              <li style={styles.navItem}>
                <Link
                  to="/student-register"
                  style={{
                    ...styles.registerButton,
                    ...(hoveredItem === "register" ? styles.registerButtonHover : {}),
                  }}
                  onMouseEnter={() => setHoveredItem("register")}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  Register
                </Link>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}