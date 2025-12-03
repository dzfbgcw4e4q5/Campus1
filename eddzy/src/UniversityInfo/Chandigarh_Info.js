import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope } from 'react-icons/fa';
import Footer from '../components/Footer';
import { BASE_URL } from '../config'; // Import BASE_URL from config
import './Chandigarh_Info.css';

export default function Chandigarh_Info() {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedProgram, setExpandedProgram] = useState(null);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [stats, setStats] = useState([
    { end: 154, label: 'PROGRAMS', description: 'Industry-Oriented Academic Programs' },
    { end: 980, label: 'STALWARTS', description: 'Industry Stalwarts for Top-Tier Mentorship' },
    { end: 1350, label: 'FACULTY', description: 'Doctoral Faculty' },
    { end: 300, label: 'FACULTY', description: 'International Faculty' },
    { end: 100000, label: 'ALUMNI', description: 'Accomplished Alumni Across the Globe' }
  ]);
  const [counters, setCounters] = useState([0, 0, 0, 0, 0]);

  const API_BASE = `${BASE_URL}/api`;

  useEffect(() => {
    const timers = [];
    stats.forEach((stat, idx) => {
      let current = 0;
      const increment = Math.ceil(stat.end / 50);
      const timer = setInterval(() => {
        current += increment;
        if (current >= stat.end) {
          current = stat.end;
          clearInterval(timer);
        }
        setCounters(prev => {
          const newCounters = [...prev];
          newCounters[idx] = current;
          return newCounters;
        });
      }, 30);
      timers.push(timer);
    });

    return () => timers.forEach(timer => clearInterval(timer));
  }, []);

  useEffect(() => {
    fetchChandigarhPrograms();
  }, []);

  const fetchChandigarhPrograms = async () => {
    setLoading(true);
    setError('');
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('university_name', 'Chandigarh University');
      
      console.log('Fetching Chandigarh University programs from:', `${API_BASE}/programs?${queryParams}`);
      
      const response = await fetch(`${API_BASE}/programs?${queryParams}`);
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Chandigarh University programs received:', data.length);
      
      const activePrograms = data.filter(program => program.status === "Active");
      console.log('Active Chandigarh University programs:', activePrograms.length);
      
      setPrograms(activePrograms);
      
    } catch (err) {
      console.error('Error fetching Chandigarh University programs:', err);
      setError(err.message || 'Failed to load programs. Please try again.');
      
      // Fallback to dummy data if API fails
      if (process.env.NODE_ENV === 'development') {
        console.log('Using fallback dummy data for Chandigarh University programs');
        setPrograms(getDummyChandigarhPrograms());
        setError('');
      }
    } finally {
      setLoading(false);
    }
  };

  // Fallback dummy data for Chandigarh University
  const getDummyChandigarhPrograms = () => {
    return [
      {
        id: 1,
        course_name: "Bachelor of Technology (Computer Science)",
        course: "B.Tech (CSE)",
        duration_value: "4",
        duration_unit: "years",
        schedule_type: "Weekdays",
        mode_of_program: "Offline",
        price_amount: "180000",
        currency: "INR",
        price_period: "per_year",
        specialization: "Artificial Intelligence",
        language: "English"
      },
      {
        id: 2,
        course_name: "Master of Business Administration",
        course: "MBA",
        duration_value: "2",
        duration_unit: "years",
        schedule_type: "Both",
        mode_of_program: "Hybrid",
        price_amount: "160000",
        currency: "INR",
        price_period: "per_year",
        specialization: "Marketing",
        language: "English"
      },
      {
        id: 3,
        course_name: "Bachelor of Computer Applications",
        course: "BCA",
        duration_value: "3",
        duration_unit: "years",
        schedule_type: "Weekdays",
        mode_of_program: "Offline",
        price_amount: "90000",
        currency: "INR",
        price_period: "per_year",
        specialization: "Software Development",
        language: "English"
      },
      {
        id: 4,
        course_name: "Bachelor of Business Administration",
        course: "BBA",
        duration_value: "3",
        duration_unit: "years",
        schedule_type: "Weekdays",
        mode_of_program: "Offline",
        price_amount: "95000",
        currency: "INR",
        price_period: "per_year",
        specialization: "Finance",
        language: "English"
      },
      {
        id: 5,
        course_name: "Bachelor of Pharmacy",
        course: "B.Pharm",
        duration_value: "4",
        duration_unit: "years",
        schedule_type: "Weekdays",
        mode_of_program: "Offline",
        price_amount: "120000",
        currency: "INR",
        price_period: "per_year",
        specialization: "Pharmaceutical Sciences",
        language: "English"
      },
      {
        id: 6,
        course_name: "Master of Computer Applications",
        course: "MCA",
        duration_value: "2",
        duration_unit: "years",
        schedule_type: "Both",
        mode_of_program: "Hybrid",
        price_amount: "110000",
        currency: "INR",
        price_period: "per_year",
        specialization: "Data Science",
        language: "English"
      },
      {
        id: 7,
        course_name: "Bachelor of Laws",
        course: "LLB",
        duration_value: "3",
        duration_unit: "years",
        schedule_type: "Weekdays",
        mode_of_program: "Offline",
        price_amount: "85000",
        currency: "INR",
        price_period: "per_year",
        specialization: "Corporate Law",
        language: "English"
      },
      {
        id: 8,
        course_name: "Bachelor of Architecture",
        course: "B.Arch",
        duration_value: "5",
        duration_unit: "years",
        schedule_type: "Weekdays",
        mode_of_program: "Offline",
        price_amount: "150000",
        currency: "INR",
        price_period: "per_year",
        specialization: "Urban Planning",
        language: "English"
      },
      {
        id: 9,
        course_name: "Master of Technology",
        course: "M.Tech",
        duration_value: "2",
        duration_unit: "years",
        schedule_type: "Both",
        mode_of_program: "Hybrid",
        price_amount: "140000",
        currency: "INR",
        price_period: "per_year",
        specialization: "Cyber Security",
        language: "English"
      },
      {
        id: 10,
        course_name: "Bachelor of Hotel Management",
        course: "BHM",
        duration_value: "3",
        duration_unit: "years",
        schedule_type: "Weekdays",
        mode_of_program: "Offline",
        price_amount: "80000",
        currency: "INR",
        price_period: "per_year",
        specialization: "Hospitality Management",
        language: "English"
      }
    ];
  };

  const formatPrice = (amount, currency, period) => {
    if (!amount) return 'Price on request';
    const formatted = Number(amount).toLocaleString();
    const currencySymbol = currency === "INR" ? '₹' : currency || '₹';
    const periodText = period ? `/${period}` : '';
    return `${currencySymbol} ${formatted}${periodText}`;
  };

  const handleProgramClick = (program) => {
    navigate('/program-details', { state: { program } });
  };

  const handleApplyClick = (program, e) => {
    e.stopPropagation();
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate("/enroll", { state: { program } });
    } else {
      navigate("/student-login");
    }
  };

  const handleDetails = (program) => {
    navigate('/program-details', { state: { program } });
  };

  const handleExplorePrograms = () => {
    navigate('/programs?university_name=Chandigarh University');
  };

  // Filter programs by category
  const filteredPrograms = programs.filter(program => {
    if (selectedCategory === 'all') return true;
    
    const courseName = program.course_name || program.course || '';
    const duration = program.duration_value || '';
    
    if (selectedCategory === 'undergraduate') {
      // UG programs typically have B. prefix or duration 3-4 years
      return courseName.includes('Bachelor') || 
             courseName.includes('B.') ||
             (parseInt(duration) >= 3 && parseInt(duration) <= 4);
    }
    
    if (selectedCategory === 'postgraduate') {
      // PG programs typically have M. prefix or duration 2 years
      return courseName.includes('Master') || 
             courseName.includes('M.') ||
             (parseInt(duration) === 2);
    }
    
    return true;
  });

  const universityData = {
    name: 'Chandigarh University',
    shortName: 'CU',
    established: '2012',
    ranking: '#101-150 in India (NIRF 2024)',
    location: 'Mohali, Punjab, India',
    website: 'www.cuchd.in',
    phone: '+91-160-3051003',
    email: 'admissions@cuchd.in',
    logo: 'https://www.cuchd.in/img/logo.png',
    coverImage: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQ1MBqi7xmdCf_AhfHOH36zNjPyPrjihww1Q&s',
    about: 'Chandigarh University is a leading private university in India, established in 2012. It is recognized for its commitment to academic excellence, innovation, and holistic development. The university offers a wide range of programs in engineering, management, law, pharmacy, and more.',
    vision: 'To be a globally recognized university that nurtures innovation, entrepreneurship, and sustainable development through quality education and research.',
    mission: 'To provide transformative education that empowers students to become leaders, innovators, and responsible global citizens.',
    keyHighlights: [
      '12+ Years of Academic Excellence',
      'NAAC Accreditation with A+ Grade',
      'UGC Recognized',
      '1000+ Faculty Members',
      '50,000+ Students',
      'International Collaborations',
      'State-of-the-art Infrastructure',
      'Strong Industry Partnerships'
    ],
    facilities: [
      {
        icon: '📚',
        title: 'Library',
        description: 'Central library with 200,000+ books, e-resources, and digital databases'
      },
      {
        icon: '🔬',
        title: 'Research Labs',
        description: 'Advanced laboratories equipped with modern instruments and technologies'
      },
      {
        icon: '💻',
        title: 'Computer Labs',
        description: 'High-end computing facilities with latest software and hardware'
      },
      {
        icon: '🏋️',
        title: 'Sports Complex',
        description: 'Comprehensive sports facilities including gym, swimming pool, and courts'
      },
      {
        icon: '🏥',
        title: 'Health Center',
        description: '24/7 medical facilities with qualified doctors and emergency services'
      },
      {
        icon: '🍽️',
        title: 'Cafeteria',
        description: 'Multi-cuisine cafeteria serving hygienic and nutritious meals'
      },
      {
        icon: '🛏️',
        title: 'Hostel',
        description: 'Modern hostel facilities with comfortable accommodations and amenities'
      },
      {
        icon: '🎓',
        title: 'Career Center',
        description: 'Dedicated placement cell with industry connections and training programs'
      }
    ],
    achievements: [
      'NAAC A+ Accreditation',
      'Ranked in NIRF Top 150 Universities',
      '90%+ Placement Rate',
      'Partnerships with Leading Companies',
      'International Student Exchange Programs',
      'Research Publications in Reputed Journals',
      'Innovation and Entrepreneurship Center',
      'Multiple Awards for Academic Excellence'
    ],
    stats: [
      { number: '12+', label: 'Years of Excellence' },
      { number: '1000+', label: 'Faculty Members' },
      { number: '50,000+', label: 'Students' },
      { number: '150+', label: 'Programs' }
    ]
  };

  return (
    <div className="chandigarh-innovation-page">
      {/* Innovation Header - Completely Different */}
      <div className="innovation-header" style={{ backgroundImage: `url(${universityData.coverImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.3)' }}></div>
        <div className="header-main">
          <div className="brand-section">
            <img src="https://mycareersview.com/afile/mcv15851_ChandigarhUniversity(CU).jpg" alt="Chandigarh University Logo" style={{ width: '140px', height: '140px', flexShrink: 0 }} />
            <div className="brand-content">
              <h1 className="brand-title">Chandigarh University</h1>
            </div>
          </div>
        </div>

        {/* Animated Stats Section Inside Header */}
        <div className="animated-stats-section-inside">
          <div className="stats-container">
            <div className="stats-wrapper">
              <div className="stats-title-section">
                <h2 className="stats-title">An illustrious <strong>Legacy we</strong> <strong>continue to Shape</strong></h2>
              </div>
              <div className="stats-grid">
                {stats.map((stat, idx) => (
                  <div key={idx} className="stat-card">
                    <div className="stat-label">{stat.label}</div>
                    <div className="stat-number">
                      {counters[idx]}
                      <span className="stat-plus">+</span>
                    </div>
                    <div className="stat-description">{stat.description}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Innovation Dashboard */}
      <div className="innovation-dashboard">
        <div className="dashboard-grid">
          <div className="dashboard-card excellence-card">
            <div className="card-icon">🏆</div>
            <h3>Academic Excellence</h3>
            <p>NAAC A+ accredited with cutting-edge curriculum</p>
            <div className="card-stats">
              <span>Ranked #101-150</span>
              <span>NIRF 2024</span>
            </div>
          </div>

          <div className="dashboard-card innovation-card">
            <div className="card-icon">💡</div>
            <h3>Innovation Hub</h3>
            <p>State-of-the-art research facilities and labs</p>
            <div className="card-stats">
              <span>1000+ Faculty</span>
              <span>Modern Labs</span>
            </div>
          </div>

          <div className="dashboard-card career-card">
            <div className="card-icon">🎯</div>
            <h3>Career Success</h3>
            <p>90%+ placement rate with top companies</p>
            <div className="card-stats">
              <span>500+ Partners</span>
              <span>Global Opportunities</span>
            </div>
          </div>

          <div className="dashboard-card community-card">
            <div className="card-icon">🌍</div>
            <h3>Global Community</h3>
            <p>Diverse student body from across the nation</p>
            <div className="card-stats">
              <span>International Focus</span>
              <span>Cultural Diversity</span>
            </div>
          </div>

          <div className="dashboard-card research-card">
            <div className="card-icon">🔬</div>
            <h3>Research Excellence</h3>
            <p>Cutting-edge research projects and publications</p>
            <div className="card-stats">
              <span>50+ Research Labs</span>
              <span>Global Publications</span>
            </div>
          </div>

          <div className="dashboard-card infrastructure-card">
            <div className="card-icon">🏗️</div>
            <h3>World-Class Infrastructure</h3>
            <p>State-of-the-art facilities and campuses</p>
            <div className="card-stats">
              <span>Smart Classrooms</span>
              <span>Modern Amenities</span>
            </div>
          </div>

          <div className="dashboard-card mentorship-card">
            <div className="card-icon">👥</div>
            <h3>Expert Mentorship</h3>
            <p>Personalized guidance from industry experts</p>
            <div className="card-stats">
              <span>1-on-1 Sessions</span>
              <span>Career Guidance</span>
            </div>
          </div>

          <div className="dashboard-card partnerships-card">
            <div className="card-icon">🤝</div>
            <h3>Industry Partnerships</h3>
            <p>Strong collaborations with leading organizations</p>
            <div className="card-stats">
              <span>500+ Companies</span>
              <span>Global Network</span>
            </div>
          </div>
        </div>
      </div>
      {/* Programs Innovation Section - UPDATED WITH SAME UI AS AMITY */}
      <div className="programs-innovation">
        <div className="section-header">
          <h2>Academic Programs</h2>
          <p>Discover your path to success with our comprehensive range of programs</p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#333' }}>
            <div style={{ 
              display: 'inline-block',
              width: '50px',
              height: '50px',
              border: '3px solid rgba(0,0,0,0.1)',
              borderTop: '3px solid #2c5282',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              marginBottom: '20px'
            }}></div>
            <p>Loading Chandigarh University programs...</p>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#e53e3e' }}>
            <p>{error}</p>
            <button 
              onClick={fetchChandigarhPrograms}
              style={{
                marginTop: '20px',
                padding: '10px 20px',
                background: '#2c5282',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer'
              }}
            >
              Retry
            </button>
          </div>
        ) : programs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#4a5568' }}>
            <p>No programs currently available for Chandigarh University.</p>
            <button 
              onClick={() => navigate('/programs')}
              style={{
                marginTop: '20px',
                padding: '10px 20px',
                background: '#2c5282',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer'
              }}
            >
              Browse All Programs
            </button>
          </div>
        ) : (
          <>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '18px 12px',
              maxWidth: '1200px',
              margin: '0 auto',
              justifyContent: 'start',
              alignItems: 'stretch',
              padding: '20px'
            }}>
              {programs.map((program, index) => (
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
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                    width: '100%',
                    maxWidth: '320px',
                    margin: '0 auto',
                    height: 'auto',
                    minHeight: '450px',
                    maxHeight: '480px',
                    cursor: 'pointer',
                    overflow: 'hidden'
                  }}
                  onClick={() => handleProgramClick(program)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px)';
                    e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.14)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
                  }}
                >
                  {/* Course Image Section */}
                  <div style={{
                    position: 'relative',
                    borderRadius: '8px',
                    overflow: 'visible',
                    height: '140px',
                    backgroundColor: '#f9f9f9',
                    marginBottom: '50px'
                  }}>
                    {program.course_image ? (
                      <img
                        src={program.course_image}
                        alt={program.course_name}
                        style={{ 
                          width: '100%', 
                          height: '100%', 
                          objectFit: 'contain', 
                          borderRadius: '8px' 
                        }}
                      />
                    ) : (
                      <div style={{ 
                        width: '100%', 
                        height: '100%', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        backgroundColor: '#f9f9f9',
                        borderRadius: '8px'
                      }}>
                        <span style={{ color: '#999', fontSize: '14px' }}>No Image Available</span>
                      </div>
                    )}
                    
                    {/* Logo Container */}
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: '80px',
                      height: '80px',
                      borderRadius: '50%',
                      background: '#fff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 2,
                      border: '3px solid #f0f0f0',
                    }}>
                      <img
                        src="https://mycareersview.com/afile/mcv15851_ChandigarhUniversity(CU).jpg"
                        alt="Chandigarh University Logo"
                        style={{
                          width: '72px',
                          height: '72px',
                          borderRadius: '50%',
                          objectFit: 'contain',
                        }}
                      />
                    </div>
                  </div>
                  
                  {/* University Name */}
                  <div style={{
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: '0',
                    marginBottom: '8px',
                    padding: '0 4px'
                  }}>
                    <div style={{
                      textAlign: 'center',
                      fontWeight: 'bold',
                      letterSpacing: '0.5px',
                      fontSize: '14px',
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
                      Chandigarh University
                    </div>
                  </div>
                  
                  {/* Course Title */}
                  <div style={{
                    height: '50px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '6px',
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
                      margin: 0,
                    }}>
                      {program.course_name || program.course}
                    </h4>
                  </div>
                  
                  {/* Degree/Program */}
                  <div style={{
                    height: '22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '8px',
                  }}>
                    <p style={{
                      fontSize: '13px',
                      color: '#444',
                      fontWeight: 500,
                      margin: 0,
                    }}>
                      {program.course || program.degree}
                    </p>
                  </div>
                  
                  {/* Course Meta Info */}
                  <div style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    minHeight: '140px',
                  }}>
                    <div style={{
                      fontSize: '12px',
                      color: '#555',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, 1fr)',
                      gap: '8px',
                      justifyContent: 'center',
                      marginBottom: '12px',
                      lineHeight: '1.4',
                      padding: '0 4px'
                    }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        📄 {program.duration_value} {program.duration_unit}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        👤 {program.schedule_type || 'N/A'}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        💻 {program.mode_of_program || 'N/A'}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        ₹ {formatPrice(program.price_amount, program.currency, program.price_period)}
                      </span>
                      {program.specialization && (
                        <span style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '4px',
                          gridColumn: 'span 2',
                          justifyContent: 'center',
                          marginTop: '4px'
                        }}>
                          🎯 {program.specialization}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '10px',
                    marginTop: 'auto',
                    paddingTop: '10px',
                    borderTop: '1px solid #f0f0f0'
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                      <button 
                        onClick={(e) => handleApplyClick(program, e)}
                        style={{
                          background: '#000',
                          color: 'white',
                          padding: '10px 14px',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '13px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'background 0.3s ease',
                          flex: 1,
                          minHeight: '40px',
                          width: '100%'
                        }}
                        onMouseEnter={(e) => e.target.style.background = '#333'}
                        onMouseLeave={(e) => e.target.style.background = '#000'}
                      >
                        Apply
                      </button>
                    </div>
                    
                    <div style={{ width: '10px' }} />
                    
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                      <button 
                        onClick={() => handleDetails(program)}

                        style={{
                          background: '#20ad96',
                          color: 'white',
                          padding: '10px 14px',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '13px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'background 0.3s ease',
                          flex: 1,
                          minHeight: '40px',
                          width: '100%'
                        }}
                        onMouseEnter={(e) => e.target.style.background = '#1c8c7a'}
                        onMouseLeave={(e) => e.target.style.background = '#20ad96'}
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* View All Programs Button */}
            <div style={{ textAlign: 'center', marginTop: '40px' }}>
              <button 
                onClick={handleExplorePrograms}
                style={{
                  background: 'linear-gradient(135deg, #2c5282, #38a169)',
                  color: 'white',
                  border: 'none',
                  padding: '16px 40px',
                  borderRadius: '50px',
                  fontSize: '1.1rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  boxShadow: '0 8px 25px rgba(44, 82, 130, 0.4)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-5px)';
                  e.target.style.boxShadow = '0 12px 35px rgba(44, 82, 130, 0.6)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 8px 25px rgba(44, 82, 130, 0.4)';
                }}
              >
                View All Chandigarh University Programs
              </button>
            </div>
          </>
        )}
      </div>

      {/* Facilities Innovation */}
      <div className="facilities-innovation">
        <div className="section-header">
          <h2>World-Class Facilities</h2>
          <p>Experience learning in an environment designed for excellence</p>
        </div>

        <div className="facilities-showcase">
          {universityData.facilities.slice(0, 6).map((facility, idx) => (
            <div key={idx} className="facility-innovation-card">
              <div className="facility-visual">
                <span className="facility-emoji">{facility.icon}</span>
                <div className="facility-bg-pattern"></div>
              </div>
              <div className="facility-content">
                <h3>{facility.title}</h3>
                <p>{facility.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements Innovation */}
      <div className="achievements-innovation">
        <div className="section-header">
          <h2>Recognition & Achievements</h2>
          <p>Celebrating excellence in education and innovation</p>
        </div>

        <div className="achievements-showcase">
          {universityData.achievements.map((achievement, idx) => (
            <div key={idx} className="achievement-innovation-item">
              <div className="achievement-icon">
                <FaStar />
              </div>
              <div className="achievement-content">
                <p>{achievement}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Innovation CTA */}
      <div className="innovation-cta">
        <div className="cta-content">
          <h2>Ready to Shape Your Future?</h2>
          <p>Join Chandigarh University and be part of the next generation of innovators and leaders.</p>
          <div className="cta-buttons">
            <button className="cta-primary" onClick={handleExplorePrograms}>
              Explore All Programs
              <FaGraduationCap />
            </button>
            <button 
              className="cta-secondary"
              onClick={() => navigate('/programs')}
            >
              Browse Other Universities
            </button>
          </div>
        </div>
        <div className="cta-visual">
          <div className="innovation-graphic"></div>
        </div>
      </div>

      <Footer />
      
      {/* Add CSS for spinner animation */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}