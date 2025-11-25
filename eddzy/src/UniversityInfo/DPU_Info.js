import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope, FaChevronRight, FaClock, FaUsers } from 'react-icons/fa';
import Footer from '../components/Footer';
import './DPU_Info.css';

export default function DPU_Info() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'programs');

  useEffect(() => {
    setSearchParams({ tab: activeTab });
  }, [activeTab, setSearchParams]);

  const universityData = {
    name: 'Dr. DY Patil Vidyapeeth',
    shortName: 'DPU',
    established: '1984',
    ranking: '#45 in India (NIRF 2024)',
    location: 'Pune, Maharashtra, India',
    website: 'www.dpu.edu.in',
    phone: '+91-20-2612 1500',
    email: 'admissions@dpu.edu.in',
    logo: 'https://dpu.edu.in/img/dpuimg.png',
    coverImage: 'https://dpu.edu.in/img/dpuimg.png',
    about: 'Dr. DY Patil Vidyapeeth is a deemed-to-be university established in 1984. It is one of the leading educational institutions in India, known for its excellence in academics, research, and professional education.',
    vision: 'To be a world-class institution for excellence in higher education and research, contributing to the development of human resources and knowledge in all disciplines.',
    mission: 'To provide quality education and training that prepares students for challenging careers and meaningful lives as productive members of society.',
    keyHighlights: [
      '40+ Years of Academic Excellence',
      'NAAC Accreditation with A++ Grade',
      'UGC Autonomous Status',
      '500+ Faculty Members',
      '20,000+ Students',
      'International Collaborations',
      'State-of-the-art Infrastructure',
      'Strong Industry Partnerships'
    ],
    specializations: [
      { name: 'Marketing Management', icon: '📊' },
      { name: 'Human Resource Management', icon: '👥' },
      { name: 'Finance Management', icon: '💰' },
      { name: 'IT and Systems Management', icon: '💻' },
      { name: 'International Business Management', icon: '🌐' }
    ],
    features: [
      { title: 'Duration', subtitle: '3 Years', description: 'Total 6 semesters' },
      { title: 'Commitment', subtitle: '8-10 hours/week', description: 'Recommended hours for the course' },
      { title: 'Teaching Model', subtitle: 'Online + Recorded', description: 'Recorded content along with live sessions' },
      { title: 'Flexi-payment plans', subtitle: 'No Cost EMIs', description: 'A world-class degree now made available for all' }
    ],
    whyChooseUs: [
      '10000+ successful placements',
      '200+ top multinational recruitment partners',
      'Job internship support',
      'Free access to 5000 e-books',
      'Free access to 500+ technical courses',
      'Free English, communication skills and interview preparation training',
      'Professional resume preparation support',
      'Free support on profile creation in job boards',
      '24/7 student customer support',
      'Free Career guidance support with industry experts'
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
        description: 'Central library with 100,000+ books, e-resources, and digital databases'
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
      'NAAC A++ Accreditation',
      'Appeared in NIRF Rankings (Top 50)',
      '95%+ Placement Rate',
      'Industry Partnerships with Fortune 500 Companies',
      'International Student Exchange Programs',
      'Research Publications in National & International Journals'
    ],
    stats: [
      { number: '40+', label: 'Years of Excellence' },
      { number: '500+', label: 'Faculty Members' },
      { number: '20,000+', label: 'Students' },
      { number: '100+', label: 'Programs' }
    ]
  };

  const handleExplorePrograms = () => {
    navigate('/programs?university_name=Dr. DY Patil Vidyapeeth');
  };

  return (
    <div className="university-info-page">
      <div className="dpu-header">
        <div className="dpu-cover-image" style={{ backgroundImage: `url(${universityData.coverImage})` }}>
          <div className="dpu-cover-overlay"></div>
        </div>

        <button className="dpu-back-btn" onClick={() => navigate('/programs')}>
          <FaArrowLeft /> Back to Universities
        </button>


      </div>

      <div className="banner-section">
        <div className="banner-content">
          <h2>GROW WITH COMFORT LEARNING</h2>
          <p>Pursue UGC & AICTE Approved Online Degree Programme</p>
          <ul className="banner-highlight">
            <li>Customized Curriculum</li>
            <li>100% Placement Assistance</li>
          </ul>
        </div>
      </div>

      <div className="uni-stats-section">
        <div className="stats-container">
          <div className="stat-card">
            <h3>40+</h3>
            <p>Years of Academic Excellence</p>
          </div>
          <div className="stat-card">
            <h3>A++</h3>
            <p>Grade Accreditation by NAAC</p>
          </div>
          <div className="stat-card">
            <h3>#45</h3>
            <p>Ranked in Top Universities</p>
          </div>
          <div className="stat-card">
            <h3>100K+</h3>
            <p>Strong Alumni Network</p>
          </div>
        </div>
      </div>

      <div className="specializations-section">
        <div className="specializations-container">
          <div className="section-header">
            <h2>Specializations</h2>
            <p className="section-subtitle">Choose from our diverse range of specializations</p>
          </div>
          <div className="specializations-grid">
            {universityData.specializations.map((spec, idx) => (
              <div key={idx} className="specialization-card">
                <div style={{ fontSize: '40px' }}>{spec.icon}</div>
                <h4>{spec.name}</h4>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="features-section">
        <div className="features-container">
          <div className="section-header">
            <h2>Programme Features</h2>
            <p className="section-subtitle">Everything you need to know about our programs</p>
          </div>
          <div className="features-grid">
            {universityData.features.map((feature, idx) => (
              <div key={idx} className="feature-card">
                <div style={{ fontSize: '32px', color: '#667eea' }}>📋</div>
                <h4>{feature.title}</h4>
                <p style={{ fontSize: '18px', fontWeight: '700', color: '#667eea', margin: '8px 0' }}>{feature.subtitle}</p>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="why-choose-section">
        <div className="why-choose-container">
          <div className="section-header">
            <h2>Why to Choose DPU</h2>
            <p className="section-subtitle">Reasons to join our community</p>
          </div>
          <div className="why-choose-list">
            {universityData.whyChooseUs.map((reason, idx) => (
              <div key={idx} className="why-choose-item">
                <p>{reason}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="companies-section">
        <div className="companies-container">
          <div className="section-header">
            <h2>Our Students are Working With</h2>
            <p className="section-subtitle">Leading companies and organizations worldwide</p>
          </div>
          <div className="companies-grid">
            {universityData.companies.map((company, idx) => (
              <div key={idx} className="company-logo">
                <img src={company} alt="company" onError={(e) => e.target.style.display = 'none'} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="tabs-section">
        <div className="tabs-container">
          <button 
            className={`tab-btn ${activeTab === 'programs' ? 'active' : ''}`}
            onClick={() => setActiveTab('programs')}
          >
            <FaBook /> Programs
          </button>
          <button 
            className={`tab-btn ${activeTab === 'facilities' ? 'active' : ''}`}
            onClick={() => setActiveTab('facilities')}
          >
            <FaUsers /> Facilities
          </button>
          <button 
            className={`tab-btn ${activeTab === 'about' ? 'active' : ''}`}
            onClick={() => setActiveTab('about')}
          >
            <FaAward /> About
          </button>
        </div>
      </div>

      <div className="uni-content">
        {activeTab === 'programs' && (
          <div className="tab-content programs-tab">
            <div className="section-header">
              <h2>Academic Programs</h2>
              <p className="section-subtitle">Explore our diverse range of undergraduate and postgraduate programs</p>
            </div>
            <div className="dpu-hex-programs">
              {universityData.programs.map((program, idx) => (
                <div key={idx} className="hex-program-card">
                  <div className="hex-content">
                    <div className="hex-icon">
                      {idx % 4 === 0 ? '🎓' : idx % 4 === 1 ? '📚' : idx % 4 === 2 ? '🔬' : '⚖️'}
                    </div>
                    <h4>{program.name}</h4>
                    <div className="hex-duration">
                      <FaClock size={14} /> {program.duration}
                    </div>
                    <div className="hex-fields">
                      {program.fields.slice(0, 2).map((field, fieldIdx) => (
                        <span key={fieldIdx} className="hex-tag">{field}</span>
                      ))}
                    </div>
                    <button className="hex-btn">
                      Explore <FaChevronRight size={12} />
                    </button>
                  </div>
                  <div className="hex-bg"></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'facilities' && (
          <div className="tab-content facilities-tab">
            <div className="section-header">
              <h2>Campus Facilities</h2>
              <p className="section-subtitle">State-of-the-art infrastructure and amenities for student success</p>
            </div>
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

        {activeTab === 'about' && (
          <div className="tab-content about-tab">
            <div className="section-header">
              <h2>About {universityData.name}</h2>
              <p className="section-subtitle">Shaping future leaders and innovators</p>
            </div>
            <div className="about-content">
              <div className="about-description">
                <h3>Our Story</h3>
                <p>{universityData.about}</p>
                <h3>Vision</h3>
                <p>{universityData.vision}</p>
                <h3>Mission</h3>
                <p>{universityData.mission}</p>
              </div>
              <div className="highlights-section">
                <h3>Key Highlights</h3>
                <div className="highlights-grid">
                  {universityData.keyHighlights.map((highlight, idx) => (
                    <div key={idx} className="highlight-card">
                      <FaStar className="highlight-icon" />
                      <p>{highlight}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="achievements-section">
                <h3>Achievements</h3>
                <div className="achievements-list">
                  {universityData.achievements.map((achievement, idx) => (
                    <div key={idx} className="achievement-item">
                      <FaAward className="achievement-icon" />
                      <span>{achievement}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="uni-cta-section">
        <div className="cta-content">
          <h2>Ready to start your journey?</h2>
          <p>Join thousands of students pursuing their dreams at {universityData.name}</p>
          <button className="cta-btn" onClick={handleExplorePrograms}>
            <FaGraduationCap /> Explore All Programs
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}