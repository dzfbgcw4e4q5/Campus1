// Amity_Info.jsx - ULTRA PREMIUM 2025 REDESIGN (Header & Footer 100% Original)
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaAward, FaUsers, FaGraduationCap,
  FaCheckCircle, FaLaptopCode, FaRocket, FaGlobe, FaUserGraduate, FaTrophy, FaBuilding
} from 'react-icons/fa';
import Footer from '../components/Footer';
import { BASE_URL } from '../config'; // Import BASE_URL from config
import './Amity_Info.css';

export default function Amity_Info() {
  const [activeTab, setActiveTab] = useState('overview');
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  // Use the same API base as in your Programs.js
  const API_BASE = `${BASE_URL}/api`;

  useEffect(() => {
    const tab = new URLSearchParams(location.search).get('tab') || 'overview';
    setActiveTab(tab);
  }, [location.search]);

  useEffect(() => {
    if (activeTab === 'programs') {
      fetchAmityPrograms();
    }
  }, [activeTab]);

  const fetchAmityPrograms = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch programs for Amity University - using the same pattern as Programs.js
      const queryParams = new URLSearchParams();
      queryParams.append('university_name', 'Amity University');
      
      console.log('Fetching Amity programs from:', `${API_BASE}/programs?${queryParams}`);
      
      const response = await fetch(`${API_BASE}/programs?${queryParams}`);
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Amity programs received:', data.length);
      
      // Filter out "On Hold" programs and ensure we have active programs
      const activePrograms = data.filter(program => program.status === "Active");
      console.log('Active Amity programs:', activePrograms.length);
      
      setPrograms(activePrograms);
      
    } catch (err) {
      console.error('Error fetching Amity programs:', err);
      setError(err.message || 'Failed to load programs. Please try again.');
      
      // Fallback to dummy data if API fails (for testing)
      if (process.env.NODE_ENV === 'development') {
        console.log('Using fallback dummy data for Amity programs');
        setPrograms(getDummyAmityPrograms());
        setError('');
      }
    } finally {
      setLoading(false);
    }
  };

  // Fallback dummy data for Amity University
  const getDummyAmityPrograms = () => {
    return [
      {
        id: 1,
        course_name: "Master of Business Administration",
        course: "MBA",
        duration_value: "2",
        duration_unit: "years",
        schedule_type: "Weekdays",
        mode_of_program: "Hybrid",
        price_amount: "420000",
        currency: "INR",
        price_period: "per_year",
        specialization: "Marketing",
        language: "English"
      },
      {
        id: 2,
        course_name: "Bachelor of Computer Applications",
        course: "BCA",
        duration_value: "3",
        duration_unit: "years",
        schedule_type: "Weekdays",
        mode_of_program: "Offline",
        price_amount: "170000",
        currency: "INR",
        price_period: "per_year",
        specialization: "Software Development",
        language: "English"
      },
      {
        id: 3,
        course_name: "Bachelor of Business Administration",
        course: "BBA",
        duration_value: "3",
        duration_unit: "years",
        schedule_type: "Weekdays",
        mode_of_program: "Offline",
        price_amount: "190000",
        currency: "INR",
        price_period: "per_year",
        specialization: "Finance",
        language: "English"
      },
      {
        id: 4,
        course_name: "Master of Computer Applications",
        course: "MCA",
        duration_value: "2",
        duration_unit: "years",
        schedule_type: "Both",
        mode_of_program: "Hybrid",
        price_amount: "360000",
        currency: "INR",
        price_period: "per_year",
        specialization: "Data Science",
        language: "English"
      },
      {
        id: 5,
        course_name: "Bachelor of Commerce",
        course: "B.Com",
        duration_value: "3",
        duration_unit: "years",
        schedule_type: "Weekdays",
        mode_of_program: "Offline",
        price_amount: "150000",
        currency: "INR",
        price_period: "per_year",
        specialization: "Accounting",
        language: "English"
      }
    ];
  };

  const formatPrice = (amount, currency, period) => {
  if (!amount) return 'Price on request';
  const formatted = Number(amount).toLocaleString();
  const currencySymbol = currency === "INR" ? '₹' : currency || '₹';
  const periodText = period ? `/${period.replace('per_', '').replace('_', ' ')}` : '';
  return `${currencySymbol} ${formatted}${periodText}`;
};


  const handleProgramClick = (program) => {
    navigate('/program-details', { state: { program } });
  };

  const handleApplyClick = (program, e) => {
    e.stopPropagation(); // Prevent card click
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

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FaBuilding },
    { id: 'why', label: 'Why Amity', icon: FaTrophy },
    { id: 'programs', label: 'Programs', icon: FaLaptopCode },
    { id: 'online-mba', label: 'Online MBA', icon: FaRocket },
    { id: 'campus', label: 'Campus Life', icon: FaGlobe },
    { id: 'placement', label: 'Placements', icon: FaTrophy },
  ];

  return (
    <div className="amity-premium-wrapper">

      {/* ==================== ORIGINAL HEADER - 100% UNTOUCHED ==================== */}
      <header className="amity-hero">
        <div className="amity-hero-overlay"></div>
        <div className="amity-hero-content">
          <img
            src="https://upload.wikimedia.org/wikipedia/en/f/ff/Amity_University_logo.png"
            alt="Amity University Logo"
            className="amity-logo"
          />
          <h1>Amity University</h1>
        </div>
      </header>

      {/* ==================== NEW PREMIUM TABS ==================== */}
      <nav className="premium-tabs">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={activeTab === tab.id ? 'premium-tab active' : 'premium-tab'}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon className="tab-icon" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ==================== ALL NEW CONTENT SECTIONS ==================== */}
      <main className="premium-content">

        {activeTab === 'overview' && (
          <section className="section-glass">
            <div className="floating-card">
              <h2>India's Most Future-Ready University</h2>
              <p className="lead-text">500-Acre Hi-Tech Campus • 400+ Programs • 96% Placement Record • 1000+ Patents Filed</p>
              <div className="stats-grid">
                <div className="stat"><span>15</span>Global Campuses</div>
                <div className="stat"><span>300K+</span>Strong Alumni</div>
                <div className="stat"><span>2280+</span>Recruiters</div>
                <div className="stat"><span>#1</span>Online MBA India</div>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'why' && (
          <section className="section-gradient">
            <h2>Why Amity Stands Apart</h2>
            <div className="why-grid">
              {[
                "NAAC A+ & UGC Recognized",
                "QS Asia University Rankings",
                "Only Indian Online Uni Ranked by QS & THE",
                "Faculty from IITs, IIMs & Ivy League",
                "Live Industry Projects & Virtual Internships",
                "Prof. AMI – 24×7 AI Tutor",
                "WES Approved Global Degree"
              ].map((item, i) => (
                <div key={i} className="why-card">
                  <FaCheckCircle className="check-icon" />
                  <p>{item}</p>
                </div>
              ))}
            </div>
          </section>
        )}

       {activeTab === 'programs' && (
  <section className="section-glass">
    <h2>Programs</h2>
    
    {loading ? (
      <div style={{ textAlign: 'center', padding: '40px', color: 'white' }}>
        <div style={{ 
          display: 'inline-block',
          width: '50px',
          height: '50px',
          border: '3px solid rgba(255,255,255,0.3)',
          borderTop: '3px solid #fcd34d',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          marginBottom: '20px'
        }}></div>
        <p>Loading Amity University programs...</p>
      </div>
    ) : error ? (
      <div style={{ textAlign: 'center', padding: '40px', color: '#ff6b6b' }}>
        <p>{error}</p>
        <button 
          onClick={fetchAmityPrograms}
          style={{
            marginTop: '20px',
            padding: '10px 20px',
            background: '#c41e3a',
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
      <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.7)' }}>
        <p>No programs currently available for Amity University.</p>
        <button 
          onClick={() => navigate('/programs')}
          style={{
            marginTop: '20px',
            padding: '10px 20px',
            background: '#c41e3a',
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
        }}>{programs.map((program, index) => (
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
      width: '100%', // Full width of grid cell
      maxWidth: '320px', // Increased width
      margin: '0 auto',
      height: 'auto', // Let content determine height
      minHeight: '450px', // Reduced from 520px
      maxHeight: '480px', // Set maximum height
      cursor: 'pointer',
      overflow: 'hidden' // Prevent content overflow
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
    {/* Course Image Section - Reduced height */}
    <div style={{
      position: 'relative',
      borderRadius: '8px',
      overflow: 'visible',
      height: '140px', // Reduced from 160px
      backgroundColor: '#f9f9f9',
      marginBottom: '50px' // Reduced from 60px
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
      
      {/* Logo Container - Adjusted position */}
      <div style={{
        position: 'absolute',
        top: '100%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '80px', // Slightly larger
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
          src="https://upload.wikimedia.org/wikipedia/en/f/ff/Amity_University_logo.png"
          alt="Amity University Logo"
          style={{
            width: '72px',
            height: '72px',
            borderRadius: '50%',
            objectFit: 'contain',
          }}
        />
      </div>
    </div>
    
    {/* University Name - Reduced height */}
    <div style={{
      height: '40px', // Reduced from 44px
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: '0', // Removed top margin since logo is now centered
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
        Amity University
      </div>
    </div>
    
    {/* Course Title - Reduced height */}
    <div style={{
      height: '50px', // Reduced from 60px
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '6px', // Reduced
      padding: '0 4px'
    }}>
      <h4 style={{
        color: '#002147',
        fontSize: '16px', // Slightly smaller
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
    
    {/* Degree/Program - Reduced height */}
    <div style={{
      height: '22px', // Reduced from 24px
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '8px',
    }}>
      <p style={{
        fontSize: '13px', // Slightly smaller
        color: '#444',
        fontWeight: 500,
        margin: 0,
      }}>
        {program.course || program.degree}
      </p>
    </div>
    
    {/* Course Meta Info - More compact */}
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      minHeight: '140px', // Ensure minimum height
    }}>
      <div style={{
        fontSize: '12px', // Smaller font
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
            gridColumn: 'span 2', // Make specialization span full width
            justifyContent: 'center',
            marginTop: '4px'
          }}>
            🎯 {program.specialization}
          </span>
        )}
      </div>
    </div>
    
    {/* Action Buttons - Adjusted padding */}
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      gap: '10px', // Slightly smaller gap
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
            padding: '10px 14px', // Reduced padding
            border: 'none',
            borderRadius: '8px',
            fontSize: '13px', // Smaller font
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'background 0.3s ease',
            flex: 1,
            minHeight: '40px', // Reduced height
            width: '100%'
          }}
          onMouseEnter={(e) => e.target.style.background = '#333'}
          onMouseLeave={(e) => e.target.style.background = '#000'}
        >
          Apply
        </button>
      </div>
      
      <div style={{ width: '10px' }} /> {/* Reduced gap */}
      
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
        <button 
          onClick={() => handleDetails(program)}
          style={{
            background: '#20ad96',
            color: 'white',
            padding: '10px 14px', // Reduced padding
            border: 'none',
            borderRadius: '8px',
            fontSize: '13px', // Smaller font
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'background 0.3s ease',
            flex: 1,
            minHeight: '40px', // Reduced height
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
            onClick={() => navigate('/programs?university_name=Amity University')}
            style={{
              background: 'linear-gradient(135deg, #c41e3a, #fcd34d)',
              color: 'white',
              border: 'none',
              padding: '16px 40px',
              borderRadius: '50px',
              fontSize: '1.1rem',
              fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.3s',
              boxShadow: '0 8px 25px rgba(196, 30, 58, 0.4)'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-5px)';
              e.target.style.boxShadow = '0 12px 35px rgba(196, 30, 58, 0.6)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 8px 25px rgba(196, 30, 58, 0.4)';
            }}
          >
            View All Amity University Programs
          </button>
        </div>
      </>
    )}
    
    {/* Add CSS for spinner animation */}
    <style>{`
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `}</style>
  </section>
)}


        {activeTab === 'online-mba' && (
          <section className="section-dark">
            <div className="mba-hero">
              <h2>India's #1 Ranked Online MBA</h2>
              <p className="mba-subtitle">QS Ranked • UGC Approved • WES Accepted • AI-Powered Platform</p>
              <div className="mba-features">
                <div>Prof. AMI – Your Personal AI Tutor</div>
                <div>Gamified Learning & Simulations</div>
                <div>Live Industry Masterclasses</div>
                <div>Virtual Internships & Projects</div>
                <div>18 Cutting-Edge Specializations</div>
                <div>Global Recognition</div>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'campus' && (
          <section className="section-gradient">
            <h2>Life Beyond Classroom</h2>
            <div className="campus-grid">
              {[
                "Olympic-Size Swimming Pool",
                "Apple & Microsoft Innovation Labs",
                "500+ Research Labs",
                "International Sports Complex",
                "Fully AC Hostels with Attached Washrooms",
                "24×7 Medical Center & Ambulance"
              ].map((item, i) => (
                <div key={i} className="campus-item">
                  <FaCheckCircle />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'placement' && (
          <section className="section-dark">
            <h2>Highest ₹61.75 LPA • Average ₹6–8 LPA</h2>
            <div className="placement-marquee">
              {["Google", "Microsoft", "Amazon", "Deloitte", "Accenture", "TCS", "EY", "KPMG", "Infosys", "Cognizant", "Wipro", "HCL"].map((c, i) => (
                <span key={i}>{c}</span>
              ))}
            </div>
            <p style={{marginTop: '40px', fontSize: '1.4rem', opacity: 0.9}}>
              2280+ Companies Visited in 2024–25
            </p>
          </section>
        )}

      </main>

      {/* Admission Process Section */}
      <section className="section-glass">
        <h2>Admission Process & Requirements</h2>
        <div className="admission-process">
          <div className="admission-steps">
            {[
              {
                step: "1",
                title: "Check Eligibility",
                description: "Review program-wise eligibility criteria and requirements",
                details: ["Minimum 60% marks in qualifying exam", "Age criteria as per program requirements", "Program-specific prerequisites"]
              },
              {
                step: "2", 
                title: "Online Application",
                description: "Fill out the online application form with accurate details",
                details: ["Register on Amity admission portal", "Upload required documents", "Pay application fee online"]
              },
              {
                step: "3",
                title: "Entrance Exam",
                description: "Appear for Amity written test or relevant entrance exam",
                details: ["Amity JEE for engineering programs", "CAT/MAT for management programs", "University-specific tests for other courses"]
              },
              {
                step: "4",
                title: "Interview & Group Discussion",
                description: "Participate in PI/GD rounds for final selection",
                details: ["Personal interview with faculty", "Group discussion for management programs", "Portfolio presentation for design courses"]
              },
              {
                step: "5",
                title: "Fee Payment & Confirmation",
                description: "Pay acceptance fee and confirm your admission",
                details: ["Pay initial fee to confirm seat", "Submit original documents", "Complete registration process"]
              }
            ].map((item, index) => (
              <div key={index} className="admission-step-card">
                <div className="step-number">{item.step}</div>
                <div className="step-content">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <ul>
                    {item.details.map((detail, i) => (
                      <li key={i}>{detail}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== ORIGINAL FOOTER CTA - 100% UNTOUCHED ==================== */}
      <section className="amity-final-cta">
        <h2>Join India's Most Trusted University</h2>
        <p>Be part of 180,000+ success stories</p>
        <div className="amity-contact-info">
          <p><FaPhoneAlt /> +91-120-444-5444 / 4713600</p>
          <p><FaEnvelope /> admissions@amity.edu</p>
          <p><FaMapMarkerAlt /> Sector-125, Noida – 201313 (Delhi-NCR)</p>
        </div>
        <a
          href="/programs?university_name=Amity University"
          className="amity-official-btn"
        >
          Explore Programs
        </a>
      </section>

      <Footer />
      
    </div>
  );
}