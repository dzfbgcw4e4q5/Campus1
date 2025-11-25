import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope, FaUsers, FaLightbulb, FaGlobe, FaTrophy, FaBook } from 'react-icons/fa';
import Footer from '../components/Footer';
import './Amity_Info.css';

export default function Amity_Info() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.search.includes('tab=') ? new URLSearchParams(location.search).get('tab') : 'about');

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
    established: '2003',
    ranking: '#32 in India (NIRF 2024)',
    location: 'Sector-125, Noida, Uttar Pradesh - 201313, India',
    website: 'https://www.amity.edu/',
    phone: '+91-120-2445252 / 4713600',
    email: 'admissions@amity.edu',
    logo: 'https://upload.wikimedia.org/wikipedia/en/f/ff/Amity_University_logo.png',
    coverImage: 'https://images.unsplash.com/photo-1564981797816-1043664bf78d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
    about: 'Amity University, Noida is a leading private university in India, established in 2003. It offers a comprehensive range of undergraduate, postgraduate, and doctoral programs in various disciplines including engineering, management, law, biotechnology, and more. The university is known for its academic excellence, research initiatives, and strong industry connections.',
    vision: 'To be a world-class university that nurtures talent, fosters innovation, and creates leaders who can make a positive impact on society.',
    mission: 'To provide quality education that empowers students with knowledge, skills, and values to excel in their chosen fields and contribute to the betterment of society.',
    keyHighlights: [
      '21+ Years of Academic Excellence',
      'NAAC Accreditation with A+ Grade',
      'UGC Recognized',
      '6000+ Faculty Members',
      '150,000+ Students',
      'International Collaborations',
      'State-of-the-art Infrastructure',
      'Strong Industry Partnerships'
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

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    const newUrl = `${window.location.pathname}?tab=${tab}`;
    window.history.pushState({}, '', newUrl);
  };

  return (
    <div className="amity-online-page">
      {/* Hero Section */}
      <div className="amity-hero" style={{ backgroundImage: `url(${universityData.coverImage})` }}>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <div className="hero-branding">
            <div className="hero-logo-container">
              <img src={universityData.logo} alt={universityData.name} className="hero-logo" />
              <div className="logo-glow"></div>
            </div>
          </div>
          <div className="hero-text">
            <h1 className="hero-title">Welcome to Amity University</h1>
            <p className="hero-subtitle">Excellence in Education, Innovation, and Research</p>
          </div>
        </div>
      </div>

      {/* Why Choose Amity University */}
      <div className="why-choose-section">
        <div className="container">
          <div className="section-header">
            <h2>Why Choose Amity University?</h2>
            <p>Experience world-class education with state-of-the-art facilities and expert faculty</p>
          </div>
          <div className="benefits-grid">
            <div className="benefit-card">
              <div className="benefit-icon">
                <FaGlobe />
              </div>
              <h3>Learn from Anywhere</h3>
              <p>Access your courses 24/7 from any device, anywhere in the world</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">
                <FaGraduationCap />
              </div>
              <h3>UGC Recognized Degrees</h3>
              <p>Earn degrees that are recognized and valued by employers worldwide</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">
                <FaUsers />
              </div>
              <h3>Expert Faculty</h3>
              <p>Learn from industry experts and experienced academicians</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">
                <FaBook />
              </div>
              <h3>Flexible Learning</h3>
              <p>Study at your own pace with lifetime access to course materials</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">
                <FaAward />
              </div>
              <h3>Industry Relevant</h3>
              <p>Curriculum designed to meet current industry demands and trends</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">
                <FaTrophy />
              </div>
              <h3>Career Support</h3>
              <p>Dedicated placement assistance and career guidance services</p>
            </div>
          </div>
        </div>
      </div>

      {/* Popular Courses */}
      <div id="courses-section" className="courses-section">
        <div className="container">
          <div className="section-header">
            <h2>Popular Programs</h2>
            <p>Choose from our wide range of industry-relevant programs</p>
          </div>
          <div className="courses-grid">
            <div className="course-card">
              <div className="course-header">
                <h3>MBA</h3>
                <span className="course-duration">2 Years</span>
              </div>
              <p className="course-desc">Master of Business Administration with specializations in Finance, Marketing, HR, and Operations</p>
              <div className="course-features">
                <span>✓ UGC Recognized</span>
                <span>✓ Industry Projects</span>
                <span>✓ Live Sessions</span>
              </div>
            </div>
            <div className="course-card">
              <div className="course-header">
                <h3>MCA</h3>
                <span className="course-duration">3 Years</span>
              </div>
              <p className="course-desc">Master of Computer Applications with focus on software development and IT management</p>
              <div className="course-features">
                <span>✓ Programming Labs</span>
                <span>✓ Cloud Computing</span>
                <span>✓ AI & ML</span>
              </div>
            </div>
            <div className="course-card">
              <div className="course-header">
                <h3>BBA</h3>
                <span className="course-duration">3 Years</span>
              </div>
              <p className="course-desc">Bachelor of Business Administration with foundation in business management and entrepreneurship</p>
              <div className="course-features">
                <span>✓ Business Cases</span>
                <span>✓ Internship Support</span>
                <span>✓ Soft Skills</span>
              </div>
            </div>
            <div className="course-card">
              <div className="course-header">
                <h3>BCA</h3>
                <span className="course-duration">3 Years</span>
              </div>
              <p className="course-desc">Bachelor of Computer Applications with comprehensive IT and programming curriculum</p>
              <div className="course-features">
                <span>✓ Coding Projects</span>
                <span>✓ Web Development</span>
                <span>✓ Database Design</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Accreditation Section */}
      <div className="accreditation-section">
        <div className="container">
          <div className="section-header">
            <h2>Accreditation & Recognition</h2>
            <p>Trusted by students and employers worldwide</p>
          </div>
          <div className="accreditation-grid">
            <div className="accreditation-item">
              <div className="accreditation-logo">
                <span>UGC</span>
              </div>
              <h4>University Grants Commission</h4>
              <p>Approved by UGC, Government of India</p>
            </div>
            <div className="accreditation-item">
              <div className="accreditation-logo">
                <span>NAAC</span>
              </div>
              <h4>NAAC Accreditation</h4>
              <p>A+ Grade accredited institution</p>
            </div>
            <div className="accreditation-item">
              <div className="accreditation-logo">
                <span>NIRF</span>
              </div>
              <h4>NIRF Ranking</h4>
              <p>Top 50 universities in India</p>
            </div>
            <div className="accreditation-item">
              <div className="accreditation-logo">
                <span>AICTE</span>
              </div>
              <h4>AICTE Approved</h4>
              <p>All India Council for Technical Education</p>
            </div>
          </div>
        </div>
      </div>

      {/* Admission Process */}
      <div className="admission-section">
        <div className="container">
          <div className="section-header">
            <h2>Simple Admission Process</h2>
            <p>Get started with your online education journey in just 3 easy steps</p>
          </div>
          <div className="admission-steps">
            <div className="step">
              <div className="step-number">1</div>
              <h3>Apply Online</h3>
              <p>Fill out the simple online application form with your basic details</p>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <h3>Document Verification</h3>
              <p>Submit your educational documents for verification</p>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <h3>Start Learning</h3>
              <p>Access your course materials and begin your learning journey</p>
            </div>
          </div>
        </div>
      </div>

      {/* Contact & Enrollment CTA */}
      <div className="contact-section">
        <div className="container">
          <div className="contact-content">
            <h2>Ready to Start Your Journey?</h2>
            <p>Join thousands of successful professionals who chose Amity University Online</p>
            <div className="contact-info">
              <div className="contact-item">
                <FaPhone />
                <div>
                  <strong>Call Us:</strong>
                  <p>+91-120-2445252</p>
                </div>
              </div>
              <div className="contact-item">
                <FaEnvelope />
                <div>
                  <strong>Email:</strong>
                  <p>admissions@amity.edu</p>
                </div>
              </div>
              <div className="contact-item">
                <FaMapMarkerAlt />
                <div>
                  <strong>Visit Us:</strong>
                  <p>Noida, Uttar Pradesh, India</p>
                </div>
              </div>
              <div className="contact-item">
                <FaBook />
                <div>
                  <strong>Established:</strong>
                  <p>2003</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>


      <div className="amity-content">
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


      <Footer />
    </div>
  );
}