import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope, FaHeart, FaUsers, FaLightbulb, FaGlobe, FaChevronRight, FaChevronLeft } from 'react-icons/fa';
import Footer from '../components/Footer';
import { BASE_URL } from '../config';
import './Symbiosis_Info.css';

export default function Symbiosis_Info() {
   const navigate = useNavigate();
   const [activeSection, setActiveSection] = useState([]);
   const location = useLocation();
   const handleExplorePrograms = () => {
  setActiveSection(['programs']);
  scrollToSection('programs-section');
};

  const universityData = {
    name: 'Symbiosis University',
    shortName: 'Symbiosis',
    established: '1971',
    ranking: '#1 in India (Private Universities)',
    location: 'Pune, Maharashtra, India',
    website: 'www.symbiosis.ac.in',
    phone: '+91-20-25671905',
    email: 'info@symbiosis.ac.in',
    logo: 'https://www.symbiosis.ac.in/images/logo.png',
    coverImage: 'https://studyriserr.com/images/cover/171295019925727_SIU_NEW.jpg',
    story: 'From humble beginnings in 1971, Symbiosis has grown into a beacon of holistic education, nurturing generations of leaders who make a difference in the world.',
    timeline: [
      {
        year: '1971',
        title: 'The Beginning',
        description: 'Founded by Dr. S.B. Mujumdar, Symbiosis started as a small institute with a vision to provide quality education.',
        icon: '🌱',
        color: '#ea580c'
      },
      {
        year: '1983',
        title: 'First MBA Program',
        description: 'Launched India\'s first MBA program, setting new standards in management education.',
        icon: '🎓',
        color: '#dc2626'
      },
      {
        year: '2002',
        title: 'Deemed University',
        description: 'Achieved Deemed University status, expanding academic horizons and research capabilities.',
        icon: '🏛️',
        color: '#b91c1c'
      },
      {
        year: '2017',
        title: 'Global Recognition',
        description: 'NAAC A+ accreditation and international collaborations with 100+ universities worldwide.',
        icon: '🌍',
        color: '#991b1b'
      },
      {
        year: '2023',
        title: 'Innovation Hub',
        description: 'Established as a center for innovation, entrepreneurship, and holistic development.',
        icon: '💡',
        color: '#7f1d1d'
      }
    ],
    chapters: [
      {
        id: 'foundation',
        title: 'Our Foundation',
        subtitle: 'Building Dreams Since 1971',
        content: 'Symbiosis International (Deemed University) is a premier educational institution in India, known for its excellence in education, research, and innovation. With over 50 years of experience, Symbiosis offers a wide range of programs across various disciplines.',
        image: '🏛️',
        stats: [
          { number: '50+', label: 'Years of Excellence' },
          { number: '50,000+', label: 'Students' },
          { number: '3,000+', label: 'Faculty Members' }
        ]
      },
      {
        id: 'community',
        title: 'Our Community',
        subtitle: 'A Family of Achievers',
        content: 'At Symbiosis, we believe in nurturing not just minds, but hearts and souls. Our diverse community of students from across India and the world creates a rich tapestry of cultures, ideas, and perspectives.',
        image: '👥',
        stats: [
          { number: '100+', label: 'Countries Represented' },
          { number: '500,000+', label: 'Alumni Network' },
          { number: '50+', label: 'Institutes' }
        ]
      },
      {
        id: 'innovation',
        title: 'Innovation & Research',
        subtitle: 'Pushing Boundaries',
        content: 'Research and innovation are at the heart of everything we do. Our state-of-the-art research centers and incubation hubs foster creativity and entrepreneurship among our students and faculty.',
        image: '🔬',
        stats: [
          { number: '100+', label: 'Research Centers' },
          { number: '500+', label: 'Industry Partnerships' },
          { number: '1,000+', label: 'Research Publications' }
        ]
      },
      {
        id: 'future',
        title: 'Shaping the Future',
        subtitle: 'Tomorrow\'s Leaders Today',
        content: 'We prepare our students not just for careers, but for life. Through holistic development programs, international exposure, and industry connections, we create leaders who will shape the future.',
        image: '🚀',
        stats: [
          { number: '95%', label: 'Placement Rate' },
          { number: '100+', label: 'Programs Offered' },
          { number: '50+', label: 'Years of Legacy' }
        ]
      }
    ],
    programs: [], // removed hard-coded programs; will be filled from backend
    facilities: [
      {
        icon: '🏛️',
        title: 'Modern Campus',
        description: 'State-of-the-art campus with world-class infrastructure and modern amenities',
        story: 'Our sprawling campus is designed to inspire creativity and foster collaboration.'
      },
      {
        icon: '📚',
        title: 'Libraries',
        description: 'Extensive library resources with digital access to global academic databases',
        story: 'Knowledge is power, and our libraries are treasure troves of wisdom.'
      },
      {
        icon: '🏃',
        title: 'Sports Complex',
        description: 'Comprehensive sports facilities including gymnasium, swimming pool, and recreational areas',
        story: 'A healthy mind in a healthy body - we nurture both through our sports facilities.'
      },
      {
        icon: '💻',
        title: 'Smart Classrooms',
        description: 'Technology-enabled classrooms with interactive learning systems and AV equipment',
        story: 'Learning comes alive in our smart classrooms equipped with cutting-edge technology.'
      },
      {
        icon: '🏢',
        title: 'Hostel Facilities',
        description: 'Comfortable residential facilities with modern amenities and 24/7 security',
        story: 'Home away from home, where memories are made and friendships forged.'
      },
      {
        icon: '🔬',
        title: 'Research Centers',
        description: 'Advanced research facilities and centers for innovation and development',
        story: 'Innovation happens here, where brilliant minds push the boundaries of knowledge.'
      },
      {
        icon: '🎭',
        title: 'Cultural Center',
        description: 'Cultural and performing arts center for holistic development',
        story: 'Art, music, and culture flourish in our vibrant cultural center.'
      },
      {
        icon: '🚗',
        title: 'Transportation',
        description: 'Campus shuttle service and parking facilities for students and staff',
        story: 'Seamless connectivity ensures everyone reaches their destination safely.'
      }
    ],
    achievements: [
      'Deemed University Status',
      'NAAC A+ Accreditation',
      'International Collaborations with 100+ Universities',
      'Research Publications and Patents',
      'Industry Partnerships',
      'Entrepreneurship Incubation Center',
      'Sports Excellence',
      'Cultural Achievements',
      'Alumni Network of 500,000+',
      'Innovation and Research Excellence'
    ],
    numbers: [
      { number: '50,000+', label: 'Students Enrolled', icon: '👥' },
      { number: '3,000+', label: 'Faculty Members', icon: '👨‍🏫' },
      { number: '100+', label: 'Countries Represented', icon: '🌍' },
      { number: '500,000+', label: 'Alumni Network', icon: '🎓' },
      { number: '50+', label: 'Institutes', icon: '🏛️' },
      { number: '95%', label: 'Placement Rate', icon: '💼' }
    ],
    testimonials: [
      {
        name: 'Priya Sharma',
        program: 'MBA in Business Administration',
        year: '2023',
        rating: 5,
        review: 'Symbiosis has transformed my career. The faculty is exceptional, and the industry connections opened doors I never imagined. The holistic development approach prepared me for real-world challenges.',
        image: 'https://via.placeholder.com/80x80/ea580c/ffffff?text=PS'
      },
      {
        name: 'Rahul Mehta',
        program: 'B.Tech in Computer Science',
        year: '2022',
        rating: 5,
        review: 'The state-of-the-art labs and research opportunities at Symbiosis are unparalleled. I gained practical skills and theoretical knowledge that made me industry-ready from day one.',
        image: 'https://via.placeholder.com/80x80/dc2626/ffffff?text=RM'
      },
      {
        name: 'Ananya Patel',
        program: 'LLB (Hons.)',
        year: '2023',
        rating: 5,
        review: 'Symbiosis Law School provided me with a strong foundation in legal principles and practical exposure through moot courts and internships. The diverse community enriched my perspective.',
        image: 'https://via.placeholder.com/80x80/b91c1c/ffffff?text=AP'
      }
    ],
  };

  // NEW: state to hold fetched programs
  const [programs, setPrograms] = useState([]);
  const [loadingPrograms, setLoadingPrograms] = useState(false);
  const [programsError, setProgramsError] = useState('');

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  useEffect(() => {
    const universityName = universityData.name || 'Symbiosis University';
    const slug = (location.state && location.state.universitySlug) || '';

    const slugifyLocal = (name = '') =>
      name.toString().toLowerCase().trim()
        .replace(/[&]/g, 'and')
        .replace(/[^a-z0-9-\s]/g, '')
        .replace(/\s+/g, '-')
        .replace(/^-+|-+$/g, '')
        .replace(/-+/g, '-');

    const matchesUniversity = (programObj) => {
      if (!programObj || !programObj.university_name) return false;
      const pn = (programObj.university_name || '').toString().toLowerCase();
      const candidates = [
        universityName.toString().toLowerCase(),
        universityData.shortName ? universityData.shortName.toString().toLowerCase() : '',
        slug.replace(/-/g, ' ')
      ].filter(Boolean);
      if (slugifyLocal(programObj.university_name) === slug) return true;
      return candidates.some(c => c && (pn.includes(c) || c.includes(pn)));
    };

    const fetchPrograms = async () => {
      setLoadingPrograms(true);
      setProgramsError('');
      try {
        const params = new URLSearchParams();
        params.append('university_name', universityName);
        params.append('status', 'Active');
        const url = `${BASE_URL}/api/programs?${params.toString()}`;
        const res = await fetch(url, { headers: { 'Content-Type': 'application/json', ...getAuthHeaders() } });

        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setPrograms(data.filter(p => !p.status || p.status === 'Active'));
            setLoadingPrograms(false);
            return;
          }
        }

        // FALLBACK: fetch all active programs and filter client-side
        const fallbackRes = await fetch(`${BASE_URL}/api/programs?status=Active`, { headers: getAuthHeaders() });
        if (!fallbackRes.ok) {
          throw new Error(`Failed to fetch programs (${fallbackRes.status})`);
        }
        const allData = await fallbackRes.json();
        const filtered = Array.isArray(allData) ? allData.filter(matchesUniversity) : [];
        setPrograms(filtered);
        if (filtered.length === 0) {
          setProgramsError('No programs found for this university.');
        }
      } catch (err) {
        console.error('Symbiosis_Info: error fetching programs', err);
        setProgramsError('Failed to load programs. Please try again later.');
      } finally {
        setLoadingPrograms(false);
      }
    };

    fetchPrograms();
  }, [location.state, /* re-run when location state changes */]);

  // Handlers matching Programs component behavior
  const isLoggedIn = !!localStorage.getItem('token');
  const handleApply = (program) => {
    if (isLoggedIn) {
      navigate('/enroll', { state: { program } });
    } else {
      navigate('/student-login');
    }
  };
  const handleDetails = (program) => {
    navigate('/program-details', { state: { program } });
  };

  // NEW helpers to match Jain/Amity program card style
  const formatPrice = (amount, currency, period) => {
    if (!amount) return 'Price on request';
    const formatted = Number(amount).toLocaleString();
    const currencySymbol = currency === 'INR' ? '₹' : (currency || '₹');
    const periodText = period ? `/${period.replace('per_', '').replace('_', ' ')}` : '';
    return `${currencySymbol} ${formatted}${periodText}`;
  };

  const handleProgramClick = (program) => {
    navigate('/program-details', { state: { program } });
  };

  const handleApplyClick = (program, e) => {
    e && e.stopPropagation();
    handleApply(program);
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Effect to scroll to active section
  useEffect(() => {
    if (activeSection.includes('programs')) {
      scrollToSection('programs-section');
    } else if (activeSection.includes('facilities')) {
      scrollToSection('facilities-section');
    } else if (activeSection.includes('achievements')) {
      scrollToSection('achievements-section');
    }
  }, [activeSection]);



  return (
    <div className="university-info-page">
      {/* Hero Section with Story */}
      <div className="story-hero" style={{ backgroundImage: `url(${universityData.coverImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="story-overlay">
          <div className="story-content">
            <div className="story-header">
              <h1 className="story-title">{universityData.name}</h1>
              <p className="story-tagline">{universityData.story}</p>
            </div>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="about-section">
        <div className="about-content">
          <h2>About Symbiosis University</h2>
          <p>
            Symbiosis International (Deemed University) is a premier educational institution in India, known for its excellence in education, research, and innovation. With over 50 years of experience, Symbiosis offers a wide range of programs across various disciplines, recognized by UGC and AICTE. Programmes offered by Symbiosis are delivered with academic rigor, excellent faculty, and a learner-centric outcome-based education, along with the flexibility of self-paced learning. Our Business, Technology, Humanities, and Health Care programmes equip our students to become leaders with moral depth and intellectual rigor.
          </p>
        </div>
      </div>

      {/* By The Numbers Section */}
      <div className="numbers-section">
        <div className="numbers-content">
          <h2 className="section-title">By The Numbers</h2>
          <p className="section-subtitle">The impact of Symbiosis in figures</p>

          <div className="numbers-grid">
            {universityData.numbers.map((stat, idx) => (
              <div key={idx} className="number-card">
                <div className="number-icon">{stat.icon}</div>
                <div className="number-value">{stat.number}</div>
                <div className="number-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>


      {/* Clickable Sections */}
      <div className="clickable-sections">
        <h2 className="sections-title">Explore Symbiosis</h2>
        <div className="sections-grid">
          <div className={`section-card ${activeSection.includes('programs') ? 'active' : ''}`} onClick={() => setActiveSection(['programs'])}>
            <FaGraduationCap className="section-icon" />
            <h3>Academic Programs</h3>
            <p>Discover our diverse range of programs designed to shape your future.</p>
          </div>
          <div className={`section-card ${activeSection.includes('facilities') ? 'active' : ''}`} onClick={() => setActiveSection(['facilities'])}>
            <FaMapMarkerAlt className="section-icon" />
            <h3>Campus Facilities</h3>
            <p>Experience world-class infrastructure that supports holistic development.</p>
          </div>
          <div className={`section-card ${activeSection.includes('achievements') ? 'active' : ''}`} onClick={() => setActiveSection(['achievements'])}>
            <FaAward className="section-icon" />
            <h3>Our Achievements</h3>
            <p>Learn about our milestones and recognitions that define our legacy.</p>
          </div>
        </div>
      </div>

      {/* Programs Section - replaced with Jain-style grid/cards */}
      {activeSection.includes('programs') && (
        <div id="programs-section" className="programs-story-section">
          <h2 className="section-title">Academic Programs</h2>
          <p className="section-subtitle">Choose your path to success</p>

          {loadingPrograms ? (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <div style={{
                display: 'inline-block',
                width: 50,
                height: 50,
                border: '3px solid rgba(0,0,0,0.08)',
                borderTop: '3px solid #fcd34d',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
                marginBottom: 12
              }}></div>
              <div>Loading programs...</div>
            </div>
          ) : programsError ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'red' }}>
              <p>{programsError}</p>
              <button
                onClick={() => window.location.reload()}
                style={{
                  marginTop: 16,
                  padding: '10px 18px',
                  background: '#c41e3a',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer'
                }}
              >
                Retry
              </button>
            </div>
          ) : programs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 20 }}>
              No programs available for {universityData.name}.
            </div>
          ) : (
            <>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '18px 12px',
                maxWidth: 1200,
                margin: '0 auto',
                padding: 20,
                alignItems: 'stretch'
              }}>
                {programs.map((program, index) => (
                  <div
                    key={program.id || index}
                    onClick={() => handleProgramClick(program)}
                    style={{
                      background: '#fff',
                      borderRadius: 12,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                      display: 'flex',
                      flexDirection: 'column',
                      padding: 15,
                      textAlign: 'center',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                      cursor: 'pointer',
                      overflow: 'hidden',
                      minHeight: 420,
                      maxHeight: 480
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-8px)';
                      e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.14)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
                    }}
                  >
                    <div style={{
                      position: 'relative',
                      borderRadius: 8,
                      overflow: 'visible',
                      height: 140,
                      backgroundColor: '#f9f9f9',
                      marginBottom: 50
                    }}>
                      {program.course_image ? (
                        <img src={program.course_image} alt={program.course_name} style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 8 }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8 }}>
                          <span style={{ color: '#999', fontSize: 14 }}>No Image Available</span>
                        </div>
                      )}

                      <div style={{
                        position: 'absolute',
                        top: '100%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        background: '#fff',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 2,
                        border: '3px solid #f0f0f0'
                      }}>
                        <img src={universityData.logo} alt={universityData.name} style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'contain' }} />
                      </div>
                    </div>

                    <div style={{ height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8, padding: '0 4px' }}>
                      <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: 14, color: '#0074d9', textTransform: 'uppercase', width: '100%' }}>
                        {universityData.shortName || universityData.name}
                      </div>
                    </div>

                    <div style={{ height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 6, padding: '0 4px' }}>
                      <h4 style={{ color: '#002147', fontSize: 16, fontWeight: 600, margin: 0, lineHeight: '1.3', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {program.course_name || program.course}
                      </h4>
                    </div>

                    <div style={{ height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                      <p style={{ fontSize: 13, color: '#444', fontWeight: 500, margin: 0 }}>
                        {program.course || program.degree || (program.education_level || '')}
                      </p>
                    </div>

                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: 140 }}>
                      <div style={{ fontSize: 12, color: '#555', display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 8, marginBottom: 12, lineHeight: '1.4', padding: '0 4px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>📄 {program.duration_value || program.duration || ''} {program.duration_unit || ''}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>👤 {program.schedule_type || program.schedule || 'N/A'}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>💻 {program.mode_of_program || program.mode || 'N/A'}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{formatPrice(program.price_amount || program.fee, program.currency, program.price_period)}</span>
                        {program.specialization && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4, gridColumn: 'span 2', justifyContent: 'center', marginTop: 4 }}>
                            🎯 {program.specialization}
                          </span>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 'auto', paddingTop: 10, borderTop: '1px solid #f0f0f0' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                        <button onClick={(e) => handleApplyClick(program, e)} style={{
                          background: '#000',
                          color: 'white',
                          padding: '10px 14px',
                          border: 'none',
                          borderRadius: 8,
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: 'pointer',
                          flex: 1,
                          minHeight: 40,
                          width: '100%'
                        }}>Apply</button>
                      </div>

                      <div style={{ width: 10 }} />

                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                        <button onClick={(e) => { e.stopPropagation(); handleDetails(program); }} style={{
                          background: '#20ad96',
                          color: 'white',
                          padding: '10px 14px',
                          border: 'none',
                          borderRadius: 8,
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: 'pointer',
                          flex: 1,
                          minHeight: 40,
                          width: '100%'
                        }}>Details</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ textAlign: 'center', marginTop: 40 }}>
                <button onClick={() => navigate(`/programs?university_name=${encodeURIComponent(universityData.name)}`)} style={{
                  background: 'linear-gradient(135deg,#c41e3a,#fcd34d)',
                  color: 'white',
                  border: 'none',
                  padding: '12px 28px',
                  borderRadius: 50,
                  fontWeight: 700,
                  cursor: 'pointer'
                }}>
                  View All {universityData.name} Programs
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Facilities Story Section */}
      {activeSection.includes('facilities') && (
        <div id="facilities-section" className="facilities-story-section">
          <h2 className="section-title">Campus Facilities</h2>
          <p className="section-subtitle">Where learning comes to life</p>

          <div className="facilities-story-grid">
            {universityData.facilities.map((facility, idx) => (
              <div key={idx} className="facility-story-card">
                <div className="facility-story-icon">{facility.icon}</div>
                <h4>{facility.title}</h4>
                <p className="facility-description">{facility.description}</p>
                <p className="facility-story">{facility.story}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Achievements Section */}
      {activeSection.includes('achievements') && (
        <div id="achievements-section" className="achievements-story-section">
          <h2 className="section-title">Our Achievements</h2>
          <p className="section-subtitle">Milestones that define our legacy</p>

          <div className="achievements-story-list">
            {universityData.achievements.map((achievement, idx) => (
              <div key={idx} className="achievement-story-item">
                <FaStar className="achievement-star" />
                <span>{achievement}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contact Section */}
      <div className="contact-story-section">
        <div className="contact-content">
          <h2>Ready to Write Your Story?</h2>
          <p>Join the Symbiosis family and become part of our inspiring journey.</p>

          <div className="contact-options">
            <button className="contact-btn explore-btn" onClick={handleExplorePrograms}>
              <FaGraduationCap /> Explore Programs
            </button>
          </div>
        </div>
      </div>

      {/* Student Voices Section */}
      <div className="testimonials-section">
        <div className="testimonials-content">
          <h2 className="section-title">Student Voices</h2>
          <p className="section-subtitle">Hear from our community</p>

          <div className="testimonials-grid">
            {universityData.testimonials.map((testimonial, idx) => (
              <div key={idx} className="testimonial-card">
                <div className="testimonial-header">
                  <div className="testimonial-info">
                    <h4>{testimonial.name}</h4>
                    <p className="testimonial-program">{testimonial.program} • {testimonial.year}</p>
                    <div className="testimonial-rating">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <FaStar key={i} className="star-filled" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="testimonial-review">"{testimonial.review}"</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />

      {/* spinner keyframes (local) */}
      <style>{`
        @keyframes spin { 0%{transform:rotate(0)}100%{transform:rotate(360deg)} }
      `}</style>
    </div>
  );
}