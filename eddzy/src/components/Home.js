import React, { useEffect, useState } from "react";
import Footer from "./Footer";
import Program from "./Programs";
import "./Home.css";
import { useNavigate,useLocation } from "react-router-dom";


export const PROGRAMS = [
  "Top Programs",
  "Training Programs",
  "BBA",
  "MBA",
  "MCA",
  "M.Com",
  "MA",
  "BCA",
  "PGDM",
  "PGCM",
  "PGDBA",
  "Certification Course",
  "B.COM",
  "M.Sc",
  "BA",
];

// Animated Counter
const StatsCounter = ({ target }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const duration = 2000;
    const increment = target / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.ceil(current));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target]);
  return <span>{count}</span>;
};

export default function Home() {
    const navigate = useNavigate();
    const [showRegisterModal, setShowRegisterModal] = useState(false);
    const location = useLocation();

    const handlePartnerClick = (slug) => {
    navigate(`/university-info/${slug}`);
    };

  const images = ["/image1.png", "/image2.png", "/image3.jpg",];

const partnerLogos = [
  { src: "/UPES.jpg", slug: "upes" },
  { src: "/Symbiosis_University.png", slug: "symbiosis-university" },
  { src: "/Chandigarh_University.jpg", slug: "chandigarh-university" },
  { src: "/photo4.jpg", slug: "mit-world-peace-university" },
  { src: "/photo5.png", slug: "dpu-university" },
  { src: "/photo6.png", slug: "manipal-university" },
  { src: "/Lovely_Professional_University.jpg", slug: "lovely-professional-university" },
  { src: "/Jain_University.jpg", slug: "jain-university" },
  { src: "/GLA.png", slug: "gla-university" },
  { src: "/Amity_University.jpg", slug: "amity-university" },
];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);

  // Banner Image Sliding
  useEffect(() => {
    const intervalMs = 3000;
    const fadeMs = 500;
    const timer = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
        setFade(true);
      }, fadeMs);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [images.length]);

  useEffect(() => {
  // Don't show modal if user is logged in or on auth pages
  const isAuthenticated = !!localStorage.getItem('token');
  const isAuthPage = location.pathname === '/student-login' || location.pathname === '/student-register';
  
  if (!isAuthenticated && !isAuthPage) {
    // Show modal immediately on first visit
    setShowRegisterModal(true);
    
    // Set up interval to show modal every 5 minutes
    const interval = setInterval(() => {
      setShowRegisterModal(true);
    }, 300000); // 5 minutes in milliseconds
    
    return () => clearInterval(interval);
  }
}, [location.pathname]);

  return (
    <div className="page-scroll">
      {/* Banner Section */}
      <div className="banner-container">
        <img
          src={images[currentIndex]}
          alt={`Slide ${currentIndex + 1}`}
          className={`banner-image ${fade ? "fade-in" : "fade-out"}`}
        />
      </div>

      {/* Stats Section */}
      <section className="stats-wrapper">
        <div className="stats-container">
          <div className="stat-item">
            <div className="stat-value">
              <StatsCounter target={1926} />
            </div>
            <div className="stat-label">PLACEMENTS</div>
          </div>
          <div className="stat-item stat-with-divider">
            <div className="stat-value">
              <StatsCounter target={300} />
            </div>
            <div className="stat-label">SPECIALIZATIONS</div>
          </div>
          <div className="stat-item stat-with-divider">
            <div className="stat-value">
              <StatsCounter target={3092} />
            </div>
            <div className="stat-label">ENROLLED LEARNERS</div>
          </div>
          <div className="stat-item stat-with-divider">
            <div className="stat-value">
              <StatsCounter target={20} />
            </div>
            <div className="stat-label">HIRING PARTNERS</div>
          </div>
        </div>

        <h4 className="partners-heading">
          We&apos;ve Partnered With Leading Indian Institutions And Corporations
        </h4>

        {/* ✅ Auto Sliding Partner Logos */}
        <div className="partners-slider">
          <div className="partners-track">
            {partnerLogos.concat(partnerLogos).map((partner, i) => (
              <img
                key={i}
                src={partner.src} // <-- CHANGE FROM src TO partner.src
                alt={`Partner ${i + 1}`}
                className="partner-logo clickable" // <-- ADD "clickable" CLASS
                onClick={() => handlePartnerClick(partner.slug)} // <-- ADD onClick HANDLER
                title="Click to view details" // <-- OPTIONAL: Add a tooltip
              />
            ))}
          </div>
        </div>

        <h4 className="partners-heading">
          We&apos;ve Partnered With Leading International Institutions And Corporations
        </h4>
      </section>

      <Program />

      {/* Clients Section */}
      <section className="companies-section">
        <h2 className="companies-title">Our Clients</h2>
        <div className="companies-logos">
          <img src="/index/Google.png" alt="Google" className="company-logo" />
          <img src="/index/infocepts.png" alt="Infocepts" className="company-logo" />
          <img src="/index/wipro.png" alt="Wipro" className="company-logo" />
          <img src="/index/Genpact.png" alt="Genpact" className="company-logo" />
          <img src="/index/TechMahindra.png" alt="TechMahindra" className="company-logo" />
          <img src="/index/Teleperformance.png" alt="Teleperformance" className="company-logo" />
          <img src="/index/Sykes.png" alt="Sykes" className="company-logo" />
        </div>
      </section>

      {/* Registration Modal */}
      {showRegisterModal && (
        <div className="registration-modal-overlay">
          <div className="registration-modal">
            <div className="registration-modal-header">
              <h5>Register Now</h5>
              <button 
                type="button" 
                className="close-button" 
                onClick={() => setShowRegisterModal(false)}
              >
                &times;
              </button>
            </div>
            <div className="registration-modal-body">
              <p>Create an account to access all features and get the best experience.</p>
            </div>
            <div className="registration-modal-footer">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => setShowRegisterModal(false)}
              >
                Close
              </button>
              <button 
                type="button" 
                className="btn btn-primary" 
                onClick={() => {
                  setShowRegisterModal(false);
                  navigate('/student-register');
                }}
              >
                Register Now
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}