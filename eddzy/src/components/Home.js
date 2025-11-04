import React, { useEffect, useState } from "react";
import Footer from './Footer';
import Program from './Programs';
import './Home.css'; // Import the CSS for animations

// Centralized program constants used by Home.js and Program.js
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

// StatsCounter component to animate numbers
const StatsCounter = ({ target }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 2000; // Animation duration in ms
    const increment = target / (duration / 16); // Approx 60fps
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
  const images = [
    "/image1.png",
    "/image2.png",
    "/image3.jpg",
    "/image4.png",
  ];

  const partnerLogos = [
    "/photo1.jpeg",
    "/photo2.png",
    "/photo3.png",
    "/photo4.jpg",
    "/photo5.png",
    "/photo6.png",
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile on component mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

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

  return (
    <div className="page-scroll" style={styles.pageScroll}>
      <div className="banner-container" style={styles.bannerContainer}>
        <img
          src={images[currentIndex]}
          alt={`Slide ${currentIndex + 1}`}
          className={`banner-image ${fade ? "fade-in" : "fade-out"}`}
          style={styles.bannerImage}
        />
      </div>

      <section className="stats-wrapper" style={styles.statsWrapper}>
        <div className="stats-container" style={styles.statsContainer}>
          <div className="stat-item" style={styles.statItem}>
            <div className="stat-value" style={styles.statValue}>
              <StatsCounter target={1926} />
            </div>
            <div className="stat-label" style={styles.statLabel}>PLACEMENTS</div>
          </div>
          <div className="stat-item stat-with-divider" style={{ ...styles.statItem, ...styles.statWithDivider }}>
            <div className="stat-value" style={styles.statValue}>
              <StatsCounter target={300} />
            </div>
            <div className="stat-label" style={styles.statLabel}>SPECIALIZATIONS</div>
          </div>
          <div className="stat-item stat-with-divider" style={{ ...styles.statItem, ...styles.statWithDivider }}>
            <div className="stat-value" style={styles.statValue}>
              <StatsCounter target={3092} />
            </div>
            <div className="stat-label" style={styles.statLabel}>ENROLLED LEARNERS</div>
          </div>
          <div className="stat-item stat-with-divider" style={{ ...styles.statItem, ...styles.statWithDivider }}>
            <div className="stat-value" style={styles.statValue}>
              <StatsCounter target={20} />
            </div>
            <div className="stat-label" style={styles.statLabel}>HIRING PARTNERS</div>
          </div>
        </div>
        <h4 className="partners-heading" style={styles.partnersHeading}>
          We&apos;ve Partnered With Leading Indian Institutions And Corporations
        </h4>
        
        {/* Auto Sliding Partner Logos */}
        <div className="partners-slider" style={styles.partnersSlider}>
          <div className="partners-track">
            {partnerLogos.concat(partnerLogos).map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`Partner ${i + 1}`}
                className="partner-logo"
                style={styles.partnerLogo}
              />
            ))}
          </div>
        </div>
        
        <h4 className="partners-heading" style={styles.partnersHeading}>
          We&apos;ve Partnered With Leading International Institutions And Corporations
        </h4>
      </section>

      {/* Program section with no gap above */}
      <div style={{ marginTop: 0, paddingTop: 0 }}>
        <Program showFooter={false} />
      </div>

      <section className="companies-section" style={styles.companiesSection}>
        <h2 className="companies-title" style={styles.companiesTitle}>Our Clients</h2>
        <div className="companies-logos" style={styles.companiesLogos}>
          <img src="/index/Google.png" alt="Google" className="company-logo" style={styles.companyLogo} />
          <img src="/index/infocepts.png" alt="Infocepts" className="company-logo" style={styles.companyLogo} />
          <img src="/index/wipro.png" alt="Wipro" className="company-logo" style={styles.companyLogo} />
          <img src="/index/Genpact.png" alt="Genpact" className="company-logo" style={styles.companyLogo} />
          <img src="/index/TechMahindra.png" alt="TechMahindra" className="company-logo" style={styles.companyLogo} />
          <img src="/index/Teleperformance.png" alt="Teleperformance" className="company-logo" style={styles.companyLogo} />
          <img src="/index/Sykes.png" alt="Sykes" className="company-logo" style={styles.companyLogo} />
        </div>
      </section>

      <Footer />
    </div>
  );
}

const styles = {
  pageScroll: {
    position: "relative",
    height: "calc(100vh - var(--header-height, 70px))",
    marginTop: "var(--header-height, 70px)",
    overflowY: "auto",
    overflowX: "hidden",
    WebkitOverflowScrolling: "touch",
    background: "#fff",
  },
  bannerContainer: {
    width: "100%",
    maxHeight: "400px",
    overflow: "hidden",
    position: "relative",
  },
  bannerImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },
  statsWrapper: {
    background: "#fff",
    padding: "24px 0 8px",
  },
  statsContainer: {
    maxWidth: "1200px",
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    alignItems: "center",
    textAlign: "center",
    gap: "0",
  },
  statItem: {
    padding: "16px 0",
  },
  statWithDivider: {
    position: "relative",
    borderLeft: "2px dashed rgba(0, 168, 132, 0.3)",
  },
  statValue: {
    color: "#1fb79a",
    fontSize: "32px",
    fontWeight: 700,
    letterSpacing: "0.5px",
  },
  statLabel: {
    marginTop: "8px",
    color: "#333",
    letterSpacing: "3px",
    fontSize: "14px",
  },
  partnersHeading: {
    maxWidth: "1200px",
    margin: "12px auto 12px",
    textAlign: "center",
    fontSize: "20px",
    fontWeight: 700,
  },
  partnersSlider: {
    maxWidth: "1200px",
    margin: "0 auto",
    overflow: "hidden",
    position: "relative",
  },
  partnerLogo: {
    maxWidth: "160px",
    height: "auto",
    filter: "none",
    opacity: 1,
  },
  companiesSection: {
    padding: "40px 0",
    background: "#f8f9fa",
  },
  companiesTitle: {
    textAlign: "center",
    fontSize: "28px",
    fontWeight: 700,
    marginBottom: "30px",
    color: "#333",
  },
  companiesLogos: {
    maxWidth: "1200px",
    margin: "0 auto",
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: "30px",
  },
  companyLogo: {
    height: "60px",
    width: "auto",
    objectFit: "contain",
    filter: "none", // Removed grayscale filter
    opacity: 1,     // Changed opacity from 0.7 to 1
    transition: "all 0.3s ease",
  },
};