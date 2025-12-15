// Symbiosis_Info.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope, FaHeart, FaUsers, FaLightbulb, FaGlobe, FaChevronRight, FaChevronLeft } from 'react-icons/fa';
import Footer from '../components/Footer';
import { BASE_URL } from '../config';
import styles from './Symbiosis_Info.module.css';

export default function Symbiosis_Info() {
  const navigate = useNavigate();
  const location = useLocation();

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
    coverImage: '/cover-image-symbiosis.png',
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
    programs: [], // removed hard-coded programs; will be filled from backend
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

  // State to hold fetched programs
  const [programs, setPrograms] = useState([]);
  const [loadingPrograms, setLoadingPrograms] = useState(false);
  const [programsError, setProgramsError] = useState('');
  const [showAllPrograms, setShowAllPrograms] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  useEffect(() => {
    const universityName = universityData.name || 'Symbiosis University';
    const slug = (location.state && location.state.universitySlug) || '';

    const slugifyLocal = (name = '') =>
      name.toString().toLowerCase().trim()
        .replace(/[&]/g, 'and')
        .replace(/[^a-z0-9-\s]/g, '')
        .replace(/\s+/g, '-')
        .replace(/^-+|-+$/g, '')
        .replace(/-+/g, '-');

    const matchesUniversity = (programObj) => {
      if (!programObj || !programObj.university_name) return false;
      const pn = (programObj.university_name || '').toString().toLowerCase();
      const candidates = [
        universityName.toString().toLowerCase(),
        universityData.shortName ? universityData.shortName.toString().toLowerCase() : '',
        slug.replace(/-/g, ' ')
      ].filter(Boolean);
      if (slugifyLocal(programObj.university_name) === slug) return true;
      return candidates.some(c => c && (pn.includes(c) || c.includes(pn)));
    };

    const fetchPrograms = async () => {
      setLoadingPrograms(true);
      setProgramsError('');
      try {
        const params = new URLSearchParams();
        params.append('university_name', universityName);
        params.append('status', 'Active');
        const url = `${BASE_URL}/api/programs?${params.toString()}`;
        const res = await fetch(url, { headers: { 'Content-Type': 'application/json', ...getAuthHeaders() } });

        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setPrograms(data.filter(p => !p.status || p.status === 'Active'));
            setLoadingPrograms(false);
            return;
          }
        }

        // FALLBACK: fetch all active programs and filter client-side
        const fallbackRes = await fetch(`${BASE_URL}/api/programs?status=Active`, { headers: getAuthHeaders() });
        if (!fallbackRes.ok) {
          throw new Error(`Failed to fetch programs (${fallbackRes.status})`);
        }
        const allData = await fallbackRes.json();
        const filtered = Array.isArray(allData) ? allData.filter(matchesUniversity) : [];
        setPrograms(filtered);
        if (filtered.length === 0) {
          setProgramsError('No programs found for this university.');
        }
      } catch (err) {
        console.error('Symbiosis_Info: error fetching programs', err);
        setProgramsError('Failed to load programs. Please try again later.');
      } finally {
        setLoadingPrograms(false);
      }
    };

    fetchPrograms();
  }, [location.state]);

  // Handlers matching Programs component behavior
  const isLoggedIn = !!localStorage.getItem('token');
  
  const handleProgramClick = (program) => {
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate(`/programs?university_name=${encodeURIComponent(program.university_name || 'Symbiosis University')}`);
    } else {
      navigate("/student-login");
    }
  };

  const handleApplyClick = (program, e) => {
    e.stopPropagation(); // Prevent card click
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate(`/programs?university_name=${encodeURIComponent(program.university_name || 'Symbiosis University')}`);
    } else {
      navigate("/student-login");
    }
  };

  // Helper to match Jain/Amity program card style
  const formatPrice = (amount, currency, period) => {
    if (!amount) return 'Price on request';
    const formatted = Number(amount).toLocaleString();
    const currencySymbol = currency === "INR" ? '₹' : (currency || '₹');
    const periodText = period ? `/${period.replace('per_', '').replace('_', ' ')}` : '';
    return `${currencySymbol} ${formatted}${periodText}`;
  };

  const getImageUrl = (u) => (!u ? "" : u.startsWith("http") ? u : `${BASE_URL}${u}`);

  return (
    <div className={styles.universityInfoPage}>
      {/* Hero Section with Story */}
      <div className={styles.storyHero} style={{ backgroundImage: `url(${universityData.coverImage})` }}>
        <div className={styles.storyOverlay}>
          <div className={styles.storyContent}>
            <div className={styles.storyHeader}>
              <h1 className={styles.storyTitle}>{universityData.name}</h1>
              <p className={styles.storyTagline}>{universityData.story}</p>
            </div>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div id="about-section" className={styles.aboutSection}>
        <div className={styles.aboutContent}>
          <h2>About Symbiosis University</h2>
          <p>
            Symbiosis International (Deemed University) is a premier educational institution in India, known for its excellence in education, research, and innovation. With over 50 years of experience, Symbiosis offers a wide range of programs across various disciplines, recognized by UGC and AICTE. Programmes offered by Symbiosis are delivered with academic rigor, excellent faculty, and a learner-centric outcome-based education, along with the flexibility of self-paced learning. Our Business, Technology, Humanities, and Health Care programmes equip our students to become leaders with moral depth and intellectual rigor.
          </p>
        </div>
      </div>

      {/* By The Numbers Section */}
      <div id="numbers-section" className={styles.numbersSection}>
        <div className={styles.numbersContent}>
          <h2 className={styles.sectionTitle}>By The Numbers</h2>
          <p className={styles.sectionSubtitle}>The impact of Symbiosis in figures</p>

          <div className={styles.numbersGrid}>
            {universityData.numbers.map((stat, idx) => (
              <div key={idx} className={styles.numberCard}>
                <div className={styles.numberIcon}>{stat.icon}</div>
                <div className={styles.numberValue}>{stat.number}</div>
                <div className={styles.numberLabel}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Programs Section - Always visible */}
      <div id="programs-section" className={styles.programsStorySection}>
        <h2 className={styles.sectionTitle}>Academic Programs</h2>
        <p className={styles.sectionSubtitle}>Choose your path to success</p>

        {loadingPrograms ? (
          <div className={styles.loadingState}>
            <div className={styles.spinner}></div>
            <p>Loading programs...</p>
          </div>
        ) : programsError ? (
          <div className={styles.errorState}>
            <p>{programsError}</p>
            <button
              className={styles.retryButton}
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        ) : programs.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No programs available for {universityData.name}.</p>
          </div>
        ) : (
          <>
            <div className={styles.programsGrid}>
              {programs.slice(0, showAllPrograms ? programs.length : 8).map((program, index) => (
                <div 
                  key={program.id || index} 
                  className={styles.programCard}
                  onClick={() => handleProgramClick(program)}
                >
                  <div className={styles.programImage}>
                    {/* Course Image */}
                    <img
                      src={
                        program.course_image
                          ? program.course_image.startsWith("data:image")
                            ? program.course_image
                            : getImageUrl(program.course_image)
                          : "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=400&q=60"
                      }
                      alt={program.course_name}
                      className={styles.courseImage}
                    />
                    
                    {/* University Logo Display */}
                    <div className={styles.programLogoContainer}>
                      {program.university_logo ? (
                        <img
                          className={styles.programLogoImage}
                          src={
                            program.university_logo.startsWith("data:image")
                              ? program.university_logo
                              : getImageUrl(program.university_logo)
                          }
                          alt="University Logo"
                        />
                      ) : (
                        <div className={styles.programLogo}>
                          {program.university_name ? program.university_name.substring(0, 2).toUpperCase() : 'SY'}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className={styles.programName}>
                    {program.course_name || program.course}
                  </div>

                  <div className={styles.programDetails}>
                    <span>📄 {program.duration_value || program.duration || ''} {program.duration_unit || ''}</span>
                    <span>👤 {program.schedule_type || program.schedule || 'N/A'}</span>
                    <span>💻 {program.mode_of_program || program.mode || 'N/A'}</span>
                    <span>{formatPrice(program.price_amount || program.fee, program.currency, program.price_period)}</span>
                    {program.specialization && (
                      <span className={styles.programSpecialization}>🎯 {program.specialization}</span>
                    )}
                  </div>

                  <div className={styles.programButtons}>
                    <button 
                      className={styles.applyBtn} 
                      onClick={(e) => handleApplyClick(program, e)}
                    >
                      Apply
                    </button>
                    <button 
                      className={styles.detailsBtn} 
                      onClick={(e) => {
                        e.stopPropagation(); 
                        handleProgramClick(program);
                      }}
                    >
                      Details
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {programs.length > 8 && (
              <div className={styles.viewMoreContainer}>
                <button
                  className={styles.viewMoreButton}
                  onClick={() => setShowAllPrograms(!showAllPrograms)}
                >
                  {showAllPrograms ? 'Show Less' : 'View More Programs'}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Facilities Story Section */}
      <div id="facilities-section" className={styles.facilitiesStorySection}>
        <h2 className={styles.sectionTitle}>Campus Facilities</h2>
        <p className={styles.sectionSubtitle}>Where learning comes to life</p>

        <div className={styles.facilitiesStoryGrid}>
          {universityData.facilities.map((facility, idx) => (
            <div key={idx} className={styles.facilityStoryCard}>
              <div className={styles.facilityStoryIcon}>{facility.icon}</div>
              <h4>{facility.title}</h4>
              <p className={styles.facilityDescription}>{facility.description}</p>
              <p className={styles.facilityStory}>{facility.story}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements Section */}
      <div id="achievements-section" className={styles.achievementsStorySection}>
        <h2 className={styles.sectionTitle}>Our Achievements</h2>
        <p className={styles.sectionSubtitle}>Milestones that define our legacy</p>

        <div className={styles.achievementsStoryList}>
          {universityData.achievements.map((achievement, idx) => (
            <div key={idx} className={styles.achievementStoryItem}>
              <FaStar className={styles.achievementStar} />
              <span>{achievement}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Student Voices Section */}
      <div id="testimonials-section" className={styles.testimonialsSection}>
        <div className={styles.testimonialsContent}>
          <h2 className={styles.sectionTitle}>Student Voices</h2>
          <p className={styles.sectionSubtitle}>Hear from our community</p>

          <div className={styles.testimonialsGrid}>
            {universityData.testimonials.map((testimonial, idx) => (
              <div key={idx} className={styles.testimonialCard}>
                <div className={styles.testimonialHeader}>
                  <div className={styles.testimonialInfo}>
                    <h4>{testimonial.name}</h4>
                    <p className={styles.testimonialProgram}>{testimonial.program} • {testimonial.year}</p>
                    <div className={styles.testimonialRating}>
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <FaStar key={i} className={styles.starFilled} />
                      ))}
                    </div>
                  </div>
                </div>
                <p className={styles.testimonialReview}>"{testimonial.review}"</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}