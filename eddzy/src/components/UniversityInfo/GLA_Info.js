import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope } from 'react-icons/fa';
import Footer from '../Footer';
import './GLA_Info.css';

export default function GLA_Info() {
  const navigate = useNavigate();

  const universityData = {
    name: 'GLA University',
    shortName: 'GLA',
    established: '2010',
    ranking: 'NIRF Overall Rank #150 | QS South Asia #244 | Times Higher Ed All India Rank #44',
    location: 'Mathura, Uttar Pradesh, India',
    address: '17km Stone, NH-19, Mathura-Delhi Road, P.O. Chaumuhan, Mathura-281406 (U.P.), India',
    website: 'www.gla.ac.in',
    phone: '+91-5662-250900, +91-5662-250909, +91-5662-241489',
    email: 'glauniversity@gla.ac.in',
    admissionHelpline: '9027068068',
    logo: 'https://www.gla.ac.in/images/logo.png',
    coverImage: 'https://www.gla.ac.in/Uploads/banner/123hbanner_campus-1dcopy.webp',
    
    // Real data from website
    about: 'GLA University is a premier institution of higher learning located in Mathura, Uttar Pradesh. Established in 2010 by Sri Jagannath Prasad Ganeshi Lal Bajaj Charitable Trust Samiti, GLA has rapidly emerged as a center of excellence in education, research, and innovation. The university is committed to providing quality education that prepares students for global challenges.',
    
    vision: 'We envision ourselves as a pace-setting university of Academic Excellence focused on education, research, and development in established and emerging professions.',
    
    mission: 'To impart quality professional education, conduct commendable research, and provide credible consultancy and extension services per current and emerging socio-economic needs. To be student-centric, promoting overall growth and development of intellect and personality of our students.',
    
    qualityPolicy: 'To provide an empowering learning experience in established and emerging professions and capacity-building for leadership, entrepreneurship, and innovation.',
    
    keyStats: [
      { value: '86%', label: 'Overall Placement in Past 5 Years' },
      { value: '46,000+', label: 'Alumni Settled Across the Globe' },
      { value: '850+', label: 'Faculty Members from Global Institutions' },
      { value: '26,000+', label: 'Students Enrolled in Different Courses' }
    ],
    
    placementStats: [
      { value: '3000+', label: 'Placement Offers - Previous Batch' },
      { value: '60 LPA', label: 'Highest CTC (Microsoft)' },
      { value: '500+', label: 'Global Recruiters from Diverse Domains' },
      { value: '6.3 LPA', label: 'Overall Average CTC' }
    ],
    
    accreditations: [
      { name: 'UGC 12B Status', description: 'Among top private universities in India', icon: '✓' },
      { name: 'NAAC A+ Grade', description: 'High standard Infrastructure, Learning Resources, Research, Innovation', icon: '✓' },
      { name: 'NIRF Ranking', description: 'Top 150 University | Top 48 Pharmacy | Top 125 Management', icon: '✓' },
      { name: 'Times Higher Ed 2024', description: 'All India Rank 44 | Worldwide Rank Band 1001-1200', icon: '✓' },
      { name: 'QS World Rankings', description: 'South Asia Rank #244 | Asia Rank #781-790', icon: '✓' },
      { name: 'ARIIA Award', description: 'Band Excellent Award for innovation in learning', icon: '✓' },
      { name: 'IACBE Accreditation', description: 'Specialized accreditation for business education', icon: '✓' },
      { name: 'NPTEL Local Chapter', description: 'Ranked among top 100 institutions', icon: '✓' }
    ],
    
    highlights: [
      { icon: '🎓', title: 'UGC 12B Status', desc: 'Among top private universities in India' },
      { icon: '⭐', title: 'NAAC A+ Grade', desc: 'Highest accreditation for institutional quality' },
      { icon: '🏗️', title: '110-Acre Campus', desc: 'State-of-the-art infrastructure and facilities' },
      { icon: '🔬', title: 'Research Hub', desc: 'Solar Energy Research Centre I & II' },
      { icon: '🤝', title: 'Industry Partners', desc: 'Collaborations with Microsoft, Intel, NEC' },
      { icon: '🌍', title: 'Global Alumni', desc: '46,000+ alumni across the world' },
      { icon: '💼', title: '86% Placement', desc: '86% overall placement in past 5 years' },
      { icon: '📈', title: 'Strong Faculty', desc: '850+ faculty from global institutions' }
    ],
    
    keyHighlights: [
      'UGC 12B Recognized Private University',
      'NAAC Accredited with A+ Grade',
      '110-Acre Campus with World-Class Infrastructure',
      'Research & Innovation Centers',
      'Strategic Industry Partnerships with 500+ Companies',
      '86% Placement Rate & 60 LPA Highest CTC',
      '26,000+ Students Enrolled Across Multiple Programs',
      'International Collaborations & Global Network',
      '45+ Academic Programs from Graduate to Doctorate',
      'ARIIA Band Excellent Award for Innovation',
      'Member of Confederation of Indian Private Universities',
      'Active Entrepreneurship & Innovation Ecosystem'
    ],

    programs: [
      // B.Tech Programs
      { name: 'B.Tech Computer Science & Engineering', duration: '4 Years', fields: ['CSE', 'CSE-AI/ML', 'CSE-Data Analytics'], type: 'B.Tech' },
      { name: 'B.Tech Electronics & Communication Engineering', duration: '4 Years', fields: ['ECE', 'ECE-VLSI', 'ECE (Minor in CS)'], type: 'B.Tech' },
      { name: 'B.Tech Mechanical Engineering', duration: '4 Years', fields: ['ME', 'Automobile', 'Mechatronics', 'Smart Manufacturing'], type: 'B.Tech' },
      { name: 'B.Tech Civil Engineering', duration: '4 Years', fields: ['CE', 'CE-Lateral Entry'], type: 'B.Tech' },
      { name: 'B.Tech Electrical & Electronics Engineering', duration: '4 Years', fields: ['EEE', 'EV Technology'], type: 'B.Tech' },
      { name: 'B.Tech Biotechnology', duration: '4 Years', fields: ['Biotech', 'Biotech-Lateral Entry'], type: 'B.Tech' },
      
      // MBA/BBA Programs
      { name: 'MBA (Master of Business Administration)', duration: '2 Years', fields: ['General MBA', 'Finance', 'Marketing', 'HR', 'Operations'], type: 'Postgraduate' },
      { name: 'BBA (Bachelor of Business Administration)', duration: '3 Years', fields: ['General BBA', 'Family Business'], type: 'Graduate' },
      
      // BCA/MCA Programs
      { name: 'BCA (Bachelor of Computer Applications)', duration: '3 Years', fields: ['BCA', 'BCA-Data Science', 'BCA-Digital Marketing'], type: 'Graduate' },
      { name: 'MCA (Master of Computer Applications)', duration: '2 Years', fields: ['MCA', 'MCA-Data Science'], type: 'Postgraduate' },
      
      // Science Programs
      { name: 'B.Sc Physics', duration: '3 Years', fields: ['Physics', 'Physics (Honours/Research)'], type: 'Graduate' },
      { name: 'B.Sc Chemistry', duration: '3 Years', fields: ['Chemistry', 'Chemistry (Honours/Research)'], type: 'Graduate' },
      { name: 'B.Sc Mathematics', duration: '3 Years', fields: ['Mathematics', 'Data Science'], type: 'Graduate' },
      { name: 'B.Sc Biotechnology', duration: '3 Years', fields: ['Biotech', 'Biotech (Honours/Research)'], type: 'Graduate' },
      { name: 'B.Sc Agriculture (Honours)', duration: '4 Years', fields: ['Agriculture'], type: 'Graduate' },
      
      // Commerce & Arts Programs
      { name: 'B.Com (Bachelor of Commerce)', duration: '3 Years', fields: ['Commerce', 'Commerce (Honours/Research)', 'Global Accounting'], type: 'Graduate' },
      { name: 'B.A English', duration: '3 Years', fields: ['English', 'English (Honours/Research)'], type: 'Graduate' },
      { name: 'B.A Economics', duration: '3 Years', fields: ['Economics', 'Economics (Honours/Research)'], type: 'Graduate' },
      
      // Professional Programs
      { name: 'B.Pharm (Bachelor of Pharmacy)', duration: '4 Years', fields: ['Pharmacy', 'Pharmacy-Lateral Entry'], type: 'Graduate' },
      { name: 'B.A LLB (Honours)', duration: '5 Years', fields: ['Law'], type: 'Graduate' },
      { name: 'BBA LLB (Honours)', duration: '5 Years', fields: ['Law & Business'], type: 'Graduate' },
      { name: 'B.Ed (Bachelor of Education)', duration: '1 Year', fields: ['Education'], type: 'Graduate' },
      
      // Postgraduate Programs
      { name: 'M.Tech (Master of Technology)', duration: '2 Years', fields: ['Computer Science', 'Electronics', 'Mechanical', 'Civil'], type: 'Postgraduate' },
      { name: 'M.Sc Programs', duration: '2 Years', fields: ['Biotechnology', 'Chemistry', 'Microbiology'], type: 'Postgraduate' },
      { name: 'PhD Programs', duration: '3-5 Years', fields: ['Engineering', 'Science', 'Management'], type: 'Doctoral' }
    ],
    facilities: [
      {
        icon: '🏛️',
        title: 'Academic Buildings',
        description: 'Modern classrooms, lecture halls, and specialized labs equipped with latest technology'
      },
      {
        icon: '📚',
        title: 'Central Library',
        description: 'Extensive collection of books, journals, e-resources, and digital library facilities'
      },
      {
        icon: '🏋️',
        title: 'Sports Complex',
        description: 'Multi-purpose sports grounds, gymnasium, swimming pool, and indoor games facilities'
      },
      {
        icon: '💻',
        title: 'Computer Labs',
        description: 'High-end computing facilities with latest software and 24/7 internet connectivity'
      },
      {
        icon: '🏥',
        title: 'Medical Center',
        description: 'On-campus medical facility with qualified doctors and emergency services'
      },
      {
        icon: '🍽️',
        title: 'Cafeteria & Dining',
        description: 'Multiple dining options serving hygienic and nutritious meals for students and staff'
      },
      {
        icon: '🛏️',
        title: 'Hostel Accommodation',
        description: 'Comfortable residential facilities with modern amenities and security'
      },
      {
        icon: '🎓',
        title: 'Career Development Center',
        description: 'Professional training, placement assistance, and industry connect programs'
      }
    ],
    achievements: [
      'NAAC A+ Accreditation - Highest Grade for Institutional Quality',
      'UGC 12B Status - Among Top Private Universities in India',
      'NIRF Rankings: Overall #150 | Pharmacy #48 | Management #125',
      'Times Higher Education 2024: All India Rank #44 | Worldwide Rank Band 1001-1200',
      'QS World Rankings: South Asia #244 | Asia Rank #781-790',
      'ARIIA Band Excellent Award - Innovation in Learning Excellence',
      '86% Overall Placement Rate in Past 5 Years',
      '500+ Global Recruiters from Diverse Domains',
      'Industry Partnerships: Microsoft, Intel, NEC',
      'Solar Energy Research Centre I & II',
      '46,000+ Alumni Settled Across the Globe',
      '850+ Faculty Members from Global Institutions',
      'Ranked #1 in UP (Dainik Jagaran 2020)',
      'Ranked #2 in UP & #7 in India (Times B-School 2021)',
      'Member of Confederation of Indian Private Universities (CIPU)',
      'IACBE Specialized Accreditation for Business Education',
      'NPTEL Active Local Chapter - Among Top 100 Institutions'
    ],
    stats: [
      { number: '15+', label: 'Years of Excellence' },
      { number: '500+', label: 'Faculty Members' },
      { number: '15,000+', label: 'Students' },
      { number: '100+', label: 'Programs Offered' }
    ]
  };

  const handleExplorePrograms = () => {
    navigate('/programs?university_name=GLA University');
  };

  return (
    <div className="university-info-page">
      <div className="uni-header">
        <div className="uni-cover-image" style={{ backgroundImage: `url(${universityData.coverImage})` }}>
          <button className="back-btn" onClick={() => navigate('/programs')}>
            <FaArrowLeft /> Back
          </button>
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