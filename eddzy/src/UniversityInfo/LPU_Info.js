// LPU_Info.js - FULLY UPDATED VERSION
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import { BASE_URL } from '../config';
import styles from './LPU_Info.module.css';

export default function LPUInfo() {
  const navigate = useNavigate();
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentFeatureSlide, setCurrentFeatureSlide] = useState(0);
  const [visibleCount, setVisibleCount] = useState(8);

  const handleViewMore = () => {
    if (visibleCount >= programs.length) {
      setVisibleCount(8);
    } else {
      setVisibleCount(visibleCount + 8);
    }
  };

  // Updated functionality for program click
  const handleProgramClick = (program) => {
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate('/programs?university_name=Lovely Professional University');
    } else {
      navigate("/student-login");
    }
  };

  // Handle apply click
  const handleApplyClick = (program, e) => {
    e.stopPropagation(); // Prevent card click
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate('/programs?university_name=Lovely Professional University');
    } else {
      navigate("/student-login");
    }
  };

  // Handle details click
  const handleDetailsClick = (program, e) => {
    e.stopPropagation(); // Prevent card click
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate('/programs?university_name=Lovely Professional University');
    } else {
      navigate("/student-login");
    }
  };

  const isAuthenticated = () => {
    return !!localStorage.getItem('token') && localStorage.getItem('isLoggedIn') === 'true';
  };

  useEffect(() => {
    const fetchLPUPrograms = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${BASE_URL}/api/programs?university_name=Lovely Professional University&status=Active`);
        if (!response.ok) throw new Error('Failed to fetch');
        const data = await response.json();
        setPrograms(data);
      } catch (err) {
        setError('Failed to load programs. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    fetchLPUPrograms();
  }, []);

  return (
    <div className={styles.lpuContainer}>
      {/* === HERO SECTION === */}
      <section className={styles.lpuHeroSection} id="home">
        <div className={styles.lpuHeroOverlay}></div>
        <div className={styles.lpuSliderContainer}>
          <div className={styles.lpuSliderTrack}>
            <img src="/cover image 1.webp" alt="LPU Campus" className={styles.lpuSliderImage} />
            <img src="/cover image 2.webp" alt="LPU Campus" className={styles.lpuSliderImage} />
            <img src="/cover image 3.webp" alt="LPU Campus" className={styles.lpuSliderImage} />
            <img src="/cover image 4.webp" alt="LPU Campus" className={styles.lpuSliderImage} />
            <img src="/cover image 5.webp" alt="LPU Campus" className={styles.lpuSliderImage} />
          </div>
        </div>
      </section>

      {/* === PROGRAMS SECTION === */}
      <section className={styles.programsSection} id="programs">
        <p className={styles.programsTitle}>
          Explore Best Online Degree Programs In India
        </p>
        <p className={styles.programsSubtitle}>
          Choose from industry-aligned online UG & PG programs with flexible learning, live classes, and up to 50% scholarship via LPUNEST
        </p>

        {loading && <div className={styles.loadingState}>Loading programs...</div>}
        {error && <div className={styles.errorState}>{error}</div>}

        <div className={styles.programsGridContainer}>
          <div className={styles.programsGrid}>
            {programs.length > 0 ? (
              programs.slice(0, visibleCount).map((program, index) => {
                const originalIndex = programs.indexOf(program);
                return (
                <div 
                  key={program.id || index} 
                  className={styles.programCardHorizontal} 
                  data-index={index}
                  onClick={() => handleProgramClick(program)}
                >
                  <div className={styles.programImageSection}>
                    <div className={styles.programImageWrapper}>
                      {/* Course Image */}
                      <img
                        src={
                          program.course_image
                            ? program.course_image.startsWith("data:image")
                              ? program.course_image
                              : `${BASE_URL}/${program.course_image}`
                            : `/lpu-program ${originalIndex + 1}.jpg`
                        }
                        alt={program.course_name}
                        className={styles.programMainImage}
                        onError={(e) => { 
                          e.target.src = `/lpu-program ${originalIndex + 1}.jpg`;
                          e.target.onerror = null; 
                        }}
                      />
                      
                      {/* University Logo Display */}
                      <div className={styles.programLogoContainer}>
                        {program.university_logo ? (
                          <img
                            className={styles.programLogoImage}
                            src={
                              program.university_logo.startsWith("data:image")
                                ? program.university_logo
                                : `${BASE_URL}/${program.university_logo}`
                            }
                            alt="University Logo"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : (
                          <img 
                            src="/Lovely_Professional_University.jpg" 
                            alt="LPU" 
                            className={styles.programLogoImage}
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        )}
                        <div className={styles.logoFallback}>LPU</div>
                      </div>
                    </div>
                  </div>

                  <div className={styles.programContentSection}>
                    <div className={styles.universityBadge}>Lovely Professional University</div>
                    <h4 className={styles.programTitle}>{program.course_name || program.course}</h4>
                    <p className={styles.programDegree}>{program.course}</p>

                    <div className={styles.programMetaHorizontal}>
                      <div className={styles.metaItem}>
                        <span className={styles.metaLabel}>Duration:</span>
                        <span className={styles.metaValue}>{program.duration_value} {program.duration_unit}</span>
                      </div>
                      <div className={styles.metaItem}>
                        <span className={styles.metaLabel}>Mode:</span>
                        <span className={styles.metaValue}>{program.schedule_type}</span>
                      </div>
                      <div className={styles.metaItem}>
                        <span className={styles.metaLabel}>Type:</span>
                        <span className={styles.modeOfProgram}>{program.mode_of_program}</span>
                      </div>
                      <div className={`${styles.metaItem} ${styles.priceItem}`}>
                        <span className={styles.metaLabel}>Fee:</span>
                        <span className={styles.metaValue}>₹ {program.price_amount}/{program.price_period}</span>
                      </div>
                    </div>

                    <div className={styles.programActionsHorizontal}>
                      <button 
                        onClick={(e) => handleApplyClick(program, e)} 
                        className={styles.btnApply}
                      >
                        Apply Now
                      </button>
                      <button 
                        onClick={(e) => handleDetailsClick(program, e)} 
                        className={styles.btnDetails}
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
                );
              })
            ) : !loading && (
              <div className={styles.noPrograms}>No programs available at the moment.</div>
            )}
          </div>
        </div>

        {programs.length > 8 && (
          <div className={styles.viewMoreWrapper}>
            <button className={styles.viewMoreBtn} onClick={handleViewMore}>
              {visibleCount >= programs.length ? 'Show Less' : 'View More'}
            </button>
          </div>
        )}
      </section>

      {/* === CAREER TURNING POINT === */}
      <section className={styles.careerTurningPoint}>
        <div className={styles.ctpContainer}>
          <div className={styles.ctpVideos}>
            <iframe src="https://www.youtube.com/embed/cNLsu0l-_zs" title="Video 1" allowFullScreen></iframe>
            <iframe src="https://www.youtube.com/embed/7Y8sVNYvH6M" title="Video 2" allowFullScreen></iframe>
          </div>
          <div className={styles.ctpContent}>
            <h2>
              They didn't change their<br />
              <strong>routine - just their route.</strong> That<br />
              simple shift became their<br />
              <span className={styles.ctpHighlight}>Career Ka Turning Point!</span>
            </h2>
            <div className={styles.ctpStories}>
              <p>Many moments of doubt. One priceless advice from Nani.</p>
              <p>Don't run. Just lead - your league!</p>
              <ul className={styles.ctpPoints}>
                <li>Flexible learning designed for working professionals</li>
                <li>Industry-aligned curriculum with practical applications</li>
                <li>Personalized mentorship from seasoned professionals</li>
                <li>Networking opportunities with like-minded achievers</li>
                <li>Certification recognized by top companies globally</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* === BEST TEACHERS === */}
      <section className={styles.bestTeachers}>
        <div className={styles.teachersContainer}>
          <div className={styles.teachersContent}>
            <h2>India's Best Teachers</h2>
            <h3>Teaching the Latest Curriculum</h3>
            <ul>
              <li>Industry oriented Curriculum designed by experts</li>
              <li>Skilling classes led by dedicated inhouse professors</li>
              <li>Master Classes & Guest Lectures by Industry experts</li>
            </ul>
          </div>
          <img src="/lpu3.jpg" alt="Best Teachers" />
        </div>
      </section>

      {/* === MEET THE MASTERS === */}
      <section className={styles.meetMasters}>
        <h2>Meet The <span>Masters</span></h2>
        <div className={styles.mastersGrid}>
          {['Dr. Lovi Raj Gupta', 'Dr. Sanjay Modi', 'Dr. PP Singh', 'Dr. Rajesh Verma'].map((name, i) => (
            <div key={i} className={styles.masterCard}>
              <iframe src={`https://www.youtube.com/embed/${['j1O_SaYpSOU','yR4t2YVETKM','OHL3JcArZ2M','OyxV7R1G4jU'][i]}`} title={`Master Faculty Video ${i+1}`} allowFullScreen></iframe>
              <div className={styles.masterInfo}>
                <p>Engage with our</p>
                <p className={styles.masterType}>Master</p>
                <p className={styles.masterName}>{name}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* === DEGREE CERTIFICATE === */}
      <section className={styles.degreeCertificate}>
        <div className={styles.certificateWrapper}>
          <div className={styles.certificateContent}>
            <h2>Degree Certificate</h2>
            <p>Get your dream Online Degree from NAAC A++ University, upon successful completion of your Program.</p>
          </div>
          <div className={styles.certificateImageContainer}>
            <img src="/certificate.png" alt="Degree Certificate" className={styles.certificateImage} />
          </div>
        </div>
      </section>

      {/* === EFFICIENT WAY TO STUDY === */}
      <section className={styles.efficientStudy}>
        <div className={styles.studyContainer}>
          <div className={styles.studyHeader}>
            <h2>Log-in to the Most <span className={styles.studyHighlight}>Efficient Way to Study</span></h2>
            <div className={styles.studyNavButtons}>
              <button onClick={() => setCurrentFeatureSlide(p => Math.max(0, p - 1))}>←</button>
              <button onClick={() => setCurrentFeatureSlide(p => Math.min(6, p + 1))}>→</button>
            </div>
          </div>
          <div className={styles.studyCarouselContainer}>
            <div className={styles.studyCarouselTrack} style={{ transform: `translateX(-${currentFeatureSlide * 33.333}%)` }}>
              {[
                "Recorded content", "Self Assessment", "Draw Your DataSheet",
                "Online Exams", "Progress Monitoring", "University Communications",
                "RelationShip Management System", "Mobile App", "Live Classes"
              ].map((title, i) => (
                <div key={i} className={styles.studyCard}>
                  <div className={styles.studyCardImage}>
                    <img src={`/lpu${i+1}.jpg`} alt={title} />
                  </div>
                  <h3>{title}</h3>
                  <p>{[
                    "Access comprehensive recorded lectures anytime, anywhere for flexible learning.",
                    "Evaluate your knowledge with self-assessment tools and get instant feedback.",
                    "Create custom study materials and organize your learning resources effectively.",
                    "Online Proctored exams monitored LIVE through AI tools for a Hassle-free experience.",
                    "Personalized dashboard for real-time tracking.",
                    "Access to important University updates through Announcements and My Messages section.",
                    "Connect with mentors and peers for collaborative learning experiences.",
                    "Learn on the go with our dedicated mobile application.",
                    "Interact with expert instructors through interactive live sessions and Q&A."
                  ][i]}</p>
                </div>
              ))}
            </div>
          </div>
          <div className={styles.studyVideoLink}>
            <a href="https://youtu.be/69OtKK0Wjk8" target="_blank" rel="noopener noreferrer">
              Step-by-step guide to walk you through the LMS
            </a>
          </div>
        </div>
      </section>

      {/* === GET MORE THAN JUST A DEGREE === */}
      <section className={styles.getMoreDegree}>
        <div className={styles.degreeContainer}>
          <div className={styles.degreeHeader}>
            <h2>Get More than <span className={styles.degreeHighlight}>Just a Degree</span></h2>
            <p className={styles.degreeSubtitle}>Get access to exclusive resources, seminars by experts, and hands-on workshops. All-inclusive!</p>
          </div>

          <div className={styles.degreeFeaturesGrid}>
            {[
              {
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                  </svg>
                ),
                title: 'Access to Exclusive resources',
                items: [
                  'Get access to vast repository of online scholarly articles, case studies and journals',
                  'Fulfill your academic requirement through various e-resources'
                ]
              },
              {
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 1C6.48 1 2 5.48 2 11s4.48 10 10 10 10-4.48 10-10S17.52 1 12 1z"></path>
                    <path d="M12 6v5l3.3 1.65"></path>
                  </svg>
                ),
                title: 'Seminars & Workshops',
                items: [
                  'Professional Enhancement Workshops and Seminars',
                  'Opportunity to learn from the experts and get latest Industry insights'
                ]
              },
              {
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="8" r="3"></circle>
                    <path d="M12 13c4 0 5.5 2 5.5 3V20H6.5v-4c0-1 1.5-3 5.5-3z"></path>
                  </svg>
                ),
                title: 'Webinars by Eminent speakers',
                items: [
                  'Get educational inputs based on real-world life experiences',
                  'Broaden scope for knowledge and skills'
                ]
              },
              {
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                    <path d="M16 3h-2v4H10V3H8"></path>
                  </svg>
                ),
                title: 'Mock Interviews',
                items: [
                  'Practice sessions to boost your confidence and perform well in the actual Interview',
                  'Constructive feedback to help you work on your weak areas'
                ]
              },
              {
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"></path>
                    <path d="M12.5 7H11v6l5.25 3.15"></path>
                  </svg>
                ),
                title: 'Research opportunities',
                items: [
                  'World class research facilities and infrastructure to undertake research endeavors',
                  'Central Instrumentation Facility, Industry Sponsored & Collaborated Labs'
                ]
              },
              {
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="7" width="20" height="14" rx="2"></rect>
                    <path d="M16 3v4M8 3v4"></path>
                  </svg>
                ),
                title: 'Incubation Centers',
                items: [
                  'Provision for office space & equipment',
                  'Technology support and seed capital',
                  'Nurture talents for viable projects'
                ]
              }
            ].map((feature, i) => (
              <div key={i} className={styles.degreeFeatureCard}>
                <div className={styles.featureIconWrapper}>
                  {feature.icon}
                </div>
                <h3>{feature.title}</h3>
                <ul>
                  {feature.items.map((item, j) => (
                    <li key={j}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* === FINAL CTA === */}
      <section className={styles.lpuEnrollmentCta}>
        <div className={styles.ctaContent}>
          <h2>Start Your Journey with India's Best Online University</h2>
          <p>Join 50,000+ students transforming their careers with flexible, accredited online degrees</p>
        </div>
      </section>

      {/* === FOOTER === */}
      <Footer />
    </div>
  );
}