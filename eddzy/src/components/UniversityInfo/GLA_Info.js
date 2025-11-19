import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope } from 'react-icons/fa';
import Footer from '../Footer';
import './GLA_Info.css';

export default function GLA_Info() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('about');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab) {
      setActiveTab(tab);
    }
  }, [location.search]);

  const universityData = {
    name: 'GLA University',
    shortName: 'GLA',
    established: '2010',
    ranking: '#101-150 in India (NIRF 2024)',
    location: 'Mathura, Uttar Pradesh, India',
    website: 'www.gla.ac.in',
    phone: '+91-5662-250900',
    email: 'info@gla.ac.in',
    logo: 'https://www.gla.ac.in/images/logo.png',
    coverImage: 'https://www.gla.ac.in/images/campus.jpg',
    about: 'GLA University is a premier institution of higher learning located in Mathura, Uttar Pradesh. Established in 2010, GLA has rapidly emerged as a center of excellence in education, research, and innovation. The university is committed to providing quality education that prepares students for the challenges of the 21st century.',
    vision: 'To be a globally recognized university that nurtures talent, fosters innovation, and contributes to societal development through quality education and research.',
    mission: 'To provide holistic education that empowers students with knowledge, skills, and values to become responsible global citizens and leaders in their respective fields.',
    keyHighlights: [
      'UGC Recognized University',
      'NAAC Accredited with A+ Grade',
      'State-of-the-art Campus Spread Over 110 Acres',
      'Industry-Academia Partnerships',
      'Research and Innovation Hub',
      'Entrepreneurship Development Center',
      'International Collaborations',
      'Strong Placement Record'
    ],
    programs: [
      { name: 'Bachelor of Technology (B.Tech)', duration: '4 Years', fields: ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Information Technology'] },
      { name: 'Master of Technology (M.Tech)', duration: '2 Years', fields: ['Computer Science', 'Electronics', 'Mechanical', 'Civil'] },
      { name: 'Master of Business Administration (MBA)', duration: '2 Years', fields: ['General', 'Finance', 'Marketing', 'HR', 'Operations'] },
      { name: 'Bachelor of Business Administration (BBA)', duration: '3 Years', fields: ['General', 'International Business'] },
      { name: 'Bachelor of Computer Applications (BCA)', duration: '3 Years', fields: ['General'] },
      { name: 'Master of Computer Applications (MCA)', duration: '2 Years', fields: ['General'] },
      { name: 'Bachelor of Pharmacy (B.Pharm)', duration: '4 Years', fields: ['Pharmacy'] },
      { name: 'Bachelor of Laws (LLB)', duration: '3/5 Years', fields: ['General'] },
      { name: 'Bachelor of Science (B.Sc)', duration: '3 Years', fields: ['Agriculture', 'Biotechnology', 'Forensic Science'] },
      { name: 'Master of Science (M.Sc)', duration: '2 Years', fields: ['Biotechnology', 'Microbiology', 'Chemistry'] }
    ],
    facilities: [
      {
        icon: '🏛️',
        title: 'Academic Buildings',
        description: 'Modern classrooms, lecture halls, and specialized labs equipped with latest technology'
      },
      {
        icon: '📚',
        title: 'Central Library',
        description: 'Extensive collection of books, journals, e-resources, and digital library facilities'
      },
      {
        icon: '🏋️',
        title: 'Sports Complex',
        description: 'Multi-purpose sports grounds, gymnasium, swimming pool, and indoor games facilities'
      },
      {
        icon: '💻',
        title: 'Computer Labs',
        description: 'High-end computing facilities with latest software and 24/7 internet connectivity'
      },
      {
        icon: '🏥',
        title: 'Medical Center',
        description: 'On-campus medical facility with qualified doctors and emergency services'
      },
      {
        icon: '🍽️',
        title: 'Cafeteria & Dining',
        description: 'Multiple dining options serving hygienic and nutritious meals for students and staff'
      },
      {
        icon: '🛏️',
        title: 'Hostel Accommodation',
        description: 'Comfortable residential facilities with modern amenities and security'
      },
      {
        icon: '🎓',
        title: 'Career Development Center',
        description: 'Professional training, placement assistance, and industry connect programs'
      }
    ],
    achievements: [
      'NAAC A+ Accreditation',
      'Recognized by UGC',
      'Ranked in NIRF 2024',
      '95%+ Placement Rate',
      'Industry Partnerships with 500+ Companies',
      'Research Publications in Reputed Journals',
      'Winner of National Innovation Awards',
      'Active Entrepreneurship Ecosystem'
    ],
    stats: [
      { number: '15+', label: 'Years of Excellence' },
      { number: '500+', label: 'Faculty Members' },
      { number: '15,000+', label: 'Students' },
      { number: '100+', label: 'Programs Offered' }
    ]
  };

  const handleExplorePrograms = () => {
    navigate('/programs?university_name=GLA University');
  };

  return (
    <div className="university-info-page">
      <div className="uni-header">
        <div className="uni-cover-image" style={{ backgroundImage: `url(${universityData.coverImage})` }}>
          <button className="back-btn" onClick={() => navigate('/programs')}>
            <FaArrowLeft /> Back
          </button>
        </div>

        <div className="uni-header-content">
          <div className="uni-logo-section">
            <img src={universityData.logo} alt={universityData.name} className="uni-logo" />
          </div>

          <div className="uni-title-section">
            <h1 className="uni-name">{universityData.name}</h1>
            <p className="uni-location">
              <FaMapMarkerAlt /> {universityData.location}
            </p>
            <div className="uni-rating">
              <FaStar className="star-icon" />
              <span>{universityData.ranking}</span>
            </div>
            <p className="uni-established">Established: {universityData.established}</p>
          </div>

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
              {universityData.facilities.map((facility, idx) => (
                <div key={idx} className="facility-card">
                  <div className="facility-icon">{facility.icon}</div>
                  <h4>{facility.title}</h4>
                  <p>{facility.description}</p>
                </div>
              ))}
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
        <p>Explore our programs and start your academic journey with us.</p>
        <button className="cta-btn" onClick={handleExplorePrograms}>
          View Programs <FaGraduationCap style={{ marginLeft: '8px' }} />
        </button>
      </div>

      <Footer />
    </div>
  );
}