import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaGraduationCap } from "react-icons/fa";
import Footer from "../components/Footer";
import styles from "./GLA_Info.module.css";
import { BASE_URL } from '../config';

const API_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}/api`;
const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || `${BASE_URL}`;
const getImageUrl = (u) => (!u ? "" : u.startsWith("http") ? u : `${API_ORIGIN}${u}`);

export default function GLA_Info() {
  const navigate = useNavigate();
  const statsRef = useRef(null);

  // API states
  const [programs, setPrograms] = useState([]);
  const [programsLoading, setProgramsLoading] = useState(true);
  const [programsError, setProgramsError] = useState("");
  const [visiblePrograms, setVisiblePrograms] = useState(8);
  const [showAllPrograms, setShowAllPrograms] = useState(false);

  // Fetch GLA programs
  useEffect(() => {
    const fetchGLAPrograms = async () => {
      setProgramsLoading(true);
      setProgramsError("");
      try {
        const universityName = 'GLA University';
        console.log('Fetching GLA programs from:', `${API_BASE}/programs/university/${encodeURIComponent(universityName)}`);
        
        const response = await fetch(`${API_BASE}/programs/university/${encodeURIComponent(universityName)}`);
        
        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('GLA programs received:', data.length);
        
        // Filter out "On Hold" programs and ensure we have active programs
        const activePrograms = data.filter(program => program.status === "Active");
        console.log('Active GLA programs:', activePrograms.length);
        
        setPrograms(activePrograms);
        
      } catch (err) {
        console.error('Error fetching GLA programs:', err);
        setProgramsError(err.message || 'Failed to load programs. Please try again.');
        
        // Fallback to dummy data if API fails (for testing)
        if (process.env.NODE_ENV === 'development') {
          console.log('Using fallback dummy data for GLA programs');
          // setPrograms(getDummyGLAPrograms());
          setProgramsError('');
        }
      } finally {
        setProgramsLoading(false);
      }
    };
    
    fetchGLAPrograms();
  }, []);

  // Format price for display
  const formatPrice = (amount, currency, period) => {
    if (!amount) return 'Price on request';
    const formatted = Number(amount).toLocaleString();
    const currencySymbol = currency === "INR" ? '₹' : currency || '₹';
    const periodText = period ? `/${period}` : '';
    return `${currencySymbol} ${formatted}${periodText}`;
  };

  // Handle program click
  const handleProgramClick = (program) => {
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate('/programs?university_name=GLA University');
    } else {
      navigate("/student-login");
    }
  };

  // Handle apply click - Updated to use GLA University
  const handleApplyClick = (program, e) => {
    e.stopPropagation();
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate('/programs?university_name=GLA University');
    } else {
      navigate("/student-login");
    }
  };

  const handleExplorePrograms = () => {
    navigate('/programs?university_name=GLA University');
  };

  return (
    <div className={styles.glaPage}>

      {/* ===== HERO SECTION ===== */}
      <section
        className={styles.glaHero}
        style={{
          backgroundImage: "url('/cover-image-gla.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className={styles.glaHeroOverlay}></div>
        <div className={styles.glaHeroContent}>
          <h1 className={styles.glaHeroTitle}>GLA University, Mathura</h1>
          <p className={styles.glaHeroSubtitle}>
            Inspiring Learning, Research, and Innovation
          </p>
        </div>
      </section>

      {/* ===== ABOUT SECTION ===== */}
      <section className={`${styles.glaSection} ${styles.glaAbout}`}>
        <div className={styles.glaContainer}>
          <div className={styles.glaAboutContent}>
            <div className={styles.glaAboutText}>
              <h2 className={styles.glaSectionTitle}>About GLA University</h2>
              <p>
                Established in 2010, GLA University is a leading institution in
                North India, known for academic excellence, innovation, and
                research-driven education. The University's vibrant campus
                promotes holistic learning and growth through a blend of theory,
                practice, and values.
              </p>
              <div className={styles.glaVisionMission}>
                <div className={styles.glaVision}>
                  <h3>Vision</h3>
                  <p>
                    To be a globally recognized institution fostering knowledge,
                    creativity, and leadership in every field.
                  </p>
                </div>
                <div className={styles.glaMission}>
                  <h3>Mission</h3>
                  <p>
                    To empower learners through world-class education, innovation,
                    and strong ethical values.
                  </p>
                </div>
              </div>
            </div>
            <div className={styles.glaAboutImage}>
              <div className={styles.glaAboutImageContainer}>
                <img src="/about-gla.webp" alt="GLA Campus" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== ACADEMIC PROGRAMS ===== */}
      <section className={`${styles.glaSection} ${styles.glaPrograms}`}>
        <div className={styles.glaProgramsContainer}>
          <h2 className={styles.glaSectionTitle}>Academic Programs</h2>
          <p className={styles.glaSectionSubtitle}>
            Explore diverse, industry-ready academic programs that empower your future.
          </p>

          {programsLoading ? (
            <div className={styles.glaLoading}>
              <div className={styles.glaSpinner}></div>
              <p>Loading GLA University programs...</p>
            </div>
          ) : programsError ? (
            <div className={styles.glaError}>
              <p>{programsError}</p>
              <button 
                className={styles.glaRetryBtn}
                onClick={() => window.location.reload()}
              >
                Retry
              </button>
            </div>
          ) : programs.length === 0 ? (
            <div className={styles.glaNoPrograms}>
              <p>No programs currently available for GLA University.</p>
              <button 
                className={styles.glaBrowseBtn}
                onClick={() => navigate('/programs')}
              >
                Browse All Programs
              </button>
            </div>
          ) : (
            <div className={styles.glaProgramsGrid}>
              {programs.slice(0, visiblePrograms).map((program, i) => (
                <div className={styles.glaCard} key={i}>
                  <div className={styles.glaProgramImage}>
                    {/* Course Image as Background */}
                    <div 
                      className={styles.glaCourseImageBg}
                      style={{
                        backgroundImage: `url(${
                          program.course_image
                            ? program.course_image.startsWith("data:image")
                              ? program.course_image
                              : getImageUrl(program.course_image)
                            : "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=400&q=60"
                        })`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }}
                    ></div>
                    
                    {/* University Logo Display */}
                    <div className={styles.glaLogoContainer}>
                      {program.university_logo ? (
                        <img
                          className={styles.glaLogoImage}
                          src={
                            program.university_logo.startsWith("data:image")
                              ? program.university_logo
                              : getImageUrl(program.university_logo)
                          }
                          alt="University Logo"
                        />
                      ) : (
                        <div className={styles.glaLogo}>GLA</div>
                      )}
                    </div>
                  </div>
                  
                  <div className={styles.glaCourseTitleContainer}>
                    <h4>{program.course_name || program.course}</h4>
                  </div>
                  
                  <div className={styles.glaDegreeContainer}>
                    <p className={styles.glaDegree}>{program.course}</p>
                  </div>
                  
                  <div className={styles.glaCourseMetaContainer}>
                    <div className={styles.glaCourseMeta}>
                      <div className={styles.glaCourseMetaLeft}>
                        <span>📄 {program.duration_value} {program.duration_unit}</span>
                        <span>👤 {program.schedule_type}</span>
                      </div>
                      <div className={styles.glaCourseMetaRight}>
                        <span>💻 {program.mode_of_program}</span>
                        <span>{formatPrice(program.price_amount, program.currency, program.price_period)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className={styles.glaCardButtons}>
                    <button
                      className={styles.glaApplyBtn}
                      onClick={(e) => handleApplyClick(program, e)}
                    >
                      Apply
                    </button>
                    <button
                      className={styles.glaDetailsBtn}
                      onClick={() => handleProgramClick(program)}
                    >
                      Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {programs.length > 8 && (
            <div className={styles.glaLoadMoreContainer}>
              <button
                className={styles.glaLoadMoreBtn}
                onClick={() => {
                  if (showAllPrograms) {
                    setVisiblePrograms(8);
                    setShowAllPrograms(false);
                  } else {
                    setVisiblePrograms(prev => {
                      const nextBatch = prev + 8;
                      if (nextBatch >= programs.length) {
                        setShowAllPrograms(true);
                        return programs.length;
                      }
                      return nextBatch;
                    });
                  }
                }}
              >
                {showAllPrograms ? 'Show Less' : visiblePrograms >= programs.length ? 'Show Less' : 'Load More Programs'}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ===== RESEARCH & INNOVATION ===== */}
      <section className={`${styles.glaSection} ${styles.glaResearch}`}>
        <div className={styles.glaContainer}>
          <h2 className={styles.glaSectionTitle}>Research & Innovation</h2>
          <div className={styles.glaResearchContent}>
            <div className={styles.glaResearchIntro}>
              <p>At GLA University, we foster a culture of innovation and research excellence across disciplines. Our state-of-the-art facilities and dedicated research centers empower faculty and students to push boundaries and create impactful solutions.</p>
            </div>
            <div className={styles.glaResearchGrid}>
              <div className={styles.glaResearchCard}>
                <div className={styles.glaResearchIcon}>🔬</div>
                <h3>Research Labs</h3>
                <div className={styles.glaResearchDescription}>
                  <p>State-of-the-art laboratories enabling world-class innovation and discovery.</p>
                </div>
              </div>
              <div className={styles.glaResearchCard}>
                <div className={styles.glaResearchIcon}>🤝</div>
                <h3>Collaborations</h3>
                <div className={styles.glaResearchDescription}>
                  <p>Partnered with global institutions for academic exchange and joint research.</p>
                </div>
              </div>
              <div className={styles.glaResearchCard}>
                <div className={styles.glaResearchIcon}>🏆</div>
                <h3>Achievements</h3>
                <div className={styles.glaResearchDescription}>
                  <p>Numerous patents, awards, and funded projects promoting research culture.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== STUDENT SUCCESS STORIES ===== */}
      <section className={`${styles.glaSection} ${styles.glaSuccessStories}`}>
        <div className={styles.glaContainer}>
          <h2 className={styles.glaSectionTitle}>Student Success Stories</h2>
          <div className={styles.glaStoriesContainer}>
            <div className={styles.glaStoriesIntro}>
              <p>Our alumni are making significant contributions across industries and sectors. Here are some of their inspiring journeys.</p>
            </div>
            <div className={styles.glaStoriesGrid}>
              <div className={styles.glaStoryCard}>
                <div className={styles.glaStoryImage}>👨‍💼</div>
                <h4>Rahul Sharma</h4>
                <p className={styles.glaStoryTitle}>Software Engineer at Google</p>
                <p className={styles.glaStoryDesc}>"GLA University provided me with the perfect foundation in Computer Science and the confidence to pursue my dreams in Silicon Valley."</p>
                <div className={styles.glaStoryCompany}>Google</div>
              </div>
              <div className={styles.glaStoryCard}>
                <div className={styles.glaStoryImage}>👩‍💼</div>
                <h4>Priya Patel</h4>
                <p className={styles.glaStoryTitle}>Product Manager at Amazon</p>
                <p className={styles.glaStoryDesc}>"The management program at GLA taught me not just business skills, but how to lead teams and innovate for real-world challenges."</p>
                <div className={styles.glaStoryCompany}>Amazon</div>
              </div>
              <div className={styles.glaStoryCard}>
                <div className={styles.glaStoryImage}>👨‍🔬</div>
                <h4>Dr. Amit Kumar</h4>
                <p className={styles.glaStoryTitle}>Research Scientist at ISRO</p>
                <p className={styles.glaStoryDesc}>"GLA's research culture and faculty support helped me publish 15+ papers and secure a position at India's premier space agency."</p>
                <div className={styles.glaStoryCompany}>ISRO</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FACULTY HIGHLIGHTS ===== */}
      <section className={`${styles.glaSection} ${styles.glaFaculty}`}>
        <div className={styles.glaContainer}>
          <h2 className={styles.glaSectionTitle}>Faculty Excellence</h2>
          <div className={styles.glaFacultyContent}>
            <div className={styles.glaFacultyIntro}>
              <p>Our distinguished faculty members are experts in their fields, committed to providing exceptional education and mentorship to our students.</p>
            </div>
            <div className={styles.glaFacultyGrid}>
              <div className={styles.glaFacultyCard}>
                <div className={styles.glaFacultyImage}>👨‍💼</div>
                <h4>Dr. Prateek Sharma</h4>
                <p className={styles.glaFacultyTitle}>Dean, School of Engineering</p>
                <p className={styles.glaFacultyDesc}>Ph.D. from IIT Delhi, 15+ years in research and industry experience</p>
                <div className={styles.glaFacultySpecialty}>Computer Science</div>
              </div>
              <div className={styles.glaFacultyCard}>
                <div className={styles.glaFacultyImage}>👩‍💼</div>
                <h4>Prof. Anjali Gupta</h4>
                <p className={styles.glaFacultyTitle}>Director, School of Management</p>
                <p className={styles.glaFacultyDesc}>MBA from XLRI Jamshedpur, Expert in Strategic Management</p>
                <div className={styles.glaFacultySpecialty}>Business Administration</div>
              </div>
              <div className={styles.glaFacultyCard}>
                <div className={styles.glaFacultyImage}>👨‍🔬</div>
                <h4>Dr. Rajesh Kumar</h4>
                <p className={styles.glaFacultyTitle}>Head, Applied Sciences</p>
                <p className={styles.glaFacultyDesc}>Ph.D. from BHU, 50+ research publications in international journals</p>
                <div className={styles.glaFacultySpecialty}>Applied Sciences</div>
              </div>
              <div className={styles.glaFacultyCard}>
                <div className={styles.glaFacultyImage}>👩‍🎓</div>
                <h4>Dr. Priya Agarwal</h4>
                <p className={styles.glaFacultyTitle}>Dean, School of Pharmacy</p>
                <p className={styles.glaFacultyDesc}>Pharm.D from Manipal University, Clinical research expert</p>
                <div className={styles.glaFacultySpecialty}>Pharmaceutical Sciences</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== RANKINGS & ACCREDITATIONS ===== */}
      <section className={`${styles.glaSection} ${styles.glaRankings}`}>
        <div className={styles.glaContainer}>
          <h2 className={styles.glaSectionTitle}>Rankings & Accreditations</h2>
          <div className={styles.glaRankingsContent}>
            <div className={styles.glaRankingsIntro}>
              <p>GLA University has been consistently recognized for its academic excellence, infrastructure, and placement records.</p>
            </div>
            <div className={styles.glaRankingsGrid}>
              <div className={styles.glaRankingCard}>
                <div className={styles.glaRankingBadge}>#1</div>
                <h4>Private Engineering College</h4>
                <p>Uttar Pradesh - Times of India Engineering Colleges 2023</p>
              </div>
              <div className={styles.glaRankingCard}>
                <div className={styles.glaRankingBadge}>A++</div>
                <h4>NAAC Accreditation</h4>
                <p>National Assessment and Accreditation Council</p>
              </div>
              <div className={styles.glaRankingCard}>
                <div className={styles.glaRankingBadge}>A</div>
                <h4>NBA Accreditation</h4>
                <p>National Board of Accreditation for Engineering Programs</p>
              </div>
              <div className={styles.glaRankingCard}>
                <div className={styles.glaRankingBadge}>🏆</div>
                <h4>Best University Award</h4>
                <p>Education Excellence Awards 2023</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== STUDENT LIFE ===== */}
      <section className={`${styles.glaSection} ${styles.glaStudentLife}`}>
        <div className={styles.glaContainer}>
          <h2 className={styles.glaSectionTitle}>Student Life & Activities</h2>
          <div className={styles.glaStudentLifeContent}>
            <div className={styles.glaStudentLifeIntro}>
              <p>Life at GLA University is vibrant and diverse, offering numerous opportunities for personal growth, skill development, and memorable experiences.</p>
            </div>
            <div className={styles.glaActivitiesGrid}>
              <div className={styles.glaActivityCard}>
                <div className={styles.glaActivityIcon}>🎭</div>
                <h4>Cultural Events</h4>
                <div className={styles.glaActivityDescription}>
                  <p>Annual cultural fest, music concerts, drama performances, and art exhibitions</p>
                </div>
              </div>
              <div className={styles.glaActivityCard}>
                <div className={styles.glaActivityIcon}>⚽</div>
                <h4>Sports Activities</h4>
                <div className={styles.glaActivityDescription}>
                  <p>Cricket, football, basketball, athletics, and indoor games with professional coaching</p>
                </div>
              </div>
              <div className={styles.glaActivityCard}>
                <div className={styles.glaActivityIcon}>🤖</div>
                <h4>Technical Clubs</h4>
                <div className={styles.glaActivityDescription}>
                  <p>Robotics club, coding competitions, hackathons, and innovation challenges</p>
                </div>
              </div>
              <div className={styles.glaActivityCard}>
                <div className={styles.glaActivityIcon}>🎤</div>
                <h4>Leadership Programs</h4>
                <div className={styles.glaActivityDescription}>
                  <p>Student council, club leadership, debate competitions, and public speaking</p>
                </div>
              </div>
              <div className={styles.glaActivityCard}>
                <div className={styles.glaActivityIcon}>🌱</div>
                <h4>Social Service</h4>
                <div className={styles.glaActivityDescription}>
                  <p>NCC, NSS activities, community service, and environmental awareness programs</p>
                </div>
              </div>
              <div className={styles.glaActivityCard}>
                <div className={styles.glaActivityIcon}>💼</div>
                <h4>Industry Exposure</h4>
                <div className={styles.glaActivityDescription}>
                  <p>Guest lectures, industrial visits, internships, and corporate mentorship programs</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CAMPUS LIFE ===== */}
      <section className={`${styles.glaSection} ${styles.glaCampus}`}>
        <div className={styles.glaContainer}>
          <h2 className={styles.glaSectionTitle}>Campus Life & Facilities</h2>
          <div className={styles.glaCampusContent}>
            <div className={styles.glaCampusIntro}>
              <p>Our campus provides a perfect blend of modern infrastructure and natural surroundings, creating an ideal environment for learning and growth.</p>
            </div>
            <div className={styles.glaCampusGrid}>
              <div className={styles.glaCampusCard} style={{backgroundImage: "url('/hostel-gla.jpg')"}}>
                <div className={styles.glaCampusOverlay}>
                  <div className={styles.glaCampusIcon}>🏠</div>
                  <h4>Hostels</h4>
                  <p>Comfortable, secure, Wi-Fi-enabled accommodation for all students.</p>
                </div>
              </div>
              <div className={styles.glaCampusCard} style={{backgroundImage: "url('/gla-library.jpg')"}}>
                <div className={styles.glaCampusOverlay}>
                  <div className={styles.glaCampusIcon}>📚</div>
                  <h4>Library</h4>
                  <p>One of the region's largest libraries with 2,00,000+ resources and e-access.</p>
                </div>
              </div>
              <div className={styles.glaCampusCard} style={{backgroundImage: "url('/sport-gla.webp')"}}>
                <div className={styles.glaCampusOverlay}>
                  <div className={styles.glaCampusIcon}>⚽</div>
                  <h4>Sports & Fitness</h4>
                  <p>Modern facilities for outdoor and indoor sports with professional trainers.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CONTACT ===== */}
      <section className={`${styles.glaSection} ${styles.glaContact}`}>
        <div className={styles.glaContainer}>
          <h2 className={styles.glaSectionTitle}>Contact & Admissions</h2>
          <div className={styles.glaContactContent}>
            <div className={styles.glaContactIntro}>
              <p>Get in touch with our admissions team to learn more about programs, application process, and campus visits.</p>
            </div>
            <div className={styles.glaContactGrid}>
              <div className={styles.glaContactCard}>
                <h4>Campus Address</h4>
                <p>
                  17km Stone, NH-19, Mathura-Delhi Road <br />
                  P.O. Chaumuhan, Mathura-281406 (U.P.), India
                </p>
              </div>
              <div className={styles.glaContactCard}>
                <h4>Admission Helpline</h4>
                <p>+91-90270 68068</p>
                <p>admission@gla.ac.in</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}