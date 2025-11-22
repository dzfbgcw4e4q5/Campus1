import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope } from 'react-icons/fa';
import Footer from '../Footer';
import './Jain_Info.css';

export default function Jain_Info() {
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
    name: 'Jain University',
    shortName: 'Jain',
    established: '1990',
    ranking: '#50 in India (NIRF 2024)',
    location: 'Bangalore, Karnataka, India',
    website: 'www.jainuniversity.ac.in',
    phone: '+91-80-2757 7200',
    email: 'admissions@jainuniversity.ac.in',
    logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSEsJn8ActFqXe5E2aYpaSi0kTFGC-cOd3KNQ&s',
    coverImage: 'https://www.jainuniversity.ac.in/images/campus.jpg',
    about: 'Jain University is a deemed-to-be university established in 1990. It is recognized for its innovative teaching methods, research initiatives, and commitment to holistic development of students.',
    vision: 'To be a world-class university that fosters innovation, entrepreneurship, and social responsibility.',
    mission: 'To provide quality education that empowers students to become leaders and innovators in their fields.',
    keyHighlights: [
      '30+ Years of Academic Excellence',
      'NAAC Accreditation with A Grade',
      'UGC Autonomous Status',
      '400+ Faculty Members',
      '15,000+ Students',
      'International Collaborations',
      'Modern Infrastructure',
      'Strong Industry Partnerships'
    ],
    specializations: [
      { name: 'Business Administration', icon: '💼' },
      { name: 'Engineering', icon: '⚙️' },
      { name: 'Sciences', icon: '🧪' },
      { name: 'Commerce', icon: '💹' },
      { name: 'Law', icon: '⚖️' }
    ],
    features: [
      { title: 'Campuses', subtitle: '4 Locations', description: 'Bangalore, Delhi, Chennai, and international partners' },
      { title: 'Programs', subtitle: '80+', description: 'Diverse undergraduate and postgraduate offerings' },
      { title: 'Scholarship', subtitle: 'Merit-based', description: 'Financial assistance for deserving students' },
      { title: 'Placement', subtitle: '90%+', description: 'Strong career opportunities with top companies' }
    ],
    whyChooseUs: [
      'Innovative teaching methodologies and curriculum',
      'Industry collaborations and internships',
      'Strong alumni network across sectors',
      'Modern campus facilities and infrastructure',
      'International exposure and exchange programs',
      'Dedicated career placement support',
      'Research opportunities and publications',
      'Holistic development programs',
      'Flexible learning options',
      'Affordable and accessible education'
    ],
    companies: [
      'https://www.eddzy.com/uploads/Capgemini-logo.png',
      'https://www.eddzy.com/uploads/Cognizant-logo.png',
      'https://www.eddzy.com/uploads/apollo-logo.png',
      'https://www.eddzy.com/uploads/randstand-logo.png',
      'https://www.eddzy.com/uploads/rise-logo.png',
      'https://www.eddzy.com/uploads/tat-logo.png',
      'https://www.eddzy.com/uploads/amazon-logo.png',
      'https://www.eddzy.com/uploads/accenture-logo.png',
      'https://www.eddzy.com/uploads/amdocs-logo.png',
      'https://www.eddzy.com/uploads/airtel-logo.png',
      'https://www.eddzy.com/uploads/avro-logo.png',
      'https://www.eddzy.com/uploads/bsnl-logo.png'
    ],
    programs: [
      { name: 'Bachelor of Engineering (B.E.)', duration: '4 Years', fields: ['Computer Science', 'Electronics', 'Mechanical', 'Civil'] },
      { name: 'Master of Technology (M.Tech)', duration: '2 Years', fields: ['Computer Science', 'Electronics', 'Mechanical'] },
      { name: 'Bachelor of Business Administration (BBA)', duration: '3 Years', fields: ['General', 'Finance', 'HR'] },
      { name: 'Master of Business Administration (MBA)', duration: '2 Years', fields: ['General', 'Finance', 'IT'] },
      { name: 'Bachelor of Science (B.Sc)', duration: '3 Years', fields: ['Physics', 'Chemistry', 'Biology', 'Computer Science'] },
      { name: 'Master of Science (M.Sc)', duration: '2 Years', fields: ['Physics', 'Chemistry', 'Mathematics'] },
      { name: 'Bachelor of Arts (B.A.)', duration: '3 Years', fields: ['Economics', 'History', 'Psychology'] },
      { name: 'Bachelor of Laws (LLB)', duration: '3/5 Years', fields: ['General'] }
    ],
    facilities: [
      {
        icon: '📚',
        title: 'Library',
        description: 'Central library with extensive collection of books, journals, and digital resources'
      },
      {
        icon: '🔬',
        title: 'Research Labs',
        description: 'State-of-the-art laboratories equipped with modern research tools'
      },
      {
        icon: '💻',
        title: 'Computer Labs',
        description: 'Advanced computing facilities with latest software and hardware'
      },
      {
        icon: '🏋️',
        title: 'Sports Complex',
        description: 'Comprehensive sports facilities including gym and recreational areas'
      },
      {
        icon: '🏥',
        title: 'Health Center',
        description: 'Medical facilities with qualified healthcare professionals'
      },
      {
        icon: '🍽️',
        title: 'Cafeteria',
        description: 'Multi-cuisine dining options with hygienic food preparation'
      },
      {
        icon: '🛏️',
        title: 'Hostel',
        description: 'Comfortable accommodation with modern amenities'
      },
      {
        icon: '🎓',
        title: 'Career Center',
        description: 'Dedicated placement and career guidance services'
      }
    ],
    achievements: [
      'NAAC A Accreditation',
      'Recognized in NIRF Rankings',
      'High Placement Records',
      'Industry Partnerships with Leading Companies',
      'International Exchange Programs',
      'Research Publications and Patents'
    ],
    stats: [
      { number: '30+', label: 'Years of Excellence' },
      { number: '400+', label: 'Faculty Members' },
      { number: '15,000+', label: 'Students' },
      { number: '80+', label: 'Programs' }
    ]
  };

  const handleExplorePrograms = () => {
    navigate('/programs?university_name=Jain University');
  };

  return (
    <div className="university-info-page">
      <button className="back-btn-jain" onClick={() => navigate('/programs')}>
        <FaArrowLeft /> Back to Universities
      </button>

      <div className="jain-hero-section">
        <div className="jain-hero-background">
          <div className="jain-bg-blob blob-1"></div>
          <div className="jain-bg-blob blob-2"></div>
          <div className="jain-bg-blob blob-3"></div>
        </div>

        <div className="jain-hero-content">
          <div className="jain-logo-container">
            <img src={universityData.logo} alt={universityData.name} className="jain-logo" />
          </div>

          <div className="jain-info-card">
            <div className="jain-header-top">
              <h1 className="jain-uni-name">{universityData.name}</h1>
              <div className="jain-ranking-badge">
                <FaStar className="rank-star" />
                <span className="rank-text">{universityData.ranking}</span>
              </div>
            </div>

            <div className="jain-details-row">
              <div className="jain-detail-item">
                <FaMapMarkerAlt className="detail-icon" />
                <div>
                  <p className="detail-label">Location</p>
                  <p className="detail-value">{universityData.location}</p>
                </div>
              </div>
              <div className="jain-detail-item">
                <FaBook className="detail-icon" />
                <div>
                  <p className="detail-label">Established</p>
                  <p className="detail-value">{universityData.established}</p>
                </div>
              </div>
            </div>

            <div className="jain-buttons-group">
              <a href={`tel:${universityData.phone}`} className="jain-btn jain-btn-call">
                <FaPhone className="btn-icon" />
                <span>Call Now</span>
              </a>
              <a href={`mailto:${universityData.email}`} className="jain-btn jain-btn-email">
                <FaEnvelope className="btn-icon" />
                <span>Send Email</span>
              </a>
              <button className="jain-btn jain-btn-primary" onClick={handleExplorePrograms}>
                <FaGraduationCap className="btn-icon" />
                <span>Explore Programs</span>
              </button>
            </div>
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

      {/* Quick overview grid for direct access */}
      <div className="overview-grid" role="navigation" aria-label="Quick Overview">
        <button className="overview-tile" onClick={() => setActiveTab('about')} aria-label="About">
          <div className="overview-icon"><FaMapMarkerAlt /></div>
          <div className="overview-title">About</div>
          <div className="overview-sub">Overview & vision</div>
        </button>

        <button className="overview-tile" onClick={() => setActiveTab('programs')} aria-label="Programs">
          <div className="overview-icon"><FaBook /></div>
          <div className="overview-title">Programs</div>
          <div className="overview-sub">Courses & degrees</div>
        </button>

        <button className="overview-tile" onClick={() => setActiveTab('facilities')} aria-label="Facilities">
          <div className="overview-icon"><FaGraduationCap /></div>
          <div className="overview-title">Facilities</div>
          <div className="overview-sub">Campus amenities</div>
        </button>

        <button className="overview-tile" onClick={() => setActiveTab('achievements')} aria-label="Achievements">
          <div className="overview-icon"><FaAward /></div>
          <div className="overview-title">Achievements</div>
          <div className="overview-sub">Awards & recognition</div>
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