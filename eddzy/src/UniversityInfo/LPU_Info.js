// LPU_Info.js - Full Premium Clone of lpuonline.com (Dec 2025)
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import { BASE_URL } from '../config';
import './LPU_Info.css';

export default function LPUInfo() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('programs');
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [currentFeatureSlide, setCurrentFeatureSlide] = useState(0);

  const tabSections = [
    { key: 'programs', label: 'Explore Best Online Degree Programs In India' },
  ];

  const handleExploreNow = () => {
    navigate('/programs?university_name=Lovely Professional University');
  };

  // Authentication check function
  const isAuthenticated = () => {
    return !!localStorage.getItem('token') && localStorage.getItem('isLoggedIn') === 'true';
  };

  // Apply button handler - handles authentication check and enrollment flow
  const handleApply = (program) => {
    if (isAuthenticated()) {
      // User is authenticated, navigate to enroll page with program data
      navigate('/enroll', { 
        state: { 
          program: program 
        } 
      });
    } else {
      // User is not authenticated, redirect to login
      // Store the program data in sessionStorage for after login
      sessionStorage.setItem('pendingEnrollment', JSON.stringify(program));
      navigate('/student-login', { 
        state: { 
          redirectTo: '/enroll',
          message: 'Please log in to continue with your enrollment'
        } 
      });
    }
  };

  // Details button handler - navigate to program details page
  const handleDetails = (program) => {
    navigate('/program-details', { 
      state: { 
        program: program 
      } 
    });
  };

  // Carousel navigation functions
  const nextSlide = () => {
    setCurrentSlide((prev) => {
      const maxScroll = Math.max(0, programs.length - 3);
      return Math.min(prev + 1, maxScroll);
    });
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => Math.max(0, prev - 1));
  };

  // Fetch LPU programs from backend
  useEffect(() => {
    const fetchLPUPrograms = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch programs for Lovely Professional University
        const response = await fetch(`${BASE_URL}/api/programs?university_name=Lovely Professional University&status=Active`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        setPrograms(data);
        
        console.log('LPU Programs fetched:', data.length);
      } catch (err) {
        console.error('Error fetching LPU programs:', err);
        setError('Failed to load programs. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchLPUPrograms();
  }, []);

  return (
    <div className="lpu-container">

      {/* Hero Section with Sliding Images */}
      <section className="lpu-hero-section" id="home">
        <div className="lpu-hero-overlay"></div>
        <div className="lpu-slider-container">
          <div className="lpu-slider-track">
            <img src="/cover image 1.webp" alt="LPU Campus" className="lpu-slider-image" />
            <img src="/cover image 2.webp" alt="LPU Campus" className="lpu-slider-image" />
            <img src="/cover image 3.webp" alt="LPU Campus" className="lpu-slider-image" />
            <img src="/cover image 4.webp" alt="LPU Campus" className="lpu-slider-image" />
            <img src="/cover image 5.webp" alt="LPU Campus" className="lpu-slider-image" />
          </div>
        </div>


      </section>

      {/* Tab Navigation */}
      <div className="lpu-tab-wrapper">
        <div className="lpu-tab-panels">

          {/* === PROGRAMS TAB === */}
          {activeSection === 'programs' && (
            <section id="programs">
              <h2 className="section-title">Explore Best Online Degree Programs In India</h2>
              <p style={{ textAlign: 'center', fontSize: '1.2rem', color: '#64748b', marginBottom: '40px', maxWidth: '900px', margin: '0 auto 40px' }}>
                Choose from industry-aligned online UG & PG programs with flexible learning, live classes, and up to 50% scholarship via LPUNEST
              </p>

              {/* Loading State */}
              {loading && (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  <div style={{ fontSize: '1.1rem', color: '#64748b' }}>Loading programs...</div>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div style={{ textAlign: 'center', padding: '40px', color: '#ef4444' }}>
                  <div style={{ fontSize: '1.1rem' }}>{error}</div>
                </div>
              )}

              {/* Programs Grid - Updated to match homepage structure */}
              {!loading && !error && (
                <div style={{ 
                  maxWidth: '1200px', 
                  margin: '0 auto', 
                  padding: '0 20px' 
                }}>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '18px 12px',
                    justifyContent: 'start',
                    alignItems: 'stretch'
                  }}>
                    {programs.length > 0 ? (
                      programs.map((program, index) => (
                        <div 
                          key={program.id || index}
                          style={{
                            background: '#fff',
                            borderRadius: '12px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                            display: 'flex',
                            flexDirection: 'column',
                            padding: '15px',
                            textAlign: 'center',
                            transition: 'transform 0.2s ease',
                            maxWidth: '280px',
                            width: 'auto',
                            margin: '0 auto',
                            height: '100%',
                            minHeight: '520px',
                            border: '1px solid #e8e8e8'
                          }}
                        >
                          <div style={{
                            position: 'relative',
                            borderRadius: '8px',
                            overflow: 'visible',
                            height: '160px',
                            backgroundColor: '#f9f9f9'
                          }}>
                            <img
                              src={`/lpu-program ${index + 1}.jpg`}
                              alt={program.course_name || program.course}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'contain',
                                borderRadius: '8px'
                              }}
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                            <div
                              style={{
                                display: 'none',
                                width: '100%',
                                height: '100%',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: '#f9f9f9',
                                borderRadius: '8px',
                                color: '#999',
                                fontSize: '14px'
                              }}
                            >
                              No Image Available
                            </div>
                            
                            {/* University Logo - positioned over the image */}
                            <div style={{
                              position: 'absolute',
                              top: '50%',
                              left: '50%',
                              transform: 'translate(-50%, -50%)',
                              width: '70px',
                              height: '70px',
                              borderRadius: '50%',
                              background: '#fff',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              zIndex: 2,
                              border: '2px solid #eee',
                              marginTop: '68px',
                              marginLeft: '5px'
                            }}>
                              <img
                                src="/Lovely_Professional_University.jpg"
                                alt="LPU Logo"
                                style={{
                                  width: '62px',
                                  height: '62px',
                                  borderRadius: '50%',
                                  objectFit: 'contain'
                                }}
                                onError={(e) => {
                                  // If image fails to load, show placeholder
                                  e.target.style.display = 'none';
                                  e.target.nextSibling.style.display = 'flex';
                                }}
                              />
                              <div style={{
                                width: '100%',
                                height: '100%',
                                display: 'none',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: '#0074d9',
                                borderRadius: '50%',
                                color: 'white',
                                fontWeight: 'bold',
                                fontSize: '16px',
                                textTransform: 'uppercase',
                                boxShadow: '0 2px 8px rgba(0, 116, 217, 0.3)',
                                position: 'absolute',
                                top: 0,
                                left: 0
                              }}>
                                LPU
                              </div>
                            </div>


                          </div>

                          {/* University Name */}
                          <div style={{
                            height: '50px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginTop: '15px',
                            marginBottom: '0',
                            padding: '0 4px'
                          }}>
                            <h4 style={{
                              textAlign: 'center',
                              fontWeight: 'bold',
                              letterSpacing: '1px',
                              fontSize: '13px',
                              textTransform: 'uppercase',
                              color: '#0074d9',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              margin: 0,
                              lineHeight: '1.2',
                              width: '100%'
                            }}>
                              Lovely Professional University
                            </h4>
                          </div>

                          {/* Course Title */}
                          <div style={{
                            height: '50px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: '8px',
                            padding: '0 4px'
                          }}>
                            <h4 style={{
                              color: '#002147',
                              fontSize: '16px',
                              fontWeight: 600,
                              lineHeight: '1.3',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              margin: 0
                            }}>
                              {program.course_name || program.course}
                            </h4>
                          </div>

                          {/* Degree */}
                          <div style={{
                            height: '22px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: '8px'
                          }}>
                            <p style={{
                              fontSize: '13px',
                              color: '#444',
                              margin: 0
                            }}>
                              {program.course}
                            </p>
                          </div>

                          {/* Course Meta */}
                          <div style={{
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center'
                          }}>
                            <div style={{
                              fontSize: '12px',
                              color: '#555',
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: '6px',
                              justifyContent: 'center',
                              marginBottom: '12px'
                            }}>
                              <span>📄 {program.duration_value} {program.duration_unit}</span>
                              <span>👤 {program.schedule_type}</span>
                              <span>💻 {program.mode_of_program}</span>
                              <span>₹ {program.price_amount}/{program.price_period}</span>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div style={{
                            display: 'flex',
                            justifyContent: 'center',
                            gap: '12px',
                            marginTop: 'auto'
                          }}>
                            <button 
                              onClick={() => handleApply(program)}
                              style={{
                                background: '#000',
                                color: 'white',
                                padding: '8px 16px',
                                border: 'none',
                                borderRadius: '6px',
                                fontSize: '12px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                transition: 'background 0.3s ease',
                                width: '90px'
                              }}
                              onMouseEnter={(e) => e.target.style.background = '#333'}
                              onMouseLeave={(e) => e.target.style.background = '#000'}
                            >
                              Apply
                            </button>
                            <button 
                              onClick={() => handleDetails(program)}
                              style={{
                                background: '#20ad96',
                                color: 'white',
                                padding: '8px 16px',
                                border: 'none',
                                borderRadius: '6px',
                                fontSize: '12px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                transition: 'background 0.3s ease',
                                width: '90px'
                              }}
                              onMouseEnter={(e) => e.target.style.background = '#1a8f7a'}
                              onMouseLeave={(e) => e.target.style.background = '#20ad96'}
                            >
                              Details
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ 
                        textAlign: 'center', 
                        padding: '40px', 
                        color: '#6b7280',
                        gridColumn: '1 / -1'
                      }}>
                        <div>No programs available at the moment.</div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div style={{ textAlign: 'center', marginTop: '30px' }}>
                <button className="explore-now-btn" onClick={handleExploreNow}>
                  Explore All Programs
                </button>
              </div>
            </section>
          )}


        </div>
      </div>

      {/* Career Turning Point Section */}
      <section className="career-turning-point">
        <div className="ctp-container">
          <div className="ctp-videos">
            <div className="ctp-video-wrapper">
              <iframe 
                width="100%" 
                height="280" 
                src="https://www.youtube.com/embed/cNLsu0l-_zs" 
                title="Career Turning Point Video 1"
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen>
              </iframe>
            </div>
            <div className="ctp-video-wrapper">
              <iframe 
                width="100%" 
                height="280" 
                src="https://www.youtube.com/embed/7Y8sVNYvH6M" 
                title="Career Turning Point Video 2"
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen>
              </iframe>
            </div>
          </div>
          
          <div className="ctp-content">
            <h2 className="ctp-title">
              They didn't change their<br />
              routine - just their route. That<br />
              simple shift became their<br />
              <span className="ctp-highlight">Career Ka Turning Point!</span>
            </h2>
            
            <div className="ctp-stories">
              <div className="ctp-story">
                <p className="ctp-story-text">Many moments of doubt. One priceless advice from Nani.</p>
              </div>
              <div className="ctp-story">
                <p className="ctp-story-text">Don't run. Just lead - your league!</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Best Teachers Section */}
      <section className="best-teachers">
        <div className="teachers-container">
          <div className="teachers-content">
            <h2 className="teachers-title">
              India's Best Teachers
            </h2>
            <h3 className="teachers-subtitle">
              Teaching the Latest Curriculum
            </h3>
            
            <div className="teachers-list">
              <div className="teachers-item">
                <span className="checkmark">✓</span>
                <p>Industry oriented Curriculum designed by experts</p>
              </div>
              <div className="teachers-item">
                <span className="checkmark">✓</span>
                <p>Skilling classes led by a team of dedicated inhouse professors</p>
              </div>
              <div className="teachers-item">
                <span className="checkmark">✓</span>
                <p>Master Classes and Guest Lectures led by Industry experts to provide the latest Industry Insights</p>
              </div>
            </div>
          </div>
          
          <div className="teachers-image">
            <img src="/lpu3.jpg" alt="India's Best Teachers" className="teacher-img" />
          </div>
        </div>
      </section>

      {/* Meet The Masters Section */}
      <section className="meet-masters">
        <div className="masters-container">
          <h2 className="masters-title">
            Meet The <span className="masters-highlight">Masters</span>
          </h2>
          
          <div className="masters-grid">
            <div className="master-card">
              <div className="master-video">
                <iframe
                  width="100%"
                  height="220"
                  src="https://www.youtube.com/embed/j1O_SaYpSOU"
                  title="Dr. Lovi Raj Gupta"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen>
                </iframe>
              </div>
              <div className="master-info">
                <p className="master-label">Engage with our</p>
                <p className="master-type">Master</p>
                <p className="master-name">Dr. Lovi Raj Gupta</p>
              </div>
            </div>

            <div className="master-card">
              <div className="master-video">
                <iframe
                  width="100%"
                  height="220"
                  src="https://www.youtube.com/embed/yR4t2YVETKM"
                  title="Dr. Sanjay Modi"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen>
                </iframe>
              </div>
              <div className="master-info">
                <p className="master-label">Engage with our</p>
                <p className="master-type">Master</p>
                <p className="master-name">Dr. Sanjay Modi</p>
              </div>
            </div>

            <div className="master-card">
              <div className="master-video">
                <iframe
                  width="100%"
                  height="220"
                  src="https://www.youtube.com/embed/OHL3JcArZ2M"
                  title="Dr. PP Singh"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen>
                </iframe>
              </div>
              <div className="master-info">
                <p className="master-label">Engage with our</p>
                <p className="master-type">Master</p>
                <p className="master-name">Dr. PP Singh</p>
              </div>
            </div>

            <div className="master-card">
              <div className="master-video">
                <iframe
                  width="100%"
                  height="220"
                  src="https://www.youtube.com/embed/OyxV7R1G4jU"
                  title="Dr. Rajesh Verma"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen>
                </iframe>
              </div>
              <div className="master-info">
                <p className="master-label">Engage with our</p>
                <p className="master-type">Master</p>
                <p className="master-name">Dr. Rajesh Verma</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Efficient Way to Study Section */}
      <section className="efficient-study">
        <div className="study-container">
          <div className="study-header">
            <h2 className="study-title">
              Log-in to the Most <span className="study-highlight">Efficient Way to Study</span>
            </h2>
            <div className="study-nav-buttons">
              <button 
                className="study-nav-btn study-nav-prev"
                onClick={() => setCurrentFeatureSlide(prev => Math.max(0, prev - 1))}
              >
                ←
              </button>
              <button 
                className="study-nav-btn study-nav-next"
                onClick={() => setCurrentFeatureSlide(prev => Math.min(6, prev + 1))}
              >
                →
              </button>
            </div>
          </div>

          <div className="study-carousel-container">
            <div className="study-carousel-track" style={{ transform: `translateX(-${currentFeatureSlide * 33.333}%)` }}>
              <div className="study-card">
                <div className="study-card-image">
                  <img src="/lpu1.jpg" alt="Recorded content" />
                </div>
                <h3 className="study-card-title">Recorded content</h3>
                <p className="study-card-description">Access comprehensive recorded lectures anytime, anywhere for flexible learning.</p>
              </div>

              <div className="study-card">
                <div className="study-card-image">
                  <img src="/lpu2.jpg" alt="Self Assessment" />
                </div>
                <h3 className="study-card-title">Self Assessment</h3>
                <p className="study-card-description">Evaluate your knowledge with self-assessment tools and get instant feedback.</p>
              </div>

              <div className="study-card">
                <div className="study-card-image">
                  <img src="/lpu3.jpg" alt="Draw Your DataSheet" />
                </div>
                <h3 className="study-card-title">Draw Your DataSheet</h3>
                <p className="study-card-description">Create custom study materials and organize your learning resources effectively.</p>
              </div>

              <div className="study-card">
                <div className="study-card-image">
                  <img src="/lpu4.jpg" alt="Online Exams" />
                </div>
                <h3 className="study-card-title">Online Exams</h3>
                <p className="study-card-description">Online Proctored exams monitored LIVE through AI tools for a Hassle-free experience.</p>
              </div>

              <div className="study-card">
                <div className="study-card-image">
                  <img src="/lpu5.jpg" alt="Progress Monitoring" />
                </div>
                <h3 className="study-card-title">Progress Monitoring</h3>
                <p className="study-card-description">Personalized dashboard for real-time tracking.</p>
              </div>

              <div className="study-card">
                <div className="study-card-image">
                  <img src="/lpu6.jpg" alt="University Communications" />
                </div>
                <h3 className="study-card-title">University Communications</h3>
                <p className="study-card-description">Access to important University updates through Announcements and My Messages section.</p>
              </div>

              <div className="study-card">
                <div className="study-card-image">
                  <img src="/lpu7.jpg" alt="RelationShip Management System" />
                </div>
                <h3 className="study-card-title">RelationShip Management System</h3>
                <p className="study-card-description">Connect with mentors and peers for collaborative learning experiences.</p>
              </div>

              <div className="study-card">
                <div className="study-card-image">
                  <img src="/lpu8.jpg" alt="Mobile App" />
                </div>
                <h3 className="study-card-title">Mobile App</h3>
                <p className="study-card-description">Learn on the go with our dedicated mobile application.</p>
              </div>

              <div className="study-card">
                <div className="study-card-image">
                  <img src="/lpu9.jpg" alt="Live Classes" />
                </div>
                <h3 className="study-card-title">Live Classes</h3>
                <p className="study-card-description">Interact with expert instructors through interactive live sessions and Q&A.</p>
              </div>
            </div>
          </div>

          <div className="study-video-link">
            <p>
              <span className="video-text">Step-by-step guide to walk you through the LMS</span>
              <a href="https://youtu.be/69OtKK0Wjk8?si=6WV4k1Hmp7_-RT4_" target="_blank" rel="noopener noreferrer" className="video-icon"></a>
            </p>
          </div>
        </div>
      </section>

      {/* Degree Certificate Section */}
      <section className="degree-certificate-section">
        <div className="certificate-inner">
          <div className="cert-text-box">
            <h2 className="cert-box-title">Degree Certificate</h2>
            <p className="cert-box-desc">Get your dream Online Degree from NAAC A++ University, upon successful completion of your Program.</p>
          </div>
          
          <div className="cert-bg-container">
            <div className="certificate-card">
              <div className="certificate-header">
                <div className="certificate-logo">
                  <img src="/Lovely_Professional_University.jpg" alt="LPU Logo" className="lpu-logo-img" />
                </div>
                <h3>Lovely Professional University</h3>
                <p className="certificate-recognition">Established by an Act of the Parliament of the Union. Recognised by the Supreme Court of India.</p>
              </div>

              <div className="certificate-approval">
                On recommendation of the Academic Council,<br />
                Lovely Professional University admits
              </div>

              <div className="certificate-body">
                <div className="certificate-main-content">
                  <div className="student-photo-section">
                    <div className="student-photo-placeholder">STUDENT<br/>PHOTO</div>
                  </div>

                  <div className="degree-award-section">
                    <p className="to-degree">to the degree of</p>
                    <h4 className="degree-name">Master of Business Administration</h4>
                    <p className="having-completed">having completed the prescribed requirements<br/>in the online education mode.</p>
                    
                    <div className="student-info-section">
                      <p className="student-name">Student Name</p>
                      <p className="student-parentage">S/o Father Name and Mother Name</p>
                    </div>
                  </div>
                </div>

                <div className="seal-text">
                  Given under the seal of the University<br />
                  at Phagwara, Punjab, India.
                </div>

                <div className="signatures">
                  <div className="signature-item">
                    <div className="signature-line"></div>
                    <p className="signature-name">Registrar</p>
                  </div>
                  <div className="signature-item">
                    <div className="signature-line"></div>
                    <p className="signature-name">Vice-Chancellor</p>
                  </div>
                  <div className="signature-item">
                    <div className="signature-line"></div>
                    <p className="signature-name">Chancellor</p>
                  </div>
                </div>

                <div className="certificate-footer">
                  <p className="cert-number">Certificate Number: XXXX-XXXXX | Date: XX/XX/XXXX</p>
                  <p className="verification-info">Verify the certificate by visiting our website or send it to <a href="mailto:verify@lpuonline.edu.in">verify@lpuonline.edu.in</a> to validate it.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Get More Than Just a Degree Section */}
      <section className="more-than-degree-section">
        <div className="mtd-container">
          <div className="mtd-header">
            <h2 className="mtd-main-title">Get More than Just a Degree</h2>
            <p className="mtd-subtitle">Get access to exclusive resources, seminars by experts, and hands-on workshops. All-inclusive!</p>
          </div>

          <div className="mtd-content">
            <div className="mtd-item">
              <h3 className="mtd-item-title">Access to Exclusive resources</h3>
              <p className="mtd-item-description">Get access to vast repository of online scholarly articles, case studies and journals</p>
              <p className="mtd-item-detail">Fulfill your academic requirement through various e-resources</p>
            </div>

            <div className="mtd-item">
              <h3 className="mtd-item-title">Seminars & Workshops</h3>
              <p className="mtd-item-description">Professional Enhancement Workshops and Seminars</p>
              <p className="mtd-item-detail">Opportunity to learn from the experts and get latest Industry insights</p>
            </div>

            <div className="mtd-item">
              <h3 className="mtd-item-title">Webinars by Eminent speakers</h3>
              <p className="mtd-item-description">Get educational inputs based on real-world life experiences</p>
              <p className="mtd-item-detail">Broaden scope for knowledge and skills</p>
            </div>

            <div className="mtd-item">
              <h3 className="mtd-item-title">Mock Interviews</h3>
              <p className="mtd-item-description">Practice sessions to boost your confidence and perform well in the actual Interview</p>
              <p className="mtd-item-detail">Constructive feedback to help you work on your weak areas</p>
            </div>

            <div className="mtd-item">
              <h3 className="mtd-item-title">Research opportunities</h3>
              <p className="mtd-item-description">World class research facilities and infrastructure to undertake research endeavors</p>
              <p className="mtd-item-detail">Central Instrumentation Facility, Industry Sponsored & Collaborated Labs</p>
            </div>

            <div className="mtd-item">
              <h3 className="mtd-item-title">Incubation Centers</h3>
              <p className="mtd-item-description">Provision for office space & equipment</p>
              <p className="mtd-item-detail">Technology support and seed capital<br/>Nurture talents for viable projects</p>
            </div>
          </div>
        </div>
      </section>



      {/* CTA */}
      <section className="lpu-enrollment-cta">
        <div className="cta-content">
          <h2>Start Your Journey with India's Best Online University</h2>
          <p>Join 50,000+ students transforming their careers with flexible, accredited online degrees</p>

        </div>
      </section>

      <Footer />
    </div>
  );
}