import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope } from 'react-icons/fa';
import Footer from '../Footer';
import './Amity_Info.css';

export default function Amity_Info() {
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
    name: 'Amity University',
    shortName: 'Amity',
    established: '2005',
    ranking: '#32 in India (NIRF 2024)',
    location: 'Noida, Uttar Pradesh, India',
    website: 'www.amity.edu',
    phone: '+91-120-2445252',
    email: 'admissions@amity.edu',
    logo: 'https://www.amity.edu/assets/images/amity-logo.png',
    coverImage: 'https://www.amity.edu/assets/images/campus.jpg',
    about: 'Amity University is a private research university established in 2005. It is known for its world-class education, research, and innovation, offering a wide range of undergraduate, postgraduate, and doctoral programs across various disciplines.',
    vision: 'To be a world-class university that nurtures talent, fosters innovation, and creates leaders who can make a positive impact on society.',
    mission: 'To provide quality education that empowers students with knowledge, skills, and values to excel in their chosen fields and contribute to the betterment of society.',
    keyHighlights: [
      '18+ Years of Academic Excellence',
      'NAAC Accreditation with A+ Grade',
      'UGC Recognized',
      '6000+ Faculty Members',
      '150,000+ Students',
      'International Collaborations',
      'State-of-the-art Infrastructure',
      'Strong Industry Partnerships'
    ],
    programs: [
      { name: 'Bachelor of Technology (B.Tech)', duration: '4 Years', fields: ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Biotechnology'] },
      { name: 'Master of Technology (M.Tech)', duration: '2 Years', fields: ['Computer Science', 'Electronics', 'Mechanical', 'Biotechnology'] },
      { name: 'Bachelor of Business Administration (BBA)', duration: '3 Years', fields: ['General', 'Finance', 'HR', 'Marketing'] },
      { name: 'Master of Business Administration (MBA)', duration: '2 Years', fields: ['General', 'Finance', 'IT', 'HR'] },
      { name: 'Bachelor of Science (B.Sc)', duration: '3 Years', fields: ['Physics', 'Chemistry', 'Biology', 'Computer Science', 'Mathematics'] },
      { name: 'Master of Science (M.Sc)', duration: '2 Years', fields: ['Physics', 'Chemistry', 'Mathematics', 'Biotechnology'] },
      { name: 'Bachelor of Arts (B.A.)', duration: '3 Years', fields: ['Economics', 'History', 'Psychology', 'English'] },
      { name: 'Bachelor of Laws (LLB)', duration: '3/5 Years', fields: ['General', 'Corporate Law'] }
    ],
    facilities: [
      {
        icon: '📚',
        title: 'Library',
        description: 'Central library with 500,000+ books, e-resources, and digital databases'
      },
      {
        icon: '🔬',
        title: 'Research Labs',
        description: 'Well-equipped laboratories with modern instruments and technologies'
      },
      {
        icon: '💻',
        title: 'Computer Labs',
        description: 'Advanced computing facilities with latest software and hardware'
      },
      {
        icon: '🏋️',
        title: 'Sports Complex',
        description: 'Indoor and outdoor sports facilities including gym and swimming pool'
      },
      {
        icon: '🏥',
        title: 'Health Center',
        description: '24/7 medical facilities with qualified doctors and staff'
      },
      {
        icon: '🍽️',
        title: 'Cafeteria',
        description: 'Multi-cuisine cafeteria serving hygienic and nutritious food'
      },
      {
        icon: '🛏️',
        title: 'Hostel',
        description: 'Comfortable hostel facilities with modern amenities'
      },
      {
        icon: '🎓',
        title: 'Career Center',
        description: 'Professional career guidance and placement assistance'
      }
    ],
    achievements: [
      'NAAC A+ Accreditation',
      'Appeared in NIRF Rankings (Top 50)',
      '95%+ Placement Rate',
      'Industry Partnerships with Fortune 500 Companies',
      'International Student Exchange Programs',
      'Research Publications in National & International Journals'
    ],
    stats: [
      { number: '18+', label: 'Years of Excellence' },
      { number: '6000+', label: 'Faculty Members' },
      { number: '150,000+', label: 'Students' },
      { number: '200+', label: 'Programs' }
    ]
  };

  const handleExplorePrograms = () => {
    navigate('/programs?university_name=Amity University');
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