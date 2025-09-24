import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaPhone, FaWhatsapp } from "react-icons/fa";
import { BASE_URL } from "../config";

export default function Programs() {
  const navigate = useNavigate();
  const location = useLocation();
  const [programs, setPrograms] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [courses, setCourses] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [selectedUniversity, setSelectedUniversity] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState("");
  const [loading, setLoading] = useState(true);
  const [filtersChanged, setFiltersChanged] = useState(false);
  const [error, setError] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [studentReferralId, setStudentReferralId] = useState(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [programsPerPage] = useState(5);

  // Track viewport for responsive behavior
  useEffect(() => {
    const compute = () => setIsMobile(window.innerWidth <= 768);
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);

  // Main effect to handle referral ID and token changes
  useEffect(() => {
    const updateReferralId = () => {
      const token = localStorage.getItem('token');
      const referralId = localStorage.getItem('referral_id');
      
      // Only use referral ID if user is logged in
      if (token && referralId && referralId.trim() !== '') {
        setStudentReferralId(referralId);
      } else {
        setStudentReferralId(null);
      }
      setFiltersChanged(true);
    };

    // Initial check
    updateReferralId();

    // Listen to storage changes (from other tabs)
    const handleStorageChange = (e) => {
      if (e.key === 'token' || e.key === 'referral_id') {
        updateReferralId();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Sync filters from URL query on initial load
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const universityParam = params.get('university') || '';
    const courseParam = params.get('course') || '';
    const specParam = params.get('specialization') || '';
    
    setSelectedUniversity(universityParam);
    setSelectedCourse(courseParam);
    setSelectedSpecialization(specParam);
    setFiltersChanged(true);
  }, [location.search]);

  // Fetch initial filter options
  useEffect(() => {
    fetchFilterOptions();
  }, []);

  // Fetch programs and dependent filter options when filters change
  useEffect(() => {
    if (filtersChanged) {
      fetchPrograms();
      fetchDependentFilterOptions();
      setFiltersChanged(false);
      setCurrentPage(1); // Reset to first page when filters change
    }
  }, [filtersChanged, studentReferralId]);

  const fetchPrograms = async () => {
    setLoading(true);
    setError("");
    try {
      const queryParams = new URLSearchParams({
        university_name: selectedUniversity,
        course: selectedCourse,
        specialization: selectedSpecialization,
      });
      
      // Only append referral_id if it exists
      if (studentReferralId) {
        queryParams.append('referral_id', studentReferralId);
      }
      
      const url = `${BASE_URL}/api/programs?${queryParams}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      const data = await response.json();
      setPrograms(data);
    } catch (error) {
      setError('Failed to load programs. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const fetchFilterOptions = async () => {
    setError("");
    try {
      const queryParams = new URLSearchParams();
      // Only append referral_id if it exists
      if (studentReferralId) {
        queryParams.append('referral_id', studentReferralId);
      }
      
      const [uniRes, courseRes, specRes] = await Promise.all([
        fetch(`${BASE_URL}/api/programs/university-names?${queryParams}`),
        fetch(`${BASE_URL}/api/programs/courses?${queryParams}`),
        fetch(`${BASE_URL}/api/programs/specializations?${queryParams}`),
      ]);
      
      const [uniData, courseData, specData] = await Promise.all([
        uniRes.json(),
        courseRes.json(),
        specRes.json(),
      ]);
      
      setUniversities(uniData);
      setCourses(courseData);
      setSpecializations(specData);
    } catch (error) {
      setError('Failed to load filter options. Please try again later.');
    }
  };

  const fetchDependentFilterOptions = async () => {
    setError("");
    try {
      const queryParams = new URLSearchParams();
      // Only append referral_id if it exists
      if (studentReferralId) {
        queryParams.append('referral_id', studentReferralId);
      }
      
      // Fetch universities based on selected course and specialization
      const uniQueryParams = new URLSearchParams(queryParams);
      uniQueryParams.append('course', selectedCourse);
      uniQueryParams.append('specialization', selectedSpecialization);
      
      // Fetch courses based on selected university and specialization
      const courseQueryParams = new URLSearchParams(queryParams);
      courseQueryParams.append('university', selectedUniversity);
      courseQueryParams.append('specialization', selectedSpecialization);
      
      // Fetch specializations based on selected university and course
      const specQueryParams = new URLSearchParams(queryParams);
      specQueryParams.append('university', selectedUniversity);
      specQueryParams.append('course', selectedCourse);
      
      const [uniRes, courseRes, specRes] = await Promise.all([
        fetch(`${BASE_URL}/api/programs/university-names?${uniQueryParams}`),
        fetch(`${BASE_URL}/api/programs/courses?${courseQueryParams}`),
        fetch(`${BASE_URL}/api/programs/specializations?${specQueryParams}`),
      ]);
      
      const [uniData, courseData, specData] = await Promise.all([
        uniRes.json(),
        courseRes.json(),
        specRes.json(),
      ]);
      
      setUniversities(uniData);
      setCourses(courseData);
      setSpecializations(specData);
    } catch (error) {
      setError('Failed to load filter options. Please try again later.');
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    
    if (name === "university_name") {
      setSelectedUniversity(value);
    } else if (name === "course") {
      setSelectedCourse(value);
    } else if (name === "specialization") {
      setSelectedSpecialization(value);
    }
    
    setFiltersChanged(true);
  };

  const handleApply = (program) => {
    navigate("/enroll", { state: { program } });
  };

  const handleDetails = (program) => {
    if (localStorage.getItem('token')) {
      navigate("/program-details", { state: { program } });
    } else {
      navigate("/student-login");
    }
  };

  // Pagination logic
  const indexOfLastProgram = currentPage * programsPerPage;
  const indexOfFirstProgram = indexOfLastProgram - programsPerPage;
  const currentPrograms = programs.slice(indexOfFirstProgram, indexOfLastProgram);
  const totalPages = Math.ceil(programs.length / programsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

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
    input: {
      width: "100%",
      padding: "14px 12px",
      borderRadius: "8px",
      border: "1px solid #e1e1e1",
      outline: "none",
      fontSize: "16px",
      background: "#fff",
      WebkitAppearance: "none",
      minHeight: "48px",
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
    },
    courseImage: {
      position: "relative",
      borderRadius: "8px",
      overflow: "visible",
      marginBottom: "60px",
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
    universityName: {
      textAlign: "center",
      fontWeight: "bold",
      margin: "40px 0 12px 0",
      letterSpacing: "0.5px",
      fontSize: "14px",
      textTransform: "uppercase",
      color: "#0074d9",
    },
    courseTitle: {
      color: "#002147",
      fontSize: "18px",
      margin: "12px 0 8px 0",
      fontWeight: 600,
      lineHeight: "1.3",
    },
    degree: {
      fontSize: "14px",
      color: "#444",
      marginBottom: "12px",
      fontWeight: 500,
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
      fontWeight: 600,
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
      fontWeight: 600,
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
    // Pagination styles
    paginationContainer: {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      marginTop: "24px",
      padding: "0 8px",
      flexWrap: "wrap",
      gap: "8px",
    },
    paginationButton: {
      background: "#18a57f",
      color: "white",
      border: "none",
      borderRadius: "6px",
      padding: "10px 16px",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: 600,
      minWidth: "44px",
      minHeight: "44px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    paginationDisabled: {
      background: "#ccc",
      cursor: "not-allowed",
      opacity: 0.6,
    },
    pageNumber: {
      background: "#f0f0f0",
      color: "#333",
      border: "1px solid #ddd",
      borderRadius: "6px",
      padding: "10px 16px",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: 600,
      minWidth: "44px",
      minHeight: "44px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    activePage: {
      background: "#18a57f",
      color: "white",
      border: "1px solid #18a57f",
    },
    paginationInfo: {
      textAlign: "center",
      fontSize: "14px",
      color: "#666",
      marginTop: "8px",
      width: "100%",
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
    input: {
      width: "90%",
      padding: "10px 12px",
      borderRadius: "6px",
      border: "1px solid #e1e1e1",
      outline: "none",
      fontSize: "14px",
      background: "#fff",
      WebkitAppearance: "none",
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
      gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
      gap: "18px 12px",
      maxWidth: "1200px",
      margin: "0 auto",
      justifyContent: "start",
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
      maxWidth: "220px",
      width: "auto",
      margin: "0 auto",
    },
    courseImage: {
      position: "relative",
      borderRadius: "8px",
      overflow: "visible",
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
    universityName: {
      textAlign: "center",
      fontWeight: "bold",
      margin: "18px 0 8px 0",
      letterSpacing: "1px",
      fontSize: "13px",
      textTransform: "uppercase",
      color: "#0074d9",
    },
    courseTitle: {
      color: "#002147",
      fontSize: "16px",
      marginTop: "18px",
    },
    degree: {
      fontSize: "13px",
      color: "#444",
      marginBottom: "10px",
    },
    courseMeta: {
      fontSize: "12px",
      color: "#555",
      display: "flex",
      flexWrap: "wrap",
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
      fontWeight: 600,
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
      fontWeight: 600,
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
    // Desktop pagination
    paginationContainer: {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      marginTop: "24px",
      gap: "8px",
    },
    paginationButton: {
      background: "#18a57f",
      color: "white",
      border: "none",
      borderRadius: "6px",
      padding: "8px 12px",
      cursor: "pointer",
      fontSize: "12px",
      fontWeight: 600,
    },
    paginationDisabled: {
      background: "#ccc",
      cursor: "not-allowed",
      opacity: 0.6,
    },
    pageNumber: {
      background: "#f0f0f0",
      color: "#333",
      border: "1px solid #ddd",
      borderRadius: "6px",
      padding: "8px 12px",
      cursor: "pointer",
      fontSize: "12px",
      fontWeight: 600,
    },
    activePage: {
      background: "#18a57f",
      color: "white",
      border: "1px solid #18a57f",
    },
    paginationInfo: {
      textAlign: "center",
      fontSize: "12px",
      color: "#666",
      marginTop: "8px",
    },
  };

  const styles = isMobile ? mobileStyles : desktopStyles;

  // Generate page numbers for pagination
  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  // Show limited page numbers on mobile
  const getVisiblePageNumbers = () => {
    if (isMobile) {
      const maxVisiblePages = 3;
      let startPage = Math.max(1, currentPage - 1);
      let endPage = Math.min(totalPages, currentPage + 1);
      
      if (currentPage === 1) {
        endPage = Math.min(totalPages, maxVisiblePages);
      } else if (currentPage === totalPages) {
        startPage = Math.max(1, totalPages - maxVisiblePages + 1);
      }
      
      return pageNumbers.slice(startPage - 1, endPage);
    }
    return pageNumbers;
  };

  const visiblePageNumbers = getVisiblePageNumbers();

  return (
    <section style={styles.programsSection}>
      <h2 style={styles.programsTitle}>OUR PROGRAMS</h2>
      
      {error && (
        <div style={{ color: "red", textAlign: "center", marginBottom: 16, padding: "0 8px" }}>
          {error}
        </div>
      )}
      
      <div style={styles.filterBar}>
        <div style={styles.filterField}>
          <label style={styles.filterLabel}>University</label>
          <select
            name="university_name"
            value={selectedUniversity}
            onChange={handleFilterChange}
            style={styles.input}
          >
            <option value="">All Universities</option>
            {universities.map((uni, index) => (
              <option key={index} value={uni}>{uni}</option>
            ))}
          </select>
        </div>
        <div style={styles.filterField}>
          <label style={styles.filterLabel}>Course</label>
          <select
            name="course"
            value={selectedCourse}
            onChange={handleFilterChange}
            style={styles.input}
          >
            <option value="">All Courses</option>
            {courses.map((course, index) => (
              <option key={index} value={course}>{course}</option>
            ))}
          </select>
        </div>
        <div style={styles.filterField}>
          <label style={styles.filterLabel}>Specialization</label>
          <select
            name="specialization"
            value={selectedSpecialization}
            onChange={handleFilterChange}
            style={styles.input}
          >
            <option value="">All Specializations</option>
            {specializations.map((spec, index) => (
              <option key={index} value={spec}>{spec}</option>
            ))}
          </select>
        </div>
        <button style={styles.searchBtn} onClick={() => setFiltersChanged(true)}>Search</button>
      </div>
      
      {loading ? (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: 16, textAlign: 'center' }}>Loading programs...</div>
      ) : (
        <>
          {programs.length === 0 && (
            <div style={styles.noProgramsMessage}>
              <h3>No programs found</h3>
              <p>
                {studentReferralId 
                  ? "No programs are available for your referral ID. This might be because there are no programs associated with your partner."
                  : "No programs are currently available. Please check back later."
                }
              </p>
            </div>
          )}
          
          {programs.length > 0 && (
            <>
              <div style={styles.programCardsContainer}>
                {currentPrograms.map((program, index) => (
                  <div key={index} style={styles.courseCard}>
                    <div style={styles.courseImage}>
                      <img
                        src={program.course_image}
                        alt={program.course_name}
                        style={{ width: "100%", height: isMobile ? "180px" : "160px", objectFit: "contain", borderRadius: "8px" }}
                      />
                      <div style={styles.logoContainer}>
                        <img
                          src={program.university_logo}
                          alt={`${program.university_name} Logo`}
                          style={{
                            width: isMobile ? "72px" : "62px",
                            height: isMobile ? "72px" : "62px",
                            borderRadius: "50%",
                            objectFit: "contain",
                          }}
                        />
                      </div>
                    </div>
                    <div style={styles.universityName}>
                      {program.university_name}
                    </div>
                    <h4 style={styles.courseTitle}>{program.course_name}</h4>
                    <p style={styles.degree}>{program.course}</p>
                    <div style={styles.courseMeta}>
                      <span>📄 {program.duration_value} {program.duration_unit}</span>
                      <span>👤 {program.schedule_type}</span>
                      <span>💻 {program.mode_of_program}</span>
                      <span>₹ {program.price_amount}/{program.price_period}</span>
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

              {/* Pagination */}
              {programs.length > programsPerPage && (
                <div style={styles.paginationContainer}>
                  <button 
                    onClick={prevPage} 
                    disabled={currentPage === 1}
                    style={{
                      ...styles.paginationButton,
                      ...(currentPage === 1 && styles.paginationDisabled)
                    }}
                  >
                    Prev
                  </button>
                  
                  {visiblePageNumbers.map(number => (
                    <button
                      key={number}
                      onClick={() => paginate(number)}
                      style={{
                        ...styles.pageNumber,
                        ...(currentPage === number && styles.activePage)
                      }}
                    >
                      {number}
                    </button>
                  ))}
                  
                  <button 
                    onClick={nextPage} 
                    disabled={currentPage === totalPages}
                    style={{
                      ...styles.paginationButton,
                      ...(currentPage === totalPages && styles.paginationDisabled)
                    }}
                  >
                    Next
                  </button>
                  
                  <div style={styles.paginationInfo}>
                    Showing {indexOfFirstProgram + 1}-{Math.min(indexOfLastProgram, programs.length)} of {programs.length} programs
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}