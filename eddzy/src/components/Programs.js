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

  // Track viewport for responsive behavior
  useEffect(() => {
    const compute = () => setIsMobile(window.innerWidth <= 400);
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);

  // Get student referral ID from localStorage
  useEffect(() => {
    const referralId = localStorage.getItem('referral_id');
    // Only set referralId if it exists and is not empty
    if (referralId && referralId.trim() !== '') {
      setStudentReferralId(referralId);
    }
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
    }
  }, [filtersChanged]);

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

  const styles = {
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
  };

  // Mobile responsive styles
  if (isMobile) {
    styles.filterBar.gridTemplateColumns = "1fr";
    styles.filterBar.gap = "12px";
    styles.filterBar.alignItems = "stretch";
    styles.filterBar.padding = "12px";
    styles.input.width = "100%";
    styles.input.padding = "12px";
    styles.input.fontSize = "16px";
    styles.searchBtn.gridColumn = "1 / -1";
    styles.searchBtn.padding = "14px";
    styles.searchBtn.fontSize = "16px";
    styles.programCardsContainer.gridTemplateColumns = "repeat(2, 1fr)";
    styles.programCardsContainer.gap = "12px";
    styles.courseCard.maxWidth = "unset";
    styles.courseCard.width = "100%";
    styles.courseCard.margin = 0;
    styles.courseCard.padding = "10px";
  }

  return (
    <section style={styles.programsSection}>
      <h2 style={styles.programsTitle}>OUR PROGRAMS</h2>
      
      {error && (
        <div style={{ color: "red", textAlign: "center", marginBottom: 16 }}>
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
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: 16 }}>Loading programs...</div>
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
          
          <div style={styles.programCardsContainer}>
            {programs.map((program, index) => (
              <div key={index} style={styles.courseCard}>
                <div style={styles.courseImage}>
                  <img
                    src={program.course_image}
                    alt={program.course_name}
                    style={{ width: "100%", height: "160px", objectFit: "contain", borderRadius: "8px" }}
                  />
                  <div style={styles.logoContainer}>
                    <img
                      src={program.university_logo}
                      alt={`${program.university_name} Logo`}
                      style={{
                        width: "62px",
                        height: "62px",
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
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <button style={styles.applyBtn} onClick={() => handleApply(program)}>Apply</button>
                    <a href={`tel:${program.contact_no}`} style={{ marginTop: "6px" }}>
                      <FaPhone color="#000" size={22} style={{ transform: "scaleX(-1)" }} />
                    </a>
                  </div>
                  <div style={{ width: 8 }} />
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <button style={styles.detailsBtn} onClick={() => handleDetails(program)}>Details</button>
                    <a href={`https://wa.me/${program.whatsapp_no}`} target="_blank" rel="noopener noreferrer" style={{ marginTop: "6px" }}>
                      <FaWhatsapp color="#25D366" size={28} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}