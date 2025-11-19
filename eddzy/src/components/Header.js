import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaAngleDown, FaBars, FaTimes } from "react-icons/fa";
import { BASE_URL } from "../config";

function isTokenExpired(token) {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

export default function Navbar() {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [hasPaidEnrollment, setHasPaidEnrollment] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [careerLeft, setCareerLeft] = useState(0);
  const dropdownRefs = useRef({});
  const mobileMenuRef = useRef(null);
  
  // Fix: Use state for isMobile instead of direct window.innerWidth
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [logoHovered, setLogoHovered] = useState(false);

  // Fix: Add proper mobile detection with resize listener
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      
      // Close mobile menu when switching to desktop
      if (window.innerWidth > 768 && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
        setOpenDropdown(null);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isMobileMenuOpen]);

  // Check login state
  useEffect(() => {
    const updateLoginState = () => {
      const token = localStorage.getItem('token');
      const loggedIn = !!token && !isTokenExpired(token);
      setIsLoggedIn(loggedIn);

      if (loggedIn) {
        checkEnrollmentStatus();
      } else {
        setHasPaidEnrollment(false);
        setIsLoading(false);
        if (token) {
          localStorage.removeItem('token');
          localStorage.removeItem('isLoggedIn');
          localStorage.removeItem('user');
        }
      }
    };
    
    updateLoginState();
    
    const handleStorageChange = () => updateLoginState();
    const handleLoginEvent = () => updateLoginState();
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('loginStateChange', handleLoginEvent);

    const interval = setInterval(updateLoginState, 10000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('loginStateChange', handleLoginEvent);
      clearInterval(interval);
    };
  }, []);

  // Check enrollment status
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

  // Fetch courses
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

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!openDropdown && !isMobileMenuOpen) return;
      
      // Check mobile menu
      if (isMobileMenuOpen && mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) {
        setIsMobileMenuOpen(false);
        setOpenDropdown(null);
        return;
      }
      
      // Check dropdowns
      if (openDropdown) {
        const ref = dropdownRefs.current[openDropdown];
        if (ref && !ref.contains(e.target)) {
          setOpenDropdown(null);
        }
      }
    };
    
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [openDropdown, isMobileMenuOpen]);

  // Toggle dropdowns
  const toggleDropdown = (menu) => {
    setOpenDropdown(openDropdown === menu ? null : menu);
  };

  // Toggle mobile menu
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    if (isMobileMenuOpen) {
      setOpenDropdown(null);
    }
  };

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  // Header height management
  const headerRef = useRef(null);
  const [headerHeight, setHeaderHeight] = useState(0);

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
  }, [isMobileMenuOpen]);

  // Body overflow management
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isMobileMenuOpen]);

  const styles = {
    header: {
      backgroundColor: "white",
      padding: isMobile ? "10px 15px" : "10px 30px",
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
      flex: 1,
    },
    logo: {
      height: isMobile ? "50px" : "60px",
      width: isMobile ? "50px" : "60px",
      marginRight: isMobile ? "15px" : "30px",
      borderRadius: "50%",
      cursor: "pointer",
      transition: "transform 0.2s ease, box-shadow 0.2s ease",
    },
    logoHover: {
      transform: "scale(1.05)",
      boxShadow: "0 2px 8px rgba(0,0,0,0.15)"
    },
    
    // Fix: Show navList only on desktop, hide on mobile
    navList: {
      display: isMobile ? "none" : "flex", // Changed this line
      listStyle: "none",
      gap: isMobile ? "15px" : "30px",
      margin: 0,
      marginLeft: isMobile ? "0" : "50px",
      padding: 0,
      flexWrap: "nowrap",
    },
    navItem: {
      position: "relative",
      marginRight: isMobile ? "10px" : "20px",
    },
    navLink: {
      textDecoration: "none",
      color: "black",
      fontSize: isMobile ? "14px" : "16px",
      cursor: "pointer",
      whiteSpace: "nowrap",
      display: "flex",
      alignItems: "center",
      padding: isMobile ? "8px 0" : "0",
    },
    dropdownArrow: {
      marginLeft: "5px",
      fontSize: "12px",
      fontWeight: "300",
      transition: "transform 0.3s ease",
      transform: openDropdown ? "rotate(180deg)" : "rotate(0deg)",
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
      fontSize: isMobile ? "14px" : "16px",
    },
    
    // Fix: Show navRight only on desktop, hide on mobile
    navRight: {
      display: isMobile ? "none" : "flex", // Changed this line
      gap: "20px",
      alignItems: "center",
      listStyle: "none",
      margin: 0,
      padding: 0,
      marginRight: "67px",
    },
    
    // Fix: Show mobile menu button only on mobile
    mobileMenuButton: {
      display: isMobile ? "flex" : "none", // Changed this line
      background: "none",
      border: "none",
      fontSize: "24px",
      color: "black",
      cursor: "pointer",
      alignItems: "center",
      justifyContent: "center",
      padding: "5px",
      marginLeft: "auto",
    },
    mobileMenuOverlay: {
      display: isMobileMenuOpen ? "block" : "none",
      position: "fixed",
      top: headerHeight,
      left: 0,
      width: "100%",
      height: `calc(100vh - ${headerHeight}px)`,
      backgroundColor: "rgba(0,0,0,0.5)",
      zIndex: 999,
    },
    mobileMenu: {
      position: "fixed",
      top: headerHeight,
      right: 0,
      width: "85%",
      maxWidth: "300px",
      height: `calc(100vh - ${headerHeight}px)`,
      backgroundColor: "white",
      boxShadow: "-2px 0 10px rgba(0,0,0,0.1)",
      transform: isMobileMenuOpen ? "translateX(0)" : "translateX(100%)",
      transition: "transform 0.3s ease",
      zIndex: 1000,
      overflowY: "auto",
      padding: "20px",
    },
    mobileNavList: {
      listStyle: "none",
      padding: 0,
      margin: 0,
    },
    mobileNavItem: {
      borderBottom: "1px solid #eee",
    },
    mobileNavLink: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "15px 0",
      textDecoration: "none",
      color: "black",
      fontSize: "16px",
      fontWeight: "500",
    },
    mobileDropdown: {
      backgroundColor: "#f9f9f9",
      paddingLeft: "15px",
      maxHeight: "0",
      overflow: "hidden",
      transition: "max-height 0.3s ease",
    },
    mobileDropdownOpen: {
      maxHeight: "300px",
    },
    mobileDropdownItem: {
      borderBottom: "1px solid #e0e0e0",
    },
    mobileDropdownLink: {
      display: "block",
      padding: "12px 0",
      textDecoration: "none",
      color: "#666",
      fontSize: "14px",
    },
    
    // Dropdown styles
    dropdown: {
      display: "none",
      position: isMobile ? "static" : "absolute",
      top: "100%",
      left: 0,
      background: "white",
      boxShadow: isMobile ? "none" : "0 2px 6px rgba(0,0,0,0.15)",
      borderRadius: "4px",
      minWidth: isMobile ? "100%" : "180px",
      zIndex: 10,
      padding: 0,
      margin: 0,
      borderBottom: isMobile ? "none" : "3px solid transparent",
    },
    dropdownShow: {
      display: isMobile ? "block" : "block",
      borderBottom: isMobile ? "none" : "3px solid #00A884",
      boxShadow: isMobile ? "none" : "0 4px 8px rgba(0,0,0,0.1)",
    },
    dropdownItem: {
      listStyle: "none",
    },
    dropdownLink: {
      display: "block",
      padding: isMobile ? "12px 15px" : "12px 15px",
      textDecoration: "none",
      color: "black",
      transition: "all 0.3s ease",
      fontSize: isMobile ? "14px" : "16px",
      transformOrigin: "center",
    },
    dropdownLinkHover: {
      color: "#ffffffff",
      transform: isMobile ? "none" : "scale(1.04)",
      transition: isMobile ? "color 0.12s ease" : "transform 0.12s ease, background-color 0.12s ease, color 0.12s ease",
      backgroundColor: isMobile ? "transparent" : "#00b28bdc",
      borderRadius: isMobile ? undefined : "6px",
      padding: isMobile ? undefined : "12px 15px",
      display: "block",
      boxShadow: isMobile ? "none" : "0 6px 18px rgba(0,0,0,0.06)",
      willChange: isMobile ? undefined : "transform",
      zIndex: isMobile ? undefined : 20,
      cursor: "pointer",
    },
    megaDropdown: {
      position: isMobile ? "static" : "fixed",
      left: isMobile ? "0" : "50%",
      transform: isMobile ? "none" : "translateX(-50%)",
      top: isMobile ? "0" : headerHeight,
      background: "#fff",
      boxShadow: isMobile ? "none" : "0 2px 6px rgba(0,0,0,0.15)",
      borderRadius: isMobile ? "0" : "6px",
      padding: isMobile ? "15px" : "24px 32px",
      zIndex: 999,
      borderBottom: isMobile ? "none" : "3px solid #00A884",
      display: "none",
      width: isMobile ? "100%" : "80%",
      maxWidth: isMobile ? "100%" : "1000px",
    },
    megaDropdownShow: {
      display: "block",
    },
    megaColumns: {
      display: "grid",
      gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)",
      gap: isMobile ? "5px" : "8px 80px",
    },
    megaColumn: {
      listStyle: "none",
      padding: 0,
      margin: 0,
    },
    
    // Button styles
    loginButton: {
      backgroundColor: "#4A90E2",
      color: "white",
      padding: isMobile ? "8px 16px" : "10px 20px",
      borderRadius: "8px",
      fontWeight: "600",
      border: "none",
      cursor: "pointer",
      transition: "all 0.3s ease",
      display: "flex",
      alignItems: "center",
      boxShadow: "0 2px 5px rgba(74, 144, 226, 0.3)",
      textDecoration: "none",
      fontSize: isMobile ? "14px" : "16px",
      width: isMobile ? "100%" : "auto",
      justifyContent: "center",
      margin: isMobile ? "5px 0" : "0",
    },
    loginButtonHover: {
      backgroundColor: "#3A7BC8",
      boxShadow: "0 4px 8px rgba(74, 144, 226, 0.4)",
    },
    registerButton: {
      backgroundColor: "#00A884",
      color: "white",
      padding: isMobile ? "8px 16px" : "10px 20px",
      borderRadius: "8px",
      fontWeight: "600",
      border: "none",
      cursor: "pointer",
      transition: "all 0.3s ease",
      display: "flex",
      alignItems: "center",
      boxShadow: "0 2px 5px rgba(0, 168, 132, 0.3)",
      textDecoration: "none",
      fontSize: isMobile ? "14px" : "16px",
      width: isMobile ? "100%" : "auto",
      justifyContent: "center",
      margin: isMobile ? "5px 0" : "0",
    },
    registerButtonHover: {
      backgroundColor: "#008F6F",
      boxShadow: "0 4px 8px rgba(0, 168, 132, 0.4)",
    },
    
    // Mobile auth buttons container
    mobileAuthButtons: {
      display: "flex",
      flexDirection: "column",
      gap: "10px",
      marginTop: "20px",
      paddingTop: "20px",
      borderTop: "1px solid #eee",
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
      case "login":
        switch (item) {
          case "Student Login":
            return "/student-login";
          case "College Login":
            return "/college/login";
          case "Partner Login":
            return "/partner/login";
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
            onMouseEnter={() => !isMobile && setHoveredItem(`${menu}-${index}`)}
            onMouseLeave={() => !isMobile && setHoveredItem(null)}
            onClick={() => isMobile && setOpenDropdown(null)}
          >
            {item}
          </Link>
        </li>
      ))}
    </ul>
  );

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setHasPaidEnrollment(false);
    setIsMobileMenuOpen(false);
    window.location.href = '/';
  };

  const handleProfileLogoClick = () => {
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  // Mobile menu content - Only render when isMobile is true
  const renderMobileMenu = () => {
    if (!isMobile) return null;
    
    return (
      <>
        <div 
          style={styles.mobileMenuOverlay}
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <div style={styles.mobileMenu} ref={mobileMenuRef}>
          <ul style={styles.mobileNavList}>
            {location.pathname !== "/" && (
              <li style={styles.mobileNavItem}>
                <Link
                  to="/"
                  style={styles.mobileNavLink}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Home
                </Link>
              </li>
            )}
            
            {/* Programs Dropdown */}
            <li style={styles.mobileNavItem}>
              <span
                style={styles.mobileNavLink}
                onClick={() => toggleDropdown("programs")}
              >
                Programs <FaAngleDown style={{
                  ...styles.dropdownArrow,
                  transform: openDropdown === "programs" ? "rotate(180deg)" : "rotate(0deg)"
                }} />
              </span>
              <div style={{
                ...styles.mobileDropdown,
                ...(openDropdown === "programs" ? styles.mobileDropdownOpen : {})
              }}>
                {["Top Programs", ...courses].map((item, index) => (
                  <div key={index} style={styles.mobileDropdownItem}>
                    <Link
                      to={item === "Top Programs" ? "/programs" : `/programs?course=${encodeURIComponent(item)}`}
                      style={styles.mobileDropdownLink}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {item}
                    </Link>
                  </div>
                ))}
              </div>
            </li>
            
            {/* Career Support Dropdown */}
            <li style={styles.mobileNavItem}>
              <span
                style={styles.mobileNavLink}
                onClick={() => toggleDropdown("career")}
              >
                Career Support <FaAngleDown style={{
                  ...styles.dropdownArrow,
                  transform: openDropdown === "career" ? "rotate(180deg)" : "rotate(0deg)"
                }} />
              </span>
              <div style={{
                ...styles.mobileDropdown,
                ...(openDropdown === "career" ? styles.mobileDropdownOpen : {})
              }}>
                {["Job Internships", "For Recruiter", "Jobs", "About us"].map((item, index) => (
                  <div key={index} style={styles.mobileDropdownItem}>
                    <Link
                      to={getPathForMenuItem("career", item)}
                      style={styles.mobileDropdownLink}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {item}
                    </Link>
                  </div>
                ))}
              </div>
            </li>
            
            <li style={styles.mobileNavItem}>
              <Link
                to="/institutes"
                style={styles.mobileNavLink}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Institutes
              </Link>
            </li>
            
            <li style={styles.mobileNavItem}>
              <Link
                to="/study-abroad"
                style={styles.mobileNavLink}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Study Abroad
              </Link>
            </li>
            
            <li style={styles.mobileNavItem}>
              <Link
                to="/suggest-university"
                style={{...styles.mobileNavLink, color: "red", fontWeight: "bold"}}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Suggest University
              </Link>
            </li>
            
            {/* Login Dropdown */}
            {!isLoggedIn && (
              <li style={styles.mobileNavItem}>
                <span
                  style={styles.mobileNavLink}
                  onClick={() => toggleDropdown("login")}
                >
                  Login <FaAngleDown style={{
                    ...styles.dropdownArrow,
                    transform: openDropdown === "login" ? "rotate(180deg)" : "rotate(0deg)"
                  }} />
                </span>
                <div style={{
                  ...styles.mobileDropdown,
                  ...(openDropdown === "login" ? styles.mobileDropdownOpen : {})
                }}>
                  {["Student Login", "College Login", "Partner Login"].map((item, index) => (
                    <div key={index} style={styles.mobileDropdownItem}>
                      <Link
                        to={getPathForMenuItem("login", item)}
                        style={styles.mobileDropdownLink}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {item}
                      </Link>
                    </div>
                  ))}
                </div>
              </li>
            )}
          </ul>
          
          {/* Mobile Auth Buttons */}
          <div style={styles.mobileAuthButtons}>
            {isLoggedIn ? (
              <>
                {!isLoading && hasPaidEnrollment && (
                  <Link 
                    to="/user/dashboard" 
                    style={styles.loginButton}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                )}
                <button
                  style={{...styles.registerButton, backgroundColor: '#ff4444'}}
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  style={{
                    ...styles.loginButton,
                    ...(hoveredItem === "login" ? styles.loginButtonHover : {}),
                  }}
                  onClick={() => toggleDropdown("login")}
                  onMouseEnter={() => setHoveredItem("login")}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  Login <FaAngleDown style={{
                    ...styles.dropdownArrow,
                    transform: openDropdown === "login" ? "rotate(180deg)" : "rotate(0deg)"
                  }} />
                </button>
                <Link
                  to="/student-register"
                  style={{
                    ...styles.registerButton,
                    ...(hoveredItem === "register" ? styles.registerButtonHover : {}),
                  }}
                  onMouseEnter={() => setHoveredItem("register")}
                  onMouseLeave={() => setHoveredItem(null)}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </>
    );
  };

  return (
    <header style={styles.header} ref={headerRef}>
      <nav style={styles.nav}>
        <div style={styles.navLeft}>
          <img
            src="/Campus1.png"
            alt="Profile"
            title="Go to Home"
            style={{
              ...styles.logo,
              ...(logoHovered ? styles.logoHover : {}),
            }}
            onClick={handleProfileLogoClick}
            onMouseEnter={() => setLogoHovered(true)}
            onMouseLeave={() => setLogoHovered(false)}
          />
          
          {/* Desktop Navigation - Only show when NOT mobile */}
          {!isMobile && (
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
              <li style={styles.navItem}>
                <span
                  style={{
                    ...styles.navLink,
                    ...(hoveredItem === "programs" ? styles.navLinkHover : {}),
                  }}
                  onClick={() => toggleDropdown("programs")}
                  onMouseEnter={() => setHoveredItem("programs")}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  Programs <FaAngleDown style={{
                    ...styles.dropdownArrow,
                    transform: openDropdown === "programs" ? "rotate(180deg)" : "rotate(0deg)"
                  }} />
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
                      const columns = Array.from({ length: columnCount }, (_, i) => 
                        items.filter((_, idx) => idx % columnCount === i)
                      );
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
                  Career Support <FaAngleDown style={{
                    ...styles.dropdownArrow,
                    transform: openDropdown === "career" ? "rotate(180deg)" : "rotate(0deg)"
                  }} />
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
          )}
        </div>
        
        {/* Desktop Auth Buttons - Only show when NOT mobile */}
        {!isMobile && (
          <ul style={styles.navRight}>
            {isLoggedIn ? (
              <>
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
                  <button
                    style={{
                      ...styles.loginButton,
                      ...(hoveredItem === "login" ? styles.loginButtonHover : {}),
                    }}
                    onClick={() => toggleDropdown("login")}
                    onMouseEnter={() => setHoveredItem("login")}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    Login <FaAngleDown style={{
                      ...styles.dropdownArrow,
                      transform: openDropdown === "login" ? "rotate(180deg)" : "rotate(0deg)"
                    }} />
                  </button>
                  {openDropdown === "login" && renderDropdown(
                    "login",
                    ["Student Login", "College Login", "Partner Login"]
                  )}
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
        )}
        
        {/* Mobile Menu Button - Only show when IS mobile */}
        <button 
          style={styles.mobileMenuButton}
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
        
        {/* Mobile Menu - Only render when IS mobile */}
        {renderMobileMenu()}
      </nav>
    </header>
  );
}