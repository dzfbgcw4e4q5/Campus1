import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  FaCertificate, 
  FaCalculator, 
  FaUsers, 
  FaGraduationCap, 
  FaChair, 
  FaHandshake, 
  FaClipboardCheck, 
  FaHeadset 
} from 'react-icons/fa';
import Footer from '../components/Footer';
import { BASE_URL } from '../config'; // Import BASE_URL from config
import styles from './Chandigarh_Info.module.css';

export default function Chandigarh_Info() {
  const navigate = useNavigate();
  const location = useLocation();
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [displayedProgramCount, setDisplayedProgramCount] = useState(8); // Show 8 programs initially

  const API_BASE = `${BASE_URL}/api`;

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
      
      setPrograms(activePrograms.length > 0 ? activePrograms : data);
      
    } catch (err) {
      console.error('Error fetching Chandigarh University programs:', err);
      setError(err.message || 'Failed to load programs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (amount, currency, period) => {
    if (!amount) return 'Price on request';
    const formatted = Number(amount).toLocaleString();
    const currencySymbol = currency === "INR" ? '₹' : currency || '₹';
    const periodText = period ? `/${period}` : '';
    return `${currencySymbol} ${formatted}${periodText}`;
  };

  // Helper function to get image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    return `${BASE_URL}/${imagePath}`;
  };

  // Handle program card click
  const handleProgramClick = (program) => {
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate('/programs?university_name=Chandigarh University');
    } else {
      navigate("/student-login");
    }
  };

  // Handle apply click
  const handleApplyClick = (program, e) => {
    e.stopPropagation(); // Prevent card click
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate('/programs?university_name=Chandigarh University');
    } else {
      navigate("/student-login");
    }
  };

  // Handle details click
  const handleDetails = (program) => {
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate('/programs?university_name=Chandigarh University');
    } else {
      navigate("/student-login");
    }
  };

  const handleViewMore = () => {
    setDisplayedProgramCount(prev => prev + 8); // Load 8 more programs
  };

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
    coverImage: '/chandighar.png',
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
    <div className={styles.chandigarhInnovationPage}>
      {/* Innovation Header - Completely Different */}
      <div className={styles.innovationHeader} style={{'--header-bg': `url(${universityData.coverImage})`}}>
        <div className={styles.headerOverlay}></div>
        <div className={styles.headerMain}>
        </div>
      </div>

      {/* Features Section */}
      <div className={styles.featuresSection}>
        <div className={styles.featuresGrid}>
          <div className={styles.featureCard}>
            <div className={styles.featureIconSquare}>
              <FaCertificate />
            </div>
            <div className={styles.featureTextBox}>
              <div className={styles.featureTitle}>Harvard Certified Modules</div>
            </div>
          </div>

          <div className={styles.featureCard}>
            <div className={styles.featureIconSquare}>
              <FaCalculator />
            </div>
            <div className={styles.featureTextBox}>
              <div className={styles.featureTitle}>No Cost EMI Plan Available</div>
            </div>
          </div>

          <div className={styles.featureCard}>
            <div className={styles.featureIconSquare}>
              <FaUsers />
            </div>
            <div className={styles.featureTextBox}>
              <div className={styles.featureTitle}>300+ Hiring Partners</div>
            </div>
          </div>

          <div className={styles.featureCard}>
            <div className={styles.featureIconSquare}>
              <FaGraduationCap />
            </div>
            <div className={styles.featureTextBox}>
              <div className={styles.featureTitle}>Upto 25% Assured Scholarship</div>
            </div>
          </div>

          <div className={styles.featureCard}>
            <div className={styles.featureIconSquare}>
              <FaChair />
            </div>
            <div className={styles.featureTextBox}>
              <div className={styles.featureTitle}>Book Your Seat By Paying ₹ 10,000</div>
            </div>
          </div>

          <div className={styles.featureCard}>
            <div className={styles.featureIconSquare}>
              <FaHandshake />
            </div>
            <div className={styles.featureTextBox}>
              <div className={styles.featureTitle}>100% Placement Assistance</div>
            </div>
          </div>

          <div className={styles.featureCard}>
            <div className={styles.featureIconSquare}>
              <FaClipboardCheck />
            </div>
            <div className={styles.featureTextBox}>
              <div className={styles.featureTitle}>On Demand Examination</div>
            </div>
          </div>

          <div className={styles.featureCard}>
            <div className={styles.featureIconSquare}>
              <FaHeadset />
            </div>
            <div className={styles.featureTextBox}>
              <div className={styles.featureTitle}>24/7 AI Learners Support</div>
            </div>
          </div>
        </div>
      </div>

      {/* Academic Programs Section */}
      <div className={styles.academicProgramsSection}>
        {/* Section Header */}
        <div className={styles.programsHeader}>
          <h2><span className={styles.academicBlackText}>Academic</span> <span className={styles.programsRedText}>Programs</span></h2>
          <p>Discover your path to success with our comprehensive range of programs</p>
        </div>

        {loading ? (
          <div className={styles.loadingContainer}>
            <div className={styles.loadingSpinner}></div>
            <p>Loading Chandigarh University programs...</p>
          </div>
        ) : error ? (
          <div className={styles.errorContainer}>
            <p>{error}</p>
            <button className={styles.errorRetryBtn} onClick={fetchChandigarhPrograms}>
              Retry
            </button>
          </div>
        ) : programs.length === 0 ? (
          <div className={styles.noProgramsContainer}>
            <p>No programs currently available for Chandigarh University.</p>
            <button className={styles.browseProgramsBtn} onClick={() => navigate('/programs')}>
              Browse All Programs
            </button>
          </div>
        ) : (
          <>
            {/* Programs Grid */}
            <div className={styles.programCardsGrid}>
              {programs.slice(0, displayedProgramCount).map((program, index) => (
                <div 
                  key={program.id || index} 
                  className={styles.programCard}
                  onClick={() => handleProgramClick(program)}
                >
                  {/* Course Image Section */}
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
                        <div className={styles.programLogo}>CU</div>
                      )}
                    </div>
                  </div>
                  
                  {/* University Name */}
                  <div className={styles.universityNameSection}>
                    <div className={styles.universityName}>
                      {universityData.name}
                    </div>
                  </div>
                  
                  {/* Course Title */}
                  <div className={styles.courseTitleSection}>
                    <h4 className={styles.courseTitle}>
                      {program.course_name || program.course}
                    </h4>
                    <p className={styles.courseTitleDuplicate}>
                      {program.course_name || program.course}
                    </p>
                  </div>
                  
                  {/* Course Meta Info */}
                  <div className={styles.courseMetaSection}>
                    <div className={styles.courseMetaGrid}>
                      <span className={styles.metaItem}>
                        📄 {program.duration_value} {program.duration_unit}
                      </span>
                      <span className={styles.metaItem}>
                        👤 {program.schedule_type || 'N/A'}
                      </span>
                      <span className={styles.metaItem}>
                        💻 {program.mode_of_program || 'N/A'}
                      </span>
                      <span className={styles.metaItem}>
                        ₹ {formatPrice(program.price_amount, program.currency, program.price_period)}
                      </span>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className={styles.actionButtonsSection}>
                    <div className={styles.buttonContainer}>
                      <button 
                        className={styles.applyButton}
                        onClick={(e) => handleApplyClick(program, e)}
                      >
                        Apply
                      </button>
                    </div>
                    
                    <div className={styles.buttonSpacer} />
                    
                    <div className={styles.buttonContainer}>
                      <button 
                        className={styles.detailsButton}
                        onClick={() => handleDetails(program)}
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* View More Button */}
            {displayedProgramCount < programs.length && (
              <div className={styles.viewMoreContainer}>
                <button className={styles.viewMoreButton} onClick={handleViewMore}>
                  View More Programs
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Why Study with Chandigarh University Online Section */}
      <div className={styles.whyStudySection}>
        <div className={styles.sectionHeader}>
          <h2>Why study with <span className={styles.highlightTag}>Chandigarh University Online?</span></h2>
        </div>

        <div className={styles.featuresGrid}>
          <div className={styles.featureItem}>
            <div className={styles.featureIcon}>🎓</div>
            <h3 className={styles.featureTitle}>UGC Entitled Programs</h3>
          </div>

          <div className={styles.featureItem}>
            <div className={styles.featureIcon}>💼</div>
            <h3 className={styles.featureTitle}>Courses Empowered By Harvard & KPMG</h3>
          </div>

          <div className={styles.featureItem}>
            <div className={styles.featureIcon}>👨‍🏫</div>
            <h3 className={styles.featureTitle}>Experienced & Globally Renowned Faculty</h3>
          </div>

          <div className={styles.featureItem}>
            <div className={styles.featureIcon}>💰</div>
            <h3 className={styles.featureTitle}>Affordable Fee With No Cost EMI Options</h3>
          </div>

          <div className={styles.featureItem}>
            <div className={styles.featureIcon}>📹</div>
            <h3 className={styles.featureTitle}>Regular Live Interactive Sessions with Industry Experts</h3>
          </div>

          <div className={styles.featureItem}>
            <div className={styles.featureIcon}>💻</div>
            <h3 className={styles.featureTitle}>Advanced Learning Management System (LMS)</h3>
          </div>
        </div>
      </div>

      {/* Career Advantages Section */}
      <div className={styles.careerAdvantagesSection}>
        <div className={styles.careerAdvantagesHeader}>
          <h2>Career Advantages You Will Get</h2>
        </div>

        <div className={styles.careerAdvantagesGrid}>
          <div className={styles.advantageCard}>
            <div className={styles.advantageIcon}>👥</div>
            <h3>300+ Hiring Partners</h3>
            <p>Gain access to a vast network of top recruiters, ensuring better career opportunities.</p>
          </div>

          <div className={styles.advantageCard}>
            <div className={styles.advantageIcon}>🎯</div>
            <h3>Career Success Coach</h3>
            <p>Personalized guidance to help you plan your career, refine job search strategies, and prepare for interviews.</p>
          </div>

          <div className={styles.advantageCard}>
            <div className={styles.advantageIcon}>📄</div>
            <h3>Resume Writing & LinkedIn Masterclass</h3>
            <p>Enhance your professional profile with expert-led resume-building workshops and LinkedIn optimization sessions.</p>
          </div>

          <div className={styles.advantageCard}>
            <div className={styles.advantageIcon}>🤝</div>
            <h3>Mock Interviews & Internship Support</h3>
            <p>Boost your confidence with mock interview sessions and secure hands-on industry exposure through internships.</p>
          </div>

          <div className={styles.advantageCard}>
            <div className={styles.advantageIcon}>💼</div>
            <h3>Placement Assistance & Job Readiness Training</h3>
            <p>Get end-to-end placement support, including skill development sessions and job search assistance.</p>
          </div>

          <div className={styles.advantageCard}>
            <div className={styles.advantageIcon}>🌐</div>
            <h3>Industry Networking & Alumni Benefits</h3>
            <p>Connect with industry leaders, attend exclusive networking events, and leverage lifelong alumni benefits.</p>
          </div>
        </div>
      </div>

      {/* Alumni Section */}
      <div className={styles.alumniSection}>
        <div className={styles.alumniHeader}>
          <h2>Our Alumni Work At</h2>
        </div>

        <div className={styles.alumniLogosGrid}>
          <div className={styles.alumniLogoCard}>Google</div>
          <div className={styles.alumniLogoCard}>Amazon</div>
          <div className={styles.alumniLogoCard}>Microsoft</div>
          <div className={styles.alumniLogoCard}>IBM</div>
          <div className={styles.alumniLogoCard}>Cognizant</div>
          <div className={styles.alumniLogoCard}>Infosys</div>
          <div className={styles.alumniLogoCard}>TCS</div>
          <div className={styles.alumniLogoCard}>Wipro</div>
          <div className={styles.alumniLogoCard}>HCL</div>
          <div className={styles.alumniLogoCard}>Tech Mahindra</div>
          <div className={styles.alumniLogoCard}>Capgemini</div>
          <div className={styles.alumniLogoCard}>Accenture</div>
          <div className={styles.alumniLogoCard}>Oracle</div>
          <div className={styles.alumniLogoCard}>SAP</div>
          <div className={styles.alumniLogoCard}>Dell</div>
          <div className={styles.alumniLogoCard}>HP</div>
          <div className={styles.alumniLogoCard}>VMware</div>
          <div className={styles.alumniLogoCard}>Salesforce</div>
          <div className={styles.alumniLogoCard}>Adobe</div>
          <div className={styles.alumniLogoCard}>Cisco</div>
          <div className={styles.alumniLogoCard}>Intel</div>
          <div className={styles.alumniLogoCard}>NVIDIA</div>
          <div className={styles.alumniLogoCard}>Flipkart</div>
          <div className={styles.alumniLogoCard}>Zomato</div>
        </div>
      </div>

      <Footer />
    </div>
  );
}