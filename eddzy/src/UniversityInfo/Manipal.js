// Manipal.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from '../components/Footer';
import { BASE_URL } from '../config';
import styles from './Manipal.module.css';

const API_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}/api`;
const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || `${BASE_URL}`;
const getImageUrl = (u) => (!u ? "" : u.startsWith("http") ? u : `${API_ORIGIN}${u}`);

const Manipal = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [programs, setPrograms] = useState([]);
  const [programsLoading, setProgramsLoading] = useState(true);
  const [programsError, setProgramsError] = useState("");
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [visibleProgramsCount, setVisibleProgramsCount] = useState(8);
  const navigate = useNavigate();
  const manipal = items && items.find(i => i.title && i.title.toLowerCase().includes('manipal'));

  // Enhanced scroll optimization effect
  useEffect(() => {
    let ticking = false;
    let scrollTimeout;
    
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          // Add any scroll-related animations or calculations here
          ticking = false;
        });
        ticking = true;
      }
      
      // Clear the timeout on each scroll event
      clearTimeout(scrollTimeout);
      
      // Set a new timeout to run after scrolling stops
      scrollTimeout = setTimeout(() => {
        // Perform any actions needed after scrolling stops
      }, 150);
    };
    
    // Use passive event listener for better performance
    const container = document.querySelector(`.${styles.manipalContainer}`);
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true });
    }
    
    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
      clearTimeout(scrollTimeout);
    };
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_BASE}/institutes`);
        if (!res.ok) throw new Error("Failed to load institutes");
        const data = await res.json();
        setItems(data);
      } catch (e) {
        setError(e.message || "Failed to load institutes");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    fetchManipalPrograms();
  }, []);

  const fetchManipalPrograms = async () => {
    setProgramsLoading(true);
    setProgramsError("");
    try {
      const universityName = 'Online Manipal';
      console.log('Fetching Manipal programs from:', `${API_BASE}/programs/university/${encodeURIComponent(universityName)}`);
      
      const response = await fetch(`${API_BASE}/programs/university/${encodeURIComponent(universityName)}`);
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Manipal programs received:', data.length);
      
      const activePrograms = data.filter(program => program.status === "Active");
      console.log('Active Manipal programs:', activePrograms.length);
      
      setPrograms(activePrograms);
      
    } catch (err) {
      console.error('Error fetching Manipal programs:', err);
      setProgramsError(err.message || 'Failed to load programs. Please try again.');
    } finally {
      setProgramsLoading(false);
    }
  };

  const formatPrice = (amount, currency, period) => {
    if (!amount) return 'Price on request';
    const formatted = Number(amount).toLocaleString();
    const currencySymbol = currency === "INR" ? '₹' : currency || '₹';
    const periodText = period ? `/${period}` : '';
    return `${currencySymbol} ${formatted}${periodText}`;
  };

  // Handle program details click
  const handleProgramClick = (program) => {
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate(`/programs?university_name=${encodeURIComponent(program.university_name || 'Online Manipal')}`);
    } else {
      navigate("/student-login");
    }
  };

  // Handle apply click
  const handleApplyClick = (program, e) => {
    e.stopPropagation(); // Prevent card click
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate(`/programs?university_name=${encodeURIComponent(program.university_name || 'Online Manipal')}`);
    } else {
      navigate("/student-login");
    }
  };

  const handleLoadMorePrograms = () => {
    setVisibleProgramsCount(prev => prev + 8);
  };

  return (
    <div className={styles.manipalContainer}>
      <div className={styles.manipalHero}>
        <div className={styles.heroImage}>
          <img
            loading="lazy"
            src="/cover-image-manipal.jpg"
            alt="Manipal University"
          />
        </div>
        <div className={styles.heroContent}>
          <h1>Manipal University</h1>
          <p className={styles.heroSubtitle}>Excellence in Education Since 1953</p>
        </div>
      </div>

      <div className={styles.manipalContent}>
        {loading ? (
          <div className={styles.loadingContainer}>Loading...</div>
        ) : error ? (
          <div className={styles.errorContainer}>{error}</div>
        ) : (
          <>
            <div className={styles.contentGrid}>
              <div className={styles.mainSection}>
                <div className={styles.featuredImage}>
                  <img 
                    loading="lazy"
                    src="/about-manipal.jpg" 
                    alt="Manipal University Campus" 
                  />
                  <div className={styles.imageBadge}>NAAC A++ Grade</div>
                </div>

                <section className={styles.aboutSection}>
                  <h2>About Manipal University</h2>
                  <div className={styles.aboutContent}>
                    {manipal && manipal.description ? 
                      <div dangerouslySetInnerHTML={{ __html: manipal.description }} /> : 
                      <p>Manipal University, formerly known as Manipal Academy of Higher Education (MAHE), is a private deemed university located in Manipal, Karnataka, India. Established in 1953, it has grown into one of India's leading educational institutions, renowned for its excellence in healthcare, engineering, management, and humanities education. The university operates multiple campuses across India and has a strong international presence with collaborations worldwide.</p>
                    }
                    <p>Manipal University is particularly famous for its Kasturba Medical College, which is one of the premier medical institutions in India. The university has consistently ranked among the top universities in India by NIRF and has been accredited with an A++ grade by NAAC. With over 30,000 students from more than 60 countries, Manipal offers a truly global learning environment.</p>
                  </div>
                </section>

                <section className={styles.programsSection}>
                  <h2>Academic Programs</h2>
                  
                  {programsLoading ? (
                    <div className={styles.loadingState}>
                      <div className={styles.spinner}></div>
                      <p>Loading Manipal University programs...</p>
                    </div>
                  ) : programsError ? (
                    <div className={styles.errorState}>
                      <p>{programsError}</p>
                      <button 
                        className={styles.retryButton}
                        onClick={fetchManipalPrograms}
                      >
                        Retry
                      </button>
                    </div>
                  ) : programs.length === 0 ? (
                    <div className={styles.emptyState}>
                      <p>No programs currently available for Manipal University.</p>
                      <button 
                        className={styles.browseButton}
                        onClick={() => navigate('/programs')}
                      >
                        Browse All Programs
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className={styles.programsGrid}>
                        {programs.slice(0, visibleProgramsCount).map((program, index) => (
                          <div 
                            key={program.id || index} 
                            className={styles.programCardItem}
                            onMouseEnter={() => setHoveredIndex(index)}
                            onMouseLeave={() => setHoveredIndex(null)}
                          >
                            <div className={styles.programCourseImage}>
                              {/* Course Image */}
                              <img
                                src={
                                  program.course_image
                                    ? program.course_image.startsWith("data:image")
                                      ? program.course_image
                                      : getImageUrl(program.course_image)
                                    : "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=400&q=60"
                                }
                                alt={program.course_name}
                                className={styles.courseImage}
                              />
                              
                              {/* University Logo Display */}
                              <div className={styles.programLogoContainer}>
                                {program.university_logo ? (
                                  <img
                                    className={styles.programLogoImage}
                                    src={
                                      program.university_logo.startsWith("data:image")
                                        ? program.university_logo
                                        : getImageUrl(program.university_logo)
                                    }
                                    alt="University Logo"
                                  />
                                ) : (
                                  <div className={styles.programLogo}>
                                    {program.university_name ? program.university_name.substring(0, 2).toUpperCase() : 'MU'}
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            <div className={styles.programCourseTitleContainer}>
                              <h4>{program.course_name || program.course}</h4>
                            </div>
                            
                            <div className={styles.programDegreeContainer}>
                              <p className={styles.programDegree}>{program.course}</p>
                            </div>
                            
                            <div className={styles.programCourseMetaContainer}>
                              <div className={styles.programCourseMeta}>
                                <span>📄 {program.duration_value} {program.duration_unit}</span>
                                <span>👤 {program.schedule_type}</span>
                                <span>💻 {program.mode_of_program}</span>
                                <span>{formatPrice(program.price_amount, program.currency, program.price_period)}</span>
                              </div>
                            </div>
                            
                            <div className={styles.programCardButtons}>
                              <button
                                className={styles.programApplyBtn}
                                onClick={(e) => handleApplyClick(program, e)}
                              >
                                Apply
                              </button>
                              
                              <button
                                className={styles.programDetailsBtn}
                                onClick={() => handleProgramClick(program)}
                              >
                                Details
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      {visibleProgramsCount < programs.length && (
                        <div style={{ textAlign: 'center', marginTop: '40px' }}>
                          <button 
                            className={styles.viewAllButton}
                            onClick={handleLoadMorePrograms}
                          >
                            View All Programs
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </section>

                <section className={styles.achievementsSection}>
                  <h2>Key Achievements</h2>
                  <div className={styles.achievementsTimeline}>
                    <div className={styles.timelineItem}>
                      <div className={styles.timelineYear}>1953</div>
                      <div className={styles.timelineContent}>
                        <h4>Foundation</h4>
                        <p>Established as Kasturba Medical College</p>
                      </div>
                    </div>
                    <div className={styles.timelineItem}>
                      <div className={styles.timelineYear}>1993</div>
                      <div className={styles.timelineContent}>
                        <h4>Deemed University Status</h4>
                        <p>Granted deemed university status by UGC</p>
                      </div>
                    </div>
                    <div className={styles.timelineItem}>
                      <div className={styles.timelineYear}>2014</div>
                      <div className={styles.timelineContent}>
                        <h4>NAAC A++ Grade</h4>
                        <p>Achieved highest NAAC accreditation grade</p>
                      </div>
                    </div>
                    <div className={styles.timelineItem}>
                      <div className={styles.timelineYear}>2023</div>
                      <div className={styles.timelineContent}>
                        <h4>Global Recognition</h4>
                        <p>Ranked among top 100 universities in Asia</p>
                      </div>
                    </div>
                  </div>
                </section>

                <section className={styles.statsSection}>
                  <h2>By The Numbers</h2>
                  <div className={styles.statsContainer}>
                    <div className={styles.statItem}>
                      <div className={styles.statNumber}>70+</div>
                      <div className={styles.statLabel}>Years of Excellence</div>
                    </div>
                    <div className={styles.statItem}>
                      <div className={styles.statNumber}>30K+</div>
                      <div className={styles.statLabel}>Students</div>
                    </div>
                    <div className={styles.statItem}>
                      <div className={styles.statNumber}>3K+</div>
                      <div className={styles.statLabel}>Faculty Members</div>
                    </div>
                    <div className={styles.statItem}>
                      <div className={styles.statNumber}>300+</div>
                      <div className={styles.statLabel}>Programs Offered</div>
                    </div>
                    <div className={styles.statItem}>
                      <div className={styles.statNumber}>60+</div>
                      <div className={styles.statLabel}>Countries Represented</div>
                    </div>
                    <div className={styles.statItem}>
                      <div className={styles.statNumber}>95%</div>
                      <div className={styles.statLabel}>Placement Rate</div>
                    </div>
                  </div>
                </section>

                <section className={styles.testimonialsSection}>
                  <h2>Student Voices</h2>
                  <div className={styles.testimonialsContainer}>
                    <div className={styles.testimonialCard}>
                      <div className={styles.testimonialQuote}>"Manipal University provided me with exceptional clinical exposure and research opportunities. The faculty's guidance was invaluable in shaping my medical career."</div>
                      <div className={styles.testimonialAuthor}>- Dr. Priya Sharma, MBBS Graduate</div>
                    </div>
                    <div className={styles.testimonialCard}>
                      <div className={styles.testimonialQuote}>"The multicultural environment and international collaborations at Manipal opened my eyes to global perspectives in engineering."</div>
                      <div className={styles.testimonialAuthor}>- Ahmed Hassan, Engineering Student</div>
                    </div>
                    <div className={styles.testimonialCard}>
                      <div className={styles.testimonialQuote}>"Manipal's emphasis on holistic development helped me excel both academically and personally. The campus life is truly enriching."</div>
                      <div className={styles.testimonialAuthor}>- Sarah Johnson, MBA Graduate</div>
                    </div>
                  </div>
                </section>

                <section className={styles.globalSection}>
                  <h2>Global Presence</h2>
                  <div className={styles.globalNetwork}>
                    <div className={styles.networkItem}>
                      <div className={styles.networkIcon}>🌍</div>
                      <h4>International Campuses</h4>
                      <p>Campuses in Dubai, Malaysia, and academic partnerships worldwide</p>
                    </div>
                    <div className={styles.networkItem}>
                      <div className={styles.networkIcon}>🤝</div>
                      <h4>Industry Collaborations</h4>
                      <p>Partnerships with leading companies and research institutions globally</p>
                    </div>
                    <div className={styles.networkItem}>
                      <div className={styles.networkIcon}>🎓</div>
                      <h4>Exchange Programs</h4>
                      <p>Student and faculty exchange programs with universities across continents</p>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Manipal;