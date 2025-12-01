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
    admissionHighlights: [
      {
        title: 'Online MBA Programs',
        description: 'UGC recognized distance learning MBA programs with 100% placement assistance',
        icon: '🎓'
      },
      {
        title: 'Flexible Learning',
        description: 'Study at your own pace with 24/7 online access to study materials',
        icon: '📚'
      },
      {
        title: 'Industry-Aligned Curriculum',
        description: 'Curriculum designed in consultation with industry experts',
        icon: '⚡'
      },
      {
        title: 'Global Recognition',
        description: 'Degrees recognized worldwide with international mobility',
        icon: '🌍'
      }
    ],
    specializations: [
      { name: 'Marketing Management', icon: '📊', description: 'Digital marketing, brand management, consumer behavior' },
      { name: 'Human Resource Management', icon: '👥', description: 'Talent acquisition, performance management, organizational development' },
      { name: 'Finance Management', icon: '💰', description: 'Financial planning, investment banking, corporate finance' },
      { name: 'IT and Systems Management', icon: '💻', description: 'Technology management, digital transformation, system analysis' },
      { name: 'International Business Management', icon: '🌐', description: 'Global trade, international relations, cross-cultural management' },
      { name: 'Operations Management', icon: '⚙️', description: 'Supply chain, quality management, process optimization' }
    ],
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
    features: [
      { title: 'Program Duration', subtitle: '2 Years', description: '4 semesters of comprehensive learning' },
      { title: 'Study Mode', subtitle: '100% Online', description: 'Distance learning with digital resources' },
      { title: 'Eligibility', subtitle: 'Graduation Required', description: 'Bachelor degree with minimum 50% marks' },
      { title: 'Fees', subtitle: '₹75,000/year', description: 'Flexible payment options available' },
      { title: 'Placement Support', subtitle: '100% Assistance', description: 'Dedicated career guidance and placement cell' },
      { title: 'Industry Mentorship', subtitle: 'Expert Guidance', description: 'Mentorship from industry professionals' }
    ],
    eligibilityCriteria: [
      'Bachelor degree in any discipline from a recognized university',
      'Minimum 50% marks in graduation (45% for reserved categories)',
      'Work experience preferred but not mandatory',
      'Valid score in entrance exam or GD/PI',
      'English proficiency (TOEFL/IELTS for international students)'
    ],
    applicationProcess: [
      {
        step: '1',
        title: 'Online Registration',
        description: 'Fill the online application form with personal and academic details'
      },
      {
        step: '2',
        title: 'Document Upload',
        description: 'Upload required documents including mark sheets and certificates'
      },
      {
        step: '3',
        title: 'Entrance Exam',
        description: 'Appear for online entrance test or personal interview'
      },
      {
        step: '4',
        title: 'Fee Payment',
        description: 'Pay the admission fee to secure your seat'
      }
    ],
    whyChooseUs: [
      '10000+ successful placements across various industries',
      '200+ top multinational recruitment partners',
      'Comprehensive job internship support',
      'Free access to 5000+ e-books and digital library',
      'Free access to 500+ technical and soft skills courses',
      'Professional English, communication and interview preparation',
      'Professional resume preparation and LinkedIn optimization',
      'Free support on profile creation in job portals',
      '24/7 dedicated student customer support',
      'Lifetime career guidance support with industry experts'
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
      { 
        name: 'BBA', 
        duration: '3 yr',
        schedule: 'weekdays',
        mode: 'offline',
        fee: '₹150k/yr'
      },
      { 
        name: 'BCA', 
        duration: '3 yr',
        schedule: 'weekdays', 
        mode: 'offline',
        fee: '₹120k/yr'
      },
      { 
        name: 'B.Com', 
        duration: '3 yr',
        schedule: 'weekdays',
        mode: 'offline',
        fee: '₹100k/yr'
      },
      { 
        name: 'BA', 
        duration: '3 yr',
        schedule: 'weekdays',
        mode: 'offline',
        fee: '₹80k/yr'
      },
      { 
        name: 'B.Sc', 
        duration: '3 yr',
        schedule: 'weekdays',
        mode: 'offline',
        fee: '₹90k/yr'
      },
      { 
        name: 'MBA', 
        duration: '2 yr',
        schedule: 'weekends',
        mode: 'hybrid',
        fee: '₹300k'
      },
      { 
        name: 'MCA', 
        duration: '2 yr',
        schedule: 'weekends',
        mode: 'hybrid',
        fee: '₹280k'
      },
      { 
        name: 'M.Com', 
        duration: '2 yr',
        schedule: 'weekends',
        mode: 'hybrid',
        fee: '₹250k'
      },
      { 
        name: 'MA', 
        duration: '2 yr',
        schedule: 'weekends',
        mode: 'hybrid',
        fee: '₹180k'
      },
      { 
        name: 'M.Sc', 
        duration: '2 yr',
        schedule: 'weekends',
        mode: 'hybrid',
        fee: '₹260k'
      }
    ],
    facilities: [
      {
        icon: '📚',
        title: 'Digital Library',
        description: 'Access to 100,000+ e-books, journals, and research papers'
      },
      {
        icon: '💻',
        title: 'Learning Management System',
        description: 'Interactive online platform with video lectures and assignments'
      },
      {
        icon: '🎯',
        title: 'Career Services',
        description: 'Dedicated placement cell with 100% placement assistance'
      },
      {
        icon: '👨‍🏫',
        title: 'Expert Faculty',
        description: 'Learn from industry experts and experienced academicians'
      },
      {
        icon: '🌐',
        title: 'Global Network',
        description: 'Connect with students and alumni across the world'
      },
      {
        icon: '📱',
        title: 'Mobile App',
        description: 'Study on-the-go with our dedicated mobile application'
      },
      {
        icon: '🔬',
        title: 'Industry Projects',
        description: 'Work on real-world projects with industry partners'
      },
      {
        icon: '🏆',
        title: 'Certifications',
        description: 'Additional certifications from industry leaders'
      }
    ],
    achievements: [
      'NAAC A++ Accreditation with highest grade',
      'Consistently ranked in NIRF Top 50 Universities',
      '95%+ overall placement rate across all programs',
      'Strategic partnerships with Fortune 500 companies',
      'International student exchange and collaboration programs',
      '500+ research publications in national & international journals',
      'Awarded Best Distance Learning University by Education Excellence Awards',
      'ISO 9001:2015 certified for quality management'
    ],
    stats: [
      { number: '40+', label: 'Years of Excellence' },
      { number: '500+', label: 'Faculty Members' },
      { number: '20,000+', label: 'Students' },
      { number: '100+', label: 'Programs' }
    ],
    feeStructure: {
      description: 'Transparent and affordable fee structure with flexible payment options',
      programs: [
        { name: 'MBA', fee: '₹75,000/year', totalFee: '₹1,50,000' },
        { name: 'BBA', fee: '₹45,000/year', totalFee: '₹1,35,000' },
        { name: 'M.Com', fee: '₹35,000/year', totalFee: '₹70,000' },
        { name: 'B.Com', fee: '₹25,000/year', totalFee: '₹75,000' }
      ],
      features: ['No hidden charges', 'EMI facility available', 'Scholarship for meritorious students', 'Refund policy available']
    }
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

      <div className="admission-highlights-section">
        <div className="highlights-container">
          <div className="section-header">
            <h2>Why Choose Online MBA at DPU</h2>
          </div>
          <div className="highlights-grid">
            {universityData.admissionHighlights.map((highlight, idx) => (
              <div key={idx} className="highlight-card">
                <div className="highlight-icon">{highlight.icon}</div>
                <h4>{highlight.title}</h4>
                <p>{highlight.description}</p>
              </div>
            ))}
          </div>
        </div>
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
            <h2>MBA Specializations</h2>
          </div>
          <div className="specializations-grid">
            {universityData.specializations.map((spec, idx) => (
              <div key={idx} className="specialization-card">
                <div style={{ fontSize: '40px' }}>{spec.icon}</div>
                <h4>{spec.name}</h4>
                <p className="specialization-description">{spec.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="features-section">
        <div className="features-container">
          <div className="section-header">
            <h2>Programme Features</h2>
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

      <div className="eligibility-section">
        <div className="eligibility-container">
          <div className="section-header">
            <h2>Eligibility Criteria</h2>
          </div>
          <div className="eligibility-list">
            {universityData.eligibilityCriteria.map((criteria, idx) => (
              <div key={idx} className="eligibility-item">
                <FaGraduationCap className="eligibility-icon" />
                <p>{criteria}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="application-process-section">
        <div className="process-container">
          <div className="section-header">
            <h2>Application Process</h2>
          </div>
          <div className="process-steps">
            {universityData.applicationProcess.map((process, idx) => (
              <div key={idx} className="process-step">
                <div className="step-number">{process.step}</div>
                <div className="step-content">
                  <h4>{process.title}</h4>
                  <p>{process.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="fee-structure-section">
        <div className="fee-container">
          <div className="section-header">
            <h2>Fee Structure</h2>
          </div>
          <div className="fee-grid">
            {universityData.feeStructure.programs.map((program, idx) => (
              <div key={idx} className="fee-card">
                <h4>{program.name}</h4>
                <div className="fee-amount">
                  <span className="yearly-fee">{program.fee}</span>
                  <span className="total-fee">Total: {program.totalFee}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="why-choose-section">
        <div className="why-choose-container">
          <div className="section-header">
            <h2>Why to Choose DPU</h2>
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
            <div className="programs-data-grid">
              {universityData.programs.map((program, idx) => (
                <div key={idx} className="program-data-card">
                  <h4 className="program-university">DPU - Dr. DY Patil Vidyapeeth</h4>
                  <h3 className="program-name">{program.name}</h3>
                  
                  <div className="program-details">
                    <div className="detail-item">
                      <span className="detail-icon">📄</span>
                      <span className="detail-text">{program.duration}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-icon">👤</span>
                      <span className="detail-text">{program.schedule}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-icon">💻</span>
                      <span className="detail-text">{program.mode}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-icon">₹</span>
                      <span className="detail-text">{program.fee}</span>
                    </div>
                  </div>
                  

                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'facilities' && (
          <div className="tab-content facilities-tab">
            <div className="section-header">
              <h2>Campus Facilities</h2>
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