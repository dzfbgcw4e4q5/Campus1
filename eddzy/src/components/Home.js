import React, { useEffect, useState } from "react";
import Footer from "./Footer";
import Program from "./Programs";
import "./Home.css"; // Import your CSS file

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
  const images = ["/image1.png", "/image2.png", "/image3.jpg", "/image4.png"];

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
            {partnerLogos.concat(partnerLogos).map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`Partner ${i + 1}`}
                className="partner-logo"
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

      <Footer />
    </div>
  );
}