import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaStar, FaBook, FaAward, FaGraduationCap, FaMapMarkerAlt, FaPhone, FaEnvelope, FaUsers, FaGlobe, FaTrophy } from 'react-icons/fa';
import Footer from '../components/Footer';
import { BASE_URL } from '../config';
import styles from './Jain_Info.module.css';

export default function Jain_Info() {
  const navigate = useNavigate();
  const location = useLocation();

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
    coverImage: '/Jain.png',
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
    programs: [],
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

  const [programs, setPrograms] = useState([]);
  const [loadingPrograms, setLoadingPrograms] = useState(false);
  const [programsError, setProgramsError] = useState('');
  const [showAllPrograms, setShowAllPrograms] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  useEffect(() => {
    const universityName = universityData.name || 'Jain University';
    const slugFromState = (location.state && location.state.universitySlug) || '';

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
        slugFromState.replace(/-/g, ' ')
      ].filter(Boolean);
      if (slugifyLocal(programObj.university_name) === slugFromState) return true;
      return candidates.some(c => c && (pn.includes(c) || c.includes(pn)));
    };

    const fetchPrograms = async () => {
      setLoadingPrograms(true);
      setProgramsError('');
      try {
        // First try: query by university_name
        const params = new URLSearchParams();
        params.append('university_name', universityName);
        params.append('status', 'Active');
        const url = `${BASE_URL}/api/programs?${params.toString()}`;
        const res = await fetch(url, { headers: { 'Content-Type': 'application/json', ...getAuthHeaders() } });

        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            const active = data.filter(p => !p.status || p.status === 'Active');
            setPrograms(active);
            setLoadingPrograms(false);
            return;
          }
        }

        // Fallback: fetch all active programs and filter client-side
        const fallbackRes = await fetch(`${BASE_URL}/api/programs?status=Active`, { headers: getAuthHeaders() });
        if (!fallbackRes.ok) {
          throw new Error(`Fallback fetch failed (${fallbackRes.status})`);
        }
        const allData = await fallbackRes.json();
        const filtered = Array.isArray(allData) ? allData.filter(matchesUniversity) : [];
        setPrograms(filtered);
        if (filtered.length === 0) {
          setProgramsError('No programs found for this university.');
        }
      } catch (err) {
        console.error('Jain_Info: error fetching programs', err);
        setProgramsError('Failed to load programs. Please try again later.');
      } finally {
        setLoadingPrograms(false);
      }
    };

    fetchPrograms();
  }, [location.state]);

  // Updated functionality for program click
  const handleProgramClick = (program) => {
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate('/programs?university_name=Jain University');
    } else {
      navigate("/student-login");
    }
  };

  // Handle apply click
  const handleApplyClick = (program, e) => {
    e.stopPropagation(); // Prevent card click
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate('/programs?university_name=Jain University');
    } else {
      navigate("/student-login");
    }
  };

  const handleDetails = (program) => {
    navigate('/program-details', { state: { program } });
  };

  // New helpers to match Amity styling/behavior
  const formatPrice = (amount, currency, period) => {
    if (!amount) return 'Price on request';
    const formatted = Number(amount).toLocaleString();
    const currencySymbol = currency === "INR" ? '₹' : (currency || '₹');
    const periodText = period ? `/${period.replace('per_', '').replace('_', ' ')}` : '';
    return `${currencySymbol} ${formatted}${periodText}`;
  };

  const getImageUrl = (u) => (!u ? "" : u.startsWith("http") ? u : `${BASE_URL}${u}`);

  return (
    <div className={styles.landingPage}>
      {/* Hero Section */}
      <div className={styles.hero} style={{ backgroundImage: `url(${universityData.coverImage})` }}>
        <div className={styles.heroOverlay}></div>
        <div className={styles.heroContent}>
          <div className={styles.heroBranding}>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className={styles.aboutSection}>
        <div className={styles.container}>
          <div className={styles.aboutHeroContent}>
            <div className={styles.aboutIntro}>
              <h2>About Jain University</h2>
              <div className={styles.aboutStory}>
                <p>{universityData.about}</p>
              </div>
            </div>
            <p className={styles.sectionSubtitle}>Leading the way in innovative education and research</p>
          </div>

          <div className={styles.aboutJourney}>
            <div className={`${styles.journeyCard} ${styles.visionPath}`}>
              <div className={styles.journeyIcon}>🎯</div>
              <h3>Our Vision</h3>
              <p>{universityData.vision}</p>
            </div>
            <div className={styles.journeyCard}>
              <div className={styles.journeyIcon}>🚀</div>
              <h3>Our Mission</h3>
              <p>{universityData.mission}</p>
            </div>
          </div>

          <div className={styles.excellenceShowcase}>
            <h3>Excellence in Action</h3>
            <div className={styles.excellenceTimeline}>
              {universityData.keyHighlights.slice(0, 4).map((highlight, idx) => (
                <div key={idx} className={styles.timelineMilestone}>
                  <div className={styles.milestoneMarker}>{idx + 1}</div>
                  <div className={styles.milestoneContent}>
                    <p>{highlight}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Programs Section - replaced with Amity style grid/cards */}
      <div className={styles.programsSection}>
        <div className={styles.container}>
          <div className={styles.programsHeader}>
            <h2>Academic Programs</h2>
            <p className={styles.programsSubtitle}>Comprehensive range of undergraduate and postgraduate programs</p>
          </div>

          {loadingPrograms ? (
            <div className={styles.loadingContainer}>
              <div className={styles.loadingSpinner}></div>
              <div>Loading programs...</div>
            </div>
          ) : programsError ? (
            <div className={styles.errorContainer}>
              <p>{programsError}</p>
              <button
                onClick={() => {
                  // simple retry by re-running effect: navigate to same route state to trigger useEffect
                  // or refetch by calling fetch logic - quick approach: reload location.state
                  window.location.reload();
                }}
                className={styles.retryButton}
              >
                Retry
              </button>
            </div>
          ) : programs.length === 0 ? (
            <div className={styles.noPrograms}>
              No programs available for {universityData.name}.
            </div>
          ) : (
            <>
              <div className={styles.programsGrid}>
                {(showAllPrograms ? programs : programs.slice(0, 8)).map((program, index) => (
                  <div
                    key={program.id || index}
                    onClick={() => handleProgramClick(program)}
                    className={styles.programCard}
                  >
                    <div className={styles.programImageContainer}>
                      {program.course_image ? (
                        <img 
                          src={
                            program.course_image.startsWith("data:image")
                              ? program.course_image
                              : getImageUrl(program.course_image)
                          } 
                          alt={program.course_name} 
                          className={styles.programImage} 
                        />
                      ) : (
                        <img src="https://upload.wikimedia.org/wikipedia/commons/4/43/Jain-University-Bangalore.jpg" alt={program.course_name} className={styles.programImage} />
                      )}

                      <div className={styles.logoOverlay}>
                        {program.university_logo ? (
                          <img
                            className={styles.logoImage}
                            src={
                              program.university_logo.startsWith("data:image")
                                ? program.university_logo
                                : getImageUrl(program.university_logo)
                            }
                            alt="University Logo"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : (
                          <img 
                            src={universityData.logo} 
                            alt={universityData.name} 
                            className={styles.logoImage}
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        )}
                        <div className={styles.logoFallback}>Jain</div>
                      </div>
                    </div>

                    <div className={styles.universityNameContainer}>
                      <div className={styles.universityName}>
                        {universityData.shortName || universityData.name}
                      </div>
                    </div>

                    <div className={styles.courseNameContainer}>
                      <h4 className={styles.courseName}>
                        {program.course_name || program.course}
                      </h4>
                    </div>

                    <div className={styles.detailsContainer}>
                      <div className={styles.detailsGrid}>
                        <span className={styles.detailItem}>📄 {program.duration_value || program.duration || ''} {program.duration_unit || ''}</span>
                        <span className={styles.detailItem}>👤 {program.schedule_type || program.schedule || 'N/A'}</span>
                        <span className={styles.detailItem}>💻 {program.mode_of_program || program.mode || 'N/A'}</span>
                        <span className={styles.detailItem}>{formatPrice(program.price_amount || program.fee, program.currency, program.price_period)}</span>
                        {program.specialization && (
                          <span className={styles.specializationItem}>
                            🎯 {program.specialization}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className={styles.cardFooter}>
                      <div className={styles.buttonContainer}>
                        <button onClick={(e) => handleApplyClick(program, e)} className={styles.applyButton}>Apply</button>
                      </div>

                      <div style={{ width: 10 }} />

                      <div className={styles.buttonContainer}>
                        <button onClick={(e) => { e.stopPropagation(); handleDetails(program); }} className={styles.detailsButton}>Details</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {programs.length > 8 && (
                <div className={styles.showMoreContainer}>
                  <button
                    onClick={() => setShowAllPrograms(!showAllPrograms)}
                    className={styles.showMoreButton}
                  >
                    {showAllPrograms ? 'Show Less Programs' : 'View More Programs'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Facilities Section */}
      <div className={styles.facilitiesSection}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.centerText}>Campus Facilities</h2>
          </div>
          <p className={styles.sectionSubtitle}>State-of-the-art infrastructure for comprehensive learning experience</p>
          <div className={styles.facilitiesGrid}>
            {universityData.facilities.map((facility, idx) => (
              <div key={idx} className={styles.facilityCard}>
                <div className={styles.facilityIcon}>{facility.icon}</div>
                <h4>{facility.title}</h4>
                <p>{facility.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Achievements Section */}
      <div className={styles.achievementsSection}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.centerText}>Achievements & Recognition</h2>
          </div>
          <p className={styles.sectionSubtitle}>Excellence recognized by national and international bodies</p>
          <div className={styles.achievementsGrid}>
            {universityData.achievements.map((achievement, idx) => (
              <div key={idx} className={styles.achievementItem}>
                <FaStar className={styles.achievementStar} />
                <span>{achievement}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Section */}
      <div className={styles.contactSection}>
        <div className={styles.container}>
          <div className={styles.contactContent}>
            <h2>Contact Information</h2>
            <div className={styles.contactGrid}>
              <div className={styles.contactItem}>
                <FaMapMarkerAlt />
                <div>
                  <strong>Location:</strong>
                  <p>{universityData.location}</p>
                </div>
              </div>
              <div className={styles.contactItem}>
                <FaPhone />
                <div>
                  <strong>Phone:</strong>
                  <p>{universityData.phone}</p>
                </div>
              </div>
              <div className={styles.contactItem}>
                <FaEnvelope />
                <div>
                  <strong>Email:</strong>
                  <p>{universityData.email}</p>
                </div>
              </div>
              <div className={styles.contactItem}>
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