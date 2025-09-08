import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaAngleDown } from "react-icons/fa"; // Import FaAngleDown for dropdown arrow
import { BASE_URL } from "../config";

export default function Navbar() {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [hoveredItem, setHoveredItem] = useState(null);
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false); // Track login state
  const [courses, setCourses] = useState([]); // Fetched courses for Programs dropdown
  const dropdownRefs = useRef({}); // Map of refs for dropdown containers

  // Mobile UI states
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileProgramsOpen, setMobileProgramsOpen] = useState(false);
  const [mobileCareerOpen, setMobileCareerOpen] = useState(false);
  const [mobileAuthOpen, setMobileAuthOpen] = useState(false);

  // Check login state on mount and when storage/login events change
  useEffect(() => {
    const updateLoginState = () => setIsLoggedIn(!!localStorage.getItem('token'));
    updateLoginState();
    const handleStorageChange = () => updateLoginState();
    const handleLoginEvent = () => updateLoginState();
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('loginStateChange', handleLoginEvent);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('loginStateChange', handleLoginEvent);
    };
  }, []);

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

  // Track viewport for responsive behavior
  useEffect(() => {
    const compute = () => setIsMobile(window.innerWidth <= 992);
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);

  // Close any open dropdown on outside click (desktop)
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

  // Lock body scroll when overlays are shown
  useEffect(() => {
    const shouldLock = mobileMenuOpen || openDropdown !== null;
    document.body.style.overflow = shouldLock ? 'hidden' : 'auto';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen, openDropdown]);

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
      padding: "10px 16px",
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
      gap: 12,
    },
    navLeft: {
      display: "flex",
      alignItems: "center",
      gap: 16,
      flex: 1,
      minWidth: 0,
    },
    logo: {
      height: "50px",
    },
    desktopNavWrap: {
      display: "flex",
      alignItems: "center",
      gap: 16,
      overflow: "hidden",
    },
    navList: {
      display: "flex",
      listStyle: "none",
      gap: "24px",
      margin: 0,
      padding: 0,
      flexWrap: "nowrap",
      alignItems: "center",
    },
    navItem: {
      position: "relative",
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
      backgroundColor: "#e53935",
      color: "white",
      padding: "8px 12px",
      borderRadius: "6px",
      textDecoration: "none",
      fontWeight: "bold",
      border: "none",
      whiteSpace: "nowrap",
    },
    navRight: {
      display: "flex",
      gap: "16px",
      alignItems: "center",
      listStyle: "none",
      margin: 0,
      padding: 0,
    },
    dropdown: {
      display: "none",
      position: "absolute",
      top: "100%",
      left: 0,
      background: "white",
      boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
      borderRadius: "6px",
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
      padding: "10px 12px",
      textDecoration: "none",
      color: "black",
      transition: "all 0.25s ease",
      borderRadius: 6,
    },
    dropdownLinkHover: {
      color: "#00A884",
      backgroundColor: "rgba(0, 168, 132, 0.08)",
    },
    megaDropdown: {
      position: "fixed",
      left: "50%",
      transform: "translateX(-50%)",
      top: 0,
      background: "#fff",
      boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
      borderRadius: "8px",
      padding: "20px 24px",
      zIndex: 999,
      borderBottom: "3px solid #00A884",
      display: "none",
      width: "86%",
      maxWidth: "1000px",
    },
    megaDropdownShow: {
      display: "block",
    },
    megaColumns: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "8px 48px",
    },
    megaColumn: {
      listStyle: "none",
      padding: 0,
      margin: 0,
    },

    // Mobile styles
    mobileMenuButton: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: 40,
      height: 40,
      borderRadius: 8,
      border: "1px solid #ddd",
      background: "#fff",
      cursor: "pointer",
    },
    mobileHamburgerBar: {
      display: "block",
      width: 20,
      height: 2,
      background: "#222",
      margin: "2px 0",
      borderRadius: 1,
    },
    mobileOverlay: {
      position: "fixed",
      top: headerRef.current ? headerHeight : 64,
      left: 0,
      right: 0,
      bottom: 0,
      background: "#ffffff",
      zIndex: 1500,
      overflowY: "auto",
      padding: "16px 16px 40px",
      borderTop: "1px solid #eee",
    },
    mobileSection: {
      borderBottom: "1px solid #f0f0f0",
      padding: "4px 0",
    },
    mobileItem: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "14px 8px",
      textDecoration: "none",
      color: "#111",
      fontSize: 16,
      fontWeight: 500,
      borderRadius: 6,
    },
    mobileSubList: {
      listStyle: "none",
      margin: 0,
      padding: "4px 0 8px 8px",
      display: "grid",
      gridTemplateColumns: "1fr",
      gap: 4,
    },
    mobileSubLink: {
      display: "block",
      textDecoration: "none",
      color: "#333",
      padding: "10px 8px",
      borderRadius: 6,
      background: "#fafafa",
    },
    mobileTopRow: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      width: "100%",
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
          case "Superadmin Login":
            return "/superadmin/login";
          default:
            return "/";
        }
      case "register":
        return "/student-register";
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
            // do not auto-close on link click; outside click or button click will close it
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
    window.location.href = '/'; // Redirect to home
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  // MOBILE OVERLAY MENU
  const MobileMenu = () => {
    const itemsPrograms = ["Top Programs", ...courses];
    return (
      <div style={styles.mobileOverlay}>
        {/* Primary links */}
        <div style={styles.mobileSection}>
          {location.pathname !== "/" && (
            <Link to="/" style={styles.mobileItem} onClick={closeMobileMenu}>
              <span>Home</span>
            </Link>
          )}
          {/* Programs collapsible */}
          <button
            type="button"
            style={{ ...styles.mobileItem, width: '100%', background: 'transparent', border: 'none' }}
            onClick={() => setMobileProgramsOpen((v) => !v)}
          >
            <span>Programs</span>
            <FaAngleDown style={{ transform: `rotate(${mobileProgramsOpen ? 180 : 0}deg)`, transition: 'transform .2s' }} />
          </button>
          {mobileProgramsOpen && (
            <ul style={styles.mobileSubList}>
              {itemsPrograms.map((p, idx) => (
                <li key={`mp-${idx}`}>
                  <Link
                    to={p === "Top Programs" ? "/programs" : `/programs?course=${encodeURIComponent(p)}`}
                    style={styles.mobileSubLink}
                    onClick={closeMobileMenu}
                  >
                    {p}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {/* Career collapsible */}
          <button
            type="button"
            style={{ ...styles.mobileItem, width: '100%', background: 'transparent', border: 'none' }}
            onClick={() => setMobileCareerOpen((v) => !v)}
          >
            <span>Career Support</span>
            <FaAngleDown style={{ transform: `rotate(${mobileCareerOpen ? 180 : 0}deg)`, transition: 'transform .2s' }} />
          </button>
          {mobileCareerOpen && (
            <ul style={styles.mobileSubList}>
              {["Job Internships", "For Recruiter", "Jobs", "About us"].map((c, idx) => (
                <li key={`mc-${idx}`}>
                  <Link
                    to={getPathForMenuItem('career', c)}
                    style={styles.mobileSubLink}
                    onClick={closeMobileMenu}
                  >
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <Link to="/institutes" style={styles.mobileItem} onClick={closeMobileMenu}>
            <span>Institutes</span>
          </Link>
          <Link to="/study-abroad" style={styles.mobileItem} onClick={closeMobileMenu}>
            <span>Study Abroad</span>
          </Link>
          <Link to="/suggest-university" style={{ ...styles.mobileItem, color: '#e53935', fontWeight: 700 }} onClick={closeMobileMenu}>
            <span>Suggest University</span>
          </Link>
        </div>

        {/* Auth section */}
        <div style={{ ...styles.mobileSection, marginTop: 8 }}>
          {isLoggedIn ? (
            <button
              type="button"
              onClick={() => { handleLogout(); closeMobileMenu(); }}
              style={{ ...styles.mobileItem, width: '100%', background: '#ffebee', border: '1px solid #ffcdd2' }}
            >
              Logout
            </button>
          ) : (
            <>
              <button
                type="button"
                style={{ ...styles.mobileItem, width: '100%', background: 'transparent', border: 'none' }}
                onClick={() => setMobileAuthOpen((v) => !v)}
              >
                <span>Login / Register</span>
                <FaAngleDown style={{ transform: `rotate(${mobileAuthOpen ? 180 : 0}deg)`, transition: 'transform .2s' }} />
              </button>
              {mobileAuthOpen && (
                <ul style={styles.mobileSubList}>
                  <li>
                    <Link to="/student-login" style={styles.mobileSubLink} onClick={closeMobileMenu}>
                      Student Login
                    </Link>
                  </li>
                  <li>
                    <Link to="/superadmin/login" style={styles.mobileSubLink} onClick={closeMobileMenu}>
                      Superadmin Login
                    </Link>
                  </li>
                  <li>
                    <Link to="/student-register" style={styles.mobileSubLink} onClick={closeMobileMenu}>
                      Student Register
                    </Link>
                  </li>
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <header style={styles.header} ref={headerRef}>
      <nav style={styles.nav}>
        <div style={styles.navLeft}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center' }}>
            <img src="/Eddze.png" alt="EDDZE Logo" style={styles.logo} />
          </Link>

          {/* Desktop navigation */}
          {!isMobile && (
            <div style={styles.desktopNavWrap}>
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
          )}
        </div>

        {/* Desktop right controls OR Mobile hamburger */}
        {!isMobile ? (
          <ul style={styles.navRight}>
            {isLoggedIn ? (
              <li style={styles.navItem}>
                <button
                  style={{
                    ...styles.navLink,
                    backgroundColor: '#ff4444',
                    color: '#fff',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </li>
            ) : (
              <>
                <li style={styles.navItem}>
                  <span
                    style={{
                      ...styles.navLink,
                      ...(hoveredItem === "login" ? styles.navLinkHover : {}),
                    }}
                    onClick={() => toggleDropdown("login")}
                    onMouseEnter={() => setHoveredItem("login")}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    Login <FaAngleDown style={styles.dropdownArrow} />
                  </span>
                  {openDropdown === "login" && renderDropdown("login", ["Student Login", "Superadmin Login"])}
                </li>
                <li style={styles.navItem}>
                  <span
                    style={{
                      ...styles.navLink,
                      ...(hoveredItem === "register" ? styles.navLinkHover : {}),
                    }}
                    onClick={() => toggleDropdown("register")}
                    onMouseEnter={() => setHoveredItem("register")}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    Register <FaAngleDown style={styles.dropdownArrow} />
                  </span>
                  {openDropdown === "register" && renderDropdown("register", ["Student Register"])}
                </li>
              </>
            )}
          </ul>
        ) : (
          <button
            aria-label="Toggle menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
            style={styles.mobileMenuButton}
          >
            <span style={styles.mobileHamburgerBar} />
            <span style={styles.mobileHamburgerBar} />
            <span style={styles.mobileHamburgerBar} />
          </button>
        )}
      </nav>

      {/* Mobile overlay */}
      {isMobile && mobileMenuOpen && (
        <div>
          {/* Top bar for close */}
          <div style={{
            position: 'fixed',
            top: headerHeight,
            left: 0,
            right: 0,
            height: 0,
            zIndex: 1501,
          }} />

          <div style={styles.mobileOverlay}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
              <button
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                style={{ ...styles.mobileMenuButton, width: 36, height: 36 }}
              >
                ✕
              </button>
            </div>
            <MobileMenu />
          </div>
        </div>
      )}
    </header>
  );
}