import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MIT.css";
import Footer from "../components/Footer";
import { BASE_URL } from "../config";

const API_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}/api`;
const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || `${BASE_URL}`;
const getImageUrl = (u) => (!u ? "" : u.startsWith("http") ? u : `${API_ORIGIN}${u}`);

const MIT = () => {
  const [items, setItems] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const mit = items && items.find(i => i.title && i.title.toLowerCase().includes('mit'));

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        // Load institutes
        const institutesRes = await fetch(`${API_BASE}/institutes`);
        if (!institutesRes.ok) throw new Error("Failed to load institutes");
        const institutesData = await institutesRes.json();
        setItems(institutesData);

        // Load MIT programs
        const programsRes = await fetch(`${API_BASE}/programs?university_name=MIT`);
        if (!programsRes.ok) throw new Error("Failed to load programs");
        const programsData = await programsRes.json();
        setPrograms(programsData);
      } catch (e) {
        setError(e.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <div className="mit-container">
      <div className="mit-hero">
        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80"
            alt="MIT World Peace University - Excellence in Education"
          />
        </div>
        <div className="hero-content">
          <h1>MIT World Peace University</h1>
          <p className="hero-subtitle">Innovation, Excellence & Holistic Development</p>
          <div className="hero-badges">
            <span className="badge">NAAC A Grade</span>
            <span className="badge">UGC Approved</span>
            <span className="badge">AICTE Recognized</span>
          </div>
        </div>
      </div>

      <div className="mit-content">
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading your future...</p>
          </div>
        ) : error ? (
          <div className="error-container">{error}</div>
        ) : (
          <>
            <div className="content-grid">
              <div className="main-section">

                <section className="about-section">
                  <h2>About MIT World Peace University</h2>
                  <div className="about-content">
                    {mit && mit.description ? <div dangerouslySetInnerHTML={{ __html: mit.description }} /> : <p>MIT World Peace University (MIT-WPU), established in 1983, is a premier private university located in Pune, Maharashtra. With a legacy of over four decades, MIT-WPU has emerged as a center of excellence in higher education, offering innovative programs that blend academic rigor with practical learning.</p>}
                    <p>The university is committed to nurturing future leaders through a holistic approach to education that encompasses intellectual growth, ethical values, and social responsibility. MIT-WPU offers a diverse range of undergraduate, postgraduate, and doctoral programs across disciplines including engineering, management, law, design, humanities, and sciences.</p>
                    <p>Recognized for its industry-academia collaborations and cutting-edge research initiatives, MIT-WPU provides students with unparalleled opportunities to excel in their chosen fields. The university's emphasis on innovation, entrepreneurship, and global perspectives prepares students for the challenges of the 21st century.</p>
                    <p>With state-of-the-art infrastructure, experienced faculty, and a vibrant campus life, MIT-WPU continues to set benchmarks in quality education and research excellence.</p>
                  </div>
                </section>

                <section className="programs-section">
                  <h2>Academic Programs</h2>
                  <div className="programs-grid">
                    {programs.length > 0 ? (
                      programs.map((program, index) => {
                        // Map program types to icons
                        const getProgramIcon = (course) => {
                          if (course.toLowerCase().includes('b.tech') || course.toLowerCase().includes('engineering')) return '⚙️';
                          if (course.toLowerCase().includes('mba') || course.toLowerCase().includes('bba')) return '💼';
                          if (course.toLowerCase().includes('m.tech')) return '🔧';
                          if (course.toLowerCase().includes('mca')) return '🖥️';
                          if (course.toLowerCase().includes('design') || course.toLowerCase().includes('fashion')) return '🎨';
                          if (course.toLowerCase().includes('law')) return '⚖️';
                          return '🎓';
                        };

                        return (
                          <div key={program.id || index} className="program-card">
                            <div className="program-icon">{getProgramIcon(program.course)}</div>
                            <h3>{program.course_name}</h3>
                            <p>{program.description || `${program.course} program designed for comprehensive skill development and career excellence.`}</p>
                            <div className="program-meta">
                              <span>Duration: {program.duration_value} {program.duration_unit}</span>
                              <span>Mode: {program.mode_of_program === 'online' ? 'Online' : 'Offline'}</span>
                            </div>
                            {program.price_amount && (
                              <div className="program-price">
                                <span className="price-amount">
                                  {program.currency} {program.price_amount.toLocaleString()}
                                </span>
                                <span className="price-period">per {program.price_period.replace('_', ' ')}</span>
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div className="no-programs">
                        <p>No programs available at the moment. Please check back later.</p>
                      </div>
                    )}
                  </div>
                </section>

                <section className="features-section">
                  <h2>Why Choose MIT-WPU?</h2>
                  <div className="features-container">
                    <div className="features-row">
                      <div className="feature-card">
                        <div className="feature-icon">🎯</div>
                        <h3>Industry-Aligned Curriculum</h3>
                        <p>Programs designed in collaboration with industry experts to meet current market demands and future trends.</p>
                      </div>
                      <div className="feature-card">
                        <div className="feature-icon">👨‍🏫</div>
                        <h3>Experienced Faculty</h3>
                        <p>Learn from distinguished faculty members who are experts in their fields with extensive industry experience.</p>
                      </div>
                      <div className="feature-card">
                        <div className="feature-icon">🚀</div>
                        <h3>Innovation Hub</h3>
                        <p>State-of-the-art innovation centers and incubation facilities to nurture entrepreneurial talent.</p>
                      </div>
                    </div>
                    <div className="features-row">
                      <div className="feature-card">
                        <div className="feature-icon">🌍</div>
                        <h3>Global Exposure</h3>
                        <p>International collaborations, exchange programs, and global partnerships for worldwide opportunities.</p>
                      </div>
                      <div className="feature-card">
                        <div className="feature-icon">🏆</div>
                        <h3>Excellence in Placement</h3>
                        <p>Dedicated placement cell with strong industry connections ensuring career success for graduates.</p>
                      </div>
                      <div className="feature-card">
                        <div className="feature-icon">🏢</div>
                        <h3>Modern Infrastructure</h3>
                        <p>Contemporary campus with advanced laboratories, libraries, sports facilities, and smart classrooms.</p>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="stats-section">
                  <h2>MIT-WPU by Numbers</h2>
                  <div className="stats-container">
                    <div className="stat-item">
                      <div className="stat-number">12K+</div>
                      <div className="stat-label">Students Enrolled</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-number">400+</div>
                      <div className="stat-label">Expert Faculty</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-number">90%</div>
                      <div className="stat-label">Placement Rate</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-number">80+</div>
                      <div className="stat-label">Programs Offered</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-number">40+</div>
                      <div className="stat-label">Years of Excellence</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-number">500+</div>
                      <div className="stat-label">Industry Partners</div>
                    </div>
                  </div>
                </section>

                <section className="testimonials-section">
                  <h2>Student Success Stories</h2>
                  <div className="testimonials-container">
                    <div className="testimonial-card">
                      <div className="testimonial-quote">"MIT-WPU transformed my career aspirations into reality. The perfect blend of theoretical knowledge and practical exposure, combined with excellent faculty guidance, helped me secure a position at a leading tech company. The university's focus on holistic development is truly remarkable."</div>
                      <div className="testimonial-author">- Rohan Sharma, B.Tech Computer Science Graduate, Software Engineer at Infosys</div>
                    </div>
                    <div className="testimonial-card">
                      <div className="testimonial-quote">"The MBA program at MIT-WPU exceeded my expectations. The industry-relevant curriculum, guest lectures from corporate leaders, and the strong placement support helped me transition from a technical role to a management position. The learning experience was world-class."</div>
                      <div className="testimonial-author">- Priya Desai, MBA Graduate, Product Manager at Tata Consultancy Services</div>
                    </div>
                    <div className="testimonial-card">
                      <div className="testimonial-quote">"MIT-WPU's design program provided me with the perfect platform to unleash my creativity. The state-of-the-art facilities, industry collaborations, and mentorship from renowned designers helped me build a successful career in fashion design. I'm grateful for this transformative experience."</div>
                      <div className="testimonial-author">- Aarav Patel, Fashion Design Graduate, Designer at Raymond Group</div>
                    </div>
                  </div>
                </section>

                <section className="innovation-section">
                  <h2>Innovation & Research Excellence</h2>
                  <div className="innovation-grid">
                    <div className="innovation-card">
                      <div className="innovation-icon">🚀</div>
                      <h3>Startup Incubation Center</h3>
                      <p>MIT-WPU's incubation center provides mentorship, funding, and resources to transform student ideas into successful startups. Over 50+ startups have been incubated since inception.</p>
                    </div>
                    <div className="innovation-card">
                      <div className="innovation-icon">🔬</div>
                      <h3>Advanced Research Labs</h3>
                      <p>Cutting-edge research facilities in AI, Robotics, Biotechnology, Renewable Energy, and Data Science drive innovation and breakthrough discoveries.</p>
                    </div>
                    <div className="innovation-card">
                      <div className="innovation-icon">🤝</div>
                      <h3>Industry Collaborations</h3>
                      <p>Strategic partnerships with Fortune 500 companies including Tata, Reliance, Mahindra, and international corporations for joint research and development.</p>
                    </div>
                    <div className="innovation-card">
                      <div className="innovation-icon">🌐</div>
                      <h3>Global Partnerships</h3>
                      <p>International collaborations with universities in USA, UK, Germany, and Singapore for student exchange programs and joint academic initiatives.</p>
                    </div>
                  </div>
                </section>

                <section className="explore-section">
                  <div className="explore-container">
                    <h2>Ready to Begin Your Journey at MIT-WPU?</h2>
                    <p>Explore our comprehensive range of programs designed to shape future leaders and innovators.</p>
                    <button
                      className="explore-button"
                      onClick={() => navigate('/programs?university_name=MIT')}
                    >
                      <span className="explore-icon">🚀</span>
                      Explore All Programs
                    </button>
                  </div>
                </section>
              </div>
            </div>
          </>
        )}
      </div>


      <Footer />
    </div>
  );
};

export default MIT;