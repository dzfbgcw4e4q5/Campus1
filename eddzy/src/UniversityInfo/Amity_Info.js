// src/UniversityInfo/Amity_Info.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaCheckCircle, FaGraduationCap,
  FaTrophy, FaGlobe, FaAward, FaUsers, FaLightbulb, FaRocket, FaVideo, FaFlask, FaUniversity, FaUserGraduate,
  FaCalendarAlt, FaUserClock, FaLaptop, FaWhatsapp
} from 'react-icons/fa';
import Footer from '../components/Footer';
import { BASE_URL } from '../config';
import styles from './Amity_Info.module.css';

export default function Amity_Info() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visiblePrograms, setVisiblePrograms] = useState(6);
  const navigate = useNavigate();
  const API_BASE = `${BASE_URL}/api`;

  const getImageUrl = (u) => (!u ? "" : u.startsWith("http") ? u : `${API_BASE}${u}`);

  const fetchPrograms = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/programs?university_name=Amity University`);
      const data = await res.json();
      setPrograms(data.filter(p => p.status === 'Active'));
    } catch (err) {
      console.error('Error fetching programs:', err);
      // Only use fallback data if API fails completely
      setPrograms([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  const handleViewMore = () => {
    setVisiblePrograms(prev => prev + 6);
  };

  const handleDetails = (program) => {
    const isLoggedIn = !!localStorage.getItem("token");
    if (isLoggedIn) {
      navigate("/programs?university_name=Amity University");
    } else {
      navigate("/student-login");
    }
  };

  const handleApplyClick = (program, e) => {
    e.stopPropagation();
    const isLoggedIn = !!localStorage.getItem("token");

    if (isLoggedIn) {
      navigate("/programs?university_name=Amity University");
    } else {
      navigate("/student-login");
    }
  };

  const formatPrice = (amt) => amt ? `₹${Number(amt).toLocaleString('en-IN')}/year` : 'On Request';

  return (
    <div className={styles.wrapper}>
      {/* COVER IMAGE SECTION */}
      <section className={styles.coverImageSection}>
        <div className={styles.coverImage} style={{ backgroundImage: `url(/Amity_University_Cover.png)` }}></div>
      </section>

      <main className={styles.mainContent}>

        {/* WHY SECTION */}
        <section className={styles.whySection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Why Amity Stands Apart</h2>
            <p className={styles.sectionDesc}>Leading innovation in education with world-class infrastructure and global recognition</p>
          </div>
          <div className={styles.whyGrid}>
            {[
              { icon: <FaCheckCircle />, text: 'NAAC A+ Accredited', color: '#fcd34d' },
              { icon: <FaGlobe />, text: 'QS Asia Ranked', color: '#60a5fa' },
              { icon: <FaAward />, text: 'WES Approved Degree', color: '#34d399' },
              { icon: <FaGraduationCap />, text: 'Faculty from IITs & IIMs', color: '#f87171' },
              { icon: <FaLightbulb />, text: 'Prof. AMI – AI Tutor', color: '#a78bfa' },
              { icon: <FaTrophy />, text: '1000+ Patents Filed', color: '#fbbf24' },
              { icon: <FaRocket />, text: '15 Global Campuses', color: '#fb923c' }
            ].map((item, i) => (
              <div key={i} className={styles.glassCard}>
                <div className={styles.cardIcon} style={{ color: item.color }}>
                  {item.icon}
                </div>
                <p className={styles.cardText}>{item.text}</p>
                <div className={styles.cardGlow} style={{ background: item.color }}></div>
              </div>
            ))}
          </div>
        </section>

        {/* PROGRAMS SECTION */}
        <section className={styles.programsSection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Our Programs</h2>
            <p className={styles.sectionDesc}>Explore our wide range of industry-oriented programs designed for your success</p>
          </div>
          
          <div className={styles.programsGrid}>
            {loading ? (
              <div className={styles.loading}>Loading programs...</div>
            ) : programs.length > 0 ? (
              <>
                {programs.slice(0, visiblePrograms).map((program) => (
                  <div key={program.id} className={styles.programCard}>
                    <div className={styles.programImageContainer}>
                      {program.course_image ? (
                        <img 
                          src={getImageUrl(program.course_image)} 
                          alt={program.course_name} 
                          className={styles.programImage} 
                        />
                      ) : (
                        <div className={styles.noImage}>No Image Available</div>
                      )}
                      <div className={styles.universityLogo}>
                        {program.university_logo ? (
                          <img 
                            src={program.university_logo.startsWith("data:image") ? program.university_logo : getImageUrl(program.university_logo)} 
                            alt="University Logo" 
                            className={styles.logoImage}
                          />
                        ) : (
                          <span>AU</span>
                        )}
                      </div>
                    </div>
                    
                    <div className={styles.programContent}>
                      <h3 className={styles.universityName}>AMITY UNIVERSITY</h3>
                      <h4 className={styles.programName}>{program.course_name}</h4>
                      <p className={styles.programSpecialization}>{program.specialization || program.course_name}</p>
                      
                      <div className={styles.programDetails}>
                        <div className={styles.detailItem}>
                          <FaCalendarAlt /> {program.duration_value} {program.duration_unit}
                        </div>
                        <div className={styles.detailItem}>
                          <FaUserClock /> {program.schedule_type || 'weekdays'}
                        </div>
                        <div className={styles.detailItem}>
                          <FaLaptop /> {program.mode_of_program || 'Not at all Working'}
                        </div>
                      </div>
                      
                      <div className={styles.programPrice}>
                        {formatPrice(program.price_amount)}
                      </div>
                      
                      <div className={styles.programActions}>
                        <button className={styles.applyBtn} onClick={(e) => handleApplyClick(program, e)}>Apply</button>
                        <button className={styles.detailsBtn} onClick={(e) => handleDetails(program, e)}>Details</button>
                      </div>
                    </div>
                  </div>
                ))}
                
                {visiblePrograms < programs.length && (
                  <div className={styles.viewMoreContainer}>
                    <button className={styles.viewMoreBtn} onClick={handleViewMore}>
                      View More Programs
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className={styles.noPrograms}>No programs available at the moment.</div>
            )}
          </div>
        </section>

        {/* VIRTUAL TOUR SECTION */}
        <section className={styles.virtualTourSection}>
          <div className={styles.tourContent}>
            <div className={styles.tourLeft}>
              <h2 className={styles.sectionTitle}>Campus That Inspires Innovation</h2>
              <p className={styles.tourDesc}>
                Spread across 500 acres of lush green landscape, our state-of-the-art campus combines modern architecture with sustainable design.
              </p>
            </div>
            <div className={styles.tourRight}>
              <div className={styles.tourVideoWrapper}>
                <iframe
                  className={styles.tourVideo}
                  src="https://www.youtube.com/embed/74cBEzWpWVs"
                  title="Amity University Hyderabad Campus Tour"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>

            </div>
          </div>
        </section>

        {/* LIFE AT AMITY HYDERABAD – AUTO CAROUSEL */}
        <section className={styles.gallerySection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Life at Amity University</h2>
            <p className={styles.sectionDesc}>
              Explore campus moments through videos showcasing innovation, culture, and student life.
            </p>
          </div>

          <div className={styles.carouselContainer}>
            <div className={styles.carouselTrack}>
              {[
                "https://www.youtube.com/embed/YPIJkLBKg2k",
                "https://www.youtube.com/embed/Eh0sOOAM-pc",
                "https://www.youtube.com/embed/1T1zv2vwrZI",
                "https://www.youtube.com/embed/oHMyMu-BnUA",
                "https://www.youtube.com/embed/ZsrfmgVU5TA"
              ].map((url, i) => (
                <div key={i} className={styles.carouselItem}>
                  <iframe
                    src={url}
                    title={`Amity Video ${i + 1}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* NEW SECTION 1: ABOUT AMITY */}
        <section className={styles.aboutSection}>
          <div className={styles.aboutContent}>
            <div className={styles.aboutText}>
              <h2 className={styles.aboutTitle}>About Amity University Hyderabad</h2>
              <p className={styles.aboutDescription}>
                Amity University Hyderabad is a world-class, high-tech university offering career-focused programs designed to prepare students for success in the global world. With a 360-acre smart campus, it is one of India's most modern and eco-friendly institutions.
              </p>
              <ul className={styles.aboutList}>
                <li className={styles.aboutListItem}><FaUniversity /> 360-acre green campus</li>
                <li className={styles.aboutListItem}><FaUserGraduate /> 100% placement assistance</li>
                <li className={styles.aboutListItem}><FaGlobe /> Global collaborations with top universities</li>
              </ul>
            </div>
            <div className={styles.aboutImage} style={{ backgroundImage: `url("/download (2).jpg")` }}></div>
          </div>
        </section>

        {/* NEW SECTION 2: INNOVATION & RESEARCH */}
        <section className={styles.researchSection}>
          <h2 className={styles.researchTitle}>Innovation & Research</h2>
          <p className={styles.researchDescription}>Driving ideas that shape the future through creativity and technology.</p>
          <div className={styles.researchGrid}>
            {[
              { icon: <FaLightbulb />, text: "AI & Robotics Labs" },
              { icon: <FaFlask />, text: "Advanced Biotechnology Research" },
              { icon: <FaTrophy />, text: "Award-winning Faculty Projects" },
              { icon: <FaRocket />, text: "Space Science Initiatives" }
            ].map((item, i) => (
              <div key={i} className={styles.researchCard}>
                <div className={styles.researchIcon}>{item.icon}</div>
                <p className={styles.researchCardText}>{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* NEW SECTION 3: STUDENT TESTIMONIALS */}
        <section className={styles.testimonialSection}>
          <h2 className={styles.testimonialTitle}>What Our Students Say</h2>
          <div className={styles.testimonialCarousel}>
            <div className={styles.testimonialTrack}>
              {[
                { name: "Aarav Sharma", quote: "Amity Hyderabad helped me build real-world skills and confidence to lead in my career." },
                { name: "Sneha Patel", quote: "Amazing infrastructure, inspiring faculty, and an inclusive environment for growth." },
                { name: "Rahul Mehta", quote: "The best years of my life — world-class education and unforgettable experiences." }
              ].map((t, i) => (
                <div key={i} className={styles.testimonialCard}>
                  <p className={styles.quote}>“{t.quote}”</p>
                  <p className={styles.name}>— {t.name}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}