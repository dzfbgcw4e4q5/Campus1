// LPU_Info.js - Ultimate Enhanced Version with All LPU Data & Premium UI/UX
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import './LPU_Info.css';

export default function LPUInfo() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('programs');

  const tabSections = [
    { key: 'programs', label: 'Diverse Programs at LPU' },
    { key: 'campus', label: 'World-Class Facilities' },
    { key: 'placements', label: 'Outstanding Placements' },
  ];

  const handleExploreNow = () => {
    navigate('/programs?university_name=Lovely Professional University');
  };

  return (
    <div className="lpu-container">



      {/* Enhanced Hero Section */}
      <section className="lpu-hero-section" id="home">
        <div className="lpu-hero-overlay"></div>
      </section>

      {/* Enhanced Quick Info Bar */}
      <div className="lpu-quick-info-bar">
        <div className="quick-info-grid">
          <div className="quick-info-item">
            <h3>NAAC A++ Accredited</h3>
            <p>Highest grade by National Assessment and Accreditation Council for excellence in education quality</p>
          </div>
          <div className="quick-info-item">
            <h3>NIRF #38 (2024)</h3>
            <p>Ranked among top universities in India by Ministry of Education</p>
          </div>
          <div className="quick-info-item">
            <h3>QS Asia Top 200</h3>
            <p>Recognized for academic reputation, employer reputation, and internationalization</p>
          </div>
          <div className="quick-info-item">
            <h3>36+ Countries</h3>
            <p>Global student diversity with international collaborations in 50+ universities</p>
          </div>
        </div>
      </div>

      {/* Why Choose LPU - Enhanced with Icons */}
      <section id="why-lpu">
        <h2 className="section-title">Why Choose LPU?</h2>
        <div className="grid-4">
          <div className="info-card">
            <span className="card-icon">🎓</span>
            <h3>World-Class Academics</h3>
            <p>LPU offers UGC-approved programs with industry-aligned curriculum, credit transfer options, and dual degrees from international partners like Harvard, Stanford, and University of Birmingham.</p>
          </div>
          <div className="info-card">
            <span className="card-icon">🌍</span>
            <h3>Global Exposure</h3>
            <p>Collaborations with 200+ universities worldwide, semester abroad programs, and cultural exchanges fostering international mindset and career readiness.</p>
          </div>
          <div className="info-card">
            <span className="card-icon">💼</span>
            <h3>Exceptional Placements</h3>
            <p>96% placement rate with highest package ₹3 Cr by Microsoft, average ₹7.4 LPA, and recruiters like Cognizant, Capgemini, Amazon, Google, and Deloitte.</p>
          </div>
          <div className="info-card">
            <span className="card-icon">🏛️</span>
            <h3>State-of-the-Art Campus</h3>
            <p>600-acre green campus with smart classrooms, 100+ labs, Olympic sports complex, central library with 3 lakh+ books, and Wi-Fi enabled hostels for 15,000+ students.</p>
          </div>
          <div className="info-card">
            <span className="card-icon">🔬</span>
            <h3>Research & Innovation</h3>
            <p>50+ research centers, 1,000+ patents filed, incubation hub supporting 500+ startups, and funded projects worth ₹100+ Cr in AI, biotech, and renewable energy.</p>
          </div>
          <div className="info-card">
            <span className="card-icon">🎯</span>
            <h3>Scholarships & Support</h3>
            <p>₹500 Cr+ in scholarships based on LPUNEST scores, sports, cultural achievements; plus financial aid, counseling, and career guidance for all students.</p>
          </div>
          <div className="info-card">
            <span className="card-icon">🏅</span>
            <h3>Awards & Recognitions</h3>
            <p>QS Stars 5-star rating for teaching, employability, and facilities; Diamond rating by QS I-GAUGE; and multiple national awards for innovation and sustainability.</p>
          </div>
          <div className="info-card">
            <span className="card-icon">📚</span>
            <h3>Holistic Development</h3>
            <p>400+ clubs, annual fests like Youthopia (1 lakh+ attendees), sports leagues, and skill workshops ensuring well-rounded personality growth.</p>
          </div>
        </div>
      </section>

      <div className="lpu-tab-wrapper">
        <div className="lpu-section-tabs">
          {tabSections.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              className={`lpu-tab-button ${activeSection === key ? 'active' : ''}`}
              onClick={() => setActiveSection(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="lpu-tab-panels">
          {activeSection === 'programs' && (
            <section id="programs">
              <h2 className="section-title">Diverse Programs at LPU</h2>
              <p style={{ textAlign: 'center', fontSize: '1.2rem', color: '#64748b', marginBottom: '60px' }}>
                Explore our comprehensive range of undergraduate and postgraduate programs
              </p>
              <div className="programs-grid">
                <div className="program-card">
                  <div className="program-header">
                    <span className="university-code">LP</span>
                    <h4>Lovely Professional University</h4>
                  </div>
                  <h3 className="program-title">Bachelor of Business Administration</h3>
                  <p className="program-subtitle">Bachelor of Business Administration</p>
                  <div className="program-details">
                    <p>📄 3 years</p>
                    <p>👤 weekdays</p>
                    <p>💻 offline</p>
                    <p className="program-price">₹ 160000.00/per_year</p>
                  </div>
                </div>
                
                <div className="program-card">
                  <div className="program-header">
                    <span className="university-code">LP</span>
                    <h4>Lovely Professional University</h4>
                  </div>
                  <h3 className="program-title">Bachelor of Computer Applications</h3>
                  <p className="program-subtitle">Bachelor of Computer Applications</p>
                  <div className="program-details">
                    <p>📄 3 years</p>
                    <p>👤 weekdays</p>
                    <p>💻 offline</p>
                    <p className="program-price">₹ 140000.00/per_year</p>
                  </div>
                </div>
                
                <div className="program-card">
                  <div className="program-header">
                    <span className="university-code">LP</span>
                    <h4>Lovely Professional University</h4>
                  </div>
                  <h3 className="program-title">Bachelor of Commerce</h3>
                  <p className="program-subtitle">Bachelor of Commerce</p>
                  <div className="program-details">
                    <p>📄 3 years</p>
                    <p>👤 weekdays</p>
                    <p>💻 offline</p>
                    <p className="program-price">₹ 120000.00/per_year</p>
                  </div>
                </div>
                
                <div className="program-card">
                  <div className="program-header">
                    <span className="university-code">LP</span>
                    <h4>Lovely Professional University</h4>
                  </div>
                  <h3 className="program-title">Bachelor of Arts</h3>
                  <p className="program-subtitle">Bachelor of Arts</p>
                  <div className="program-details">
                    <p>📄 3 years</p>
                    <p>👤 weekdays</p>
                    <p>💻 offline</p>
                    <p className="program-price">₹ 100000.00/per_year</p>
                  </div>
                </div>
                
                <div className="program-card">
                  <div className="program-header">
                    <span className="university-code">LP</span>
                    <h4>Lovely Professional University</h4>
                  </div>
                  <h3 className="program-title">Bachelor of Science</h3>
                  <p className="program-subtitle">Bachelor of Science</p>
                  <div className="program-details">
                    <p>📄 3 years</p>
                    <p>👤 weekdays</p>
                    <p>💻 offline</p>
                    <p className="program-price">₹ 130000.00/per_year</p>
                  </div>
                </div>
                
                <div className="program-card">
                  <div className="program-header">
                    <span className="university-code">LP</span>
                    <h4>Lovely Professional University</h4>
                  </div>
                  <h3 className="program-title">Master of Business Administration</h3>
                  <p className="program-subtitle">Master of Business Administration</p>
                  <div className="program-details">
                    <p>📄 2 years</p>
                    <p>👤 both</p>
                    <p>💻 hybrid</p>
                    <p className="program-price">₹ 360000.00/per_year</p>
                  </div>
                </div>
                
                <div className="program-card">
                  <div className="program-header">
                    <span className="university-code">LP</span>
                    <h4>Lovely Professional University</h4>
                  </div>
                  <h3 className="program-title">Master of Computer Applications</h3>
                  <p className="program-subtitle">Master of Computer Applications</p>
                  <div className="program-details">
                    <p>📄 2 years</p>
                    <p>👤 both</p>
                    <p>💻 hybrid</p>
                    <p className="program-price">₹ 300000.00/per_year</p>
                  </div>
                </div>
                
                <div className="program-card">
                  <div className="program-header">
                    <span className="university-code">LP</span>
                    <h4>Lovely Professional University</h4>
                  </div>
                  <h3 className="program-title">Master of Commerce</h3>
                  <p className="program-subtitle">Master of Commerce</p>
                  <div className="program-details">
                    <p>📄 2 years</p>
                    <p>👤 both</p>
                    <p>💻 hybrid</p>
                    <p className="program-price">₹ 260000.00/per_year</p>
                  </div>
                </div>
                
                <div className="program-card">
                  <div className="program-header">
                    <span className="university-code">LP</span>
                    <h4>Lovely Professional University</h4>
                  </div>
                  <h3 className="program-title">Master of Arts</h3>
                  <p className="program-subtitle">Master of Arts</p>
                  <div className="program-details">
                    <p>📄 2 years</p>
                    <p>👤 both</p>
                    <p>💻 hybrid</p>
                    <p className="program-price">₹ 200000.00/per_year</p>
                  </div>
                </div>
                
                <div className="program-card">
                  <div className="program-header">
                    <span className="university-code">LP</span>
                    <h4>Lovely Professional University</h4>
                  </div>
                  <h3 className="program-title">Master of Science</h3>
                  <p className="program-subtitle">Master of Science</p>
                  <div className="program-details">
                    <p>📄 2 years</p>
                    <p>👤 both</p>
                    <p>💻 hybrid</p>
                    <p className="program-price">₹ 280000.00/per_year</p>
                  </div>
                </div>
              </div>
            </section>
          )}
          {activeSection === 'campus' && (
            <section id="campus">
              <h2 className="section-title">World-Class Facilities</h2>
              <div className="facilities-grid">
                <div className="facility-card">
                  <div className="facility-content">
                    <h4>Central Library</h4>
                    <p>3 lakh+ books, digital e-resources, 24/7 access, and research databases for academic excellence.</p>
                  </div>
                </div>
                <div className="facility-card">
                  <div className="facility-content">
                    <h4>Olympic Sports Complex</h4>
                    <p>Indoor arena, swimming pool, 20+ courts, gym, and international-standard tracks for fitness.</p>
                  </div>
                </div>
                <div className="facility-card">
                  <div className="facility-content">
                    <h4>Advanced Labs</h4>
                    <p>100+ specialized labs with AI, robotics, biotech equipment for hands-on learning.</p>
                  </div>
                </div>
                <div className="facility-card">
                  <div className="facility-content">
                    <h4>Modern Hostels</h4>
                    <p>AC rooms for 15,000+ students, mess with multi-cuisine, laundry, and security.</p>
                  </div>
                </div>
                <div className="facility-card">
                  <div className="facility-content">
                    <h4>Convention Center</h4>
                    <p>5,000+ capacity auditoriums for seminars, convocations, and global conferences.</p>
                  </div>
                </div>
                <div className="facility-card">
                  <div className="facility-content">
                    <h4>Health Center</h4>
                    <p>24/7 medical services, ambulance, specialists, and wellness programs.</p>
                  </div>
                </div>
              </div>
            </section>
          )}
          {activeSection === 'placements' && (
            <section id="placements">
              <h2 className="section-title">Outstanding Placements</h2>
              <p style={{ textAlign: 'center', fontSize: '1.2rem', color: '#64748b', marginBottom: '60px' }}>
                LPU's dedicated placement cell ensures career success with top companies
              </p>
              <div className="placements-stats">
                <div className="placement-stat">
                  <span className="stat-number">₹3 Cr</span>
                  <span className="stat-label">Highest Package</span>
                </div>
                <div className="placement-stat">
                  <span className="stat-number">₹7.4 LPA</span>
                  <span className="stat-label">Average Package</span>
                </div>
                <div className="placement-stat">
                  <span className="stat-number">96%</span>
                  <span className="stat-label">Placement Rate</span>
                </div>
                <div className="placement-stat">
                  <span className="stat-number">900+</span>
                  <span className="stat-label">Recruiters</span>
                </div>
              </div>
              <div style={{ textAlign: 'center', marginTop: '40px' }}>
                <p style={{ fontSize: '1.1rem', color: '#64748b' }}>
                  Top Recruiters: Microsoft, Google, Amazon, Cognizant, Infosys, TCS, Accenture, KPMG, ICICI Bank, and more
                </p>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Testimonials Section */}
      <section id="testimonials">
        <h2 className="section-title">Student Success Stories</h2>
        <div className="testimonials-grid">
          <div className="testimonial-card">
            <p className="testimonial-quote">"LPU's industry-focused curriculum and global exposure helped me land a dream job at Google. The campus life is unbeatable!"</p>
            <div className="testimonial-author">- Anjali Singh, B.Tech CSE Graduate, Placed at Google</div>
          </div>
          <div className="testimonial-card">
            <p className="testimonial-quote">"From scholarships to startup incubation, LPU empowered my entrepreneurial journey. Grateful for the holistic support."</p>
            <div className="testimonial-author">- Rohan Mehta, MBA Entrepreneur, Founded AgriTech Startup</div>
          </div>
          <div className="testimonial-card">
            <p className="testimonial-quote">"The faculty mentorship and research opportunities at LPU transformed my passion for design into a global career."</p>
            <div className="testimonial-author">- Priya Rao, B.Des Fashion, Designer at Louis Vuitton</div>
          </div>
        </div>
      </section>

      {/* Admissions Info */}
      <section id="admissions">
        <h2 className="section-title">Admission Process</h2>
        <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 60px' }}>
          <p style={{ fontSize: '1.2rem', color: '#64748b' }}>
            Simple 3-Step Process: Apply Online → Appear for LPUNEST (Scholarship Test) → Confirm Seat with Fee Payment. Sessions: Jan, May, Aug. Fees: Affordable with easy EMI options.
          </p>
        </div>
        <div className="grid-4">
          <div className="info-card">
            <h3>LPUNEST</h3>
            <p>University Entrance Exam for scholarships up to 50% off tuition.</p>
          </div>
          <div className="info-card">
            <h3>Direct Admission</h3>
            <p>Based on 12th marks/JEE/CUET for eligible candidates.</p>
          </div>
          <div className="info-card">
            <h3>Online Programs</h3>
            <p>Flexible admissions via official portal, no entrance for most.</p>
          </div>
          <div className="info-card">
            <h3>International</h3>
            <p>Visa support, equivalence certification for global students.</p>
          </div>
        </div>
      </section>

      {/* Enhanced CTA */}
      <section className="lpu-enrollment-cta">
        <div className="cta-content">
          <h2>Begin Your Journey at India's Best Private University</h2>
          <p>
            Join 30,000+ students shaping the future with world-class education, limitless opportunities, and a vibrant community. Your success starts here at LPU.
          </p>
          <button className="explore-now-btn" onClick={handleExploreNow}>
            Explore Now
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
}