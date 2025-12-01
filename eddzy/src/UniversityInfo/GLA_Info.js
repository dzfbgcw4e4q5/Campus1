// src/UniversityInfo/GLA_Info.js
import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaGraduationCap } from "react-icons/fa";
import Footer from "../components/Footer";
import "./GLA_Info.css";

export default function GLA_Info() {
  const navigate = useNavigate();
  const statsRef = useRef(null);

  // Animated Counter Effect
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const counters = entry.target.querySelectorAll('.gla-stat-number');
            counters.forEach((counter) => {
              const target = parseInt(counter.getAttribute('data-target'));
              const increment = target / 100;
              let current = 0;
              
              const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                  counter.textContent = target.toLocaleString();
                  clearInterval(timer);
                } else {
                  counter.textContent = Math.floor(current).toLocaleString();
                }
              }, 20);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    if (statsRef.current) {
      observer.observe(statsRef.current);
    }

    return () => observer.disconnect();
  }, []);



  const handleExplorePrograms = () => {
    navigate('/programs?university_name=GLA University');
  };

  return (
    <div className="gla-page">

      {/* ===== HERO SECTION ===== */}
      <section
        className="gla-hero"
        style={{
          backgroundImage: "url('/gla.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="gla-hero-content">
          <h1 className="gla-hero-title">GLA University, Mathura</h1>
          <p className="gla-hero-subtitle">
            Inspiring Learning, Research, and Innovation
          </p>
        </div>
      </section>

      {/* ===== ABOUT SECTION ===== */}
      <section className="gla-section gla-about">
        <div className="gla-about-content">
          <div className="gla-about-text">
            <h2>About GLA University</h2>
            <p>
              Established in 2010, GLA University is a leading institution in
              North India, known for academic excellence, innovation, and
              research-driven education. The University's vibrant campus
              promotes holistic learning and growth through a blend of theory,
              practice, and values.
            </p>
            <div className="gla-vision-mission">
              <div className="gla-vision">
                <h3>Vision</h3>
                <p>
                  To be a globally recognized institution fostering knowledge,
                  creativity, and leadership in every field.
                </p>
              </div>
              <div className="gla-mission">
                <h3>Mission</h3>
                <p>
                  To empower learners through world-class education, innovation,
                  and strong ethical values.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== ACADEMIC PROGRAMS ===== */}
      <section className="gla-section gla-programs">
        <h2 className="gla-section-title">Academic Programs</h2>
        <p className="gla-section-subtitle">
          Explore diverse, industry-ready academic programs that empower your future.
        </p>

        <div className="gla-programs-grid">
          {[
            ["Bachelor of Business Administration", "3 years", "weekdays", "offline", "₹ 150000.00/per_year"],
            ["Bachelor of Computer Applications", "3 years", "weekdays", "offline", "₹ 130000.00/per_year"],
            ["Bachelor of Commerce", "3 years", "weekdays", "offline", "₹ 110000.00/per_year"],
            ["Bachelor of Arts", "3 years", "weekdays", "offline", "₹ 90000.00/per_year"],
            ["Bachelor of Science", "3 years", "weekdays", "offline", "₹ 100000.00/per_year"],
            ["Master of Business Administration", "2 years", "both", "hybrid", "₹ 340000.00/per_year"],
            ["Master of Computer Applications", "2 years", "both", "hybrid", "₹ 280000.00/per_year"],
            ["Master of Commerce", "2 years", "both", "hybrid", "₹ 240000.00/per_year"],
            ["Master of Arts", "2 years", "both", "hybrid", "₹ 180000.00/per_year"],
            ["Master of Science", "2 years", "both", "hybrid", "₹ 260000.00/per_year"],
          ].map(([program, duration, mode, type, fee], i) => (
            <div className="gla-card" key={i}>
              <h4>{program}</h4>
              <p>📄 {duration}</p>
              <p>👤 {mode}</p>
              <p>💻 {type}</p>
              <p>{fee}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== RESEARCH & INNOVATION ===== */}
      <section className="gla-section gla-research">
        <div className="gla-overlay"></div>
        <div className="gla-research-content">
          <h2 className="gla-section-title white">Research & Innovation</h2>
          <div className="gla-grid">
            <div className="gla-card gla-transparent">
              <h4>Research Labs</h4>
              <p>
                State-of-the-art laboratories enabling world-class innovation and discovery.
              </p>
            </div>
            <div className="gla-card gla-transparent">
              <h4>Collaborations</h4>
              <p>
                Partnered with global institutions for academic exchange and joint research.
              </p>
            </div>
            <div className="gla-card gla-transparent">
              <h4>Achievements</h4>
              <p>
                Numerous patents, awards, and funded projects promoting research culture.
              </p>
            </div>
          </div>
        </div>
      </section>



      {/* ===== STUDENT SUCCESS STORIES ===== */}
      <section className="gla-section gla-success-stories">
        <h2 className="gla-section-title">Student Success Stories</h2>
        <div className="gla-stories-grid">
          <div className="gla-story-card" data-aos="fade-up" data-aos-delay="100">
            <div className="gla-story-image">👨‍💼</div>
            <h4>Rahul Sharma</h4>
            <p className="gla-story-title">Software Engineer at Google</p>
            <p className="gla-story-desc">"GLA University provided me with the perfect foundation in Computer Science and the confidence to pursue my dreams in Silicon Valley."</p>
            <div className="gla-story-company">Google</div>
          </div>
          <div className="gla-story-card" data-aos="fade-up" data-aos-delay="200">
            <div className="gla-story-image">👩‍💼</div>
            <h4>Priya Patel</h4>
            <p className="gla-story-title">Product Manager at Amazon</p>
            <p className="gla-story-desc">"The management program at GLA taught me not just business skills, but how to lead teams and innovate for real-world challenges."</p>
            <div className="gla-story-company">Amazon</div>
          </div>
          <div className="gla-story-card" data-aos="fade-up" data-aos-delay="300">
            <div className="gla-story-image">👨‍🔬</div>
            <h4>Dr. Amit Kumar</h4>
            <p className="gla-story-title">Research Scientist at ISRO</p>
            <p className="gla-story-desc">"GLA's research culture and faculty support helped me publish 15+ papers and secure a position at India's premier space agency."</p>
            <div className="gla-story-company">ISRO</div>
          </div>
          <div className="gla-story-card" data-aos="fade-up" data-aos-delay="400">
            <div className="gla-story-image">👩‍🎓</div>
            <h4>Simran Singh</h4>
            <p className="gla-story-title">Entrepreneur & CEO</p>
            <p className="gla-story-desc">"The entrepreneurial mindset I developed at GLA led me to start my own tech company, now valued at ₹50 Crores."</p>
            <div className="gla-story-company">TechStart Inc.</div>
          </div>
          <div className="gla-story-card" data-aos="fade-up" data-aos-delay="500">
            <div className="gla-story-image">👨‍⚕️</div>
            <h4>Dr. Kavya Gupta</h4>
            <p className="gla-story-title">Medical Researcher at AIIMS</p>
            <p className="gla-story-desc">"GLA's pharmacy program gave me the research skills that landed me a prestigious position at AIIMS, working on breakthrough treatments."</p>
            <div className="gla-story-company">AIIMS</div>
          </div>
          <div className="gla-story-card" data-aos="fade-up" data-aos-delay="600">
            <div className="gla-story-image">👩‍💻</div>
            <h4>Neha Agarwal</h4>
            <p className="gla-story-title">Data Scientist at Microsoft</p>
            <p className="gla-story-desc">"The combination of theoretical knowledge and practical projects at GLA prepared me perfectly for my role in data science and AI."</p>
            <div className="gla-story-company">Microsoft</div>
          </div>
        </div>
      </section>

      {/* ===== FACULTY HIGHLIGHTS ===== */}
      <section className="gla-section gla-faculty">
        <h2 className="gla-section-title">Faculty Excellence</h2>
        <div className="gla-faculty-grid">
          <div className="gla-faculty-card" data-aos="zoom-in" data-aos-delay="100">
            <div className="gla-faculty-image">👨‍💼</div>
            <h4>Dr. Prateek Sharma</h4>
            <p className="gla-faculty-title">Dean, School of Engineering</p>
            <p className="gla-faculty-desc">Ph.D. from IIT Delhi, 15+ years in research and industry experience</p>
            <div className="gla-faculty-specialty">Computer Science</div>
          </div>
          <div className="gla-faculty-card" data-aos="zoom-in" data-aos-delay="200">
            <div className="gla-faculty-image">👩‍💼</div>
            <h4>Prof. Anjali Gupta</h4>
            <p className="gla-faculty-title">Director, School of Management</p>
            <p className="gla-faculty-desc">MBA from XLRI Jamshedpur, Expert in Strategic Management</p>
            <div className="gla-faculty-specialty">Business Administration</div>
          </div>
          <div className="gla-faculty-card" data-aos="zoom-in" data-aos-delay="300">
            <div className="gla-faculty-image">👨‍🔬</div>
            <h4>Dr. Rajesh Kumar</h4>
            <p className="gla-faculty-title">Head, Applied Sciences</p>
            <p className="gla-faculty-desc">Ph.D. from BHU, 50+ research publications in international journals</p>
            <div className="gla-faculty-specialty">Applied Sciences</div>
          </div>
          <div className="gla-faculty-card" data-aos="zoom-in" data-aos-delay="400">
            <div className="gla-faculty-image">👩‍🎓</div>
            <h4>Dr. Priya Agarwal</h4>
            <p className="gla-faculty-title">Dean, School of Pharmacy</p>
            <p className="gla-faculty-desc">Pharm.D from Manipal University, Clinical research expert</p>
            <div className="gla-faculty-specialty">Pharmaceutical Sciences</div>
          </div>
        </div>
      </section>



      {/* ===== RANKINGS & ACCREDITATIONS ===== */}
      <section className="gla-section gla-rankings">
        <h2 className="gla-section-title">Rankings & Accreditations</h2>
        <div className="gla-rankings-container">
          <div className="gla-ranking-card" data-aos="flip-left" data-aos-delay="100">
            <div className="gla-ranking-badge">#1</div>
            <h4>Private Engineering College</h4>
            <p>Uttar Pradesh - Times of India Engineering Colleges 2023</p>
          </div>
          <div className="gla-ranking-card" data-aos="flip-left" data-aos-delay="200">
            <div className="gla-ranking-badge">A++</div>
            <h4>NAAC Accreditation</h4>
            <p>National Assessment and Accreditation Council</p>
          </div>
          <div className="gla-ranking-card" data-aos="flip-left" data-aos-delay="300">
            <div className="gla-ranking-badge">A</div>
            <h4>NBA Accreditation</h4>
            <p>National Board of Accreditation for Engineering Programs</p>
          </div>
          <div className="gla-ranking-card" data-aos="flip-left" data-aos-delay="400">
            <div className="gla-ranking-badge">🏆</div>
            <h4>Best University Award</h4>
            <p>Education Excellence Awards 2023</p>
          </div>
        </div>
      </section>

      {/* ===== STUDENT LIFE ===== */}
      <section className="gla-section gla-student-life">
        <h2 className="gla-section-title">Student Life & Activities</h2>
        <div className="gla-activities-grid">
          <div className="gla-activity-card" data-aos="bounce-in" data-aos-delay="100">
            <div className="gla-activity-icon">🎭</div>
            <h4>Cultural Events</h4>
            <p>Annual cultural fest, music concerts, drama performances, and art exhibitions</p>
          </div>
          <div className="gla-activity-card" data-aos="bounce-in" data-aos-delay="200">
            <div className="gla-activity-icon">⚽</div>
            <h4>Sports Activities</h4>
            <p>Cricket, football, basketball, athletics, and indoor games with professional coaching</p>
          </div>
          <div className="gla-activity-card" data-aos="bounce-in" data-aos-delay="300">
            <div className="gla-activity-icon">🤖</div>
            <h4>Technical Clubs</h4>
            <p>Robotics club, coding competitions, hackathons, and innovation challenges</p>
          </div>
          <div className="gla-activity-card" data-aos="bounce-in" data-aos-delay="400">
            <div className="gla-activity-icon">🎤</div>
            <h4>Leadership Programs</h4>
            <p>Student council, club leadership, debate competitions, and public speaking</p>
          </div>
          <div className="gla-activity-card" data-aos="bounce-in" data-aos-delay="500">
            <div className="gla-activity-icon">🌱</div>
            <h4>Social Service</h4>
            <p>NCC, NSS activities, community service, and environmental awareness programs</p>
          </div>
          <div className="gla-activity-card" data-aos="bounce-in" data-aos-delay="600">
            <div className="gla-activity-icon">💼</div>
            <h4>Industry Exposure</h4>
            <p>Guest lectures, industrial visits, internships, and corporate mentorship programs</p>
          </div>
        </div>
      </section>

      {/* ===== CAMPUS LIFE ===== */}
      <section className="gla-section gla-campus">
        <div className="gla-campus-content">
          <h2 className="gla-section-title white">Campus Life & Facilities</h2>
          <div className="gla-grid">
            <div className="gla-card gla-transparent">
              <h4>Hostels</h4>
              <p>Comfortable, secure, Wi-Fi-enabled accommodation for all students.</p>
            </div>
            <div className="gla-card gla-transparent">
              <h4>Library</h4>
              <p>
                One of the region's largest libraries with 2,00,000+ resources and e-access.
              </p>
            </div>
            <div className="gla-card gla-transparent">
              <h4>Sports & Fitness</h4>
              <p>Modern facilities for outdoor and indoor sports with professional trainers.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CONTACT ===== */}
      <section className="gla-section gla-contact">
        <h2 className="gla-section-title">Contact & Admissions</h2>
        <div className="gla-contact-grid">
          <div className="gla-card">
            <h4>Campus Address</h4>
            <p>
              17km Stone, NH-19, Mathura-Delhi Road <br />
              P.O. Chaumuhan, Mathura-281406 (U.P.), India
            </p>
          </div>
          <div className="gla-card">
            <h4>Admission Helpline</h4>
            <p>+91-90270 68068</p>
            <p>admission@gla.ac.in</p>
          </div>
        </div>
      </section>

      {/* ===== CALL TO ACTION SECTION ===== */}
      <section className="gla-section gla-cta">
        <div className="gla-cta-content">
          <h2 className="gla-section-title">Ready to start your journey?</h2>
          <p className="gla-cta-subtitle">
            Join thousands of students pursuing their dreams at GLA University, Mathura
          </p>
          <button className="gla-cta-btn" onClick={handleExplorePrograms}>
            <FaGraduationCap /> Explore All Programs
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
}