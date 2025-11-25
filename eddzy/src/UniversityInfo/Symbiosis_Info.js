import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope, FaHeart, FaUsers, FaLightbulb, FaGlobe, FaChevronRight, FaChevronLeft } from 'react-icons/fa';
import Footer from '../components/Footer';
import './Symbiosis_Info.css';

export default function Symbiosis_Info() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const section = params.get('section');
    if (section) {
      setActiveSection(parseInt(section));
    }
  }, [location.search]);

  const universityData = {
    name: 'Symbiosis University',
    shortName: 'Symbiosis',
    established: '1971',
    ranking: '#1 in India (Private Universities)',
    location: 'Pune, Maharashtra, India',
    website: 'www.symbiosis.ac.in',
    phone: '+91-20-25671905',
    email: 'info@symbiosis.ac.in',
    logo: 'https://www.symbiosis.ac.in/images/logo.png',
    coverImage: 'https://studyriserr.com/images/cover/171295019925727_SIU_NEW.jpg',
    story: 'From humble beginnings in 1971, Symbiosis has grown into a beacon of holistic education, nurturing generations of leaders who make a difference in the world.',
    timeline: [
      {
        year: '1971',
        title: 'The Beginning',
        description: 'Founded by Dr. S.B. Mujumdar, Symbiosis started as a small institute with a vision to provide quality education.',
        icon: '🌱',
        color: '#ea580c'
      },
      {
        year: '1983',
        title: 'First MBA Program',
        description: 'Launched India\'s first MBA program, setting new standards in management education.',
        icon: '🎓',
        color: '#dc2626'
      },
      {
        year: '2002',
        title: 'Deemed University',
        description: 'Achieved Deemed University status, expanding academic horizons and research capabilities.',
        icon: '🏛️',
        color: '#b91c1c'
      },
      {
        year: '2017',
        title: 'Global Recognition',
        description: 'NAAC A+ accreditation and international collaborations with 100+ universities worldwide.',
        icon: '🌍',
        color: '#991b1b'
      },
      {
        year: '2023',
        title: 'Innovation Hub',
        description: 'Established as a center for innovation, entrepreneurship, and holistic development.',
        icon: '💡',
        color: '#7f1d1d'
      }
    ],
    chapters: [
      {
        id: 'foundation',
        title: 'Our Foundation',
        subtitle: 'Building Dreams Since 1971',
        content: 'Symbiosis International (Deemed University) is a premier educational institution in India, known for its excellence in education, research, and innovation. With over 50 years of experience, Symbiosis offers a wide range of programs across various disciplines.',
        image: '🏛️',
        stats: [
          { number: '50+', label: 'Years of Excellence' },
          { number: '50,000+', label: 'Students' },
          { number: '3,000+', label: 'Faculty Members' }
        ]
      },
      {
        id: 'community',
        title: 'Our Community',
        subtitle: 'A Family of Achievers',
        content: 'At Symbiosis, we believe in nurturing not just minds, but hearts and souls. Our diverse community of students from across India and the world creates a rich tapestry of cultures, ideas, and perspectives.',
        image: '👥',
        stats: [
          { number: '100+', label: 'Countries Represented' },
          { number: '500,000+', label: 'Alumni Network' },
          { number: '50+', label: 'Institutes' }
        ]
      },
      {
        id: 'innovation',
        title: 'Innovation & Research',
        subtitle: 'Pushing Boundaries',
        content: 'Research and innovation are at the heart of everything we do. Our state-of-the-art research centers and incubation hubs foster creativity and entrepreneurship among our students and faculty.',
        image: '🔬',
        stats: [
          { number: '100+', label: 'Research Centers' },
          { number: '500+', label: 'Industry Partnerships' },
          { number: '1,000+', label: 'Research Publications' }
        ]
      },
      {
        id: 'future',
        title: 'Shaping the Future',
        subtitle: 'Tomorrow\'s Leaders Today',
        content: 'We prepare our students not just for careers, but for life. Through holistic development programs, international exposure, and industry connections, we create leaders who will shape the future.',
        image: '🚀',
        stats: [
          { number: '95%', label: 'Placement Rate' },
          { number: '100+', label: 'Programs Offered' },
          { number: '50+', label: 'Years of Legacy' }
        ]
      }
    ],
    programs: [
      { name: 'MBA in Business Administration', duration: '2 Years', fields: ['Finance', 'Marketing', 'HR', 'Operations'], icon: '📊' },
      { name: 'BBA (Hons.)', duration: '3 Years', fields: ['Business Studies', 'International Business'], icon: '💼' },
      { name: 'LLB (Hons.)', duration: '3 Years', fields: ['Corporate Law', 'Criminal Law'], icon: '⚖️' },
      { name: 'B.Tech in Computer Science', duration: '4 Years', fields: ['AI & ML', 'Cyber Security', 'Data Science'], icon: '💻' },
      { name: 'M.Tech in Information Technology', duration: '2 Years', fields: ['Software Engineering', 'IT Management'], icon: '🖥️' },
      { name: 'B.Des in Fashion Design', duration: '4 Years', fields: ['Fashion Design', 'Textile Design'], icon: '👗' },
      { name: 'MA in Mass Communication', duration: '2 Years', fields: ['Journalism', 'Digital Media'], icon: '📺' },
      { name: 'Ph.D. Programs', duration: '3-5 Years', fields: ['Management', 'Law', 'Engineering'], icon: '🎓' }
    ],
    facilities: [
      {
        icon: '🏛️',
        title: 'Modern Campus',
        description: 'State-of-the-art campus with world-class infrastructure and modern amenities',
        story: 'Our sprawling campus is designed to inspire creativity and foster collaboration.'
      },
      {
        icon: '📚',
        title: 'Libraries',
        description: 'Extensive library resources with digital access to global academic databases',
        story: 'Knowledge is power, and our libraries are treasure troves of wisdom.'
      },
      {
        icon: '🏃',
        title: 'Sports Complex',
        description: 'Comprehensive sports facilities including gymnasium, swimming pool, and recreational areas',
        story: 'A healthy mind in a healthy body - we nurture both through our sports facilities.'
      },
      {
        icon: '💻',
        title: 'Smart Classrooms',
        description: 'Technology-enabled classrooms with interactive learning systems and AV equipment',
        story: 'Learning comes alive in our smart classrooms equipped with cutting-edge technology.'
      },
      {
        icon: '🏢',
        title: 'Hostel Facilities',
        description: 'Comfortable residential facilities with modern amenities and 24/7 security',
        story: 'Home away from home, where memories are made and friendships forged.'
      },
      {
        icon: '🔬',
        title: 'Research Centers',
        description: 'Advanced research facilities and centers for innovation and development',
        story: 'Innovation happens here, where brilliant minds push the boundaries of knowledge.'
      },
      {
        icon: '🎭',
        title: 'Cultural Center',
        description: 'Cultural and performing arts center for holistic development',
        story: 'Art, music, and culture flourish in our vibrant cultural center.'
      },
      {
        icon: '🚗',
        title: 'Transportation',
        description: 'Campus shuttle service and parking facilities for students and staff',
        story: 'Seamless connectivity ensures everyone reaches their destination safely.'
      }
    ],
    achievements: [
      'Deemed University Status',
      'NAAC A+ Accreditation',
      'International Collaborations with 100+ Universities',
      'Research Publications and Patents',
      'Industry Partnerships',
      'Entrepreneurship Incubation Center',
      'Sports Excellence',
      'Cultural Achievements',
      'Alumni Network of 500,000+',
      'Innovation and Research Excellence'
    ]
  };

  const handleExplorePrograms = () => {
    navigate('/programs?university_name=Symbiosis University');
  };

  const nextSection = () => {
    setActiveSection((prev) => (prev + 1) % universityData.chapters.length);
  };

  const prevSection = () => {
    setActiveSection((prev) => (prev - 1 + universityData.chapters.length) % universityData.chapters.length);
  };

  return (
    <div className="university-info-page">
      {/* Hero Section with Story */}
      <div className="story-hero" style={{ backgroundImage: `url(${universityData.coverImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="story-overlay">
          <div className="story-content">
            <div className="story-header">
              <FaHeart className="story-heart" />
              <h1 className="story-title">{universityData.name}</h1>
              <p className="story-tagline">{universityData.story}</p>
            </div>

            <div className="story-actions">
              <button className="story-cta" onClick={() => setActiveSection(0)}>
                Start the Journey
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline Section */}
      <div className="timeline-section">
        <h2 className="timeline-title">Our Journey Through Time</h2>
        <div className="timeline">
          {universityData.timeline.map((event, idx) => (
            <div key={idx} className="timeline-item">
              <div className="timeline-marker" style={{ backgroundColor: event.color }}>
                <span className="timeline-icon">{event.icon}</span>
              </div>
              <div className="timeline-content">
                <div className="timeline-year">{event.year}</div>
                <h3 className="timeline-event-title">{event.title}</h3>
                <p className="timeline-description">{event.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Horizontal Scrolling Chapters */}
      <div className="chapters-section">
        <div className="chapters-navigation">
          <button className="nav-btn prev-btn" onClick={prevSection}>
            <FaChevronLeft />
          </button>

          <div className="chapters-container">
            <div
              className="chapters-wrapper"
              style={{ transform: `translateX(-${activeSection * 100}%)` }}
            >
              {universityData.chapters.map((chapter, idx) => (
                <div key={idx} className="chapter-slide">
                  <div className="chapter-content">
                    <div className="chapter-header">
                      <div className="chapter-icon">{chapter.image}</div>
                      <h2 className="chapter-title">{chapter.title}</h2>
                      <p className="chapter-subtitle">{chapter.subtitle}</p>
                    </div>

                    <div className="chapter-body">
                      <p className="chapter-text">{chapter.content}</p>

                      <div className="chapter-stats">
                        {chapter.stats.map((stat, statIdx) => (
                          <div key={statIdx} className="stat-item">
                            <div className="stat-number">{stat.number}</div>
                            <div className="stat-label">{stat.label}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button className="nav-btn next-btn" onClick={nextSection}>
            <FaChevronRight />
          </button>
        </div>

        <div className="chapter-indicators">
          {universityData.chapters.map((_, idx) => (
            <button
              key={idx}
              className={`indicator ${activeSection === idx ? 'active' : ''}`}
              onClick={() => setActiveSection(idx)}
            />
          ))}
        </div>
      </div>

      {/* Programs Section */}
      <div className="programs-story-section">
        <h2 className="section-title">Academic Programs</h2>
        <p className="section-subtitle">Choose your path to success</p>

        <div className="programs-grid">
          {universityData.programs.map((program, idx) => (
            <div key={idx} className="program-story-card">
              <div className="program-story-header">
                <span className="program-story-icon">{program.icon}</span>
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

        <div className="explore-programs-section">
          <button className="explore-btn-large" onClick={handleExplorePrograms}>
            Explore All Programs <FaGraduationCap style={{ marginLeft: '8px' }} />
          </button>
        </div>
      </div>

      {/* Facilities Story Section */}
      <div className="facilities-story-section">
        <h2 className="section-title">Campus Facilities</h2>
        <p className="section-subtitle">Where learning comes to life</p>

        <div className="facilities-story-grid">
          {universityData.facilities.map((facility, idx) => (
            <div key={idx} className="facility-story-card">
              <div className="facility-story-icon">{facility.icon}</div>
              <h4>{facility.title}</h4>
              <p className="facility-description">{facility.description}</p>
              <p className="facility-story">{facility.story}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements Section */}
      <div className="achievements-story-section">
        <h2 className="section-title">Our Achievements</h2>
        <p className="section-subtitle">Milestones that define our legacy</p>

        <div className="achievements-story-list">
          {universityData.achievements.map((achievement, idx) => (
            <div key={idx} className="achievement-story-item">
              <FaStar className="achievement-star" />
              <span>{achievement}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Section */}
      <div className="contact-story-section">
        <div className="contact-content">
          <h2>Ready to Write Your Story?</h2>
          <p>Join the Symbiosis family and become part of our inspiring journey.</p>

          <div className="contact-options">
            <a href={`tel:${universityData.phone}`} className="contact-btn phone-btn">
              <FaPhone /> Call Us
            </a>
            <a href={`mailto:${universityData.email}`} className="contact-btn email-btn">
              <FaEnvelope /> Email Us
            </a>
            <button className="contact-btn explore-btn" onClick={handleExplorePrograms}>
              <FaGraduationCap /> Explore Programs
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}