import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope, FaFlask, FaUsers, FaGlobe, FaLaptop, FaDumbbell, FaHeartbeat, FaUtensils, FaBed, FaBriefcase, FaBus } from 'react-icons/fa';
import Footer from '../components/Footer';
import './Upes.css';

export default function UPES_Info() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('about');
  const [hoveredCard, setHoveredCard] = useState(null);
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => {
      const params = new URLSearchParams(location.search);
      const section = params.get('section');
      if (section) {
        setActiveSection(parseInt(section));
      }
    }, [location.search]);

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

      {/* Programs Showcase */}
      <div className="upes-programs-section">
        <div className="upes-container">
          <h2 className="upes-section-title">Academic Programs</h2>
          <div className="upes-programs-showcase">
            {universityData.programs.slice(0, 6).map((program, idx) => (
              <div key={idx} className="upes-program-item">
                <div className="upes-program-header">
                  <FaBook className="upes-program-icon" />
                  <h4>{program.name}</h4>
                </div>
                <p className="upes-program-duration">{program.duration}</p>
                <div className="upes-program-fields">
                  {program.fields.slice(0, 3).map((field, fieldIdx) => (
                    <span key={fieldIdx} className="upes-field-badge">{field}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="upes-explore-more">
            <button className="upes-explore-btn" onClick={handleExplorePrograms}>
              Explore All Programs <FaArrowLeft style={{ marginLeft: '8px', transform: 'rotate(180deg)' }} />
            </button>
          </div>
        </div>
      </div>

      {/* Campus Life */}
      <div className="upes-campus-section">
        <div className="upes-container">
          <h2 className="upes-section-title">Campus Facilities</h2>
          <div className="upes-facilities-mosaic">
            {universityData.facilities.slice(0, 8).map((facility, idx) => {
              const IconComponent = facility.icon;
              return (
                <div key={idx} className="upes-facility-tile">
                  <div className="upes-tile-icon">
                    <IconComponent />
                  </div>
                  <h4>{facility.title}</h4>
                  <p>{facility.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Achievements Timeline */}
      <div className="upes-achievements-section">
        <div className="upes-container">
          <h2 className="upes-section-title">Key Achievements</h2>
          <div className="upes-achievements-timeline">
            {universityData.achievements.slice(0, 6).map((achievement, idx) => (
              <div key={idx} className="upes-timeline-item">
                <div className="upes-timeline-marker">
                  <FaStar />
                </div>
                <div className="upes-timeline-content">
                  <p>{achievement}</p>
                </div>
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
            <a href={`tel:${universityData.phone}`} className="upes-contact-btn upes-phone-btn">
              <FaPhone /> Call Now
            </a>
            <a href={`mailto:${universityData.email}`} className="upes-contact-btn upes-email-btn">
              <FaEnvelope /> Email Us
            </a>
            <button className="upes-contact-btn upes-programs-btn" onClick={handleExplorePrograms}>
              <FaGraduationCap /> View Programs
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}