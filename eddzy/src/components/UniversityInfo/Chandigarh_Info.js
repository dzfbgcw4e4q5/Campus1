import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope } from 'react-icons/fa';
import Footer from '../Footer';
import './Chandigarh_Info.css';

export default function Chandigarh_Info() {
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
    name: 'Chandigarh University',
    shortName: 'CU',
    established: '2012',
    ranking: '#101-150 in India (NIRF 2024)',
    location: 'Mohali, Punjab, India',
    website: 'www.cuchd.in',
    phone: '+91-160-3051003',
    email: 'admissions@cuchd.in',
    logo: 'https://www.cuchd.in/img/logo.png',
    coverImage: 'https://www.cuchd.in/img/campus.jpg',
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
    programs: [
      { name: 'Bachelor of Engineering (B.E.)', duration: '4 Years', fields: ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical'] },
      { name: 'Master of Technology (M.Tech)', duration: '2 Years', fields: ['Computer Science', 'Electronics', 'Mechanical', 'Civil'] },
      { name: 'Bachelor of Business Administration (BBA)', duration: '3 Years', fields: ['General', 'Finance', 'HR', 'Marketing'] },
      { name: 'Master of Business Administration (MBA)', duration: '2 Years', fields: ['General', 'Finance', 'IT', 'HR'] },
      { name: 'Bachelor of Science (B.Sc)', duration: '3 Years', fields: ['Physics', 'Chemistry', 'Biology', 'Computer Science', 'Mathematics'] },
      { name: 'Master of Science (M.Sc)', duration: '2 Years', fields: ['Physics', 'Chemistry', 'Mathematics', 'Biotechnology'] },
      { name: 'Bachelor of Arts (B.A.)', duration: '3 Years', fields: ['Economics', 'History', 'Psychology', 'English'] },
      { name: 'Bachelor of Laws (LLB)', duration: '3/5 Years', fields: ['General'] },
      { name: 'Bachelor of Pharmacy (B.Pharm)', duration: '4 Years', fields: ['Pharmacy'] },
      { name: 'Master of Pharmacy (M.Pharm)', duration: '2 Years', fields: ['Pharmaceutics', 'Pharmacology'] }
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

  const handleExplorePrograms = () => {
    navigate('/programs?university_name=Chandigarh University');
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