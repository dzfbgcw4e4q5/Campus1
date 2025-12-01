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
        
        // Use the same endpoint as the superadmin Study Abroad page
        const response = await fetch(`${API_BASE}/admin/study-abroad`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          }
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch programs: ${response.statusText}`);
        }

        const data = await response.json();
        console.log("API Response:", data); // Debug log to see actual response structure
        
        // Handle different possible response structures
        let programsData = [];
        if (Array.isArray(data)) {
          // Direct array response
          programsData = data;
        } else if (data && Array.isArray(data.programs)) {
          // Response with programs property
          programsData = data.programs;
        } else if (data && Array.isArray(data.data)) {
          // Response with data property
          programsData = data.data;
        } else if (data && typeof data === 'object') {
          // Try to find an array in the response object
          const arrayKeys = Object.keys(data).filter(key => Array.isArray(data[key]));
          if (arrayKeys.length > 0) {
            programsData = data[arrayKeys[0]];
            console.log(`Using ${arrayKeys[0]} as programs array`);
          }
        }
        
        if (!Array.isArray(programsData)) {
          console.error("Could not extract programs array from response:", data);
          throw new Error("Invalid data format received from server");
        }

        // Filter out university records (those without course data)
        const programRecords = programsData.filter(p => p.course && p.course.trim() !== '');
        
        setPrograms(programRecords);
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
  const priceText = (p) => `${rupee(p.currency)} ${Number(p.price_amount || 0).toLocaleString()}/${p.price_period}`;

  const goApply = (p) => navigate("/enroll", { state: { id: p.id, program_id: p.program_id } });
  const goDetails = (p) => navigate("/program-details", { state: { program: p } });

  return (
    <div className="institutes-container">
      {/* Banner (same style as Institutes) */}
      <div className="institutes-banner">
        <img
          src="https://www.thebrightminds.ae/static/images/study-abroad-banner.jpg?v=82408504"
          alt="Study Abroad Banner"
        />
        <div className="institutes-banner-overlay">
          <h1>Study Abroad Programs</h1>
        </div>
      </div>

      <div className="institutes-content">
        <h2>All Abroad Courses</h2>
        <p>
          Explore our curated study abroad programs from global partner institutions. Find course details, duration, schedule, and fees. Apply directly or contact support for guidance.
        </p>

        {loading ? (
          <div className="loading-container">Loading...</div>
        ) : error ? (
          <div className="error-container">{error}</div>
        ) : programs.length === 0 ? (
          <div className="error-container">No study abroad programs available</div>
        ) : (
          <div className="courses-grid">
            {programs.map((p, idx) => (
              <div key={p.id || idx} className="course-card">
                <img
                  src={p.course_image_url || p.course_image || ""}
                  alt={p.course_name || ""}
                  className="course-img"
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/300x200?text=Course+Image";
                  }}
                />
                <div className="course-info">
                  <div className="course-category">Study Abroad</div>
                  <h4>{p.course_name || ""}</h4>
                  <div className="course-desc">{p.university_name || ""}</div>

                  <div className="course-details">
                    <div className="course-detail-item duration">
                      <FaClock /> {p.duration_value} {p.duration_unit}
                    </div>
                    <div className="course-detail-item schedule">
                      <FaUser /> {p.schedule_type}
                    </div>
                    <div className="course-detail-item mode">
                      <FaWallet /> {p.mode_of_program} {p.price_amount ? `· ${priceText(p)}` : ""}
                    </div>
                  </div>

                  <div className="course-actions">
                    <button className="apply-btn" onClick={() => goApply(p)}>Apply</button>
                    <button className="details-btn" onClick={() => goDetails(p)}>Details</button>
                  </div>

                  <div className="course-contact" style={{ marginTop: 10, display: 'flex', gap: 12, justifyContent: 'center' }}>
                    <a href={`tel:${p.contact_no || ''}`} title="Call" onClick={(e) => { if (!p.contact_no) e.preventDefault(); }} className="contact-circle">
                      <FaPhoneAlt />
                    </a>
                    <a href={`https://wa.me/${p.whatsapp_no || ''}`} target="_blank" rel="noreferrer" title="WhatsApp" onClick={(e) => { if (!p.whatsapp_no) e.preventDefault(); }} className="contact-circle">
                      <FaWhatsapp />
                    </a>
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

      <Footer />
    </div>
  );
}