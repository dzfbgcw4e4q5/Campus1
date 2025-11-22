import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope, FaChevronDown, FaUsers, FaLightbulb, FaGlobe, FaTrophy } from 'react-icons/fa';
import Footer from '../Footer';
import './Amity_Info.css';

export default function Amity_Info() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.search.includes('tab=') ? new URLSearchParams(location.search).get('tab') : 'programs');
  const [expandedProgram, setExpandedProgram] = useState(null);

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
    logo: 'https://upload.wikimedia.org/wikipedia/en/f/ff/Amity_University_logo.png',
    coverImage: 'https://connect-assets.prosple.com/cdn/ff/MGVNBUfub_eh7cimER8b13AMZweTrL3QRLngRa1GAOo/1650711808/public/2022-04/banner-amity-university-1786x642-2022%20.jpg',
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

  const toggleProgram = (idx) => {
    setExpandedProgram(expandedProgram === idx ? null : idx);
  };

  return (
    <div className="amity-info-page">
      <div className="amity-header" style={{ backgroundImage: `url(${universityData.coverImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.4)' }}></div>
        <div className="header-content">
          <img src={universityData.logo} alt={universityData.name} className="header-logo" />
          <div className="header-text">
            <h1>{universityData.name}</h1>
            <p className="header-tagline">Building Future Leaders & Innovators</p>
            <div className="header-badge">
              <FaTrophy /> {universityData.ranking}
            </div>
          </div>
        </div>
      </div>

      <div className="amity-quick-info">
        <div className="info-box">
          <FaMapMarkerAlt />
          <div>
            <p className="label">Location</p>
            <p className="value">{universityData.location}</p>
          </div>
        </div>
        <div className="info-box">
          <FaBook />
          <div>
            <p className="label">Established</p>
            <p className="value">{universityData.established}</p>
          </div>
        </div>
        <div className="info-box">
          <FaPhone />
          <div>
            <p className="label">Contact</p>
            <a href={`tel:${universityData.phone}`} className="value">{universityData.phone}</a>
          </div>
        </div>
        <div className="info-box">
          <FaEnvelope />
          <div>
            <p className="label">Email</p>
            <a href={`mailto:${universityData.email}`} className="value">Email Us</a>
          </div>
        </div>
      </div>

      <div className="amity-stats-carousel">
        {universityData.stats.map((stat, idx) => (
          <div key={idx} className="stat-item">
            <div className="stat-number">{stat.number}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="amity-content">
        {activeTab === 'programs' && (
          <div className="section-programs">
            <div className="section-title">
              <h2>Academic Programs</h2>
              <p>Discover our comprehensive range of undergraduate and postgraduate programs</p>
            </div>
            <div className="programs-accordion">
              {universityData.programs.map((program, idx) => (
                <div key={idx} className={`accordion-item ${expandedProgram === idx ? 'expanded' : ''}`}>
                  <button 
                    className="accordion-header"
                    onClick={() => toggleProgram(idx)}
                  >
                    <div className="accordion-title">
                      <FaBook className="accordion-icon" />
                      <div>
                        <h4>{program.name}</h4>
                        <span className="duration-badge">{program.duration}</span>
                      </div>
                    </div>
                    <FaChevronDown className="chevron-icon" />
                  </button>
                  {expandedProgram === idx && (
                    <div className="accordion-content">
                      <div className="fields-list">
                        <strong>Specializations:</strong>
                        <div className="fields-tags">
                          {program.fields.map((field, fIdx) => (
                            <span key={fIdx} className="field-tag">{field}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'facilities' && (
          <div className="section-facilities">
            <div className="section-title">
              <h2>Campus Facilities</h2>
              <p>World-class infrastructure and amenities for holistic student development</p>
            </div>
            <div className="facilities-grid">
              {universityData.facilities.map((facility, idx) => (
                <div key={idx} className="facility-item">
                  <div className="facility-icon-box">{facility.icon}</div>
                  <h4>{facility.title}</h4>
                  <p>{facility.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="section-about">
            <div className="section-title">
              <h2>About {universityData.name}</h2>
              <p>Excellence in Education, Innovation, and Character Building</p>
            </div>
            <div className="about-grid">
              <div className="about-card">
                <FaLightbulb className="about-icon" />
                <h3>Our Vision</h3>
                <p>{universityData.vision}</p>
              </div>
              <div className="about-card">
                <FaUsers className="about-icon" />
                <h3>Our Mission</h3>
                <p>{universityData.mission}</p>
              </div>
              <div className="about-card">
                <FaGlobe className="about-icon" />
                <h3>About Us</h3>
                <p>{universityData.about}</p>
              </div>
            </div>
            <div className="highlights-section">
              <h3>Key Highlights</h3>
              <div className="highlights-list">
                {universityData.keyHighlights.map((highlight, idx) => (
                  <div key={idx} className="highlight-item">
                    <span className="highlight-check">✓</span>
                    <p>{highlight}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="achievements-section">
              <h3>Achievements & Recognition</h3>
              <div className="achievements-grid">
                {universityData.achievements.map((achievement, idx) => (
                  <div key={idx} className="achievement-badge">
                    <FaStar />
                    <p>{achievement}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="amity-cta">
        <h2>Ready to Begin Your Journey?</h2>
        <p>Join thousands of students pursuing excellence at Amity University</p>
        <button className="cta-button" onClick={handleExplorePrograms}>
          Explore All Programs
        </button>
      </div>

      <Footer />
    </div>
  );
}