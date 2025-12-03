import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MIT.css";
import Footer from "../components/Footer";
import { BASE_URL } from "../config";

const API_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}/api`;
const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || `${BASE_URL}`;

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

  const formatPrice = (amount, currency, period) => {
    if (!amount) return 'Price on request';
    const formatted = Number(amount).toLocaleString();
    const currencySymbol = currency === "INR" ? '₹' : currency || '₹';
    const periodText = period ? `/${period.replace('per_', '').replace('_', ' ')}` : '';
    return `${currencySymbol} ${formatted}${periodText}`;
  };

  const handleProgramClick = (program) => {
    navigate('/program-details', { state: { program } });
  };

  const handleApplyClick = (program, e) => {
    e.stopPropagation(); // Prevent card click
    const isLoggedIn = !!localStorage.getItem('token');
    if (isLoggedIn) {
      navigate("/enroll", { state: { program } });
    } else {
      navigate("/student-login");
    }
  };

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

                {/* Programs Section with Screenshot UI */}
                <section className="programs-section">
                  <h2>Academic Programs</h2>
                  
                  {programs.length > 0 ? (
                    <div className="screenshot-programs-grid">
                      {programs.map((program, index) => (
                        <div 
                          key={program.id || index} 
                          className="screenshot-program-card"
                          onClick={() => handleProgramClick(program)}
                        >
                          {/* University Info Row */}
                          <div className="university-info-row">
                            <div className="university-image-placeholder">
                              <div className="no-image-text">No Image Available</div>
                            </div>
                            <div className="university-text-info">
                              <div className="university-abbreviation">MWPU</div>
                              <div className="university-fullname">MIT WORLD PEACE UNIVERSITY</div>
                            </div>
                          </div>
                          
                          {/* Program Details */}
                          <div className="program-details-section">
                            <h3 className="program-name">{program.course_name || program.course}</h3>
                            <div className="program-degree-type">{program.course || program.degree}</div>
                            
                            {/* Program Meta Info */}
                            <div className="program-meta-grid">
                              <div className="meta-item">
                                <span className="meta-label">{program.duration_value} {program.duration_unit}</span>
                              </div>
                              <div className="meta-item">
                                <span className="meta-label">{program.schedule_type || 'weekdays'}</span>
                              </div>
                              <div className="meta-item">
                                <span className="meta-label">{program.mode_of_program === 'online' ? 'Online' : 
                                  program.mode_of_program === 'hybrid' ? 'Hybrid' : 'Offline'}</span>
                              </div>
                            </div>
                            
                            {/* Price Info */}
                            <div className="price-info">
                              {formatPrice(program.price_amount, program.currency, program.price_period)}
                            </div>
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="action-buttons-row">
                            <button 
                              className="btn-apply-screenshot"
                              onClick={(e) => handleApplyClick(program, e)}
                            >
                              Apply
                            </button>
                            <button 
                              className="btn-details-screenshot"
                              onClick={() => handleProgramClick(program)}
                            >
                              Details
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="no-programs">
                      <p>No programs available at the moment. Please check back later.</p>
                    </div>
                  )}

                  {/* View All Programs Button */}
                  {programs.length > 0 && (
                    <div className="view-all-container">
                      <button 
                        className="view-all-btn"
                        onClick={() => navigate('/programs?university_name=MIT')}
                      >
                        View All MIT WPU Programs
                      </button>
                    </div>
                  )}
                </section>

                {/* Rest of the sections */}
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