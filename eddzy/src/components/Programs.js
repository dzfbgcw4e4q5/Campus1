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

    return () => window.removeEventListener('storage', handleStorageChange);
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
    setCourses(courseData);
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
    if (selectedUniversity) courseQueryParams.append('university_name', selectedUniversity);
    if (selectedSpecialization) courseQueryParams.append('specialization', selectedSpecialization);
    
    const specQueryParams = new URLSearchParams(queryParams);
    if (selectedUniversity) specQueryParams.append('university_name', selectedUniversity);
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
    setCourses(courseData);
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
    console.log('Active programs after filtering:', activePrograms.length);
    
    setPrograms(activePrograms);
    
    // Check if partner has no colleges
    if (studentReferralId &&
        isLoggedIn &&
        activePrograms.length === 0 &&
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

  const handleUniversityClick = (universityName) => {
    const cleanName = universityName.trim();
    console.log('Clicked university:', cleanName);
    
    const universityMap = {
      'DPU - Dr. DY Patil Vidyapeeth': '/university/dpu',
      'Dr. DY Patil Vidyapeeth': '/university/dpu',
      'DPU': '/university/dpu',
      'Dr DY Patil': '/university/dpu',
      'Dr. DY Patil University': '/university/dpu',
      'Amity University': '/university/amity',
      'Amity': '/university/amity',
      'Chandigarh University': '/university/chandigarh',
      'Chandigarh': '/university/chandigarh',
      'GLA University': '/university/gla',
      'GLA': '/university/gla',
      'Lovely Professional University': '/university/lfu',
      'LPU': '/university/lfu',
      'MIT World Peace University': '/university/mit',
      'MIT': '/university/mit',
      'MIT-WPU': '/university/mit',
      'Manipal University': '/university/manipal',
      'Manipal': '/university/manipal',
      'Jain University': '/university/jain',
      'Jain': '/university/jain',
      'Symbiosis University': '/university/symbiosis',
      'Symbiosis': '/university/symbiosis',
      'University of Petroleum and Energy Studies': '/university/upes',
      'UPES': '/university/upes'
    };
    
    const universityPath = universityMap[cleanName];
    console.log('University path:', universityPath);
    console.log('Name length:', cleanName.length, 'Char codes:', [...cleanName].map(c => c.charCodeAt(0)));
    
    if (universityPath) {
      console.log('Navigating to:', `${universityPath}?tab=programs`);
      navigate(`${universityPath}?tab=programs`);
    } else {
      console.log('Not found. Trying fallback...');
      if (cleanName.includes('DPU') || cleanName.includes('Patil')) {
        navigate('/university/dpu?tab=programs');
      } else if (cleanName.includes('Amity')) {
        navigate('/university/amity?tab=programs');
      } else if (cleanName.includes('Chandigarh')) {
        navigate('/university/chandigarh?tab=programs');
      } else if (cleanName.includes('GLA')) {
        navigate('/university/gla?tab=programs');
      } else if (cleanName.includes('Lovely') || cleanName.includes('LPU')) {
        navigate('/university/lfu?tab=programs');
      } else if (cleanName.includes('MIT') || cleanName.includes('World Peace')) {
        navigate('/university/mit?tab=programs');
      } else if (cleanName.includes('Manipal')) {
        navigate('/university/manipal?tab=programs');
      } else if (cleanName.includes('Jain')) {
        navigate('/university/jain?tab=programs');
      } else if (cleanName.includes('Symbiosis')) {
        navigate('/university/symbiosis?tab=programs');
      } else if (cleanName.includes('UPES') || cleanName.includes('Petroleum') || cleanName.includes('Energy')) {
        navigate('/university/upes?tab=programs');
      }
    }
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
      gridTemplateColumns: "1fr",
      gap: "16px",
      maxWidth: "100%",
      margin: "0 auto",
      padding: "0 8px",
      alignItems: "stretch", // Make all cards stretch to same height
    },
    courseCard: {
      background: "#fff",
      borderRadius: "12px",
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      display: "flex",
      flexDirection: "column",
      padding: "16px",
      textAlign: "center",
      transition: "transform 0.2s ease, box-shadow 0.2s ease",
      width: "100%",
      margin: "0 auto",
      border: "1px solid #e8e8e8",
      height: "100%", // Ensure cards take full height of grid cell
      minHeight: "560px", // Set a minimum height for consistency
    },
    courseImage: {
      position: "relative",
      borderRadius: "8px",
      overflow: "visible",
      marginBottom: "60px",
      height: "180px",
      backgroundColor: "#f9f9f9",
    },
    logoContainer: {
      position: "absolute",
      top: "100%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      width: "80px",
      height: "80px",
      borderRadius: "50%",
      background: "#fff",
      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 2,
      border: "3px solid #f0f0f0",
    },
    universityNameContainer: {
      height: "44px", // Fixed height for university name container
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginTop: "10px", // Add top margin to move the university name down
      marginBottom: "8px",
      padding: "0 4px", // Add some padding to prevent text from touching edges
    },
    universityName: {
      textAlign: "center",
      fontWeight: "bold",
      letterSpacing: "0.5px",
      fontSize: "14px",
      textTransform: "uppercase",
      color: "#0074d9",
      display: "-webkit-box",
      WebkitLineClamp: 2, // Limit to 2 lines
      WebkitBoxOrient: "vertical",
      overflow: "hidden",
      textOverflow: "ellipsis",
      margin: 0,
      lineHeight: "1.2", // Consistent line height
      width: "100%", // Ensure it takes full width
    },
    courseTitleContainer: {
      height: "60px", // Fixed height for title container
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: "8px",
      padding: "0 4px", // Add padding
    },
    courseTitle: {
      color: "#002147",
      fontSize: "18px",
      fontWeight: 600,
      lineHeight: "1.3",
      display: "-webkit-box",
      WebkitLineClamp: 2, // Limit to 2 lines
      WebkitBoxOrient: "vertical",
      overflow: "hidden",
      textOverflow: "ellipsis",
      margin: 0,
    },
    degreeContainer: {
      height: "24px", // Fixed height for degree container
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: "8px",
    },
    degree: {
      fontSize: "14px",
      color: "#444",
      fontWeight: 500,
      margin: 0,
    },
    courseMetaContainer: {
      flex: 1, // Allow this section to expand
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
    },
    courseMeta: {
      fontSize: "13px",
      color: "#555",
      display: "flex",
      flexDirection: "column",
      gap: "6px",
      justifyContent: "center",
      marginBottom: "16px",
      lineHeight: "1.4",
    },
    cardButtons: {
      display: "flex",
      justifyContent: "space-between",
      gap: "12px",
      marginTop: "auto",
    },
    applyBtn: {
      background: "#000",
      color: "white",
      padding: "12px 16px",
      border: "none",
      borderRadius: "8px",
      fontSize: "14px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "background 0.3s ease",
      flex: 1,
      minHeight: "44px",
    },
    detailsBtn: {
      background: "#20ad96",
      color: "white",
      padding: "12px 16px",
      border: "none",
      borderRadius: "8px",
      fontSize: "14px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "background 0.3s ease",
      flex: 1,
      minHeight: "44px",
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
      maxWidth: "1200px",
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
      gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", // Changed from 220px to 280px
      gap: "18px 12px",
      maxWidth: "1200px",
      margin: "0 auto",
      justifyContent: "start",
      alignItems: "stretch",
    },
    courseCard: {
      background: "#fff",
      borderRadius: "12px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
      display: "flex",
      flexDirection: "column",
      padding: "15px",
      textAlign: "center",
      transition: "transform 0.2s ease",
      maxWidth: "280px", // Changed from 220px to 280px
      width: "auto",
      margin: "0 auto",
      height: "100%",
      minHeight: "520px",
    },
    courseImage: {
      position: "relative",
      borderRadius: "8px",
      overflow: "visible",
      height: "160px",
      backgroundColor: "#f9f9f9",
    },
    logoContainer: {
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      width: "70px",
      height: "70px",
      borderRadius: "50%",
      background: "#fff",
      boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 2,
      border: "2px solid #eee",
      marginTop: "68px",
      marginLeft: "5px",
    },
    universityNameContainer: {
      height: "50px", // Fixed height for university name container
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginTop: "15px", // Add top margin to move the university name down
      marginBottom: "0",
      padding: "0 4px", // Add padding
    },
    universityName: {
      textAlign: "center",
      fontWeight: "bold",
      letterSpacing: "1px",
      fontSize: "13px",
      textTransform: "uppercase",
      color: "#0074d9",
      display: "-webkit-box",
      WebkitLineClamp: 2, // Limit to 2 lines
      WebkitBoxOrient: "vertical",
      overflow: "hidden",
      textOverflow: "ellipsis",
      margin: 0,
      lineHeight: "1.2", // Consistent line height
      width: "100%", // Ensure it takes full width
    },
    courseTitleContainer: {
      height: "50px", // Fixed height for title container
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: "8px",
      padding: "0 4px", // Add padding
    },
    courseTitle: {
      color: "#002147",
      fontSize: "16px",
      fontWeight: 600,
      lineHeight: "1.3",
      display: "-webkit-box",
      WebkitLineClamp: 2, // Limit to 2 lines
      WebkitBoxOrient: "vertical",
      overflow: "hidden",
      textOverflow: "ellipsis",
      margin: 0,
    },
    degreeContainer: {
      height: "22px", // Fixed height for degree container
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: "8px",
    },
    degree: {   
      fontSize: "13px",
      color: "#444",
      margin: 0,
    },
    courseMetaContainer: {
      flex: 1, // Allow this section to expand
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
    },
    courseMeta: {
      fontSize: "12px",
      color: "#555",
      display: "flex",
      flexWrap:"wrap",
      gap: "6px",
      justifyContent: "center",
      marginBottom: "12px",
    },
    cardButtons: {
      display: "flex",
      justifyContent: "center",
      gap: "12px",
      marginTop: "auto",
    },
    applyBtn: {
      background: "#000",
      color: "white",
      padding: "8px 16px",
      border: "none",
      borderRadius: "6px",
      fontSize: "12px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "background 0.3s ease",
      width: 90,
    },
    detailsBtn: {
      background: "#20ad96",
      color: "white",
      padding: "8px 16px",
      border: "none",
      borderRadius: "6px",
      fontSize: "12px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "background 0.3s ease",
      width: 90,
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
  const programsToShow = showAllPrograms ? programs : programs.slice(0, 12);

  // Custom dropdown component with fixed search input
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
    className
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
                        ...(hoveredIndex === index ? hoverStyles : {}),
                        cursor: 'pointer'
                      }}
                      onClick={() => handleUniversityClick(program.university_name)}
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
                              objectFit: "contain", 
                              borderRadius: "8px" 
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
                            borderRadius: "8px"
                          }}>
                            <span style={{ color: "#999", fontSize: "14px" }}>No Image Available</span>
                          </div>
                        )}
                        <div style={{...styles.logoContainer, cursor: 'pointer'}} onClick={() => handleUniversityClick(program.university_name)}>
                          {program.university_logo && program.university_logo !== 'data:image/jpeg;base64,null' ? (
                            <img
                              src={program.university_logo}
                              alt={`${program.university_name} Logo`}
                              style={{
                                width: isMobile ? "72px" : "62px",
                                height: isMobile ? "72px" : "62px",
                                borderRadius: "50%",
                                objectFit: "contain",
                                cursor: 'pointer',
                                transition: 'transform 0.3s ease',
                              }}
                              onMouseEnter={(e) => e.target.style.transform = 'scale(1.1)'}
                              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                              onError={(e) => {
                                // If image fails to load, replace with placeholder
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          
                          {/* Placeholder that's always rendered but hidden when logo exists */}
                          <div 
                            style={{ 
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
                              left: 0,
                              cursor: 'pointer',
                              transition: 'all 0.3s ease'
                            }}
                            onClick={() => handleUniversityClick(program.university_name)}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = 'scale(1.1)';
                              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 116, 217, 0.5)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = 'scale(1)';
                              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 116, 217, 0.3)';
                            }}
                          >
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
                          style={{...styles.universityName, cursor: 'pointer', transition: 'color 0.3s ease'}}
                          onClick={() => handleUniversityClick(program.university_name)}
                          onMouseEnter={(e) => e.target.style.color = '#20ad96'}
                          onMouseLeave={(e) => e.target.style.color = '#333'}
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
                        <p style={styles.degree}>{program.course}</p>
                      </div>
                      
                      {/* NEW: Wrap the meta info in a container that can expand */}
                      <div style={styles.courseMetaContainer}>
                        <div style={styles.courseMeta}>
                          <span>📄 {program.duration_value} {program.duration_unit}</span>
                          <span>👤 {program.schedule_type}</span>
                          <span>💻 {program.mode_of_program}</span>
                          <span>₹ {program.price_amount}/{program.price_period}</span>
                        </div>
                      </div>
                      
                      <div style={styles.cardButtons}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1 }}>
                          <button style={styles.applyBtn} onClick={(e) => { e.stopPropagation(); handleApply(program); }}>Apply</button>
                          <a href={`tel:${program.contact_no}`} style={{ marginTop: "8px" }} onClick={(e) => e.stopPropagation()}>
                            <FaPhone color="#000" size={isMobile ? 24 : 22} style={{ transform: "scaleX(-1)" }} />
                          </a>
                        </div>
                        <div style={{ width: isMobile ? "12px" : "8px" }} />
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1 }}>
                          <button style={styles.detailsBtn} onClick={(e) => { e.stopPropagation(); handleDetails(program); }}>Details</button>
                          <a href={`https://wa.me/${program.whatsapp_no}`} target="_blank" rel="noopener noreferrer" style={{ marginTop: "8px" }} onClick={(e) => e.stopPropagation()}>
                            <FaWhatsapp color="#25D366" size={isMobile ? 30 : 28} />
                          </a>
                        </div>
                      </div>
                    </div>
                    ))}
                </div>

                {/* View More Button */}
                {programs.length > 10 && !showAllPrograms && (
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