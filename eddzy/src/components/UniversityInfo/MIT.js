import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MIT.css";
import Footer from "../Footer";
import { BASE_URL } from "../../config";

const API_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}/api`;
const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || `${BASE_URL}`;
const getImageUrl = (u) => (!u ? "" : u.startsWith("http") ? u : `${API_ORIGIN}${u}`);

const MIT = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const mit = items && items.find(i => i.title && i.title.toLowerCase().includes('mit'));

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
    <div className="institutes-container">
      <div className="institutes-banner">
        <img
          src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80"
          alt="MIT World Peace University"
        />
        <div className="institutes-banner-overlay">
          <h1>MIT World Peace University</h1>
        </div>
      </div>
      <div className="institutes-content">
        {loading ? (
          <div className="loading-container">Loading...</div>
        ) : error ? (
          <div className="error-container">{error}</div>
        ) : (
          <>
            <div className="institutes-main-grid">
              <div className="left-column">
                <div className="main-image-wrap">
                  <img className="main-image" src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80" alt="MIT World Peace University" />
                  <div className="discount-badge">15%</div>
                </div>

                <section className="course-desc">
                  <h2>About MIT World Peace University</h2>
                  <div className="course-desc-body">
                    {mit && mit.description ? <div dangerouslySetInnerHTML={{ __html: mit.description }} /> : <p>MIT World Peace University (MIT-WPU) is a private university located in Pune, Maharashtra, India. Founded in 1983, it is known for its focus on holistic education, research, and innovation. The university offers a wide range of undergraduate, postgraduate, and doctoral programs across various disciplines including engineering, management, law, design, and humanities.</p>}
                  </div>
                </section>

                <section className="lpu-highlights">
                  <h2>MIT-WPU Programs</h2>
                  <div className="highlights-grid">
                    <div className="highlight-card">
                      <div className="highlight-icon">⚙️</div>
                      <h3>Engineering Programs</h3>
                      <p>Comprehensive engineering courses in Computer Science, Mechanical, Civil, and Electrical Engineering</p>
                    </div>
                    <div className="highlight-card">
                      <div className="highlight-icon">💼</div>
                      <h3>Management Studies</h3>
                      <p>MBA and BBA programs with specializations in Finance, Marketing, HR, and International Business</p>
                    </div>
                    <div className="highlight-card">
                      <div className="highlight-icon">🎨</div>
                      <h3>Design & Arts</h3>
                      <p>Creative programs in Fashion Design, Interior Design, Visual Communication, and Fine Arts</p>
                    </div>
                    <div className="highlight-card">
                      <div className="highlight-icon">⚖️</div>
                      <h3>Law Programs</h3>
                      <p>BA LLB and LLM programs focusing on Corporate Law, Intellectual Property, and Human Rights</p>
                    </div>
                  </div>
                </section>

                <section className="lpu-stats">
                  <h2>By The Numbers</h2>
                  <div className="stats-grid">
                    <div className="stat-box">
                      <div className="stat-number">12K+</div>
                      <div className="stat-label">Students</div>
                    </div>
                    <div className="stat-box">
                      <div className="stat-number">400+</div>
                      <div className="stat-label">Faculty Members</div>
                    </div>
                    <div className="stat-box">
                      <div className="stat-number">90%</div>
                      <div className="stat-label">Placement Rate</div>
                    </div>
                    <div className="stat-box">
                      <div className="stat-number">80+</div>
                      <div className="stat-label">Programs</div>
                    </div>
                  </div>
                </section>

                <section className="lpu-facilities">
                  <h2>Campus Facilities</h2>
                  <ul className="facilities-list">
                    <li>✓ Modern Academic Buildings & Laboratories</li>
                    <li>✓ Advanced Computer Centers & Libraries</li>
                    <li>✓ Sports Complex & Fitness Centers</li>
                    <li>✓ Hostel Accommodation for Students</li>
                    <li>✓ Medical Center & Healthcare Services</li>
                    <li>✓ Cultural & Recreational Facilities</li>
                    <li>✓ High-Speed Internet Campus-wide</li>
                    <li>✓ Cafeterias & Food Courts</li>
                  </ul>
                </section>

                <section className="lpu-testimonials">
                  <h2>Student Testimonials</h2>
                  <div className="testimonials-grid">
                    <div className="testimonial-card">
                      <div className="testimonial-text">"MIT-WPU provided me with excellent learning opportunities and practical exposure. The faculty is supportive and the campus life is amazing!"</div>
                      <div className="testimonial-author">- Rahul Sharma, Engineering Student</div>
                    </div>
                    <div className="testimonial-card">
                      <div className="testimonial-text">"The university's focus on holistic development helped me grow both personally and professionally. Highly recommended for quality education!"</div>
                      <div className="testimonial-author">- Priya Patel, MBA Graduate</div>
                    </div>
                    <div className="testimonial-card">
                      <div className="testimonial-text">"MIT-WPU's industry connections and placement support made my career transition smooth. The learning experience here is world-class!"</div>
                      <div className="testimonial-author">- Arjun Kumar, Design Student</div>
                    </div>
                  </div>
                </section>

                <section className="mit-innovation">
                  <h2>Innovation & Research</h2>
                  <div className="innovation-grid">
                    <div className="innovation-card">
                      <div className="innovation-icon">🚀</div>
                      <h3>Startup Incubation</h3>
                      <p>MIT-WPU's incubation center supports student entrepreneurs with mentorship, funding, and resources to turn ideas into successful startups.</p>
                    </div>
                    <div className="innovation-card">
                      <div className="innovation-icon">🔬</div>
                      <h3>Research Labs</h3>
                      <p>State-of-the-art research facilities in AI, Robotics, Biotechnology, and Sustainable Energy drive cutting-edge innovation.</p>
                    </div>
                    <div className="innovation-card">
                      <div className="innovation-icon">🤝</div>
                      <h3>Industry Partnerships</h3>
                      <p>Collaborations with leading companies provide students with real-world projects, internships, and direct pathways to employment.</p>
                    </div>
                    <div className="innovation-card">
                      <div className="innovation-icon">🌐</div>
                      <h3>Global Exchange</h3>
                      <p>International partnerships enable student exchanges, joint research programs, and exposure to global perspectives in education.</p>
                    </div>
                  </div>
                </section>

                <section className="mit-gallery">
                  <h2>Campus Gallery</h2>
                  <div className="gallery-grid">
                    <div className="gallery-item">
                      <img src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=400&q=80" alt="Campus Building" />
                      <div className="gallery-overlay">Modern Architecture</div>
                    </div>
                    <div className="gallery-item">
                      <img src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=400&q=80" alt="Library" />
                      <div className="gallery-overlay">Digital Library</div>
                    </div>
                    <div className="gallery-item">
                      <img src="https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?auto=format&fit=crop&w=400&q=80" alt="Lab" />
                      <div className="gallery-overlay">Innovation Labs</div>
                    </div>
                    <div className="gallery-item">
                      <img src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=400&q=80" alt="Sports" />
                      <div className="gallery-overlay">Sports Complex</div>
                    </div>
                  </div>
                </section>
              </div>

              <aside className="right-column">
                <div className="details-card">
                  <div className="fee-row">
                    <div className="fee-label">Fees</div>
                    <div className="fee-value">₹ {mit && mit.price_amount ? Number(mit.price_amount).toLocaleString() : '180,000'} <span className="fee-period">/ Year</span></div>
                  </div>

                  <div className="info-list">
                    <div className="info-item"><span className="info-key">Duration</span><span className="info-val">3 Years</span></div>
                    <div className="info-item"><span className="info-key">Lectures</span><span className="info-val">500+</span></div>
                    <div className="info-item"><span className="info-key">Language</span><span className="info-val">ENGLISH</span></div>
                    <div className="info-item"><span className="info-key">Schedule</span><span className="info-val">Weekdays</span></div>
                    <div className="info-item"><span className="info-key">Mode</span><span className="info-val">Offline</span></div>
                  </div>

                  <button className="enroll-btn" onClick={() => navigate('/enroll', { state: { institute: mit } })}>Enroll Now</button>
                  <button className="contact-btn">Contact Us</button>
                  <button className="brochure-btn">Download Brochure</button>
                </div>

                <div className="quick-info-card">
                  <h3>Quick Info</h3>
                  <div className="quick-list">
                    <div className="quick-item">
                      <span className="label">Location:</span>
                      <span className="value">Pune, Maharashtra</span>
                    </div>
                    <div className="quick-item">
                      <span className="label">Established:</span>
                      <span className="value">1983</span>
                    </div>
                    <div className="quick-item">
                      <span className="label">Type:</span>
                      <span className="value">Private University</span>
                    </div>
                    <div className="quick-item">
                      <span className="label">Accreditation:</span>
                      <span className="value">NAAC A Grade</span>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </>
        )}
      </div>

      <button
        className="floating-enroll"
        onClick={() => navigate('/enroll', { state: { institute: mit } })}
        title="Enroll Now"
      >
        📝
      </button>

      <Footer />
    </div>
  );
};

export default MIT;