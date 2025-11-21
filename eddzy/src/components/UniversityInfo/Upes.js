import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope, FaFlask, FaUsers, FaGlobe, FaLaptop, FaDumbbell, FaHeartbeat, FaUtensils, FaBed, FaBriefcase, FaBus } from 'react-icons/fa';
import Footer from '../Footer';
import './Upes.css';

export default function UPES_Info() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('about');
  const [hoveredCard, setHoveredCard] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab) {
      setActiveTab(tab);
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
    coverImage: 'https://www.upes.ac.in/wp-content/uploads/2023/01/campus.jpg',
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
      <div className="uni-header">
        <button className="back-btn" onClick={() => navigate('/programs')}>
          <FaArrowLeft /> Back
        </button>

        <div className="uni-hero-image-container">
          <img src={universityData.coverImage} alt={universityData.name} className="uni-hero-image" />
          <div className="uni-hero-overlay">
            <div className="uni-hero-content">
              <div className="uni-title-section">
                <h1 className="uni-name">{universityData.name}</h1>
                <p className="uni-location">
                  <FaMapMarkerAlt /> {universityData.location}
                </p>
                <div className="uni-meta-info">
                  <div className="uni-rating">
                    <FaStar className="star-icon" />
                    <span>{universityData.ranking}</span>
                  </div>
                  <p className="uni-established">Established: {universityData.established}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="uni-header-actions">
          <div className="uni-contact-section">
            <a href={`tel:${universityData.phone}`} className="contact-btn phone-btn">
              <FaPhone /> Call
            </a>
            <a href={`mailto:${universityData.email}`} className="contact-btn email-btn">
              <FaEnvelope /> Email
            </a>
            <button className="contact-btn explore-btn" onClick={handleExplorePrograms}>
              <FaGraduationCap /> Explore Programs
            </button>
          </div>
        </div>
      </div>

      <div className="uni-stats-section">
        <div className="stats-container">
          {universityData.stats.map((stat, idx) => (
            <div key={idx} className="stat-card">
              <h3>{stat.number}</h3>
              <p>{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="uni-tabs">
        <button
          className={`tab-btn ${activeTab === 'about' ? 'active' : ''}`}
          onClick={() => setActiveTab('about')}
        >
          About
        </button>
        <button
          className={`tab-btn ${activeTab === 'programs' ? 'active' : ''}`}
          onClick={() => setActiveTab('programs')}
        >
          Programs
        </button>
        <button
          className={`tab-btn ${activeTab === 'facilities' ? 'active' : ''}`}
          onClick={() => setActiveTab('facilities')}
        >
          Facilities
        </button>
        <button
          className={`tab-btn ${activeTab === 'achievements' ? 'active' : ''}`}
          onClick={() => setActiveTab('achievements')}
        >
          Achievements
        </button>
      </div>

      <div className="uni-content">
        {activeTab === 'about' && (
          <div className="tab-content about-tab">
            <div className="about-section">
              <h2>About {universityData.name}</h2>
              <p>{universityData.about}</p>

              <h3>Vision</h3>
              <p>{universityData.vision}</p>

              <h3>Mission</h3>
              <p>{universityData.mission}</p>

              <h3>Key Highlights</h3>
              <div className="highlights-grid">
                {universityData.keyHighlights.map((highlight, idx) => (
                  <div key={idx} className="highlight-card">
                    <FaAward className="highlight-icon" />
                    <p>{highlight}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'programs' && (
          <div className="tab-content programs-tab">
            <h2>Academic Programs</h2>
            <div className="programs-grid">
              {universityData.programs.map((program, idx) => (
                <div key={idx} className="program-card">
                  <div className="program-header">
                    <FaBook className="program-icon" />
                    <h4>{program.name}</h4>
                  </div>
                  <p className="program-duration">Duration: {program.duration}</p>
                  <div className="program-fields">
                    {program.fields.map((field, fieldIdx) => (
                      <span key={fieldIdx} className="field-tag">{field}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="explore-programs-section">
              <button className="explore-btn-large" onClick={handleExplorePrograms}>
                Explore All Programs <FaArrowLeft style={{ marginLeft: '8px' }} />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'facilities' && (
          <div className="tab-content facilities-tab">
            <h2>Campus Facilities</h2>
            <div className="facilities-grid">
              {universityData.facilities.map((facility, idx) => {
                const IconComponent = facility.icon;
                return (
                  <div 
                    key={idx} 
                    className="facility-card"
                    onMouseEnter={() => setHoveredCard(idx)}
                    onMouseLeave={() => setHoveredCard(null)}
                  >
                    <div className="facility-icon-wrapper">
                      <IconComponent className="facility-icon" />
                    </div>
                    <h4>{facility.title}</h4>
                    <p>{facility.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'achievements' && (
          <div className="tab-content achievements-tab">
            <h2>Achievements & Recognition</h2>
            <div className="achievements-list">
              {universityData.achievements.map((achievement, idx) => (
                <div key={idx} className="achievement-item">
                  <FaStar className="achievement-star" />
                  <span>{achievement}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="uni-cta-section">
        <h2>Ready to join {universityData.name}?</h2>
        <p>Explore our specialized energy and technology programs and start your career in the energy sector.</p>
        <button className="cta-btn" onClick={handleExplorePrograms}>
          View Programs <FaGraduationCap style={{ marginLeft: '8px' }} />
        </button>
      </div>

      <Footer />
    </div>
  );
}