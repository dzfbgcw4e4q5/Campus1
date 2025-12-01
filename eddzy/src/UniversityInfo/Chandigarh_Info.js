import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope } from 'react-icons/fa';
import Footer from '../components/Footer';
import './Chandigarh_Info.css';

export default function Chandigarh_Info() {
   const navigate = useNavigate();
   const location = useLocation();
   const [selectedCategory, setSelectedCategory] = useState('all');
   const [expandedProgram, setExpandedProgram] = useState(null);
   const [stats, setStats] = useState([
     { end: 154, label: 'PROGRAMS', description: 'Industry-Oriented Academic Programs' },
     { end: 980, label: 'STALWARTS', description: 'Industry Stalwarts for Top-Tier Mentorship' },
     { end: 1350, label: 'FACULTY', description: 'Doctoral Faculty' },
     { end: 300, label: 'FACULTY', description: 'International Faculty' },
     { end: 100000, label: 'ALUMNI', description: 'Accomplished Alumni Across the Globe' }
   ]);
   const [counters, setCounters] = useState([0, 0, 0, 0, 0]);

   useEffect(() => {
     const timers = [];
     stats.forEach((stat, idx) => {
       let current = 0;
       const increment = Math.ceil(stat.end / 50);
       const timer = setInterval(() => {
         current += increment;
         if (current >= stat.end) {
           current = stat.end;
           clearInterval(timer);
         }
         setCounters(prev => {
           const newCounters = [...prev];
           newCounters[idx] = current;
           return newCounters;
         });
       }, 30);
       timers.push(timer);
     });

     return () => timers.forEach(timer => clearInterval(timer));
   }, []);

   useEffect(() => {
     // Handle URL params if needed, but no tabs now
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
    coverImage: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQ1MBqi7xmdCf_AhfHOH36zNjPyPrjihww1Q&s',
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
      { name: 'Bachelor of Business Administration', duration: '3 Years', fields: ['General', 'Finance', 'HR', 'Marketing'] },
      { name: 'Bachelor of Computer Applications', duration: '3 Years', fields: ['Web Development', 'Software Development', 'Data Science', 'Cloud Computing'] },
      { name: 'Bachelor of Commerce', duration: '3 Years', fields: ['Accounting', 'Finance', 'Business Economics', 'Taxation'] },
      { name: 'Bachelor of Arts', duration: '3 Years', fields: ['Economics', 'History', 'Psychology', 'English'] },
      { name: 'Bachelor of Science', duration: '3 Years', fields: ['Physics', 'Chemistry', 'Biology', 'Computer Science', 'Mathematics'] },
      { name: 'Master of Business Administration', duration: '2 Years', fields: ['General', 'Finance', 'IT', 'HR'] },
      { name: 'Master of Computer Applications', duration: '2 Years', fields: ['Software Development', 'Data Science', 'Cloud Computing', 'AI/ML'] },
      { name: 'Master of Commerce', duration: '2 Years', fields: ['Accounting', 'Finance', 'International Business', 'Taxation'] },
      { name: 'Master of Arts', duration: '2 Years', fields: ['Economics', 'History', 'Psychology', 'English Literature'] },
      { name: 'Master of Science', duration: '2 Years', fields: ['Physics', 'Chemistry', 'Mathematics', 'Biotechnology'] }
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
    <div className="chandigarh-innovation-page">
      {/* Innovation Header - Completely Different */}
      <div className="innovation-header" style={{ backgroundImage: `url(${universityData.coverImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.3)' }}></div>
        <div className="header-main">
          <div className="brand-section">
            <img src="https://mycareersview.com/afile/mcv15851_ChandigarhUniversity(CU).jpg" alt="Chandigarh University Logo" style={{ width: '140px', height: '140px', flexShrink: 0 }} />
            <div className="brand-content">
              <h1 className="brand-title">Chandigarh University</h1>
            </div>
          </div>


        </div>

        {/* Animated Stats Section Inside Header */}
        <div className="animated-stats-section-inside">
          <div className="stats-container">
            <div className="stats-wrapper">
              <div className="stats-title-section">
                <h2 className="stats-title">An illustrious <strong>Legacy we</strong> <strong>continue to Shape</strong></h2>
              </div>
              <div className="stats-grid">
                {stats.map((stat, idx) => (
                  <div key={idx} className="stat-card">
                    <div className="stat-label">{stat.label}</div>
                    <div className="stat-number">
                      {counters[idx]}
                      <span className="stat-plus">+</span>
                    </div>
                    <div className="stat-description">{stat.description}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Innovation Dashboard */}
      <div className="innovation-dashboard">
        <div className="dashboard-grid">
          <div className="dashboard-card excellence-card">
            <div className="card-icon">🏆</div>
            <h3>Academic Excellence</h3>
            <p>NAAC A+ accredited with cutting-edge curriculum</p>
            <div className="card-stats">
              <span>Ranked #101-150</span>
              <span>NIRF 2024</span>
            </div>
          </div>

          <div className="dashboard-card innovation-card">
            <div className="card-icon">💡</div>
            <h3>Innovation Hub</h3>
            <p>State-of-the-art research facilities and labs</p>
            <div className="card-stats">
              <span>1000+ Faculty</span>
              <span>Modern Labs</span>
            </div>
          </div>

          <div className="dashboard-card career-card">
            <div className="card-icon">🎯</div>
            <h3>Career Success</h3>
            <p>90%+ placement rate with top companies</p>
            <div className="card-stats">
              <span>500+ Partners</span>
              <span>Global Opportunities</span>
            </div>
          </div>

          <div className="dashboard-card community-card">
            <div className="card-icon">🌍</div>
            <h3>Global Community</h3>
            <p>Diverse student body from across the nation</p>
            <div className="card-stats">
              <span>International Focus</span>
              <span>Cultural Diversity</span>
            </div>
          </div>

          <div className="dashboard-card research-card">
            <div className="card-icon">🔬</div>
            <h3>Research Excellence</h3>
            <p>Cutting-edge research projects and publications</p>
            <div className="card-stats">
              <span>50+ Research Labs</span>
              <span>Global Publications</span>
            </div>
          </div>

          <div className="dashboard-card infrastructure-card">
            <div className="card-icon">🏗️</div>
            <h3>World-Class Infrastructure</h3>
            <p>State-of-the-art facilities and campuses</p>
            <div className="card-stats">
              <span>Smart Classrooms</span>
              <span>Modern Amenities</span>
            </div>
          </div>

          <div className="dashboard-card mentorship-card">
            <div className="card-icon">👥</div>
            <h3>Expert Mentorship</h3>
            <p>Personalized guidance from industry experts</p>
            <div className="card-stats">
              <span>1-on-1 Sessions</span>
              <span>Career Guidance</span>
            </div>
          </div>

          <div className="dashboard-card partnerships-card">
            <div className="card-icon">🤝</div>
            <h3>Industry Partnerships</h3>
            <p>Strong collaborations with leading organizations</p>
            <div className="card-stats">
              <span>500+ Companies</span>
              <span>Global Network</span>
            </div>
          </div>
        </div>
      </div>

      {/* Programs Innovation Section */}
      <div className="programs-innovation">
        <div className="section-header">
          <h2>Academic Programs</h2>
          <p>Discover your path to success with our comprehensive range of programs</p>
        </div>

        <div className="programs-filter">
          <button
            className={`filter-btn ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            All Programs ({universityData.programs.length})
          </button>
          <button
            className={`filter-btn ${selectedCategory === 'undergraduate' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('undergraduate')}
          >
            Undergraduate ({universityData.programs.filter(p => p.duration.includes('4') || p.duration.includes('3')).length})
          </button>
          <button
            className={`filter-btn ${selectedCategory === 'postgraduate' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('postgraduate')}
          >
            Postgraduate ({universityData.programs.filter(p => !p.duration.includes('4') && !p.duration.includes('3')).length})
          </button>
        </div>

        <div className="programs-showcase">
          {universityData.programs.map((program, idx) => {
            const isUG = program.duration.includes('4') || program.duration.includes('3');
            const category = isUG ? 'undergraduate' : 'postgraduate';

            if (selectedCategory !== 'all' && category !== selectedCategory) return null;

            return (
              <div key={idx} className={`program-showcase-card ${category}`}>
                <div className="card-header">
                  <div className="program-type">
                    <span className="type-badge">{isUG ? 'UG' : 'PG'}</span>
                    <span className="duration-badge">{program.duration}</span>
                  </div>
                  <div className="program-icon">
                    {isUG ? '🎓' : '📚'}
                  </div>
                </div>

                <div className="card-content">
                  <h3 className="program-title">{program.name}</h3>
                  <p className="program-desc">
                    Comprehensive program designed to equip you with industry-relevant skills and knowledge.
                  </p>

                  <div className="specializations">
                    <h4>Specializations:</h4>
                    <div className="spec-list">
                      {program.fields.map((field, fieldIdx) => (
                        <span key={fieldIdx} className="spec-item">{field}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="card-actions">
                  <button
                    className="expand-btn"
                    onClick={() => setExpandedProgram(expandedProgram === idx ? null : idx)}
                  >
                    {expandedProgram === idx ? 'Show Less' : 'Learn More'}
                    <span className="expand-icon">{expandedProgram === idx ? '↑' : '↓'}</span>
                  </button>
                  <button className="apply-btn" onClick={handleExplorePrograms}>
                    Apply Now
                  </button>
                </div>

                {expandedProgram === idx && (
                  <div className="expanded-content">
                    <div className="career-paths">
                      <h4>Career Opportunities:</h4>
                      <ul>
                        <li>Industry Leadership Roles</li>
                        <li>Research & Development</li>
                        <li>Entrepreneurship</li>
                        <li>Academic Positions</li>
                      </ul>
                    </div>
                    <div className="program-highlights">
                      <h4>Program Highlights:</h4>
                      <ul>
                        <li>Industry-aligned curriculum</li>
                        <li>Experienced faculty</li>
                        <li>Practical learning approach</li>
                        <li>Modern infrastructure</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Facilities Innovation */}
      <div className="facilities-innovation">
        <div className="section-header">
          <h2>World-Class Facilities</h2>
          <p>Experience learning in an environment designed for excellence</p>
        </div>

        <div className="facilities-showcase">
          {universityData.facilities.slice(0, 6).map((facility, idx) => (
            <div key={idx} className="facility-innovation-card">
              <div className="facility-visual">
                <span className="facility-emoji">{facility.icon}</span>
                <div className="facility-bg-pattern"></div>
              </div>
              <div className="facility-content">
                <h3>{facility.title}</h3>
                <p>{facility.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements Innovation */}
      <div className="achievements-innovation">
        <div className="section-header">
          <h2>Recognition & Achievements</h2>
          <p>Celebrating excellence in education and innovation</p>
        </div>

        <div className="achievements-showcase">
          {universityData.achievements.map((achievement, idx) => (
            <div key={idx} className="achievement-innovation-item">
              <div className="achievement-icon">
                <FaStar />
              </div>
              <div className="achievement-content">
                <p>{achievement}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Innovation CTA */}
      <div className="innovation-cta">
        <div className="cta-content">
          <h2>Ready to Shape Your Future?</h2>
          <p>Join Chandigarh University and be part of the next generation of innovators and leaders.</p>
          <div className="cta-buttons">
            <button className="cta-primary" onClick={handleExplorePrograms}>
              Explore Programs
              <FaGraduationCap />
            </button>
          </div>
        </div>
        <div className="cta-visual">
          <div className="innovation-graphic"></div>
        </div>
      </div>

      <Footer />
    </div>
  );
}