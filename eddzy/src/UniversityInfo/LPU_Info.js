import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope } from 'react-icons/fa';
import Footer from '../components/Footer';
import './LPU_Info.css';

export default function LPUInfo() {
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
    name: 'Lovely Professional University',
    shortName: 'LPU',
    established: '2005',
    ranking: '#62 in India (NIRF 2024)',
    location: 'Jalandhar, Punjab, India',
    website: 'www.lpu.in',
    phone: '+91-1824-404404',
    email: 'admissions@lpu.co.in',
    logo: 'https://institute.careerguide.com/wp-content/uploads/2023/09/lovely-1024x359.png',
    
    about: 'Lovely Professional University (LPU) is a private university established in 2005. It is one of the largest universities in India, known for its excellence in education, research, and innovation across various disciplines. LPU offers a wide range of undergraduate, postgraduate, and doctoral programs.',
    vision: 'To be a premier academic institution committed to providing quality education and fostering innovation, research, and entrepreneurship for the holistic development of students.',
    mission: 'To provide a transformative learning experience that empowers students with knowledge, skills, and values to become global leaders and contribute positively to society.',
    keyHighlights: [
      '18+ Years of Academic Excellence',
      'NAAC Accreditation with A++ Grade',
      'UGC Recognized',
      '3000+ Faculty Members',
      '250,000+ Students',
      'International Collaborations',
      'State-of-the-art Infrastructure',
      'Strong Industry Partnerships'
    ],
    programs: [
      { name: 'Bachelor of Technology (B.Tech)', duration: '4 Years', fields: ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Biotechnology', 'Information Technology'] },
      { name: 'Master of Technology (M.Tech)', duration: '2 Years', fields: ['Computer Science', 'Electronics', 'Mechanical', 'Biotechnology'] },
      { name: 'Bachelor of Business Administration (BBA)', duration: '3 Years', fields: ['General', 'Finance', 'HR', 'Marketing', 'International Business'] },
      { name: 'Master of Business Administration (MBA)', duration: '2 Years', fields: ['General', 'Finance', 'IT', 'HR', 'Marketing'] },
      { name: 'Bachelor of Science (B.Sc)', duration: '3 Years', fields: ['Physics', 'Chemistry', 'Biology', 'Computer Science', 'Mathematics', 'Agriculture'] },
      { name: 'Master of Science (M.Sc)', duration: '2 Years', fields: ['Physics', 'Chemistry', 'Mathematics', 'Biotechnology', 'Agriculture'] },
      { name: 'Bachelor of Arts (B.A.)', duration: '3 Years', fields: ['Economics', 'History', 'Psychology', 'English', 'Political Science'] },
      { name: 'Bachelor of Laws (LLB)', duration: '3/5 Years', fields: ['General', 'Corporate Law'] },
      { name: 'Bachelor of Computer Applications (BCA)', duration: '3 Years', fields: ['General'] },
      { name: 'Master of Computer Applications (MCA)', duration: '2 Years', fields: ['General'] }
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
      'NAAC A++ Accreditation',
      'Appeared in NIRF Rankings (Top 100)',
      '90%+ Placement Rate',
      'Industry Partnerships with Fortune 500 Companies',
      'International Student Exchange Programs',
      'Research Publications in National & International Journals',
      'Largest Private University in India',
      'Microsoft Innovation Center'
    ],
    stats: [
      { number: '18+', label: 'Years of Excellence' },
      { number: '3000+', label: 'Faculty Members' },
      { number: '250,000+', label: 'Students' },
      { number: '200+', label: 'Programs' }
    ]
  };

  const handleExplorePrograms = () => {
    navigate('/programs?university_name=Lovely Professional University');
  };

  return (
    <div className="lpu-container">
      {/* Hero Section - Full Width */}
      <section className="lpu-hero-section">
        <div className="lpu-hero-content">
          <div className="lpu-hero-text">
            <h1 className="lpu-main-title">Lovely Professional University</h1>
            <p className="lpu-hero-description">
              {universityData.about}
            </p>
            <div className="lpu-hero-stats">
              <div className="hero-stat">
                <span className="stat-number">250K+</span>
                <span className="stat-label">Students</span>
              </div>
              <div className="hero-stat">
                <span className="stat-number">200+</span>
                <span className="stat-label">Programs</span>
              </div>
              <div className="hero-stat">
                <span className="stat-number">90%</span>
                <span className="stat-label">Placement</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* University Info Container */}
      <div className="lpu-university-info-container">
        <div className="university-info-card">
          <div className="university-info-icon">📍</div>
          <h4>Location</h4>
          <p>Jalandhar, Punjab, India</p>
        </div>
        <div className="university-info-card">
          <div className="university-info-icon">📅</div>
          <h4>Establishment</h4>
          <p>2005</p>
        </div>
        <div className="university-info-card">
          <div className="university-info-icon">🏆</div>
          <h4>Accreditation</h4>
          <p>NAAC A++ Accreditation</p>
        </div>
        <div className="university-info-card">
          <div className="university-info-icon">👨‍🏫</div>
          <h4>Faculty</h4>
          <p>3000+ Expert Faculty Members</p>
        </div>
      </div>

      {/* Programs Showcase */}
      <section className="lpu-programs-showcase">
        <h2>Academic Excellence</h2>
        <div className="programs-showcase-grid">
          <div className="program-showcase-card">
            <div className="program-icon">⚙️</div>
            <h3>Engineering</h3>
            <p>Cutting-edge engineering programs with industry partnerships</p>
            <div className="program-tags">
              <span>Computer Science</span>
              <span>Mechanical</span>
              <span>Electrical</span>
            </div>
          </div>
          <div className="program-showcase-card">
            <div className="program-icon">💼</div>
            <h3>Management</h3>
            <p>Comprehensive business education with global perspectives</p>
            <div className="program-tags">
              <span>MBA</span>
              <span>BBA</span>
              <span>Finance</span>
            </div>
          </div>
          <div className="program-showcase-card">
            <div className="program-icon">🎨</div>
            <h3>Design & Arts</h3>
            <p>Creative programs fostering innovation and artistic expression</p>
            <div className="program-tags">
              <span>Fashion Design</span>
              <span>Interior Design</span>
              <span>Fine Arts</span>
            </div>
          </div>
          <div className="program-showcase-card">
            <div className="program-icon">⚖️</div>
            <h3>Law</h3>
            <p>Legal education with focus on justice and ethics</p>
            <div className="program-tags">
              <span>BA LLB</span>
              <span>LLM</span>
              <span>Corporate Law</span>
            </div>
          </div>
        </div>
      </section>

      {/* Campus Life Section */}
      <section className="lpu-campus-life">
        <h2>Campus Life at LPU</h2>
        <div className="campus-life-showcase">
          <div className="campus-life-card">
            <div className="campus-life-icon">🎭</div>
            <h3>Cultural Events</h3>
            <p>Vibrant festivals and celebrations bringing diverse cultures together</p>
          </div>
          <div className="campus-life-card">
            <div className="campus-life-icon">⚽</div>
            <h3>Sports & Fitness</h3>
            <p>Olympic facilities and fitness centers for holistic development</p>
          </div>
          <div className="campus-life-card">
            <div className="campus-life-icon">🎨</div>
            <h3>Arts & Creativity</h3>
            <p>Theater, music, and creative workshops for artistic growth</p>
          </div>
          <div className="campus-life-card">
            <div className="campus-life-icon">🌍</div>
            <h3>Global Exposure</h3>
            <p>International partnerships and exchange programs</p>
          </div>
        </div>
      </section>

      {/* Facilities & Innovation */}
      <section className="lpu-facilities-innovation">
        <div className="facilities-section">
          <h2>World-Class Facilities</h2>
          <div className="facilities-grid">
            <div className="facility-item">
              <span className="facility-icon">🏛️</span>
              <span>Modern Academic Buildings</span>
            </div>
            <div className="facility-item">
              <span className="facility-icon">🔬</span>
              <span>Advanced Laboratories</span>
            </div>
            <div className="facility-item">
              <span className="facility-icon">📚</span>
              <span>Digital Libraries</span>
            </div>
            <div className="facility-item">
              <span className="facility-icon">🏊</span>
              <span>Sports Complex</span>
            </div>
            <div className="facility-item">
              <span className="facility-icon">🏥</span>
              <span>Medical Center</span>
            </div>
            <div className="facility-item">
              <span className="facility-icon">🏠</span>
              <span>Student Hostels</span>
            </div>
          </div>
        </div>

        <div className="innovation-section">
          <h2>Innovation Hub</h2>
          <div className="innovation-features">
            <div className="innovation-feature">
              <div className="feature-image">
                <img src="https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=300&q=80" alt="Labs" />
              </div>
              <h4>Smart Labs</h4>
              <p>State-of-the-art laboratories equipped with IoT sensors, AI-powered analytics, and advanced simulation software. Our smart labs feature automated data collection systems, real-time monitoring, and collaborative workspaces that enable students to conduct cutting-edge experiments in engineering, biotechnology, and computer science.</p>
            </div>
            <div className="innovation-feature">
              <div className="feature-image">
                <img src="https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=300&q=80" alt="Research" />
              </div>
              <h4>Research Centers</h4>
              <p>Dedicated research facilities focusing on emerging technologies including artificial intelligence, machine learning, blockchain, cybersecurity, and sustainable energy. Our centers collaborate with industry partners and government agencies.</p>
            </div>
            <div className="innovation-feature">
              <div className="feature-image">
                <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=300&q=80" alt="Startup" />
              </div>
              <h4>Startup Incubator</h4>
              <p>A comprehensive entrepreneurship ecosystem that provides seed funding, business mentorship, legal support, and access to angel investors. Our incubator has successfully launched over 500 startups, offering programs in product development, market validation.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="lpu-testimonials">
        <h2>Student Voices</h2>
        <div className="testimonials-container">
          <div className="testimonial-slide">
            <div className="testimonial-content">
              <blockquote>"LPU transformed my life with world-class education and incredible opportunities. The campus is vibrant and the faculty is exceptional!"</blockquote>
              <cite>- Rahul Sharma, Engineering Graduate</cite>
            </div>
          </div>
          <div className="testimonial-slide">
            <div className="testimonial-content">
              <blockquote>"The holistic development approach at LPU helped me grow both personally and professionally. Highly recommended!"</blockquote>
              <cite>- Priya Patel, MBA Graduate</cite>
            </div>
          </div>
          <div className="testimonial-slide">
            <div className="testimonial-content">
              <blockquote>"LPU's industry connections and placement support made my career transition seamless. An amazing learning experience!"</blockquote>
              <cite>- Arjun Kumar, Design Student</cite>
            </div>
          </div>
        </div>
      </section>

      {/* Enrollment CTA */}
      <section className="lpu-enrollment-cta">
        <div className="cta-content">
          <h2>Ready to Join LPU?</h2>
          <p>Start your journey towards academic excellence and career success</p>
          <div className="cta-buttons">
            <button className="cta-primary-btn" onClick={handleExplorePrograms}>
              Apply Now
            </button>
            <button className="cta-secondary-btn">
              Download Brochure
            </button>
          </div>
        </div>
        <div className="cta-stats">
          <div className="cta-stat">
            <span className="stat-number">90%</span>
            <span className="stat-label">Placement Rate</span>
          </div>
          <div className="cta-stat">
            <span className="stat-number">3000+</span>
            <span className="stat-label">Faculty</span>
          </div>
          <div className="cta-stat">
            <span className="stat-number">250K+</span>
            <span className="stat-label">Students</span>
          </div>
        </div>
      </section>

      {/* Floating Enroll Button */}
      <button
        className="floating-enroll"
        onClick={handleExplorePrograms}
        title="Enroll Now"
      >
        🎓
      </button>

      <Footer />
    </div>
  );
}