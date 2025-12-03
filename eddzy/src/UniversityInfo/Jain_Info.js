import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope, FaUsers, FaGlobe, FaTrophy } from 'react-icons/fa';
import Footer from '../components/Footer';
import { BASE_URL } from '../config';
import './Jain_Info.css';

export default function Jain_Info() {
  const navigate = useNavigate();
  const location = useLocation();

  const universityData = {
    name: 'Jain University',
    shortName: 'Jain',
    established: '1990',
    ranking: '#50 in India (NIRF 2024)',
    location: 'Bangalore, Karnataka, India',
    website: 'www.jainuniversity.ac.in',
    phone: '+91-80-2757 7200',
    email: 'admissions@jainuniversity.ac.in',
    logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSEsJn8ActFqXe5E2aYpaSi0kTFGC-cOd3KNQ&s',
    coverImage: 'https://images.unsplash.com/photo-1564981797816-1043664bf78d?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
    about: 'Jain University is a deemed-to-be university established in 1990. It is recognized for its innovative teaching methods, research initiatives, and commitment to holistic development of students.',
    vision: 'To be a world-class university that fosters innovation, entrepreneurship, and social responsibility.',
    mission: 'To provide quality education that empowers students to become leaders and innovators in their fields.',
    keyHighlights: [
      '30+ Years of Academic Excellence',
      'NAAC Accreditation with A Grade',
      'UGC Autonomous Status',
      '400+ Faculty Members',
      '15,000+ Students',
      'International Collaborations',
      'Modern Infrastructure',
      'Strong Industry Partnerships'
    ],
    specializations: [
      { name: 'Business Administration', icon: '💼' },
      { name: 'Engineering', icon: '⚙️' },
      { name: 'Sciences', icon: '🧪' },
      { name: 'Commerce', icon: '💹' },
      { name: 'Law', icon: '⚖️' }
    ],
    features: [
      { title: 'Campuses', subtitle: '4 Locations', description: 'Bangalore, Delhi, Chennai, and international partners' },
      { title: 'Programs', subtitle: '80+', description: 'Diverse undergraduate and postgraduate offerings' },
      { title: 'Scholarship', subtitle: 'Merit-based', description: 'Financial assistance for deserving students' },
      { title: 'Placement', subtitle: '90%+', description: 'Strong career opportunities with top companies' }
    ],
    whyChooseUs: [
      'Innovative teaching methodologies and curriculum',
      'Industry collaborations and internships',
      'Strong alumni network across sectors',
      'Modern campus facilities and infrastructure',
      'International exposure and exchange programs',
      'Dedicated career placement support',
      'Research opportunities and publications',
      'Holistic development programs',
      'Flexible learning options',
      'Affordable and accessible education'
    ],
    companies: [
      'https://www.eddzy.com/uploads/Capgemini-logo.png',
      'https://www.eddzy.com/uploads/Cognizant-logo.png',
      'https://www.eddzy.com/uploads/apollo-logo.png',
      'https://www.eddzy.com/uploads/randstand-logo.png',
      'https://www.eddzy.com/uploads/rise-logo.png',
      'https://www.eddzy.com/uploads/tat-logo.png',
      'https://www.eddzy.com/uploads/amazon-logo.png',
      'https://www.eddzy.com/uploads/accenture-logo.png',
      'https://www.eddzy.com/uploads/amdocs-logo.png',
      'https://www.eddzy.com/uploads/airtel-logo.png',
      'https://www.eddzy.com/uploads/avro-logo.png',
      'https://www.eddzy.com/uploads/bsnl-logo.png'
    ],
    programs: [],
    facilities: [
      {
        icon: '📚',
        title: 'Library',
        description: 'Central library with extensive collection of books, journals, and digital resources'
      },
      {
        icon: '🔬',
        title: 'Research Labs',
        description: 'State-of-the-art laboratories equipped with modern research tools'
      },
      {
        icon: '💻',
        title: 'Computer Labs',
        description: 'Advanced computing facilities with latest software and hardware'
      },
      {
        icon: '🏋️',
        title: 'Sports Complex',
        description: 'Comprehensive sports facilities including gym and recreational areas'
      },
      {
        icon: '🏥',
        title: 'Health Center',
        description: 'Medical facilities with qualified healthcare professionals'
      },
      {
        icon: '🍽️',
        title: 'Cafeteria',
        description: 'Multi-cuisine dining options with hygienic food preparation'
      },
      {
        icon: '🛏️',
        title: 'Hostel',
        description: 'Comfortable accommodation with modern amenities'
      },
      {
        icon: '🎓',
        title: 'Career Center',
        description: 'Dedicated placement and career guidance services'
      }
    ],
    achievements: [
      'NAAC A Accreditation',
      'Recognized in NIRF Rankings',
      'High Placement Records',
      'Industry Partnerships with Leading Companies',
      'International Exchange Programs',
      'Research Publications and Patents'
    ],
    stats: [
      { number: '30+', label: 'Years of Excellence' },
      { number: '400+', label: 'Faculty Members' },
      { number: '15,000+', label: 'Students' },
      { number: '80+', label: 'Programs' }
    ]
  };

  const [programs, setPrograms] = useState([]);
  const [loadingPrograms, setLoadingPrograms] = useState(false);
  const [programsError, setProgramsError] = useState('');

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  useEffect(() => {
    const universityName = universityData.name || 'Jain University';
    const slugFromState = (location.state && location.state.universitySlug) || '';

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
        slugFromState.replace(/-/g, ' ')
      ].filter(Boolean);
      if (slugifyLocal(programObj.university_name) === slugFromState) return true;
      return candidates.some(c => c && (pn.includes(c) || c.includes(pn)));
    };

    const fetchPrograms = async () => {
      setLoadingPrograms(true);
      setProgramsError('');
      try {
        // First try: query by university_name
        const params = new URLSearchParams();
        params.append('university_name', universityName);
        params.append('status', 'Active');
        const url = `${BASE_URL}/api/programs?${params.toString()}`;
        const res = await fetch(url, { headers: { 'Content-Type': 'application/json', ...getAuthHeaders() } });

        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            const active = data.filter(p => !p.status || p.status === 'Active');
            setPrograms(active);
            setLoadingPrograms(false);
            return;
          }
        }

        // Fallback: fetch all active programs and filter client-side
        const fallbackRes = await fetch(`${BASE_URL}/api/programs?status=Active`, { headers: getAuthHeaders() });
        if (!fallbackRes.ok) {
          throw new Error(`Fallback fetch failed (${fallbackRes.status})`);
        }
        const allData = await fallbackRes.json();
        const filtered = Array.isArray(allData) ? allData.filter(matchesUniversity) : [];
        setPrograms(filtered);
        if (filtered.length === 0) {
          setProgramsError('No programs found for this university.');
        }
      } catch (err) {
        console.error('Jain_Info: error fetching programs', err);
        setProgramsError('Failed to load programs. Please try again later.');
      } finally {
        setLoadingPrograms(false);
      }
    };

    fetchPrograms();
  }, [location.state]);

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

  // New helpers to match Amity styling/behavior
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

  return (
    <div className="jain-landing-page">
      {/* Hero Section */}
      <div className="jain-hero" style={{ backgroundImage: `url(${universityData.coverImage})` }}>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <div className="hero-branding">
            <div className="hero-logo-container">
              <img src={universityData.logo} alt={universityData.name} className="hero-logo" />
              <div className="logo-glow"></div>
            </div>
            <div className="hero-text-content">
              <h1 className="hero-title">Jain University</h1>
              <p className="hero-subtitle">Welcome to Jain University</p>
              <p className="hero-subtitle">Excellence in Education, Innovation, and Holistic Development</p>
              <div className="hero-stats">
                <div className="hero-stat">
                  <span className="stat-number">30+</span>
                  <span className="stat-label">Years of Excellence</span>
                </div>
                <div className="hero-stat">
                  <span className="stat-number">400+</span>
                  <span className="stat-label">Faculty Members</span>
                </div>
                <div className="hero-stat">
                  <span className="stat-number">15,000+</span>
                  <span className="stat-label">Students</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="jain-about-section">
        <div className="container">
          <div className="about-hero-content">
            <div className="about-intro">
              <h2>About Jain University</h2>
              <p className="about-tagline">Leading the way in innovative education and research</p>
              <div className="about-story">
                <p>{universityData.about}</p>
              </div>
            </div>
          </div>

          <div className="about-journey">
            <div className="journey-card vision-path">
              <div className="journey-icon">🎯</div>
              <h3>Our Vision</h3>
              <p>{universityData.vision}</p>
            </div>
            <div className="journey-card mission-path">
              <div className="journey-icon">🚀</div>
              <h3>Our Mission</h3>
              <p>{universityData.mission}</p>
            </div>
          </div>

          <div className="excellence-showcase">
            <h3>Excellence in Action</h3>
            <div className="excellence-timeline">
              {universityData.keyHighlights.slice(0, 4).map((highlight, idx) => (
                <div key={idx} className="timeline-milestone">
                  <div className="milestone-marker">{idx + 1}</div>
                  <div className="milestone-content">
                    <p>{highlight}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Programs Section - replaced with Amity style grid/cards */}
      <div className="jain-programs-section">
        <div className="container">
          <div className="programs-header">
            <h2>Academic Programs</h2>
            <p className="programs-subtitle">Comprehensive range of undergraduate and postgraduate programs</p>
          </div>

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
                onClick={() => {
                  // simple retry by re-running effect: navigate to same route state to trigger useEffect
                  // or refetch by calling fetch logic - quick approach: reload location.state
                  window.location.reload();
                }}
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
      </div>

      {/* Facilities Section */}
      <div className="jain-facilities-section">
        <div className="container">
          <div className="section-header">
            <h2>Campus Facilities</h2>
            <p>State-of-the-art infrastructure for comprehensive learning experience</p>
          </div>
          <div className="facilities-grid">
            {universityData.facilities.map((facility, idx) => (
              <div key={idx} className="facility-card">
                <div className="facility-icon">{facility.icon}</div>
                <h4>{facility.title}</h4>
                <p>{facility.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Achievements Section */}
      <div className="jain-achievements-section">
        <div className="container">
          <div className="section-header">
            <h2>Achievements & Recognition</h2>
            <p>Excellence recognized by national and international bodies</p>
          </div>
          <div className="achievements-grid">
            {universityData.achievements.map((achievement, idx) => (
              <div key={idx} className="achievement-item">
                <FaStar className="achievement-star" />
                <span>{achievement}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Section */}
      <div className="jain-contact-section">
        <div className="container">
          <div className="contact-content">
            <h2>Contact Information</h2>
            <div className="contact-grid">
              <div className="contact-item">
                <FaMapMarkerAlt />
                <div>
                  <strong>Location:</strong>
                  <p>{universityData.location}</p>
                </div>
              </div>
              <div className="contact-item">
                <FaPhone />
                <div>
                  <strong>Phone:</strong>
                  <p>{universityData.phone}</p>
                </div>
              </div>
              <div className="contact-item">
                <FaEnvelope />
                <div>
                  <strong>Email:</strong>
                  <p>{universityData.email}</p>
                </div>
              </div>
              <div className="contact-item">
                <FaGlobe />
                <div>
                  <strong>Website:</strong>
                  <p>{universityData.website}</p>
                </div>
              </div>
            </div>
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