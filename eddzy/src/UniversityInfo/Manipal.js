import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import './Manipal.css';
import Footer from '../components/Footer';
import { BASE_URL } from '../config';

const API_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}/api`;
const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || `${BASE_URL}`;
const getImageUrl = (u) => (!u ? "" : u.startsWith("http") ? u : `${API_ORIGIN}${u}`);

const Manipal = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const manipal = items && items.find(i => i.title && i.title.toLowerCase().includes('manipal'));

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_BASE}/institutes`);
        if (!res.ok) throw new Error("Failed to load institutes");
        const data = await res.json();
        setItems(data);
      } catch (e) {
        setError(e.message || "Failed to load institutes");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="manipal-container">
      <div className="manipal-hero">
        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80"
            alt="Manipal University"
          />
        </div>
        <div className="hero-content">
          <h1>Manipal University</h1>
          <p className="hero-subtitle">Excellence in Education Since 1953</p>
        </div>
      </div>

      <div className="manipal-content">
        {loading ? (
          <div className="loading-container">Loading...</div>
        ) : error ? (
          <div className="error-container">{error}</div>
        ) : (
          <>
            <div className="content-grid">
              <div className="main-section">
                <div className="featured-image">
                  <img src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80" alt="Manipal University Campus" />
                  <div className="image-badge">NAAC A++ Grade</div>
                </div>

                <section className="about-section">
                  <h2>About Manipal University</h2>
                  <div className="about-content">
                    {manipal && manipal.description ? <div dangerouslySetInnerHTML={{ __html: manipal.description }} /> : <p>Manipal University, formerly known as Manipal Academy of Higher Education (MAHE), is a private deemed university located in Manipal, Karnataka, India. Established in 1953, it has grown into one of India's leading educational institutions, renowned for its excellence in healthcare, engineering, management, and humanities education. The university operates multiple campuses across India and has a strong international presence with collaborations worldwide.</p>}
                    <p>Manipal University is particularly famous for its Kasturba Medical College, which is one of the premier medical institutions in India. The university has consistently ranked among the top universities in India by NIRF and has been accredited with an A++ grade by NAAC. With over 30,000 students from more than 60 countries, Manipal offers a truly global learning environment.</p>
                  </div>
                </section>

                <section className="programs-section">
                  <h2>Academic Programs</h2>
                  <div className="programs-grid">
                    <div className="program-card">
                      <div className="program-icon">🏥</div>
                      <h3>Medical Sciences</h3>
                      <p>MBBS, BDS, Nursing, Pharmacy, and Allied Health Sciences programs</p>
                    </div>
                    <div className="program-card">
                      <div className="program-icon">⚙️</div>
                      <h3>Engineering</h3>
                      <p>Computer Science, Mechanical, Electrical, Civil, and Biotechnology Engineering</p>
                    </div>
                    <div className="program-card">
                      <div className="program-icon">💼</div>
                      <h3>Management</h3>
                      <p>MBA, BBA, and specialized programs in Finance, Marketing, and International Business</p>
                    </div>
                    <div className="program-card">
                      <div className="program-icon">🎨</div>
                      <h3>Design & Architecture</h3>
                      <p>Interior Design, Fashion Design, and Architecture programs</p>
                    </div>
                    <div className="program-card">
                      <div className="program-icon">📚</div>
                      <h3>Humanities & Sciences</h3>
                      <p>Psychology, Journalism, Liberal Arts, and Pure Sciences</p>
                    </div>
                    <div className="program-card">
                      <div className="program-icon">⚖️</div>
                      <h3>Law</h3>
                      <p>BA LLB, BBA LLB, and LLM programs</p>
                    </div>
                  </div>
                </section>

                <section className="achievements-section">
                  <h2>Key Achievements</h2>
                  <div className="achievements-timeline">
                    <div className="timeline-item">
                      <div className="timeline-year">1953</div>
                      <div className="timeline-content">
                        <h4>Foundation</h4>
                        <p>Established as Kasturba Medical College</p>
                      </div>
                    </div>
                    <div className="timeline-item">
                      <div className="timeline-year">1993</div>
                      <div className="timeline-content">
                        <h4>Deemed University Status</h4>
                        <p>Granted deemed university status by UGC</p>
                      </div>
                    </div>
                    <div className="timeline-item">
                      <div className="timeline-year">2014</div>
                      <div className="timeline-content">
                        <h4>NAAC A++ Grade</h4>
                        <p>Achieved highest NAAC accreditation grade</p>
                      </div>
                    </div>
                    <div className="timeline-item">
                      <div className="timeline-year">2023</div>
                      <div className="timeline-content">
                        <h4>Global Recognition</h4>
                        <p>Ranked among top 100 universities in Asia</p>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="stats-section">
                  <h2>By The Numbers</h2>
                  <div className="stats-container">
                    <div className="stat-item">
                      <div className="stat-number">70+</div>
                      <div className="stat-label">Years of Excellence</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-number">30K+</div>
                      <div className="stat-label">Students</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-number">3K+</div>
                      <div className="stat-label">Faculty Members</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-number">300+</div>
                      <div className="stat-label">Programs Offered</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-number">60+</div>
                      <div className="stat-label">Countries Represented</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-number">95%</div>
                      <div className="stat-label">Placement Rate</div>
                    </div>
                  </div>
                </section>


                <section className="testimonials-section">
                  <h2>Student Voices</h2>
                  <div className="testimonials-container">
                    <div className="testimonial-card">
                      <div className="testimonial-quote">"Manipal University provided me with exceptional clinical exposure and research opportunities. The faculty's guidance was invaluable in shaping my medical career."</div>
                      <div className="testimonial-author">- Dr. Priya Sharma, MBBS Graduate</div>
                    </div>
                    <div className="testimonial-card">
                      <div className="testimonial-quote">"The multicultural environment and international collaborations at Manipal opened my eyes to global perspectives in engineering."</div>
                      <div className="testimonial-author">- Ahmed Hassan, Engineering Student</div>
                    </div>
                    <div className="testimonial-card">
                      <div className="testimonial-quote">"Manipal's emphasis on holistic development helped me excel both academically and personally. The campus life is truly enriching."</div>
                      <div className="testimonial-author">- Sarah Johnson, MBA Graduate</div>
                    </div>
                  </div>
                </section>

                <section className="global-section">
                  <h2>Global Presence</h2>
                  <div className="global-network">
                    <div className="network-item">
                      <div className="network-icon">🌍</div>
                      <h4>International Campuses</h4>
                      <p>Campuses in Dubai, Malaysia, and academic partnerships worldwide</p>
                    </div>
                    <div className="network-item">
                      <div className="network-icon">🤝</div>
                      <h4>Industry Collaborations</h4>
                      <p>Partnerships with leading companies and research institutions globally</p>
                    </div>
                    <div className="network-item">
                      <div className="network-icon">🎓</div>
                      <h4>Exchange Programs</h4>
                      <p>Student and faculty exchange programs with universities across continents</p>
                    </div>
                  </div>
                </section>
              </div>

            </div>
          </>
        )}
      </div>

      <button
        className="floating-apply"
        onClick={() => navigate('/enroll', { state: { institute: manipal } })}
        title="Apply Now"
      >
        📝
      </button>

      <Footer />
    </div>
  );
};

export default Manipal;