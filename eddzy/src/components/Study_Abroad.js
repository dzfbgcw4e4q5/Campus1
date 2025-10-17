import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaClock, FaUser, FaWallet, FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import "./Study_Abroad.css";
import Footer from "./Footer";
import { BASE_URL } from "../config";

const API_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}/api`;

export default function StudyAbroad() {
  const navigate = useNavigate();
  const [showScroll, setShowScroll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [programs, setPrograms] = useState([]);

  useEffect(() => {
    const handleScroll = () => setShowScroll(window.scrollY > 100);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const loadPrograms = async () => {
      try {
        setLoading(true);
        setError("");
        
        const response = await fetch(`${API_BASE}/study-abroad`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            // Include Authorization header if user authentication is required
            // "Authorization": `Bearer ${localStorage.getItem('token') || ''}`
          }
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch programs: ${response.statusText}`);
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
          throw new Error("Invalid data format received from server");
        }

        setPrograms(data);
      } catch (e) {
        console.error("Error fetching study abroad programs:", e);
        setError(e.message || "Failed to load study abroad programs");
        setPrograms([]);
      } finally {
        setLoading(false);
      }
    };

    loadPrograms();
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const rupee = (currency) => (currency === "INR" ? "₹" : currency);
  const priceText = (p) => `${rupee(p.currency)} ${Number(p.price_amount || 0).toFixed(2)}/${p.price_period}`;

  return (
    <div className="study-abroad-container">
      <div className="content-wrapper">
        <div className="subheading" style={{ marginTop: "80px" }}>All Abroad Courses</div>
        <div className="courses-container">
        {loading && <div className="text-center py-5">Loading...</div>}
        {!loading && error && <div className="text-center text-danger py-5">{error}</div>}
        {!loading && !error && programs.length === 0 && (
          <div className="text-center text-muted py-5">No study abroad programs available</div>
        )}

        {!loading && !error && programs.length > 0 && (
          <div className="abroad-grid">
            {programs.map((p) => (
              <div key={p.id} className="course-card shadow-sm">
                {/* Top cover image */}
                <div className="course-cover">
                  {(p.course_image_url || p.course_image) ? (
                    <img src={p.course_image_url || p.course_image} alt={p.course_name} />
                  ) : (
                    <div className="cover-placeholder" />
                  )}
                </div>

                {/* University logo overlay */}
                <div className="logo-overlay">
                  {(p.university_logo_url || p.university_logo) ? (
                    <img src={p.university_logo_url || p.university_logo} alt={p.university_name} />
                  ) : (
                    <div className="logo-placeholder">Logo</div>
                  )}
                </div>

                <div className="card-body">
                  <div className="university text-primary fw-bold text-uppercase small text-center mb-1">
                    {p.university_name}
                  </div>

                  <h5 className="course-title text-center mb-1">{p.course_name}</h5>
                  <div className="course-sub text-center text-muted">{p.course}</div>

                  <div className="course-meta mt-3">
                    <div className="meta-row">
                      <FaClock className="me-2 text-primary" /> {p.duration_value} {p.duration_unit}
                      <span className="mx-3" />
                      <FaUser className="me-2 text-primary" /> {p.schedule_type}
                    </div>
                    <div className="meta-row">
                      <FaWallet className="me-2 text-primary" /> {p.mode_of_program} {" "}
                      {priceText(p)}
                    </div>
                  </div>

                  {/* Actions with icons below each button */}
                  <div className="d-flex justify-content-between mt-4 actions-row">
                    {/* Left column: Apply + centered Phone icon */}
                    <div className="d-flex flex-column align-items-center">
                      <button 
                        className="btn btn-dark btn-sm" 
                        onClick={() => navigate("/enroll", { state: { id: p.id, program_id: p.program_id } })}
                      >
                        Apply
                      </button>
                      <a
                        className="mt-2"
                        href={`tel:${p.contact_no || ''}`}
                        title="Call"
                        onClick={(e) => { if (!p.contact_no) e.preventDefault(); }}
                        style={{
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          width: 32, 
                          height: 32, 
                          borderRadius: '50%', 
                          background: '#f2f2f2'
                        }}
                      >
                        <FaPhoneAlt style={{ color: '#000000' }} />
                      </a>
                    </div>

                    {/* Right column: Details + centered WhatsApp icon */}
                    <div className="d-flex flex-column align-items-center">
                      <button 
                        className="btn btn-success btn-sm" 
                        onClick={() => navigate("/program-details", { state: { program: p } })}
                      >
                        Details
                      </button>
                      <a
                        className="mt-2"
                        href={`https://wa.me/${p.whatsapp_no || ''}`}
                        target="_blank"
                        rel="noreferrer"
                        title="WhatsApp"
                        onClick={(e) => { if (!p.whatsapp_no) e.preventDefault(); }}
                        style={{
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          width: 32, 
                          height: 32, 
                          borderRadius: '50%', 
                          background: '#f2f2f2'
                        }}
                      >
                        <FaWhatsapp style={{ color: '#25D366' }} />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showScroll && (
          <button id="scrollTopBtn" title="Go to top" onClick={scrollToTop}>
            &#8679;
          </button>
        )}
      </div>
      <Footer />
    </div>
  );
}
