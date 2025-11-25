import React from 'react';
import { FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope, FaUsers, FaGlobe, FaTrophy } from 'react-icons/fa';
import Footer from '../components/Footer';
import './Jain_Info.css';

export default function Jain_Info() {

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
    coverImage: 'https://images.unsplash.com/photo-1564981797816-1043664bf78d?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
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

  return (
    <div className="jain-landing-page">
      {/* Hero Section */}
      <div className="jain-hero" style={{ backgroundImage: `url(${universityData.coverImage})` }}>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <div className="hero-branding">
            <div className="hero-logo-container">
              <img src={universityData.logo} alt={universityData.name} className="hero-logo" />
              <div className="logo-glow"></div>
            </div>
            <div className="hero-text-content">
              <h1 className="hero-title">Jain University</h1>
              <p className="hero-subtitle">Welcome to Jain University</p>
              <p className="hero-subtitle">Excellence in Education, Innovation, and Holistic Development</p>
              <div className="hero-stats">
                <div className="hero-stat">
                  <span className="stat-number">30+</span>
                  <span className="stat-label">Years of Excellence</span>
                </div>
                <div className="hero-stat">
                  <span className="stat-number">400+</span>
                  <span className="stat-label">Faculty Members</span>
                </div>
                <div className="hero-stat">
                  <span className="stat-number">15,000+</span>
                  <span className="stat-label">Students</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="jain-about-section">
        <div className="container">
          <div className="about-hero-content">
            <div className="about-intro">
              <h2>About Jain University</h2>
              <p className="about-tagline">Leading the way in innovative education and research</p>
              <div className="about-story">
                <p>{universityData.about}</p>
              </div>
            </div>
          </div>

          <div className="about-journey">
            <div className="journey-card vision-path">
              <div className="journey-icon">🎯</div>
              <h3>Our Vision</h3>
              <p>{universityData.vision}</p>
            </div>
            <div className="journey-card mission-path">
              <div className="journey-icon">🚀</div>
              <h3>Our Mission</h3>
              <p>{universityData.mission}</p>
            </div>
          </div>

          <div className="excellence-showcase">
            <h3>Excellence in Action</h3>
            <div className="excellence-timeline">
              {universityData.keyHighlights.slice(0, 4).map((highlight, idx) => (
                <div key={idx} className="timeline-milestone">
                  <div className="milestone-marker">{idx + 1}</div>
                  <div className="milestone-content">
                    <p>{highlight}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Programs Section */}
      <div className="jain-programs-section">
        <div className="container">
          <div className="programs-header">
            <h2>Academic Programs</h2>
            <p className="programs-subtitle">Comprehensive range of undergraduate and postgraduate programs</p>
          </div>

          <div className="programs-pathways">
            <div className="pathway undergraduate-path">
              <div className="pathway-header">
                <div className="pathway-icon">🎓</div>
                <h3>Undergraduate Programs</h3>
              </div>
              <div className="pathway-programs">
                {universityData.programs.filter(p => p.name.includes('Bachelor')).map((program, idx) => (
                  <div key={idx} className="program-path-card">
                    <div className="program-path-header">
                      <h4>{program.name}</h4>
                      <span className="path-duration">{program.duration}</span>
                    </div>
                    <div className="program-path-fields">
                      {program.fields.map((field, fieldIdx) => (
                        <span key={fieldIdx} className="path-field">{field}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pathway postgraduate-path">
              <div className="pathway-header">
                <div className="pathway-icon">🎯</div>
                <h3>Postgraduate Programs</h3>
              </div>
              <div className="pathway-programs">
                {universityData.programs.filter(p => p.name.includes('Master')).map((program, idx) => (
                  <div key={idx} className="program-path-card">
                    <div className="program-path-header">
                      <h4>{program.name}</h4>
                      <span className="path-duration">{program.duration}</span>
                    </div>
                    <div className="program-path-fields">
                      {program.fields.map((field, fieldIdx) => (
                        <span key={fieldIdx} className="path-field">{field}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="programs-stats-bar">
            <div className="stat-bar-item">
              <div className="stat-bar-value">80+</div>
              <div className="stat-bar-label">Programs Offered</div>
            </div>
            <div className="stat-bar-item">
              <div className="stat-bar-value">4</div>
              <div className="stat-bar-label">Years Average</div>
            </div>
            <div className="stat-bar-item">
              <div className="stat-bar-value">15+</div>
              <div className="stat-bar-label">Specializations</div>
            </div>
          </div>
        </div>
      </div>

      {/* Facilities Section */}
      <div className="jain-facilities-section">
        <div className="container">
          <div className="section-header">
            <h2>Campus Facilities</h2>
            <p>State-of-the-art infrastructure for comprehensive learning experience</p>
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
      </div>

      {/* Achievements Section */}
      <div className="jain-achievements-section">
        <div className="container">
          <div className="section-header">
            <h2>Achievements & Recognition</h2>
            <p>Excellence recognized by national and international bodies</p>
          </div>
          <div className="achievements-grid">
            {universityData.achievements.map((achievement, idx) => (
              <div key={idx} className="achievement-item">
                <FaStar className="achievement-star" />
                <span>{achievement}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Section */}
      <div className="jain-contact-section">
        <div className="container">
          <div className="contact-content">
            <h2>Contact Information</h2>
            <div className="contact-grid">
              <div className="contact-item">
                <FaMapMarkerAlt />
                <div>
                  <strong>Location:</strong>
                  <p>{universityData.location}</p>
                </div>
              </div>
              <div className="contact-item">
                <FaPhone />
                <div>
                  <strong>Phone:</strong>
                  <p>{universityData.phone}</p>
                </div>
              </div>
              <div className="contact-item">
                <FaEnvelope />
                <div>
                  <strong>Email:</strong>
                  <p>{universityData.email}</p>
                </div>
              </div>
              <div className="contact-item">
                <FaGlobe />
                <div>
                  <strong>Website:</strong>
                  <p>{universityData.website}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}