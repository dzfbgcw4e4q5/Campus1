import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope, FaHeart, FaUsers, FaLightbulb, FaGlobe, FaChevronRight, FaChevronLeft } from 'react-icons/fa';
import Footer from '../components/Footer';
import './Symbiosis_Info.css';

export default function Symbiosis_Info() {
   const navigate = useNavigate();
   const [activeSection, setActiveSection] = useState([]);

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
      { name: 'MBA in Business Administration', shortName: 'MBA', duration: '2 years', schedule: 'weekdays', mode: 'offline', fee: '₹ 800000/per_year' },
      { name: 'BBA (Hons.)', shortName: 'BBA', duration: '3 years', schedule: 'weekdays', mode: 'offline', fee: '₹ 400000/per_year' },
      { name: 'LLB (Hons.)', shortName: 'LLB', duration: '3 years', schedule: 'weekdays', mode: 'offline', fee: '₹ 350000/per_year' },
      { name: 'B.Tech in Computer Science', shortName: 'B.Tech', duration: '4 years', schedule: 'weekdays', mode: 'offline', fee: '₹ 500000/per_year' },
      { name: 'M.Tech in Information Technology', shortName: 'M.Tech', duration: '2 years', schedule: 'weekdays', mode: 'offline', fee: '₹ 600000/per_year' },
      { name: 'Bachelor of Computer Applications', shortName: 'BCA', duration: '3 years', schedule: 'weekdays', mode: 'offline', fee: '₹ 300000/per_year' },
      { name: 'Master of Computer Applications', shortName: 'MCA', duration: '2 years', schedule: 'weekdays', mode: 'offline', fee: '₹ 450000/per_year' },
      { name: 'Bachelor of Commerce', shortName: 'B.Com', duration: '3 years', schedule: 'weekdays', mode: 'offline', fee: '₹ 250000/per_year' },
      { name: 'Master of Commerce', shortName: 'M.Com', duration: '2 years', schedule: 'weekdays', mode: 'offline', fee: '₹ 350000/per_year' },
      { name: 'Doctor of Philosophy', shortName: 'PhD', duration: '3 years', schedule: 'weekdays', mode: 'offline', fee: '₹ 200000/per_year' }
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
    ],
    numbers: [
      { number: '50,000+', label: 'Students Enrolled', icon: '👥' },
      { number: '3,000+', label: 'Faculty Members', icon: '👨‍🏫' },
      { number: '100+', label: 'Countries Represented', icon: '🌍' },
      { number: '500,000+', label: 'Alumni Network', icon: '🎓' },
      { number: '50+', label: 'Institutes', icon: '🏛️' },
      { number: '95%', label: 'Placement Rate', icon: '💼' }
    ],
    testimonials: [
      {
        name: 'Priya Sharma',
        program: 'MBA in Business Administration',
        year: '2023',
        rating: 5,
        review: 'Symbiosis has transformed my career. The faculty is exceptional, and the industry connections opened doors I never imagined. The holistic development approach prepared me for real-world challenges.',
        image: 'https://via.placeholder.com/80x80/ea580c/ffffff?text=PS'
      },
      {
        name: 'Rahul Mehta',
        program: 'B.Tech in Computer Science',
        year: '2022',
        rating: 5,
        review: 'The state-of-the-art labs and research opportunities at Symbiosis are unparalleled. I gained practical skills and theoretical knowledge that made me industry-ready from day one.',
        image: 'https://via.placeholder.com/80x80/dc2626/ffffff?text=RM'
      },
      {
        name: 'Ananya Patel',
        program: 'LLB (Hons.)',
        year: '2023',
        rating: 5,
        review: 'Symbiosis Law School provided me with a strong foundation in legal principles and practical exposure through moot courts and internships. The diverse community enriched my perspective.',
        image: 'https://via.placeholder.com/80x80/b91c1c/ffffff?text=AP'
      }
    ],
  };

  const handleExplorePrograms = () => {
    navigate('/programs?university_name=Symbiosis University');
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Effect to scroll to active section
  useEffect(() => {
    if (activeSection.includes('programs')) {
      scrollToSection('programs-section');
    } else if (activeSection.includes('facilities')) {
      scrollToSection('facilities-section');
    } else if (activeSection.includes('achievements')) {
      scrollToSection('achievements-section');
    }
  }, [activeSection]);



  return (
    <div className="university-info-page">
      {/* Hero Section with Story */}
      <div className="story-hero" style={{ backgroundImage: `url(${universityData.coverImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="story-overlay">
          <div className="story-content">
            <div className="story-header">
              <h1 className="story-title">{universityData.name}</h1>
              <p className="story-tagline">{universityData.story}</p>
            </div>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="about-section">
        <div className="about-content">
          <h2>About Symbiosis University</h2>
          <p>
            Symbiosis International (Deemed University) is a premier educational institution in India, known for its excellence in education, research, and innovation. With over 50 years of experience, Symbiosis offers a wide range of programs across various disciplines, recognized by UGC and AICTE. Programmes offered by Symbiosis are delivered with academic rigor, excellent faculty, and a learner-centric outcome-based education, along with the flexibility of self-paced learning. Our Business, Technology, Humanities, and Health Care programmes equip our students to become leaders with moral depth and intellectual rigor.
          </p>
        </div>
      </div>

      {/* By The Numbers Section */}
      <div className="numbers-section">
        <div className="numbers-content">
          <h2 className="section-title">By The Numbers</h2>
          <p className="section-subtitle">The impact of Symbiosis in figures</p>

          <div className="numbers-grid">
            {universityData.numbers.map((stat, idx) => (
              <div key={idx} className="number-card">
                <div className="number-icon">{stat.icon}</div>
                <div className="number-value">{stat.number}</div>
                <div className="number-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>


      {/* Clickable Sections */}
      <div className="clickable-sections">
        <h2 className="sections-title">Explore Symbiosis</h2>
        <div className="sections-grid">
          <div className={`section-card ${activeSection.includes('programs') ? 'active' : ''}`} onClick={() => setActiveSection(['programs'])}>
            <FaGraduationCap className="section-icon" />
            <h3>Academic Programs</h3>
            <p>Discover our diverse range of programs designed to shape your future.</p>
          </div>
          <div className={`section-card ${activeSection.includes('facilities') ? 'active' : ''}`} onClick={() => setActiveSection(['facilities'])}>
            <FaMapMarkerAlt className="section-icon" />
            <h3>Campus Facilities</h3>
            <p>Experience world-class infrastructure that supports holistic development.</p>
          </div>
          <div className={`section-card ${activeSection.includes('achievements') ? 'active' : ''}`} onClick={() => setActiveSection(['achievements'])}>
            <FaAward className="section-icon" />
            <h3>Our Achievements</h3>
            <p>Learn about our milestones and recognitions that define our legacy.</p>
          </div>
        </div>
      </div>

      {/* Programs Section */}
      {activeSection.includes('programs') && (
        <div id="programs-section" className="programs-story-section">
          <h2 className="section-title">Academic Programs</h2>
          <p className="section-subtitle">Choose your path to success</p>

          <div className="programs-grid">
            {universityData.programs.map((program, idx) => (
              <div key={idx} className="program-card">
                <h4 className="program-name">{program.name}</h4>
                <div className="program-short">{program.shortName}</div>
                <div className="program-details">
                  <div>📄 {program.duration}</div>
                  <div>👤 {program.schedule}</div>
                  <div>💻 {program.mode}</div>
                  <div>₹ {program.fee}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Facilities Story Section */}
      {activeSection.includes('facilities') && (
        <div id="facilities-section" className="facilities-story-section">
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
      )}

      {/* Achievements Section */}
      {activeSection.includes('achievements') && (
        <div id="achievements-section" className="achievements-story-section">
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
      )}

      {/* Contact Section */}
      <div className="contact-story-section">
        <div className="contact-content">
          <h2>Ready to Write Your Story?</h2>
          <p>Join the Symbiosis family and become part of our inspiring journey.</p>

          <div className="contact-options">
            <button className="contact-btn explore-btn" onClick={handleExplorePrograms}>
              <FaGraduationCap /> Explore Programs
            </button>
          </div>
        </div>
      </div>

      {/* Student Voices Section */}
      <div className="testimonials-section">
        <div className="testimonials-content">
          <h2 className="section-title">Student Voices</h2>
          <p className="section-subtitle">Hear from our community</p>

          <div className="testimonials-grid">
            {universityData.testimonials.map((testimonial, idx) => (
              <div key={idx} className="testimonial-card">
                <div className="testimonial-header">
                  <div className="testimonial-info">
                    <h4>{testimonial.name}</h4>
                    <p className="testimonial-program">{testimonial.program} • {testimonial.year}</p>
                    <div className="testimonial-rating">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <FaStar key={i} className="star-filled" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="testimonial-review">"{testimonial.review}"</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}