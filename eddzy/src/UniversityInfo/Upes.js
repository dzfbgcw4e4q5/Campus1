import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope, FaFlask, FaUsers, FaGlobe, FaLaptop, FaDumbbell, FaHeartbeat, FaUtensils, FaBed, FaBriefcase, FaBus } from 'react-icons/fa';
import Footer from '../components/Footer';
import './Upes.css';
import { BASE_URL } from '../config';

const API_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}/api`;
const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || `${BASE_URL}`;
const getImageUrl = (u) => (!u ? "" : u.startsWith("http") ? u : `${API_ORIGIN}${u}`);

export default function UPES_Info() {
   const navigate = useNavigate();
   const location = useLocation();
   const [activeTab, setActiveTab] = useState('about');
   const [hoveredCard, setHoveredCard] = useState(null);
   const [activeSection, setActiveSection] = useState(0);
   const [activePopup, setActivePopup] = useState(null);
   
   // API states for programs
   const [programs, setPrograms] = useState([]);
   const [programsLoading, setProgramsLoading] = useState(false);
   const [programsError, setProgramsError] = useState("");

  useEffect(() => {
      const params = new URLSearchParams(location.search);
      const section = params.get('section');
      if (section) {
        setActiveSection(parseInt(section));
      }
    }, [location.search]);

  // Fetch UPES programs when the popup is opened
  useEffect(() => {
    if (activePopup === 'programs') {
      fetchUPESPrograms();
    }
  }, [activePopup]);

  const fetchUPESPrograms = async () => {
    setProgramsLoading(true);
    setProgramsError("");
    try {
      // Fetch programs for UPES using the dedicated endpoint
      const universityName = 'UPES';
      console.log('Fetching UPES programs from:', `${API_BASE}/programs/university/${encodeURIComponent(universityName)}`);
      
      const response = await fetch(`${API_BASE}/programs/university/${encodeURIComponent(universityName)}`);
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('UPES programs received:', data.length);
      
      // Filter out "On Hold" programs and ensure we have active programs
      const activePrograms = data.filter(program => program.status === "Active");
      console.log('Active UPES programs:', activePrograms.length);
      
      setPrograms(activePrograms);
      
    } catch (err) {
      console.error('Error fetching UPES programs:', err);
      setProgramsError(err.message || 'Failed to load programs. Please try again.');
      
      // Fallback to dummy data if API fails (for testing)
      if (process.env.NODE_ENV === 'development') {
        console.log('Using fallback dummy data for UPES programs');
        // setPrograms(getDummyUPESPrograms());
        setProgramsError('');
      }
    } finally {
      setProgramsLoading(false);
    }
  };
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
    navigate('/program-details', { state: { program } });
  };

  // Handle apply click
  const handleApplyClick = (program, e) => {
    e.stopPropagation();
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate("/enroll", { state: { program } });
    } else {
      navigate("/student-login");
    }
  };

  const universityData = {
    name: 'University of Petroleum and Energy Studies',
    shortName: 'UPES',
    established: '2003',
    ranking: '#101-150 in India (NIRF 2024)',
    location: 'Dehradun, Uttarakhand, India',
    website: 'www.upes.ac.in',
    phone: '+91-135-2101000',
    email: 'admissions@upes.ac.in',
    logo: 'https://www.upes.ac.in/wp-content/themes/upes/images/logo.png',
    coverImage: 'https://www.collegeinfoindia.com/wp-content/uploads/2022/10/UPES.jpg',
    about: 'University of Petroleum and Energy Studies (UPES) is India\'s first energy university and Asia\'s first and only university dedicated to the energy sector. Established in 2003, UPES offers specialized programs in oil & gas, power, infrastructure, transportation, and renewable energy sectors.',
    vision: 'To be the leading energy university in Asia, fostering innovation and excellence in energy education and research.',
    mission: 'To develop industry-ready professionals through specialized education, cutting-edge research, and strong industry partnerships in the energy and allied sectors.',
    keyHighlights: [
      'India\'s First Energy University',
      'Asia\'s First University Dedicated to Energy Sector',
      'NAAC Accreditation with A Grade',
      'Industry-Aligned Curriculum',
      'State-of-the-art Infrastructure',
      'Strong Industry Partnerships',
      'International Collaborations',
      'Research Excellence'
    ],
    programs: [
      { name: 'Bachelor of Technology (B.Tech)', duration: '4 Years', fields: ['Computer Science', 'Petroleum', 'Mechanical', 'Electrical', 'Civil', 'Chemical', 'Aerospace', 'Automotive'] },
      { name: 'Master of Technology (M.Tech)', duration: '2 Years', fields: ['Petroleum', 'Renewable Energy', 'Power Systems', 'Infrastructure'] },
      { name: 'Bachelor of Business Administration (BBA)', duration: '3 Years', fields: ['Oil & Gas Management', 'Energy Trading', 'Aviation Management', 'Logistics'] },
      { name: 'Master of Business Administration (MBA)', duration: '2 Years', fields: ['Energy Management', 'Power Management', 'Infrastructure Management'] },
      { name: 'Bachelor of Science (B.Sc)', duration: '3 Years', fields: ['Physics', 'Chemistry', 'Mathematics', 'Geology'] },
      { name: 'Master of Science (M.Sc)', duration: '2 Years', fields: ['Physics', 'Chemistry', 'Geology', 'Environmental Science'] },
      { name: 'Bachelor of Design (B.Des)', duration: '4 Years', fields: ['Product Design', 'Transportation Design', 'Interaction Design'] },
      { name: 'Bachelor of Planning (B.Plan)', duration: '4 Years', fields: ['Urban Planning', 'Infrastructure Planning'] }
    ],
    facilities: [
      {
        icon: FaFlask,
        title: 'Research Labs',
        description: 'Advanced laboratories for petroleum, renewable energy, and engineering research'
      },
      {
        icon: FaLaptop,
        title: 'Computer Labs',
        description: 'High-performance computing facilities with latest software and hardware'
      },
      {
        icon: FaBook,
        title: 'Library',
        description: 'Central library with extensive collection of books, journals, and digital resources'
      },
      {
        icon: FaDumbbell,
        title: 'Sports Complex',
        description: 'Comprehensive sports facilities including gymnasium, courts, and fields'
      },
      {
        icon: FaHeartbeat,
        title: 'Health Center',
        description: '24/7 medical facilities with qualified doctors and emergency services'
      },
      {
        icon: FaUtensils,
        title: 'Cafeteria',
        description: 'Multiple dining options serving nutritious and hygienic food'
      },
      {
        icon: FaBed,
        title: 'Hostel',
        description: 'Comfortable accommodation with modern amenities and security'
      },
      {
        icon: FaBriefcase,
        title: 'Career Center',
        description: 'Dedicated placement cell with industry connections and training programs'
      },
      {
        icon: FaBus,
        title: 'Transportation',
        description: 'Safe and reliable transportation services for students and staff'
      },
      {
        icon: FaUsers,
        title: 'Community',
        description: '44-acre modern campus with green surroundings and vibrant student community'
      }
    ],
    achievements: [
      'NAAC A Grade Accreditation',
      'Ranked #101-150 in India (NIRF 2024)',
      'Industry Partnerships with 200+ Companies',
      '95%+ Placement Rate',
      'International Collaborations with Global Universities',
      'Research Publications in Reputed Journals',
      'Patents Filed in Energy Sector',
      'Awards for Innovation and Excellence'
    ],
    internationalPartners: [
      { name: 'University of Aberdeen', country: 'UK' },
      { name: 'Texas A&M University', country: 'USA' },
      { name: 'University of Petroleum & Energy Studies', country: 'China' },
      { name: 'University of Stavanger', country: 'Norway' },
      { name: 'University of Houston', country: 'USA' },
      { name: 'University of Regina', country: 'Canada' }
    ],
    placements: {
      placementRate: '95%',
      averageSalary: '₹6.5 LPA',
      highestSalary: '₹45 LPA',
      topRecruiters: ['Tata Consultancy Services', 'Wipro', 'Infosys', 'Accenture', 'IBM', 'Microsoft'],
      placementStats: [
        { year: '2023', placed: '4500+', companies: '300+' },
        { year: '2022', placed: '4200+', companies: '280+' },
        { year: '2021', placed: '4000+', companies: '250+' }
      ]
    },
    prominentRecruiters: [
      { name: 'Tata Consultancy Services', logo: 'https://brandlogos.net/wp-content/uploads/2022/07/tcs-logo_brandlogos.net_6n65r-512x512.png', sector: 'IT Services' },
      { name: 'Wipro', logo: '/index/wipro.png', sector: 'IT Services' },
      { name: 'Infosys', logo: 'https://brandlogos.net/wp-content/uploads/2022/07/infosys-logo_brandlogos.net_6n65r-512x512.png', sector: 'IT Services' },
      { name: 'Accenture', logo: 'https://brandlogos.net/wp-content/uploads/2022/07/accenture-logo_brandlogos.net_6n65r-512x512.png', sector: 'Consulting' },
      { name: 'IBM', logo: 'https://brandlogos.net/wp-content/uploads/2022/07/ibm-logo_brandlogos.net_6n65r-512x512.png', sector: 'Technology' },
      { name: 'Microsoft', logo: 'https://brandlogos.net/wp-content/uploads/2022/07/microsoft-logo_brandlogos.net_6n65r-512x512.png', sector: 'Technology' },
      { name: 'Reliance Industries', logo: 'https://brandlogos.net/wp-content/uploads/2022/07/reliance-logo_brandlogos.net_6n65r-512x512.png', sector: 'Energy' },
      { name: 'Adani Group', logo: 'https://brandlogos.net/wp-content/uploads/2022/07/adani-logo_brandlogos.net_6n65r-512x512.png', sector: 'Conglomerate' },
      { name: 'NTPC', logo: 'https://brandlogos.net/wp-content/uploads/2022/07/ntpc-logo_brandlogos.net_6n65r-512x512.png', sector: 'Power' },
      { name: 'GAIL', logo: 'https://brandlogos.net/wp-content/uploads/2022/07/gail-logo_brandlogos.net_6n65r-512x512.png', sector: 'Energy' },
      { name: 'ONGC', logo: 'https://brandlogos.net/wp-content/uploads/2022/07/ongc-logo_brandlogos.net_6n65r-512x512.png', sector: 'Oil & Gas' },
      { name: 'IOCL', logo: 'https://brandlogos.net/wp-content/uploads/2022/07/indian-oil-logo_brandlogos.net_6n65r-512x512.png', sector: 'Oil & Gas' },
      { name: 'Genpact', logo: '/index/Genpact.png', sector: 'IT Services' },
      { name: 'Google', logo: '/index/Google.png', sector: 'Technology' },
      { name: 'Infocepts', logo: '/index/infocepts.png', sector: 'IT Services' },
      { name: 'Sykes', logo: '/index/Sykes.png', sector: 'IT Services' },
      { name: 'Tech Mahindra', logo: '/index/TechMahindra.png', sector: 'IT Services' },
      { name: 'Teleperformance', logo: '/index/Teleperformance.png', sector: 'IT Services' }
    ],
    stats: [
      { number: '21+', label: 'Years of Excellence' },
      { number: '15000+', label: 'Students' },
      { number: '200+', label: 'Programs' },
      { number: '95%', label: 'Placement Rate' }
    ]
  };

  const handleExplorePrograms = () => {
    navigate('/programs?university_name=University of Petroleum and Energy Studies');
  };

  return (
    <div className="university-info-page">
      {/* Hero Section */}
      <div className="upes-hero-section">
        <div className="upes-hero-bg" style={{ backgroundImage: `url(${universityData.coverImage})` }}>
          <div className="upes-hero-overlay">
            <div className="upes-hero-content">
              <div className="upes-title-block">
                <h1 className="upes-main-title">{universityData.name}</h1>
                <div className="upes-subtitle-line">
                  <span className="upes-location">{universityData.location}</span>
                  <span className="upes-divider">•</span>
                  <span className="upes-established">Established {universityData.established}</span>
                </div>
              </div>
              <div className="upes-energy-tag">
                <span>India's First Energy University</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="upes-about-section">
        <div className="upes-container">
          <h2 className="upes-section-title">About UPES</h2>
          <p className="upes-about-text">
            UPES is the University of Petroleum and Energy Studies, a private, multidisciplinary university in Dehradun, India, established in 2003. It is known for its specialized programs in the energy sector but also offers a wide range of courses in areas like computer science, law, and business. The university is ranked internationally and offers numerous undergraduate, postgraduate, and PhD programs with a focus on both academic and practical learning.
          </p>
        </div>
      </div>

      {/* Quick Access Grid */}
      <div className="upes-quick-access-section">
        <div className="upes-container">
          <h2 className="upes-section-title upes-explore-title">Explore UPES</h2>
          <div className="upes-quick-access-grid">
            <div className="upes-access-card" onClick={() => setActivePopup('programs')}>
              <div className="upes-access-icon">
                <FaBook />
              </div>
              <h3>Academic Programs</h3>
              <p>Discover our diverse range of specialized programs in energy and technology sectors.</p>
            </div>
            <div className="upes-access-card" onClick={() => setActivePopup('facilities')}>
              <div className="upes-access-icon">
                <FaMapMarkerAlt />
              </div>
              <h3>Campus Facilities</h3>
              <p>Explore our state-of-the-art campus infrastructure and modern amenities.</p>
            </div>
            <div className="upes-access-card" onClick={() => setActivePopup('achievements')}>
              <div className="upes-access-icon">
                <FaAward />
              </div>
              <h3>Key Achievements</h3>
              <p>Learn about our milestones, accreditations, and industry recognition.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Energy Focus Section */}
      <div className="upes-energy-focus">
        <div className="upes-container">
          <h2 className="upes-section-title">Energy & Technology Excellence</h2>
          <div className="upes-focus-grid">
            <div className="upes-focus-card">
              <div className="upes-card-icon">
                <FaFlask />
              </div>
              <h3>Research & Innovation</h3>
              <p>Leading research in energy sectors with cutting-edge facilities and global collaborations.</p>
            </div>
            <div className="upes-focus-card">
              <div className="upes-card-icon">
                <FaGraduationCap />
              </div>
              <h3>Industry-Aligned Programs</h3>
              <p>Specialized curriculum designed with industry partners for real-world applications.</p>
            </div>
            <div className="upes-focus-card">
              <div className="upes-card-icon">
                <FaGlobe />
              </div>
              <h3>Global Partnerships</h3>
              <p>International collaborations with leading energy companies and academic institutions.</p>
            </div>
          </div>
        </div>
      </div>

      {/* International Partners */}
      <div className="upes-partners-section">
        <div className="upes-container">
          <h2 className="upes-section-title">International Partners</h2>
          <div className="upes-partners-grid">
            {universityData.internationalPartners.map((partner, idx) => (
              <div key={idx} className="upes-partner-card">
                <h4>{partner.name}</h4>
                <p>{partner.country}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Placements */}
      <div className="upes-placements-section">
        <div className="upes-container">
          <h2 className="upes-section-title">Placements & Career</h2>
          <div className="upes-placements-stats">
            <div className="upes-placement-stat">
              <div className="upes-stat-number">{universityData.placements.placementRate}</div>
              <div className="upes-stat-label">Placement Rate</div>
            </div>
            <div className="upes-placement-stat">
              <div className="upes-stat-number">{universityData.placements.averageSalary}</div>
              <div className="upes-stat-label">Average Salary</div>
            </div>
            <div className="upes-placement-stat">
              <div className="upes-stat-number">{universityData.placements.highestSalary}</div>
              <div className="upes-stat-label">Highest Salary</div>
            </div>
          </div>
          <div className="upes-placement-details">
            <div className="upes-placement-history">
              <h3>Placement Statistics</h3>
              <div className="upes-placement-table">
                {universityData.placements.placementStats.map((stat, idx) => (
                  <div key={idx} className="upes-placement-row">
                    <span className="upes-year">{stat.year}</span>
                    <span className="upes-placed">{stat.placed} Students Placed</span>
                    <span className="upes-companies">{stat.companies} Companies</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="upes-top-recruiters">
              <h3>Top Recruiters</h3>
              <div className="upes-recruiters-list">
                {universityData.placements.topRecruiters.map((recruiter, idx) => (
                  <span key={idx} className="upes-recruiter-badge">{recruiter}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Prominent Recruiters */}
      <div className="upes-recruiters-section">
        <div className="upes-container">
          <h2 className="upes-section-title">Prominent Recruiters</h2>
          <div className="upes-recruiters-showcase">
            {universityData.prominentRecruiters.map((recruiter, idx) => (
              <div key={idx} className="upes-recruiter-card">
                <div className="upes-recruiter-logo">
                  <img
                    src={recruiter.logo}
                    alt={recruiter.name}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentNode.innerHTML = '<div class="upes-logo-placeholder">' + recruiter.name.charAt(0) + '</div>';
                    }}
                  />
                </div>
                <h4>{recruiter.name}</h4>
                <p>{recruiter.sector}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact CTA */}
      <div className="upes-contact-section">
        <div className="upes-container">
          <h2>Ready to Power Your Future?</h2>
          <p>Join India's leading energy university and be part of the energy revolution.</p>
          <div className="upes-contact-actions">
            <button className="upes-contact-btn upes-programs-btn" onClick={handleExplorePrograms}>
              <FaGraduationCap /> View Programs
            </button>
          </div>
        </div>
      </div>

      {/* Popup Modals */}
      {activePopup && (
        <div className="upes-modal-overlay" onClick={() => setActivePopup(null)}>
          <div className="upes-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="upes-modal-close" onClick={() => setActivePopup(null)}>
              ×
            </button>

            {activePopup === 'programs' && (
              <div className="upes-modal-body">
                <h2>Academic Programs</h2>
                
                {programsLoading ? (
                  <div className="upes-loading-container">
                    <div className="upes-spinner"></div>
                    <p>Loading UPES programs...</p>
                  </div>
                ) : programsError ? (
                  <div className="upes-error-container">
                    <p>{programsError}</p>
                    <button 
                      onClick={() => setActivePopup(null)}
                      className="upes-close-button"
                    >
                      Close
                    </button>
                  </div>
                ) : programs.length === 0 ? (
                  <div className="upes-no-programs-container">
                    <p>No programs currently available for UPES.</p>
                    <button 
                      onClick={() => navigate('/programs')}
                      className="upes-browse-button"
                    >
                      Browse All Programs
                    </button>
                  </div>
                ) : (
                  <div className="upes-programs-modal-list">
                    {programs.map((program, idx) => (
                      <div key={idx} className="upes-program-card">
                        <div className="upes-program-image">
                          <img
                            src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=400&q=60"
                            alt={program.course_name}
                          />
                          <div className="upes-program-logo-container">
                            <div className="upes-program-logo">UPES</div>
                          </div>
                        </div>
                        
                        {/* <div className="upes-university-name-container">
                          <div className="upes-university-name">UPES</div>
                        </div> */}
                        
                        <div className="upes-course-title-container">
                          <h4>{program.course_name || program.course}</h4>
                        </div>
                        
                        <div className="upes-degree-container">
                          <p className="upes-degree">{program.course}</p>
                        </div>
                        
                        <div className="upes-course-meta-container">
                          <div className="upes-course-meta">
                            <span>📄 {program.duration_value} {program.duration_unit}</span>
                            <span>👤 {program.schedule_type}</span>
                            <span>💻 {program.mode_of_program}</span>
                            <span>{formatPrice(program.price_amount, program.currency, program.price_period)}</span>
                          </div>
                        </div>
                        
                        <div className="upes-program-buttons">
                          <button
                            className="upes-apply-btn"
                            onClick={(e) => handleApplyClick(program, e)}
                          >
                            Apply
                          </button>
                          <button
                            className="upes-details-btn"
                            onClick={() => handleProgramClick(program)}
                          >
                            Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activePopup === 'facilities' && (
              <div className="upes-modal-body">
                <h2>Campus Facilities</h2>
                <div className="upes-facilities-modal-grid">
                  {universityData.facilities.map((facility, idx) => {
                    const IconComponent = facility.icon;
                    return (
                      <div key={idx} className="upes-facility-modal-item">
                        <div className="upes-facility-modal-icon">
                          <IconComponent />
                        </div>
                        <h4>{facility.title}</h4>
                        <p>{facility.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activePopup === 'achievements' && (
              <div className="upes-modal-body">
                <h2>Key Achievements</h2>
                <div className="upes-achievements-modal-list">
                  {universityData.achievements.map((achievement, idx) => (
                    <div key={idx} className="upes-achievement-modal-item">
                      <div className="upes-achievement-modal-marker">
                        <FaStar />
                      </div>
                      <p>{achievement}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Apply Button */}
      <button
        className="floating-apply"
        onClick={() => {
          const isLoggedIn = !!localStorage.getItem('token');
          if (isLoggedIn) {
            navigate("/enroll", { state: { institute: universityData } });
          } else {
            navigate("/student-login");
          }
        }}
        title="Apply Now"
      >
        📝
      </button>

      <Footer />
    </div>
  );
}