// Amity_Info.jsx - ULTRA PREMIUM 2025 REDESIGN (Header & Footer 100% Original)
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaAward, FaUsers, FaGraduationCap,
  FaCheckCircle, FaLaptopCode, FaRocket, FaGlobe, FaUserGraduate, FaTrophy, FaBuilding
} from 'react-icons/fa';
import Footer from '../components/Footer';
import './Amity_Info.css';  // This now matches the CSS filename

export default function Amity_Info() {
  const [activeTab, setActiveTab] = useState('overview');
  const location = useLocation();

  useEffect(() => {
    const tab = new URLSearchParams(location.search).get('tab') || 'overview';
    setActiveTab(tab);
  }, [location.search]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FaBuilding },
    { id: 'why', label: 'Why Amity', icon: FaTrophy },
    { id: 'programs', label: 'Programs', icon: FaLaptopCode },
    { id: 'online-mba', label: 'Online MBA', icon: FaRocket },
    { id: 'campus', label: 'Campus Life', icon: FaGlobe },
    { id: 'placement', label: 'Placements', icon: FaTrophy },
  ];

  return (
    <div className="amity-premium-wrapper">

      {/* ==================== ORIGINAL HEADER - 100% UNTOUCHED ==================== */}
      <header className="amity-hero">
        <div className="amity-hero-overlay"></div>
        <div className="amity-hero-content">
          <img
            src="https://upload.wikimedia.org/wikipedia/en/f/ff/Amity_University_logo.png"
            alt="Amity University Logo"
            className="amity-logo"
          />
          <h1>Amity University</h1>
        </div>
      </header>

      {/* ==================== NEW PREMIUM TABS ==================== */}
      <nav className="premium-tabs">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={activeTab === tab.id ? 'premium-tab active' : 'premium-tab'}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon className="tab-icon" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ==================== ALL NEW CONTENT SECTIONS ==================== */}
      <main className="premium-content">

        {activeTab === 'overview' && (
          <section className="section-glass">
            <div className="floating-card">
              <h2>India's Most Future-Ready University</h2>
              <p className="lead-text">500-Acre Hi-Tech Campus • 400+ Programs • 96% Placement Record • 1000+ Patents Filed</p>
              <div className="stats-grid">
                <div className="stat"><span>15</span>Global Campuses</div>
                <div className="stat"><span>300K+</span>Strong Alumni</div>
                <div className="stat"><span>2280+</span>Recruiters</div>
                <div className="stat"><span>#1</span>Online MBA India</div>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'why' && (
          <section className="section-gradient">
            <h2>Why Amity Stands Apart</h2>
            <div className="why-grid">
              {[
                "NAAC A+ & UGC Recognized",
                "QS Asia University Rankings",
                "Only Indian Online Uni Ranked by QS & THE",
                "Faculty from IITs, IIMs & Ivy League",
                "Live Industry Projects & Virtual Internships",
                "Prof. AMI – 24×7 AI Tutor",
                "WES Approved Global Degree"
              ].map((item, i) => (
                <div key={i} className="why-card">
                  <FaCheckCircle className="check-icon" />
                  <p>{item}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'programs' && (
          <section className="section-glass">
            <h2>Programs</h2>
            <div className="programs-detailed-grid">
              {[
                { name: "Bachelor of Business Administration", duration: "3 years", schedule: "weekdays", mode: "offline", price: "₹ 190000.00/per_year" },
                { name: "Bachelor of Computer Applications", duration: "3 years", schedule: "weekdays", mode: "offline", price: "₹ 170000.00/per_year" },
                { name: "Bachelor of Commerce", duration: "3 years", schedule: "weekdays", mode: "offline", price: "₹ 150000.00/per_year" },
                { name: "Bachelor of Arts", duration: "3 years", schedule: "weekdays", mode: "offline", price: "₹ 130000.00/per_year" },
                { name: "Bachelor of Science", duration: "3 years", schedule: "weekdays", mode: "offline", price: "₹ 160000.00/per_year" },
                { name: "Master of Business Administration", duration: "2 years", schedule: "both", mode: "hybrid", price: "₹ 420000.00/per_year" },
                { name: "Master of Computer Applications", duration: "2 years", schedule: "both", mode: "hybrid", price: "₹ 360000.00/per_year" },
                { name: "Master of Commerce", duration: "2 years", schedule: "both", mode: "hybrid", price: "₹ 300000.00/per_year" },
                { name: "Master of Arts", duration: "2 years", schedule: "both", mode: "hybrid", price: "₹ 240000.00/per_year" },
                { name: "Master of Science", duration: "2 years", schedule: "both", mode: "hybrid", price: "₹ 340000.00/per_year" }
              ].map((program, index) => (
                <div key={index} className="program-detailed-card">
                  <div className="program-name">{program.name}</div>
                  <div className="program-details">
                    <div className="detail-item">
                      <span className="detail-icon">📄</span>
                      <span>{program.duration}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-icon">👤</span>
                      <span>{program.schedule}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-icon">💻</span>
                      <span>{program.mode}</span>
                    </div>
                    <div className="detail-item price">
                      <span>{program.price}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'online-mba' && (
          <section className="section-dark">
            <div className="mba-hero">
              <h2>India's #1 Ranked Online MBA</h2>
              <p className="mba-subtitle">QS Ranked • UGC Approved • WES Accepted • AI-Powered Platform</p>
              <div className="mba-features">
                <div>Prof. AMI – Your Personal AI Tutor</div>
                <div>Gamified Learning & Simulations</div>
                <div>Live Industry Masterclasses</div>
                <div>Virtual Internships & Projects</div>
                <div>18 Cutting-Edge Specializations</div>
                <div>Global Recognition</div>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'campus' && (
          <section className="section-gradient">
            <h2>Life Beyond Classroom</h2>
            <div className="campus-grid">
              {[
                "Olympic-Size Swimming Pool",
                "Apple & Microsoft Innovation Labs",
                "500+ Research Labs",
                "International Sports Complex",
                "Fully AC Hostels with Attached Washrooms",
                "24×7 Medical Center & Ambulance"
              ].map((item, i) => (
                <div key={i} className="campus-item">
                  <FaCheckCircle />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'placement' && (
          <section className="section-dark">
            <h2>Highest ₹61.75 LPA • Average ₹6–8 LPA</h2>
            <div className="placement-marquee">
              {["Google", "Microsoft", "Amazon", "Deloitte", "Accenture", "TCS", "EY", "KPMG", "Infosys", "Cognizant", "Wipro", "HCL"].map((c, i) => (
                <span key={i}>{c}</span>
              ))}
            </div>
            <p style={{marginTop: '40px', fontSize: '1.4rem', opacity: 0.9}}>
              2280+ Companies Visited in 2024–25
            </p>
          </section>
        )}

      </main>

      {/* Admission Process Section */}
      <section className="section-glass">
        <h2>Admission Process & Requirements</h2>
        <div className="admission-process">
          <div className="admission-steps">
            {[
              {
                step: "1",
                title: "Check Eligibility",
                description: "Review program-wise eligibility criteria and requirements",
                details: ["Minimum 60% marks in qualifying exam", "Age criteria as per program requirements", "Program-specific prerequisites"]
              },
              {
                step: "2", 
                title: "Online Application",
                description: "Fill out the online application form with accurate details",
                details: ["Register on Amity admission portal", "Upload required documents", "Pay application fee online"]
              },
              {
                step: "3",
                title: "Entrance Exam",
                description: "Appear for Amity written test or relevant entrance exam",
                details: ["Amity JEE for engineering programs", "CAT/MAT for management programs", "University-specific tests for other courses"]
              },
              {
                step: "4",
                title: "Interview & Group Discussion",
                description: "Participate in PI/GD rounds for final selection",
                details: ["Personal interview with faculty", "Group discussion for management programs", "Portfolio presentation for design courses"]
              },
              {
                step: "5",
                title: "Fee Payment & Confirmation",
                description: "Pay acceptance fee and confirm your admission",
                details: ["Pay initial fee to confirm seat", "Submit original documents", "Complete registration process"]
              }
            ].map((item, index) => (
              <div key={index} className="admission-step-card">
                <div className="step-number">{item.step}</div>
                <div className="step-content">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <ul>
                    {item.details.map((detail, i) => (
                      <li key={i}>{detail}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== ORIGINAL FOOTER CTA - 100% UNTOUCHED ==================== */}
      <section className="amity-final-cta">
        <h2>Join India's Most Trusted University</h2>
        <p>Be part of 180,000+ success stories</p>
        <div className="amity-contact-info">
          <p><FaPhoneAlt /> +91-120-444-5444 / 4713600</p>
          <p><FaEnvelope /> admissions@amity.edu</p>
          <p><FaMapMarkerAlt /> Sector-125, Noida – 201313 (Delhi-NCR)</p>
        </div>
        <a
          href="/programs?university_name=Amity University"
          className="amity-official-btn"
        >
          Explore Programs
        </a>
      </section>

      <Footer />
      
    </div>
  );
}