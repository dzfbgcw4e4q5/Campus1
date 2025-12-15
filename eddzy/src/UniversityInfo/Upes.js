import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope, FaFlask, FaUsers, FaGlobe, FaLaptop, FaDumbbell, FaHeartbeat, FaUtensils, FaBed, FaBriefcase, FaBus } from 'react-icons/fa';
import Footer from '../components/Footer';
import styles from './Upes.module.css'; // Import the CSS module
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
   
   // State for view more functionality
   const [visiblePrograms, setVisiblePrograms] = useState(8); // Initially show 8 programs (2 rows of 4)

  // Add this useEffect to handle page positioning
  useEffect(() => {
    // Ensure the page starts at the top when component mounts
    window.scrollTo(0, 0);
    
    // Function to handle scroll behavior
    const handleScroll = () => {
      // Prevent elastic scrolling at the top and bottom
      if (window.scrollY < 0) {
        window.scrollTo(0, 0);
      }
      
      // Check if we're at the bottom of the page
      const scrollHeight = document.documentElement.scrollHeight;
      const scrollTop = document.documentElement.scrollTop;
      const clientHeight = document.documentElement.clientHeight;
      
      if (scrollTop + clientHeight >= scrollHeight) {
        // If at bottom, prevent further scrolling
        window.scrollTo(0, scrollHeight - clientHeight);
      }
    };
    
    // Add scroll event listener
    window.addEventListener('scroll', handleScroll);
    
    // Clean up event listener on unmount
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
      const params = new URLSearchParams(location.search);
      const section = params.get('section');
      if (section) {
        setActiveSection(parseInt(section));
      }
    }, [location.search]);

  // Fetch UPES programs when component mounts
  useEffect(() => {
    fetchUPESPrograms();
  }, []);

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
      console.log('UPES programs received:', data);
      
      // Check if data is an array or if it's nested in an object
      let programsData = data;
      if (!Array.isArray(data)) {
        // If the response is not an array, try to find a property that might contain the programs
        if (data.programs && Array.isArray(data.programs)) {
          programsData = data.programs;
        } else if (data.data && Array.isArray(data.data)) {
          programsData = data.data;
        } else {
          console.error('Unexpected data structure:', data);
          throw new Error('Unexpected data structure from API');
        }
      }
      
      // Filter out "On Hold" programs and ensure we have active programs
      const activePrograms = programsData.filter(program => program.status === "Active");
      console.log('Active UPES programs:', activePrograms);
      
      setPrograms(activePrograms);
      
    } catch (err) {
      console.error('Error fetching UPES programs:', err);
      setProgramsError(err.message || 'Failed to load programs. Please try again.');
      
      // Fallback to dummy data if API fails (for testing)
      if (process.env.NODE_ENV === 'development') {
        console.log('Using fallback dummy data for UPES programs');
        // Create some dummy programs for testing
        const dummyPrograms = [
          {
            id: 1,
            course_name: "B.Tech in Computer Science",
            course: "Bachelor of Technology",
            duration_value: 4,
            duration_unit: "Years",
            schedule_type: "Full-time",
            mode_of_program: "On-campus",
            price_amount: 800000,
            currency: "INR",
            price_period: "Year",
            status: "Active"
          },
          {
            id: 2,
            course_name: "MBA in Energy Management",
            course: "Master of Business Administration",
            duration_value: 2,
            duration_unit: "Years",
            schedule_type: "Full-time",
            mode_of_program: "On-campus",
            price_amount: 600000,
            currency: "INR",
            price_period: "Year",
            status: "Active"
          },
          {
            id: 3,
            course_name: "B.Sc in Petroleum Engineering",
            course: "Bachelor of Science",
            duration_value: 3,
            duration_unit: "Years",
            schedule_type: "Full-time",
            mode_of_program: "On-campus",
            price_amount: 700000,
            currency: "INR",
            price_period: "Year",
            status: "Active"
          },
          {
            id: 4,
            course_name: "M.Tech in Renewable Energy",
            course: "Master of Technology",
            duration_value: 2,
            duration_unit: "Years",
            schedule_type: "Full-time",
            mode_of_program: "On-campus",
            price_amount: 650000,
            currency: "INR",
            price_period: "Year",
            status: "Active"
          },
          {
            id: 5,
            course_name: "BBA in Oil & Gas Management",
            course: "Bachelor of Business Administration",
            duration_value: 3,
            duration_unit: "Years",
            schedule_type: "Full-time",
            mode_of_program: "On-campus",
            price_amount: 550000,
            currency: "INR",
            price_period: "Year",
            status: "Active"
          },
          {
            id: 6,
            course_name: "M.Sc in Environmental Science",
            course: "Master of Science",
            duration_value: 2,
            duration_unit: "Years",
            schedule_type: "Full-time",
            mode_of_program: "On-campus",
            price_amount: 500000,
            currency: "INR",
            price_period: "Year",
            status: "Active"
          },
          {
            id: 7,
            course_name: "B.Des in Product Design",
            course: "Bachelor of Design",
            duration_value: 4,
            duration_unit: "Years",
            schedule_type: "Full-time",
            mode_of_program: "On-campus",
            price_amount: 750000,
            currency: "INR",
            price_period: "Year",
            status: "Active"
          },
          {
            id: 8,
            course_name: "B.Plan in Urban Planning",
            course: "Bachelor of Planning",
            duration_value: 4,
            duration_unit: "Years",
            schedule_type: "Full-time",
            mode_of_program: "On-campus",
            price_amount: 600000,
            currency: "INR",
            price_period: "Year",
            status: "Active"
          },
          {
            id: 9,
            course_name: "PhD in Energy Studies",
            course: "Doctor of Philosophy",
            duration_value: 4,
            duration_unit: "Years",
            schedule_type: "Full-time",
            mode_of_program: "On-campus",
            price_amount: 800000,
            currency: "INR",
            price_period: "Year",
            status: "Active"
          },
          {
            id: 10,
            course_name: "B.Tech in Aerospace Engineering",
            course: "Bachelor of Technology",
            duration_value: 4,
            duration_unit: "Years",
            schedule_type: "Full-time",
            mode_of_program: "On-campus",
            price_amount: 850000,
            currency: "INR",
            price_period: "Year",
            status: "Active"
          }
        ];
        setPrograms(dummyPrograms);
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

 const isLoggedIn = !!localStorage.getItem('token'); if (isLoggedIn) { navigate('/programs?university_name=UPES'); } else { navigate("/student-login"); };
  };

  // Handle apply click
const handleApplyClick = (program, e) => { e.stopPropagation(); // Prevent card click
 const isLoggedIn = !!localStorage.getItem('token'); if (isLoggedIn) { navigate('/programs?university_name=UPES'); } else { navigate("/student-login"); } };


  // Handle view more/less programs
  const handleViewMorePrograms = () => {
    setVisiblePrograms(prev => prev + 8); // Show 8 more programs (2 more rows)
  };

  const handleShowLessPrograms = () => {
    setVisiblePrograms(8); // Reset to initial 8 programs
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
    coverImage: '/cover-image-upes.webp',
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
      { name: 'Tata Consultancy Services', logo: '/index/tcs.webp', sector: 'IT Services' },
      { name: 'Wipro', logo: '/index/wipro.png', sector: 'IT Services' },
      { name: 'Infosys', logo: '/index/infosys.jpg', sector: 'IT Services' },
      { name: 'Accenture', logo: '/index/accenture.png', sector: 'Consulting' },
      { name: 'IBM', logo: '/index/ibm.png', sector: 'Technology' },
      { name: 'Microsoft', logo: '/index/microsoft.jpg', sector: 'Technology' },
      { name: 'Reliance Industries', logo: '/index/reliance.png', sector: 'Energy' },
      { name: 'Adani Group', logo: '/index/adani.png', sector: 'Conglomerate' },
      { name: 'NTPC', logo: '/index/ntpc.png', sector: 'Power' },
      { name: 'GAIL', logo: '/index/gail.png', sector: 'Energy' },
      { name: 'ONGC', logo: '/index/ongc.png', sector: 'Oil & Gas' },
      { name: 'IOCL', logo: '/index/iocl.png', sector: 'Oil & Gas' },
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
    // Scroll to programs section instead of navigating
    document.getElementById('programs-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Split recruiters into rows for animation
  const splitRecruitersIntoRows = () => {
    const recruiters = [...universityData.prominentRecruiters];
    const rows = [];
    
    // For desktop: 2 rows with half in each
    if (window.innerWidth > 768) {
      const half = Math.ceil(recruiters.length / 2);
      rows.push(recruiters.slice(0, half));
      rows.push(recruiters.slice(half));
    } else {
      // For mobile: 4-5 rows with 3-4 recruiters each
      const itemsPerRow = Math.ceil(recruiters.length / 4);
      for (let i = 0; i < recruiters.length; i += itemsPerRow) {
        rows.push(recruiters.slice(i, i + itemsPerRow));
      }
    }
    
    return rows;
  };

  const [recruiterRows, setRecruiterRows] = useState([]);

  useEffect(() => {
    setRecruiterRows(splitRecruitersIntoRows());
    
    const handleResize = () => {
      setRecruiterRows(splitRecruitersIntoRows());
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handle image error for recruiters
  const handleImageError = (e, name) => {
    if (e.target && e.target.parentNode) {
      e.target.style.display = 'none';
      const placeholder = document.createElement('div');
      placeholder.className = styles.logoPlaceholder;
      placeholder.textContent = name.charAt(0);
      e.target.parentNode.appendChild(placeholder);
    }
  };

  return (
    <div className={styles.universityInfoPage}>
      {/* Hero Section */}
      <div className={styles.upesHeroSection}>
        <div className={styles.upesHeroBg} style={{ backgroundImage: `url(${universityData.coverImage})` }}>
          <div className={styles.upesHeroOverlay}>
            <div className={styles.upesHeroContent}>
              <div className={styles.upesTitleBlock}>
                <h1 className={styles.upesMainTitle}>{universityData.name}</h1>
                <div className={styles.upesSubtitleLine}>
                  <span className={styles.upesLocation}>{universityData.location}</span>
                  <span className={styles.upesDivider}>•</span>
                  <span className={styles.upesEstablished}>Established {universityData.established}</span>
                </div>
              </div>
              <div className={styles.upesEnergyTag}>
                <span>India's First Energy University</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className={styles.aboutSection}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>About UPES</h2>
          <p className={styles.aboutText}>
            UPES is the University of Petroleum and Energy Studies, a private, multidisciplinary university in Dehradun, India, established in 2003. It is known for its specialized programs in the energy sector but also offers a wide range of courses in areas like computer science, law, and business. The university is ranked internationally and offers numerous undergraduate, postgraduate, and PhD programs with a focus on both academic and practical learning.
          </p>
        </div>
      </div>

      {/* Academic Programs Section - Directly on page */}
      <div id="programs-section" className={styles.programsSection}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>Academic Programs</h2>
          
          {programsLoading ? (
            <div className={styles.loadingContainer}>
              <div className={styles.spinner}></div>
              <p>Loading UPES programs...</p>
            </div>
          ) : programsError ? (
            <div className={styles.errorContainer}>
              <p>{programsError}</p>
              <button 
                onClick={fetchUPESPrograms}
                className={styles.retryButton}
              >
                Retry
              </button>
            </div>
          ) : programs.length === 0 ? (
            <div className={styles.noProgramsContainer}>
              <p>No programs currently available for UPES.</p>
              <button 
                onClick={fetchUPESPrograms}
                className={styles.retryButton}
              >
                Refresh
              </button>
            </div>
          ) : (
            <>
              <div className={styles.programsGrid}>
                {programs.slice(0, visiblePrograms).map((program, idx) => (
                  <div key={idx} className={styles.programCard}>
                    <div className={styles.programImage}>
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
                          <div className={styles.programLogo}>UPES</div>
                        )}
                      </div>
                    </div>
                    
                    <div className={styles.courseTitleContainer}>
                      <h4>{program.course_name || program.name || program.title}</h4>
                    </div>
                    
                    <div className={styles.degreeContainer}>
                      <p className={styles.degree}>{program.course || program.degree || program.level}</p>
                    </div>
                    
                    <div className={styles.courseMetaContainer}>
                      <div className={styles.courseMetaGrid}>
                        <div className={styles.metaItem}>
                          <span className={styles.metaIcon}>📄</span>
                          <span className={styles.metaValue}>{program.duration_value || program.duration} {program.duration_unit || ''}</span>
                        </div>
                        <div className={styles.metaItem}>
                          <span className={styles.metaIcon}>👤</span>
                          <span className={styles.metaValue}>{program.schedule_type || program.study_mode}</span>
                        </div>
                        <div className={styles.metaItem}>
                          <span className={styles.metaIcon}>💻</span>
                          <span className={styles.metaValue}>{program.mode_of_program || program.delivery_mode}</span>
                        </div>
                        <div className={styles.metaItem}>
                          <span className={styles.metaIcon}>💰</span>
                          <span className={styles.metaValue}>{formatPrice(program.price_amount || program.fee, program.currency, program.price_period)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className={styles.programButtons}>
                      <button
                        className={styles.applyBtn}
                        onClick={(e) => handleApplyClick(program, e)}
                      >
                        Apply
                      </button>
                      <button
                        className={styles.detailsBtn}
                        onClick={() => handleProgramClick(program)}
                      >
                        Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              {programs.length > visiblePrograms && (
                <div className={styles.viewMoreContainer}>
                  <button 
                    className={styles.viewMoreBtn}
                    onClick={handleViewMorePrograms}
                  >
                    View More Programs
                  </button>
                </div>
              )}
              
              {visiblePrograms > 8 && (
                <div className={styles.viewMoreContainer}>
                  <button 
                    className={`${styles.viewMoreBtn} ${styles.showLessBtn}`}
                    onClick={handleShowLessPrograms}
                  >
                    Show Less Programs
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Quick Access Grid */}
      <div className={styles.quickAccessSection}>
        <div className={styles.container}>
          <h2 className={`${styles.sectionTitle} ${styles.exploreTitle}`}>Explore UPES</h2>
          <div className={styles.quickAccessGrid}>
            <div className={styles.accessCard} onClick={() => setActivePopup('facilities')}>
              <div className={styles.accessIcon}>
                <FaMapMarkerAlt />
              </div>
              <h3>Campus Facilities</h3>
              <p>Explore our state-of-the-art campus infrastructure and modern amenities.</p>
            </div>
            <div className={styles.accessCard} onClick={() => setActivePopup('achievements')}>
              <div className={styles.accessIcon}>
                <FaAward />
              </div>
              <h3>Key Achievements</h3>
              <p>Learn about our milestones, accreditations, and industry recognition.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Energy Focus Section */}
      <div className={styles.energyFocus}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>Energy & Technology Excellence</h2>
          <div className={styles.focusGrid}>
            <div className={styles.focusCard}>
              <div className={styles.cardIcon}>
                <FaFlask />
              </div>
              <h3>Research & Innovation</h3>
              <p>Leading research in energy sectors with cutting-edge facilities and global collaborations.</p>
            </div>
            <div className={styles.focusCard}>
              <div className={styles.cardIcon}>
                <FaGraduationCap />
              </div>
              <h3>Industry-Aligned Programs</h3>
              <p>Specialized curriculum designed with industry partners for real-world applications.</p>
            </div>
            <div className={styles.focusCard}>
              <div className={styles.cardIcon}>
                <FaGlobe />
              </div>
              <h3>Global Partnerships</h3>
              <p>International collaborations with leading energy companies and academic institutions.</p>
            </div>
          </div>
        </div>
      </div>

      {/* International Partners */}
      <div className={styles.partnersSection}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>International Partners</h2>
          <div className={styles.partnersGrid}>
            {universityData.internationalPartners.map((partner, idx) => (
              <div key={idx} className={styles.partnerCard}>
                <h4>{partner.name}</h4>
                <p>{partner.country}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Placements */}
      <div className={styles.placementsSection}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>Placements & Career</h2>
          <div className={styles.placementsStats}>
            <div className={styles.placementStat}>
              <div className={styles.statNumber}>{universityData.placements.placementRate}</div>
              <div className={styles.statLabel}>Placement Rate</div>
            </div>
            <div className={styles.placementStat}>
              <div className={styles.statNumber}>{universityData.placements.averageSalary}</div>
              <div className={styles.statLabel}>Average Salary</div>
            </div>
            <div className={styles.placementStat}>
              <div className={styles.statNumber}>{universityData.placements.highestSalary}</div>
              <div className={styles.statLabel}>Highest Salary</div>
            </div>
          </div>
          <div className={styles.placementDetails}>
            <div className={styles.placementHistory}>
              <h3>Placement Statistics</h3>
              <div className={styles.placementTable}>
                {universityData.placements.placementStats.map((stat, idx) => (
                  <div key={idx} className={styles.placementRow}>
                    <span className={styles.year}>{stat.year}</span>
                    <span className={styles.placed}>{stat.placed} Students Placed</span>
                    <span className={styles.companies}>{stat.companies} Companies</span>
                  </div>
                ))}
              </div>
            </div>
            <div className={styles.topRecruiters}>
              <h3>Top Recruiters</h3>
              <div className={styles.recruitersGrid}>
                {universityData.placements.topRecruiters.map((recruiter, idx) => (
                  <div key={idx} className={styles.recruiterChip}>
                    {recruiter}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Prominent Recruiters */}
      <div className={styles.recruitersSection}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>Prominent Recruiters</h2>
          <div className={styles.recruitersAnimationContainer}>
            {recruiterRows.map((row, rowIndex) => (
              <div 
                key={rowIndex} 
                className={`${styles.recruitersRow} ${rowIndex % 2 === 0 ? styles.leftToRight : styles.rightToLeft}`}
              >
                {/* Duplicate the recruiters for seamless looping */}
                {[...row, ...row].map((recruiter, idx) => (
                  <div key={`${rowIndex}-${idx}`} className={styles.recruiterLogoContainer}>
                    <img
                      src={recruiter.logo}
                      alt={recruiter.name}
                      onError={(e) => handleImageError(e, recruiter.name)}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Popup Modals - Only for facilities and achievements */}
      {activePopup && (
        <div className={styles.modalOverlay} onClick={() => setActivePopup(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button className={styles.modalClose} onClick={() => setActivePopup(null)}>
              ×
            </button>

            {activePopup === 'facilities' && (
              <div className={styles.modalBody}>
                <h2>Campus Facilities</h2>
                <div className={styles.facilitiesModalGrid}>
                  {universityData.facilities.map((facility, idx) => {
                    const IconComponent = facility.icon;
                    return (
                      <div key={idx} className={styles.facilityModalItem}>
                        <div className={styles.facilityModalIcon}>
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
              <div className={styles.modalBody}>
                <h2>Key Achievements</h2>
                <div className={styles.achievementsModalList}>
                  {universityData.achievements.map((achievement, idx) => (
                    <div key={idx} className={styles.achievementModalItem}>
                      <div className={styles.achievementModalMarker}>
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

      <Footer />
    </div>
  );
}

