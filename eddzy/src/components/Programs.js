import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { FaPhone, FaWhatsapp, FaSearch, FaChevronDown, FaGraduationCap } from "react-icons/fa";
import { BASE_URL } from "../config";
import Footer from "../components/Footer";

const handleFetchResponse = async (response) => {
  if (response.status === 404) {
    return []; // Return empty array for 404 (no data)
  }
  if (!response.ok) {
    throw new Error(`Server error: ${response.status}`);
  }
  return response.json();
};

const CustomDropdown = ({ 
  label, 
  options, 
  value, 
  onChange, 
  placeholder,
  searchPlaceholder,
  isOpen,
  setIsOpen,
  searchValue,
  setSearchValue,
  className,
  styles
}) => {
  const searchInputRef = useRef(null);

  // Focus the search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  return (
    <div style={styles.filterField} className={className}>
      <label style={styles.filterLabel}>{label}</label>
      <div style={styles.dropdownContainer}>
        <div 
          style={styles.dropdownButton}
          onClick={() => setIsOpen(!isOpen)}
        >
          <span>{value || placeholder}</span>
          <FaChevronDown />
        </div>
        {isOpen && (
          <div style={styles.dropdownMenu}>
            <div style={styles.searchContainer}>
              <FaSearch style={styles.searchIcon} />
              <input
                ref={searchInputRef}
                type="text"
                placeholder={searchPlaceholder}
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                style={styles.searchInput}
                onMouseDown={(e) => e.stopPropagation()}
                onFocus={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
            <div style={styles.optionsList}>
              {options.length > 0 ? (
                options.map((option, index) => (
                  <div
                    key={index}
                    style={styles.optionItem}
                    onClick={() => {
                      onChange(option);
                      setIsOpen(false);
                      setSearchValue("");
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = styles.optionItemHover.backgroundColor}
                    onMouseLeave={(e) => e.target.style.backgroundColor = ""}
                  >
                    {option}
                  </div>
                ))
              ) : (
                <div style={{padding: "10px 12px", color: "#999", textAlign: "center"}}>
                  No options found
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default function Programs() {
  const navigate = useNavigate();
  const location = useLocation();
  const programListRef = useRef(null);
  const [programs, setPrograms] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [courses, setCourses] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [selectedUniversity, setSelectedUniversity] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState("");
  const [selectedSpecTag, setSelectedSpecTag] = useState("");
  const [visibleSpecCount, setVisibleSpecCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filtersChanged, setFiltersChanged] = useState(false);
  const [error, setError] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [studentReferralId, setStudentReferralId] = useState(null);
  const [showAllPrograms, setShowAllPrograms] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authInitialized, setAuthInitialized] = useState(false);
  const [noCollegesForPartner, setNoCollegesForPartner] = useState(false);
  const [filterOptionsError, setFilterOptionsError] = useState(false);
  // NEW: Add hover state for program cards
  const [hoveredIndex, setHoveredIndex] = useState(null);
  
  // Dropdown states
  const [universityDropdownOpen, setUniversityDropdownOpen] = useState(false);
  const [courseDropdownOpen, setCourseDropdownOpen] = useState(false);
  const [specializationDropdownOpen, setSpecializationDropdownOpen] = useState(false);
  
  // Search states
  const [universitySearch, setUniversitySearch] = useState("");
  const [courseSearch, setCourseSearch] = useState("");
  const [specializationSearch, setSpecializationSearch] = useState("");

  // Helper function to get auth headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  };

  // Track viewport for responsive behavior
  useEffect(() => {
    const compute = () => setIsMobile(window.innerWidth <= 768);
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);

  // Set visible specialization count based on mobile/desktop
  useEffect(() => {
    setVisibleSpecCount(isMobile ? 4 : 10); // Mobile: 2 rows x 2, Desktop: 2 rows x 5
  }, [isMobile]);

  // Main effect to handle referral ID and token changes
  useEffect(() => {
    const updateAuthState = () => {
      const token = localStorage.getItem('token');
      const referralId = localStorage.getItem('referral_id');
      
      // Check if user is logged in
      const wasLoggedIn = isLoggedIn;
      const newIsLoggedIn = !!token;
      setIsLoggedIn(newIsLoggedIn);
      
      // Only use referral ID if user is logged in and has a referral ID
      const newReferralId = (token && referralId && referralId.trim() !== '') ? referralId : null;
      
      // Reset filters when auth state changes
      if (wasLoggedIn !== newIsLoggedIn || studentReferralId !== newReferralId) {
        setSelectedUniversity('');
        setSelectedCourse('');
        setSelectedSpecialization('');
        setSelectedSpecTag('');
        setFiltersChanged(true);
      }
      
      setStudentReferralId(newReferralId);
      setAuthInitialized(true);
    };

    // Initial check
    updateAuthState();

    // Listen to storage changes (from other tabs)
    const handleStorageChange = (e) => {
      if (e.key === 'token' || e.key === 'referral_id') {
        updateAuthState();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [isLoggedIn, studentReferralId]);

  // Effect to clear referral_id when user logs out
  useEffect(() => {
    const handleLogout = () => {
      const token = localStorage.getItem('token');
      // If token is removed (user logged out), clear referral_id
      if (!token) {
        localStorage.removeItem('referral_id');
        setStudentReferralId(null);
      }
    };

    // Check for logout event
    window.addEventListener('storage', handleLogout);
    
    // Also check on initial load and when component mounts
    handleLogout();

    return () => {
      window.removeEventListener('storage', handleLogout);
    };
  }, []);

  // Sync filters from URL query on initial load
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const universityParam = params.get('university_name') || '';
    const courseParam = params.get('course') || '';
    const specParam = params.get('specialization') || '';
    const showAllParam = params.get('showAll') === 'true';
    
    setSelectedUniversity(universityParam);
    setSelectedCourse(courseParam);
    setSelectedSpecialization(specParam);
    setSelectedSpecTag(specParam); // NEW: Sync tag with specialization
    setShowAllPrograms(showAllParam);
    setFiltersChanged(true);
  }, [location.search]);

  // Fetch initial filter options
  useEffect(() => {
    if (authInitialized) {
      fetchFilterOptions();
    }
  }, [authInitialized]);

  // Fetch programs and dependent filter options when filters change
  useEffect(() => {
    if (filtersChanged) {
      fetchPrograms();
      fetchDependentFilterOptions();
      setFiltersChanged(false);
    }
  }, [filtersChanged, studentReferralId, isLoggedIn]);

 // Update the fetchFilterOptions function
const fetchFilterOptions = async () => {
  setError("");
  setFilterOptionsError(false);
  try {
    const queryParams = new URLSearchParams();
    
    // Always add all_programs parameter if no referral ID OR if user is not logged in
    if (!studentReferralId || !isLoggedIn) {
      queryParams.append('all_programs', 'true');
    } else {
      queryParams.append('referral_id', studentReferralId);
    }
    
    console.log('Fetching filter options with params:', queryParams.toString());
    
    const [uniRes, courseRes, specRes] = await Promise.all([
      fetch(`${BASE_URL}/api/programs/university-names?${queryParams}`, {
        headers: getAuthHeaders()
      }),
      fetch(`${BASE_URL}/api/programs/courses?${queryParams}`, {
        headers: getAuthHeaders()
      }),
      fetch(`${BASE_URL}/api/programs/specializations?${queryParams}`, {
        headers: getAuthHeaders()
      }),
    ]);
    
    // Check each response individually
    const [uniData, courseData, specData] = await Promise.all([
      handleFetchResponse(uniRes).catch(e => {
        console.error('Error fetching universities:', e);
        return [];
      }),
      handleFetchResponse(courseRes).catch(e => {
        console.error('Error fetching courses:', e);
        return [];
      }),
      handleFetchResponse(specRes).catch(e => {
        console.error('Error fetching specializations:', e);
        return [];
      }),
    ]);
    
    setUniversities(uniData);
    
    // NEW: Filter out courses with empty names
    const validCourses = courseData.filter(course => 
      course && course.trim() !== ''
    );
    setCourses(validCourses);
    
    setSpecializations(specData);
    
    // Only set error if all requests failed with actual errors (not just empty data)
    if (uniRes.status >= 400 && uniRes.status !== 404 && 
        courseRes.status >= 400 && courseRes.status !== 404 && 
        specRes.status >= 400 && specRes.status !== 404) {
      setFilterOptionsError(true);
      setError('Failed to load filter options. Please try again later.');
    }
  } catch (error) {
    console.error('Error in fetchFilterOptions:', error);
    setFilterOptionsError(true);
    setError('Failed to load filter options. Please try again later.');
  }
};

// Update the fetchDependentFilterOptions function
const fetchDependentFilterOptions = async () => {
  setError("");
  setFilterOptionsError(false);
  try {
    const queryParams = new URLSearchParams();
    
    // Always add all_programs parameter if no referral ID OR if user is not logged in
    if (!studentReferralId || !isLoggedIn) {
      queryParams.append('all_programs', 'true');
    } else {
      queryParams.append('referral_id', studentReferralId);
    }
    
    console.log('Fetching dependent filter options with base params:', queryParams.toString());
    
    const uniQueryParams = new URLSearchParams(queryParams);
    if (selectedCourse) uniQueryParams.append('course', selectedCourse);
    if (selectedSpecialization) uniQueryParams.append('specialization', selectedSpecialization);
    
    const courseQueryParams = new URLSearchParams(queryParams);
    // Add both keys so backend accepts whichever param name it expects
    if (selectedUniversity) {
      courseQueryParams.append('university_name', selectedUniversity);
      courseQueryParams.append('university', selectedUniversity);
    }
    if (selectedSpecialization) courseQueryParams.append('specialization', selectedSpecialization);
    
    const specQueryParams = new URLSearchParams(queryParams);
    // Add both keys so backend accepts whichever param name it expects
    if (selectedUniversity) {
      specQueryParams.append('university_name', selectedUniversity);
      specQueryParams.append('university', selectedUniversity);
    }
    if (selectedCourse) specQueryParams.append('course', selectedCourse);
    
    console.log('University query params:', uniQueryParams.toString());
    console.log('Course query params:', courseQueryParams.toString());
    console.log('Specialization query params:', specQueryParams.toString());
    
    const [uniRes, courseRes, specRes] = await Promise.all([
      fetch(`${BASE_URL}/api/programs/university-names?${uniQueryParams}`, {
        headers: getAuthHeaders()
      }),
      fetch(`${BASE_URL}/api/programs/courses?${courseQueryParams}`, {
        headers: getAuthHeaders()
      }),
      fetch(`${BASE_URL}/api/programs/specializations?${specQueryParams}`, {
        headers: getAuthHeaders()
      }),
    ]);
    
    // Check each response individually
    const [uniData, courseData, specData] = await Promise.all([
      handleFetchResponse(uniRes).catch(e => {
        console.error('Error fetching universities (dependent):', e);
        return [];
      }),
      handleFetchResponse(courseRes).catch(e => {
        console.error('Error fetching courses (dependent):', e);
        return [];
      }),
      handleFetchResponse(specRes).catch(e => {
        console.error('Error fetching specializations (dependent):', e);
        return [];
      }),
    ]);
    
    setUniversities(uniData);
    
    // NEW: Filter out courses with empty names
    const validCourses = courseData.filter(course => 
      course && course.trim() !== ''
    );
    setCourses(validCourses);
    
    setSpecializations(specData);
    
    // Only set error if all requests failed with actual errors (not just empty data)
    if (uniRes.status >= 400 && uniRes.status !== 404 && 
        courseRes.status >= 400 && courseRes.status !== 404 && 
        specRes.status >= 400 && specRes.status !== 404) {
      setFilterOptionsError(true);
      setError('Failed to load filter options. Please try again later.');
    }
  } catch (error) {
    console.error('Error in fetchDependentFilterOptions:', error);
    setFilterOptionsError(true);
    setError('Failed to load filter options. Please try again later.');
  }
};

// Fixed fetchPrograms function
const fetchPrograms = async () => {
  setLoading(true);
  setError("");
  setNoCollegesForPartner(false);
  try {
    const queryParams = new URLSearchParams();
    
    // Always add all_programs parameter if no referral ID OR if user is not logged in
    if (!studentReferralId || !isLoggedIn) {
      queryParams.append('all_programs', 'true');
    } else {
      queryParams.append('referral_id', studentReferralId);
    }
    
    // FIXED: Use the correct parameter name for university
    if (selectedUniversity) {
      queryParams.append('university_name', selectedUniversity);
      console.log('Adding university filter:', selectedUniversity);
    }
    if (selectedCourse) queryParams.append('course', selectedCourse);
    if (selectedSpecialization) queryParams.append('specialization', selectedSpecialization);
    
    const url = `${BASE_URL}/api/programs?${queryParams}`;
    console.log('Fetching programs from:', url); // Debug log
    
    const response = await fetch(url, {
      headers: getAuthHeaders()
    });
    
    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('Programs received:', data.length); // Debug log
    
    // Filter out "On Hold" programs for user views
    const activePrograms = data.filter(program => program.status === "Active");
    
    // NEW: Filter out programs with empty or null course names
    const validPrograms = activePrograms.filter(program => 
      program.course_name && program.course_name.trim() !== ''
    );
    
    console.log('Valid programs after filtering:', validPrograms.length);
    
    setPrograms(validPrograms);
    
    // Check if partner has no colleges
    if (studentReferralId &&
        isLoggedIn &&
        validPrograms.length === 0 &&
        !selectedUniversity &&
        !selectedCourse &&
        !selectedSpecialization) {
      setNoCollegesForPartner(true);
    }
  } catch (error) {
    console.error('Error fetching programs:', error);
    setError('Failed to load programs. Please try again later.');
  } finally {
    setLoading(false);
  }
};

  // FIXED: Changed parameter name to match backend expectations
  const handleFilterChange = (name, value) => {
    if (name === "university") {
      setSelectedUniversity(value);
      console.log('University selected:', value);
    } else if (name === "course") {
      setSelectedCourse(value);
    } else if (name === "specialization") {
      setSelectedSpecialization(value);
      setSelectedSpecTag(value); // NEW: Sync tag with specialization
    }
    
    setFiltersChanged(true);
  };

  const handleApply = (program) => {
    if (isLoggedIn) {
      navigate("/enroll", { state: { program } });
    } else {
      navigate("/student-login");
    }
  };

  // Updated handleDetails function from second file - checks if user is logged in
  const handleDetails = (program) => {
    navigate("/program-details", { state: { program } });
  };

  const handleViewMore = () => {
    // Navigate to the Programs page with current filters and showAll flag
    const queryParams = new URLSearchParams();
    if (selectedUniversity) queryParams.append('university_name', selectedUniversity);
    if (selectedCourse) queryParams.append('course', selectedCourse);
    if (selectedSpecialization) queryParams.append('specialization', selectedSpecialization);
    if (selectedSpecTag) queryParams.append('specialization', selectedSpecTag); // NEW: Include tag
    queryParams.append('showAll', 'true');
    
    const queryString = queryParams.toString();
    const url = `/programs?${queryString}`;
    
    navigate(url);
  };

  // Filter options based on search terms
  const filteredUniversities = universities.filter(uni => 
    uni.toLowerCase().includes(universitySearch.toLowerCase())
  );
  
  const filteredCourses = courses.filter(course => 
    course.toLowerCase().includes(courseSearch.toLowerCase())
  );
  
  const filteredSpecializations = specializations.filter(spec => 
    spec.toLowerCase().includes(specializationSearch.toLowerCase())
  );

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if the click is inside any of the dropdowns
      const isInsideUniversity = universityDropdownOpen && event.target.closest('.university-dropdown');
      const isInsideCourse = courseDropdownOpen && event.target.closest('.course-dropdown');
      const isInsideSpecialization = specializationDropdownOpen && event.target.closest('.specialization-dropdown');
      
      // If the click is inside any of the dropdowns, do nothing
      if (isInsideUniversity || isInsideCourse || isInsideSpecialization) {
        return;
      }
      
      // Otherwise, close all dropdowns
      setUniversityDropdownOpen(false);
      setCourseDropdownOpen(false);
      setSpecializationDropdownOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [universityDropdownOpen, courseDropdownOpen, specializationDropdownOpen]);

  // Mobile responsive styles
  const mobileStyles = {
    programsSection: {
      background: "#f5f7f8",
      padding: "calc(16px + var(--header-height, 85px)) 12px 12px",
      minHeight: "100vh",
    },
    programsTitle: {
      textAlign: "center",
      fontSize: "28px",
      letterSpacing: "1px",
      color: "#3b3b62",
      margin: "0 0 16px",
      fontWeight: 800,
      padding: "0 8px",
    },
    filterBar: {
      maxWidth: "100%",
      margin: "0 auto 16px",
      background: "#e6fff3",
      borderRadius: "8px",
      display: "flex",
      flexDirection: "column",
      gap: "12px",
      alignItems: "stretch",
      padding: "16px",
      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    },
    filterField: {
      display: "flex",
      flexDirection: "column",
      gap: "6px",
      width: "100%",
    },
    filterLabel: {
      color: "#6b6b6b",
      fontWeight: 600,
      fontSize: "14px",
      marginBottom: "4px",
    },
    dropdownContainer: {
      position: "relative",
      width: "100%",
    },
    dropdownButton: {
      width: "100%",
      padding: "14px 12px",
      borderRadius: "8px",
      border: "1px solid #e1e1e1",
      outline: "none",
      fontSize: "16px",
      background: "#fff",
      minHeight: "48px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      cursor: "pointer",
    },
    dropdownMenu: {
      position: "absolute",
      top: "100%",
      left: "0",
      right: "0",
      background: "#fff",
      border: "1px solid #e1e1e1",
      borderRadius: "8px",
      marginTop: "4px",
      zIndex: 10,
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      maxHeight: "200px",
      overflowY: "auto",
    },
    searchContainer: {
      position: "sticky",
      top: "0",
      padding: "8px",
      background: "#fff",
      borderBottom: "1px solid #eee",
      zIndex: 11,
    },
    searchInput: {
      width: "100%",
      padding: "8px 12px 8px 40px",
      borderRadius: "6px",
      border: "1px solid #e1e1e1",
      outline: "none",
      fontSize: "14px",
      background: "#fff",
    },
    searchIcon: {
      position: "absolute",
      left: "16px",
      top: "50%",
      transform: "translateY(-50%)",
      color: "#999",
    },
    optionsList: {
      maxHeight: "140px",
      overflowY: "auto",
    },
    optionItem: {
      padding: "10px 12px",
      cursor: "pointer",
      transition: "background-color 0.2s",
    },
    optionItemHover: {
      backgroundColor: "#f0f0f0",
    },
    searchBtn: {
      background: "#18a57f",
      color: "#fff",
      fontWeight: 700,
      border: "none",
      borderRadius: "8px",
      padding: "16px",
      cursor: "pointer",
      fontSize: "16px",
      minHeight: "48px",
      marginTop: "8px",
    },
    programCardsContainer: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
      gap: "20px",
      maxWidth: "1280px",
      margin: "0 auto",
      justifyContent: "center",
      alignItems: "stretch",
      padding: "0 8px",
    },
    courseCard: {
      background: "#fff",
      borderRadius: "0px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
      display: "flex",
      flexDirection: "column",
      padding: "0px",
      textAlign: "left",
      transition: "transform 0.2s ease",
      width: "100%",
      margin: "0 auto",
      height: "100%",
      minHeight: "480px",
    },
    courseImage: {
      position: "relative",
      borderRadius: "0px",
      overflow: "visible",
      height: "150px",
      backgroundColor: "#f9f9f9",
      width: "100%",
    },
    logoContainer: {
      position: "absolute",
      bottom: "-30px",
      left: "50%",
      transform: "translateX(-50%)",
      width: "60px",
      height: "60px",
      borderRadius: "50%",
      background: "#fff",
      boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 2,
      border: "2px solid #fff",
    },
    universityNameContainer: {
      height: "40px",
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-start",
      marginTop: "35px",
      marginBottom: "4px",
      padding: "0 8px",
    },
    universityName: {
      textAlign: "left",
      fontWeight: "bold",
      letterSpacing: "0.5px",
      fontSize: "11px",
      textTransform: "uppercase",
      color: "#dc3545",
      display: "-webkit-box",
      WebkitLineClamp: 2,
      WebkitBoxOrient: "vertical",
      overflow: "hidden",
      textOverflow: "ellipsis",
      margin: 0,
      lineHeight: "1.2",
      width: "100%",
    },
    courseTitleContainer: {
      height: "50px",
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-start",
      marginBottom: "4px",
      padding: "0 8px",
    },
    courseTitle: {
      color: "#000",
      fontSize: "12px",
      fontWeight: 700,
      lineHeight: "1.3",
      display: "-webkit-box",
      WebkitLineClamp: 3,
      WebkitBoxOrient: "vertical",
      overflow: "hidden",
      textOverflow: "ellipsis",
      margin: 0,
      textAlign: "left",
    },
    degreeContainer: {
      height: "20px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: "8px",
      padding: "0 8px",
    },
    degree: {   
      fontSize: "11px",
      color: "#18a57f",
      margin: 0,
      textTransform: "uppercase",
      letterSpacing: "1px",
    },
    courseMetaContainer: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      justifyContent: "flex-start",
      padding: "0 8px",
    },
    courseMeta: {
      fontSize: "11px",
      color: "#444",
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "8px",
      marginBottom: "12px",
      textAlign: "left",
    },
    metaItem: {
      display: "flex",
      alignItems: "center",
      gap: "4px",
    },
    metaIcon: {
      fontSize: "12px",
      minWidth: "14px",
      textAlign: "center",
    },
    metaText: {
      fontSize: "11px",
      color: "#444",
      flex: 1,
      fontWeight: "500",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
    },
    cardButtons: {
      display: "flex",
      justifyContent: "space-between",
      gap: "10px",
      marginTop: "auto",
      padding: "12px",
    },
    applyBtn: {
      background: "#000",
      color: "white",
      padding: "10px 0",
      border: "none",
      borderRadius: "4px",
      fontSize: "13px",
      fontWeight: "700",
      cursor: "pointer",
      transition: "background 0.3s ease",
      width: "100%",
    },
    detailsBtn: {
      background: "#20ad96",
      color: "white",
      padding: "10px 0",
      border: "none",
      borderRadius: "4px",
      fontSize: "13px",
      fontWeight: "700",
      cursor: "pointer",
      transition: "background 0.3s ease",
      width: "100%",
    },
    noProgramsMessage: {
      textAlign: "center",
      padding: "20px",
      background: "#fff3cd",
      border: "1px solid #ffeeba",
      borderRadius: "8px",
      margin: "16px 8px",
      color: "#856404",
    },
    noCollegesMessage: {
      textAlign: "center",
      padding: "20px",
      background: "#f8d7da",
      border: "1px solid #f5c6cb",
      borderRadius: "8px",
      margin: "16px 8px",
      color: "#721c24",
    },
    viewMoreContainer: {
      display: "flex",
      justifyContent: "center",
      marginTop: "24px",
      marginBottom: "16px",
    },
    viewMoreBtn: {
      background: "#18a57f",
      color: "#fff",
      fontWeight: "700",
      border: "none",
      borderRadius: "8px",
      padding: "16px 32px",
      cursor: "pointer",
      fontSize: "16px",
      transition: "background 0.3s ease",
    },
    partnerInfo: {
      background: "#e6f7ff",
      border: "1px solid #91d5ff",
      borderRadius: "8px",
      padding: "12px",
      margin: "0 8px 16px",
      color: "#0050b3",
      textAlign: "center",
    },
    allProgramsInfo: {
      background: "#f6ffed",
      border: "1px solid #b7eb8f",
      borderRadius: "8px",
      padding: "12px",
      margin: "0 8px 16px",
      color: "#135200",
      textAlign: "center",
    },
    resetFiltersBtn: {
      background: "transparent",
      color: "#18a57f",
      border: "1px solid #18a57f",
      borderRadius: "8px",
      padding: "8px 16px",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: "600",
      marginTop: "8px",
      alignSelf: "center",
    },
  };

  // Desktop styles (fallback)
  const desktopStyles = {
    programsSection: {
      background: "#f5f7f8",
      padding: "calc(16px + var(--header-height, 85px)) 16px 16px",
    },
    programsTitle: {
      textAlign: "center",
      fontSize: "42px",
      letterSpacing: "2px",
      color: "#3b3b62",
      margin: "0 0 16px",
      fontWeight: 800,
    },
    filterBar: {
      maxWidth: "1280px",
      margin: "0 auto 16px",
      background: "#e6fff3",
      borderRadius: "6px",
      display: "grid",
      gridTemplateColumns: "1fr 1fr 1fr auto",
      gap: "16px",
      alignItems: "end",
      padding: "16px",
    },
    filterField: {
      display: "flex",
      flexDirection: "column",
      gap: "6px",
    },
    filterLabel: {
      color: "#6b6b6b",
      fontWeight: 600,
    },
    dropdownContainer: {
      position: "relative",
      width: "90%",
    },
    dropdownButton: {
      width: "100%",
      padding: "10px 12px",
      borderRadius: "6px",
      border: "1px solid #e1e1e1",
      outline: "none",
      fontSize: "14px",
      background: "#fff",
      minHeight: "40px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      cursor: "pointer",
    },
    dropdownMenu: {
      position: "absolute",
      top: "100%",
      left: "0",
      right: "0",
      background: "#fff",
      border: "1px solid #e1e1e1",
      borderRadius: "6px",
      marginTop: "4px",
      zIndex: 10,
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      maxHeight: "200px",
      overflowY: "auto",
    },
    searchContainer: {
      position: "sticky",
      top: "0",
      padding: "8px",
      background: "#fff",
      borderBottom: "1px solid #eee",
      zIndex: 11,
    },
    searchInput: {
      width: "100%",
      padding: "6px 12px 6px 32px",
      borderRadius: "4px",
      border: "1px solid #e1e1e1",
      outline: "none",
      fontSize: "12px",
      background: "#fff",
    },
    searchIcon: {
      position: "absolute",
      left: "12px",
      top: "50%",
      transform: "translateY(-50%)",
      color: "#999",
      fontSize: "12px",
    },
    optionsList: {
      maxHeight: "140px",
      overflowY: "auto",
    },
    optionItem: {
      padding: "8px 12px",
      cursor: "pointer",
      transition: "background-color 0.2s",
    },
    optionItemHover: {
      backgroundColor: "#f0f0f0",
    },
    searchBtn: {
      background: "#18a57f",
      color: "#fff",
      fontWeight: 700,
      border: "none",
      borderRadius: "8px",
      padding: "12px 18px",
      cursor: "pointer",
      fontSize: "14px",
    },
    programCardsContainer: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
      gap: "20px",
      maxWidth: "1280px",
      margin: "0 auto",
      justifyContent: "center",
      alignItems: "stretch",
    },
    courseCard: {
      background: "#fff",
      borderRadius: "0px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
      display: "flex",
      flexDirection: "column",
      padding: "0px",
      textAlign: "left",
      transition: "transform 0.2s ease",
      width: "100%",
      margin: "0 auto",
      height: "100%",
      minHeight: "480px",
    },
    courseImage: {
      position: "relative",
      borderRadius: "0px",
      overflow: "visible",
      height: "150px",
      backgroundColor: "#f9f9f9",
      width: "100%",
    },
    logoContainer: {
      position: "absolute",
      bottom: "-30px",
      left: "50%",
      transform: "translateX(-50%)",
      width: "60px",
      height: "60px",
      borderRadius: "50%",
      background: "#fff",
      boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 2,
      border: "2px solid #fff",
    },
    universityNameContainer: {
      height: "40px",
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-start",
      marginTop: "35px",
      marginBottom: "4px",
      padding: "0 8px",
    },
    universityName: {
      textAlign: "left",
      fontWeight: "bold",
      letterSpacing: "0.5px",
      fontSize: "11px",
      textTransform: "uppercase",
      color: "#dc3545",
      display: "-webkit-box",
      WebkitLineClamp: 2,
      WebkitBoxOrient: "vertical",
      overflow: "hidden",
      textOverflow: "ellipsis",
      margin: 0,
      lineHeight: "1.2",
      width: "100%",
    },
    courseTitleContainer: {
      height: "50px",
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-start",
      marginBottom: "4px",
      padding: "0 8px",
    },
    courseTitle: {
      color: "#000",
      fontSize: "12px",
      fontWeight: 700,
      lineHeight: "1.3",
      display: "-webkit-box",
      WebkitLineClamp: 3,
      WebkitBoxOrient: "vertical",
      overflow: "hidden",
      textOverflow: "ellipsis",
      margin: 0,
      textAlign: "left",
    },
    degreeContainer: {
      height: "20px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: "8px",
      padding: "0 8px",
    },
    degree: {   
      fontSize: "11px",
      color: "#18a57f",
      margin: 0,
      textTransform: "uppercase",
      letterSpacing: "1px",
    },
    courseMetaContainer: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      justifyContent: "flex-start",
      padding: "0 8px",
    },
    courseMeta: {
      fontSize: "11px",
      color: "#444",
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "8px",
      marginBottom: "12px",
      textAlign: "left",
    },
    metaItem: {
      display: "flex",
      alignItems: "center",
      gap: "4px",
    },
    metaIcon: {
      fontSize: "12px",
      minWidth: "14px",
      textAlign: "center",
    },
    metaText: {
      fontSize: "11px",
      color: "#444",
      flex: 1,
      fontWeight: "500",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
    },
    cardButtons: {
      display: "flex",
      justifyContent: "space-between",
      gap: "10px",
      marginTop: "auto",
      padding: "12px",
    },
    applyBtn: {
      background: "#000",
      color: "white",
      padding: "10px 0",
      border: "none",
      borderRadius: "4px",
      fontSize: "13px",
      fontWeight: "700",
      cursor: "pointer",
      transition: "background 0.3s ease",
      width: "100%",
    },
    detailsBtn: {
      background: "#20ad96",
      color: "white",
      padding: "10px 0",
      border: "none",
      borderRadius: "4px",
      fontSize: "13px",
      fontWeight: "700",
      cursor: "pointer",
      transition: "background 0.3s ease",
      width: "100%",
    },
    noProgramsMessage: {
      textAlign: "center",
      padding: "20px",
      background: "#fff3cd",
      border: "1px solid #ffeeba",
      borderRadius: "8px",
      margin: "16px 0",
      color: "#856404",
    },
    noCollegesMessage: {
      textAlign: "center",
      padding: "20px",
      background: "#f8d7da",
      border: "1px solid #f5c6cb",
      borderRadius: "8px",
      margin: "16px 0",
      color: "#721c24",
    },
    viewMoreContainer: {
      display: "flex",
      justifyContent: "center",
      marginTop: "24px",
      marginBottom: "16px",
    },
    viewMoreBtn: {
      background: "#18a57f",
      color: "#fff",
      fontWeight: "700",
      border: "none",
      borderRadius: "8px",
      padding: "12px 24px",
      cursor: "pointer",
      fontSize: "14px",
      transition: "background 0.3s ease",
    },
    partnerInfo: {
      background: "#e6f7ff",
      border: "1px solid #91d5ff",
      borderRadius: "8px",
      padding: "12px",
      margin: "0 0 16px",
      color: "#0050b3",
      textAlign: "center",
    },
    allProgramsInfo: {
      background: "#f6ffed",
      border: "1px solid #b7eb8f",
      borderRadius: "8px",
      padding: "12px",
      margin: "0 0 16px",
      color: "#135200",
      textAlign: "center",
    },
    resetFiltersBtn: {
      background: "transparent",
      color: "#18a57f",
      border: "1px solid #18a57f",
      borderRadius: "8px",
      padding: "8px 16px",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: "600",
      marginTop: "8px",
      alignSelf: "center",
    },
    // New styles for the specialization feature
    specializationBar: {
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: isMobile ? '8px' : '12px',
      maxWidth: '1200px',
      margin: isMobile ? '0 auto 16px' : '0 auto 24px',
      padding: isMobile ? '0 8px' : '0',
    },
    specializationButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: isMobile ? '8px 12px' : '10px 16px',
      backgroundColor: '#ffffff',
      border: '1px solid #e0e0e0',
      borderRadius: '20px',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      fontSize: isMobile ? '12px' : '14px',
      fontWeight: '600',
      letterSpacing: '0.5px',
      color: '#333',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    },
    viewAllSpecBtn: {
      ...isMobile ? {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 12px',
        backgroundColor: '#f8f9fa',
        border: '1px solid #dee2e6',
        borderRadius: '20px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        fontSize: '12px',
        fontWeight: '500',
        color: '#6c757d',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      } : {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 16px',
        backgroundColor: '#f8f9fa',
        border: '1px solid #dee2e6',
        borderRadius: '20px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        fontSize: '14px',
        fontWeight: '500',
        color: '#6c757d',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      }
    }
  };

  const styles = isMobile ? { ...mobileStyles, ...desktopStyles, ...mobileStyles } : desktopStyles;

  // NEW: Styles applied when a card is hovered
  const hoverStyles = {
    transform: "translateY(-8px)",
    boxShadow: "0 12px 30px rgba(0,0,0,0.14)",
    cursor: "pointer",
  };

  // Get the programs to display
  const initialDisplayCount = isMobile ? 2 : 12;
  const programsToShow = showAllPrograms ? programs : programs.slice(0, initialDisplayCount);



  // Function to reset all filters
  const resetFilters = () => {
    setSelectedUniversity('');
    setSelectedCourse('');
    setSelectedSpecialization('');
    setSelectedSpecTag(''); // NEW
    setFiltersChanged(true);
  };

  // Handle view all specializations - opens dropdown
  const handleViewAllSpecs = () => {
    setSpecializationDropdownOpen(true);
  };

  // Add slug helper to map university names to folder/file names
  const slugify = (name) => {
    if (!name) return '';
    return name
      .toString()
      .toLowerCase()
      .trim()
      .replace(/[&]/g, 'and')           // Replace & with 'and'
      .replace(/[^a-z0-9-\s]/g, '')     // Remove special chars except space and hyphen
      .replace(/\s+/g, '-')              // Replace spaces with hyphen
      .replace(/^-+|-+$/g, '')           // Remove leading/trailing hyphens
      .replace(/-+/g, '-');              // Collapse multiple hyphens
  };

  return (
    <div className="programs-page">
      <section style={styles.programsSection}>
        <h2 style={styles.programsTitle}>OUR PROGRAMS</h2>
        
        {error && filterOptionsError && (
          <div style={{ color: "red", textAlign: "center", marginBottom: 16, padding: "0 8px" }}>
            {error}
          </div>
        )}
        
        <div style={styles.filterBar}>
          <CustomDropdown
            label="University"
            options={filteredUniversities}
            value={selectedUniversity}
            onChange={(value) => handleFilterChange("university", value)}
            placeholder="All Universities"
            searchPlaceholder="Search universities..."
            isOpen={universityDropdownOpen}
            setIsOpen={setUniversityDropdownOpen}
            searchValue={universitySearch}
            setSearchValue={setUniversitySearch}
            className="university-dropdown"
            styles={styles}
          />
          
          <CustomDropdown
            label="Course"
            options={filteredCourses}
            value={selectedCourse}
            onChange={(value) => handleFilterChange("course", value)}
            placeholder="All Courses"
            searchPlaceholder="Search courses..."
            isOpen={courseDropdownOpen}
            setIsOpen={setCourseDropdownOpen}
            searchValue={courseSearch}
            setSearchValue={setCourseSearch}
            className="course-dropdown"
            styles={styles}
          />
          
          <CustomDropdown
            label="Specialization"
            options={filteredSpecializations}
            value={selectedSpecialization}
            onChange={(value) => handleFilterChange("specialization", value)}
            placeholder="All Specializations"
            searchPlaceholder="Search specializations..."
            isOpen={specializationDropdownOpen}
            setIsOpen={setSpecializationDropdownOpen}
            searchValue={specializationSearch}
            setSearchValue={setSpecializationSearch}
            className="specialization-dropdown"
            styles={styles}
          />
          
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <button style={styles.searchBtn} onClick={() => setFiltersChanged(true)}>Search</button>
            {(selectedUniversity || selectedCourse || selectedSpecialization) && (
              <button style={styles.resetFiltersBtn} onClick={resetFilters}>Reset Filters</button>
            )}
          </div>
        </div>

        {/* Updated Course Feature Section - Limited to 2 rows */}
      <div style={styles.specializationBar}>
        {/* "All" Button */}
        <button
          key="all"
          style={{
            ...styles.specializationButton,
            backgroundColor: !selectedCourse ? "#18a57f" : "#ffffff",
            color: !selectedCourse ? "#fff" : "#333",
            borderColor: !selectedCourse ? "#18a57f" : "#e0e0e0",
            transform: !selectedCourse ? "scale(1.05)" : "scale(1)",
            boxShadow: !selectedCourse 
              ? "0 4px 12px rgba(24, 165, 127, 0.3)" 
              : "0 1px 3px rgba(0,0,0,0.05)"
          }}
          onClick={() => {
            setSelectedCourse("");
            setFiltersChanged(true);
          }}
          onMouseEnter={(e) => {
            if (selectedCourse !== "") {
              e.currentTarget.style.backgroundColor = "#f0f8f5";
              e.currentTarget.style.borderColor = "#18a57f";
            }
          }}
          onMouseLeave={(e) => {
            if (selectedCourse !== "") {
              e.currentTarget.style.backgroundColor = "#ffffff";
              e.currentTarget.style.borderColor = "#e0e0e0";
            }
          }}
        >
          <FaGraduationCap size={isMobile ? 14 : 16} />
          <span>All Courses</span>
        </button>

        {courses.length > 0 ? (
          courses.slice(0, visibleSpecCount).map((tag, index) => (
            <button
              key={index}
              style={{
                ...styles.specializationButton,
                backgroundColor: selectedCourse === tag ? "#18a57f" : "#ffffff",
                color: selectedCourse === tag ? "#fff" : "#333",
                borderColor: selectedCourse === tag ? "#18a57f" : "#e0e0e0",
                transform: selectedCourse === tag ? "scale(1.05)" : "scale(1)",
                boxShadow: selectedCourse === tag 
                  ? "0 4px 12px rgba(24, 165, 127, 0.3)" 
                  : "0 1px 3px rgba(0,0,0,0.05)"
              }}
              onClick={() => {
                const newValue = selectedCourse === tag ? "" : tag;
                setSelectedCourse(newValue);
                setFiltersChanged(true);
              }}
              onMouseEnter={(e) => {
                if (selectedCourse !== tag) {
                  e.currentTarget.style.backgroundColor = "#f0f8f5";
                  e.currentTarget.style.borderColor = "#18a57f";
                }
              }}
              onMouseLeave={(e) => {
                if (selectedCourse !== tag) {
                  e.currentTarget.style.backgroundColor = "#ffffff";
                  e.currentTarget.style.borderColor = "#e0e0e0";
                }
              }}
            >
              <FaGraduationCap size={isMobile ? 14 : 16} />
              <span>{tag}</span>
            </button>
          ))
        ) : (
          <div style={{color: "#999", fontSize: "14px", padding: "0 8px"}}>
            Loading courses...
          </div>
        )}

        {/* View All Courses Button if more than visible count */}
        {courses.length > visibleSpecCount && (
          <button
            style={styles.viewAllSpecBtn}
            onClick={() => setCourseDropdownOpen(true)}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#e9ecef";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#f8f9fa";
            }}
          >
            <FaGraduationCap size={isMobile ? 14 : 16} />
            <span>View All ({courses.length})</span>
          </button>
        )}
      </div>
        
        {loading ? (
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: 16, textAlign: 'center' }}>Loading programs...</div>
        ) : (
          <>
            {noCollegesForPartner ? (
              <div style={styles.noCollegesMessage}>
                <h3>No colleges found</h3>
                <p>No colleges are present under your partner. Please contact support for assistance.</p>
              </div>
            ) : programs.length === 0 ? (
              <div style={styles.noProgramsMessage}>
                <h3>No programs found</h3>
                <p>
                  {studentReferralId 
                    ? "No programs are available for your referral ID. This might be because there are no programs associated with your partner."
                    : "No programs are currently available. Please check back later."
                  }
                </p>
              </div>
            ) : (
              <>
                <div ref={programListRef} style={styles.programCardsContainer}>
                  {programsToShow.map((program, index) => (
                    <div 
                      key={index} 
                      style={{ 
                        ...styles.courseCard, 
                        ...(hoveredIndex === index ? hoverStyles : {}) 
                      }}
                      onMouseEnter={() => setHoveredIndex(index)}
                      onMouseLeave={() => setHoveredIndex(null)}
                    >
                      <div style={styles.courseImage}>
                        {program.course_image ? (
                          <img
                            src={program.course_image}
                            alt={program.course_name}
                            style={{ 
                              width: "100%", 
                              height: "100%", 
                              objectFit: "fill", 
                              borderRadius: "0px",
                              margin: "0"
                            }}
                          />
                        ) : (
                          <div style={{ 
                            width: "100%", 
                            height: "100%", 
                            display: "flex", 
                            alignItems: "center", 
                            justifyContent: "center",
                            backgroundColor: "#f9f9f9",
                            borderRadius: "0px"
                          }}>
                            <span style={{ color: "#999", fontSize: "14px" }}>No Image Available</span>
                          </div>
                        )}
                        <div style={styles.logoContainer}>
                          {program.university_logo && program.university_logo !== 'data:image/jpeg;base64,null' ? (
                            <img
                              src={program.university_logo}
                              alt={`${program.university_name} Logo`}
                              style={{
                                width: isMobile ? "72px" : "62px",
                                height: isMobile ? "72px" : "62px",
                                borderRadius: "50%",
                                objectFit: "contain",
                              }}
                              onError={(e) => {
                                // If image fails to load, replace with placeholder
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          
                          {/* Placeholder that's always rendered but hidden when logo exists */}
                          <div style={{ 
                            width: "100%", 
                            height: "100%", 
                            display: program.university_logo && program.university_logo !== 'data:image/jpeg;base64,null' ? 'none' : 'flex',
                            alignItems: "center", 
                            justifyContent: "center",
                            backgroundColor: "#0074d9",
                            borderRadius: "50%",
                            color: "white",
                            fontWeight: "bold",
                            fontSize: isMobile ? "18px" : "16px",
                            textTransform: "uppercase",
                            boxShadow: "0 2px 8px rgba(0, 116, 217, 0.3)",
                            position: "absolute",
                            top: 0,
                            left: 0
                          }}>
                            {program.university_name
                              ? program.university_name
                                  .split(' ')
                                  .map(word => word[0])
                                  .join('')
                                  .slice(0, 2)
                              : 'UN'}
                          </div>
                        </div>
                      </div>
                      
                      {/* NEW: Fixed height container for university name with added top margin */}
                      <div style={styles.universityNameContainer}>
                        <div
                          role="link"
                          tabIndex={0}
                          onClick={() => {
                            const slug = slugify(program.university_name);
                            console.log('Opening university for:', program.university_name, 'slug:', slug);
                            navigate(`/university-info/${slug}`, { state: { universityName: program.university_name } });
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              const slug = slugify(program.university_name);
                              navigate(`/university-info/${slug}`, { state: { universityName: program.university_name } });
                            }
                          }}
                          style={{ ...styles.universityName, cursor: 'pointer', textDecoration: 'underline' }}
                        >
                          {program.university_name}
                        </div>
                      </div>
                      
                      {/* NEW: Fixed height container for course title */}
                      <div style={styles.courseTitleContainer}>
                        <h4 style={styles.courseTitle}>{program.course_name}</h4>
                      </div>
                      
                      {/* NEW: Fixed height container for degree */}
                      <div style={styles.degreeContainer}>
                        <p style={styles.degree}>{program.specialization}</p>
                      </div>
                      
                      {/* NEW: Wrap the meta info in a container that can expand */}
                      <div style={styles.courseMetaContainer}>
                        <div style={styles.courseMeta}>
                          <div style={styles.metaItem}>
                            <span style={styles.metaIcon}>📄</span>
                            <span style={styles.metaText}>{program.duration_value} {program.duration_unit}</span>
                          </div>
                          <div style={styles.metaItem}>
                            <span style={styles.metaIcon}>👤</span>
                            <span style={styles.metaText}>{program.schedule_type}</span>
                          </div>
                          <div style={styles.metaItem}>
                            <span style={styles.metaIcon}>💻</span>
                            <span style={styles.metaText}>{program.mode_of_program}</span>
                          </div>
                          <div style={styles.metaItem}>
                            <span style={styles.metaIcon}>₹</span>
                            <span style={styles.metaText}>{program.price_amount}/{program.price_period}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div style={styles.cardButtons}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1 }}>
                          <button style={styles.applyBtn} onClick={() => handleApply(program)}>Apply</button>
                          <a href={`tel:${program.contact_no}`} style={{ marginTop: "8px" }}>
                            <FaPhone color="#000" size={isMobile ? 24 : 22} style={{ transform: "scaleX(-1)" }} />
                          </a>
                        </div>
                        <div style={{ width: isMobile ? "12px" : "8px" }} />
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1 }}>
                          <button style={styles.detailsBtn} onClick={() => handleDetails(program)}>Details</button>
                          <a href={`https://wa.me/${program.whatsapp_no}`} target="_blank" rel="noopener noreferrer" style={{ marginTop: "8px" }}>
                            <FaWhatsapp color="#25D366" size={isMobile ? 30 : 28} />
                          </a>
                        </div>
                      </div>
                    </div>
                    ))}
                </div>

                {/* View More Button */}
                {programs.length > (isMobile ? 2 : 10) && !showAllPrograms && (
                  <div style={styles.viewMoreContainer}>
                    <button 
                      style={styles.viewMoreBtn}
                      onClick={handleViewMore}
                    >
                      View More Programs
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </section>
      {location.pathname === '/programs' && <Footer />}
    </div>
  );
}