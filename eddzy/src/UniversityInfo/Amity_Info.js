// Amity_Info.jsx - FULLY RESTRUCTURED 2025 VERSION (CSS UNCHANGED)
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaAward, FaUsers,
  FaCheck, FaClock, FaGraduationCap
} from 'react-icons/fa';
import './Amity_Info.css';

// Reusable Components
const Badge = ({ icon: Icon, text }) => (
  <span><Icon /> {text}</span>
);

const TabButton = ({ tab, label, activeTab, onClick }) => (
  <button
    className={activeTab === tab ? 'amity-tab active' : 'amity-tab'}
    onClick={() => onClick(tab)}
  >
    {label}
  </button>
);

const HighlightCard = ({ children }) => (
  <div className="amity-card">{children}</div>
);

const ProgramCard = ({ name, duration, fee }) => (
  <div className="amity-program-card">
    <h3>{name}</h3>
    <p><FaClock /> {duration}</p>
    <p className="amity-price">{fee}</p>
  </div>
);

const FacilityItem = ({ text }) => (
  <div className="amity-facility">
    <FaCheck /> {text}
  </div>
);

export default function Amity_Info() {
  const [activeTab, setActiveTab] = useState('overview');
  const location = useLocation();

  useEffect(() => {
    const tab = new URLSearchParams(location.search).get('tab') || 'overview';
    setActiveTab(tab);
  }, [location.search]);

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'why', label: 'Why Amity' },
    { id: 'programs', label: 'Programs' },
    { id: 'campus', label: 'Campus Life' },
    { id: 'placement', label: 'Placements' },
  ];

  return (
    <div className="amity-full-page">

      {/* HERO SECTION - REAL AMITY NOIDA BUILDING */}
      <header className="amity-hero">
        <div className="amity-hero-overlay"></div>
        <div className="amity-hero-content">
          <img
            src="https://upload.wikimedia.org/wikipedia/en/f/ff/Amity_University_logo.png"
            alt="Amity University Logo"
            className="amity-logo"
          />
          <h1>Amity University <span>Noida</span></h1>
          <p className="amity-tagline">India’s #1 Not-for-Profit Private University</p>

          <div className="amity-badges">
            <Badge icon={FaAward} text="NAAC A+ Accredited" />
            <Badge icon={FaAward} text="NIRF Ranked #32 (2025)" />
            <Badge icon={FaUsers} text="180,000+ Students" />
            <Badge icon={FaGraduationCap} text="15 Global Campuses" />
          </div>

          <div className="amity-hero-buttons">
            <a href="tel:+911204445444" className="amity-btn-call">
              <FaPhoneAlt /> Call +91-120-444-5444
            </a>
            <a href="https://www.amity.edu/apply" className="amity-btn-apply" target="_blank" rel="noopener">
              Apply Now 2025
            </a>
            <a href="https://www.amity.edu" className="amity-official-btn" target="_blank" rel="noopener">
              Official Website →
            </a>
          </div>
        </div>
      </header>

      {/* STICKY TABS */}
      <nav className="amity-tabs">
        {tabs.map(tab => (
          <TabButton
            key={tab.id}
            tab={tab.id}
            label={tab.label}
            activeTab={activeTab}
            onClick={setActiveTab}
          />
        ))}
      </nav>

      {/* MAIN CONTENT AREA */}
      <main className="amity-main-content">

        {activeTab === 'overview' && (
          <section className="amity-section">
            <h2>About Amity University Noida</h2>
            <p className="amity-lead">
              Founded in 2005, Amity University Noida is India’s leading private research university 
              with a 500-acre hi-tech campus. Recognized by UGC, accredited A+ by NAAC, and ranked 
              among Asia’s top universities.
            </p>
            <div className="amity-highlights">
              <HighlightCard>15 Global Campuses</HighlightCard>
              <HighlightCard>400+ Programs</HighlightCard>
              <HighlightCard>96% Placement Rate</HighlightCard>
              <HighlightCard>1000+ Patents Filed</HighlightCard>
            </div>
          </section>
        )}

        {activeTab === 'why' && (
          <section className="amity-section">
            <h2>Why Choose Amity?</h2>
            <div className="amity-grid">
              {[
                "Top Rankings: NAAC A+ | NIRF #32 | QS Asia Top 300",
                "Faculty from IITs, IIMs & Ivy League Universities",
                "100% Merit & Sports-Based Scholarships",
                "International Campuses in London, Dubai, New York, Singapore",
                "On-Campus Apple, Microsoft & IBM Innovation Labs",
                "95%+ Placement with FAANG & Top MNCs"
              ].map((text, i) => (
                <HighlightCard key={i}><FaCheck /> {text}</HighlightCard>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'programs' && (
          <section className="amity-section">
            <h2>Popular Programs – Admission 2025</h2>
            <div className="amity-programs-grid">
              <ProgramCard name="B.Tech (Computer Science)" fee="₹3.6L – ₹4.8L/year" duration="4 Years" />
              <ProgramCard name="MBA" fee="₹7.8L – ₹9.5L total" duration="2 Years" />
              <ProgramCard name="BBA" fee="₹3.8L/year" duration="3 Years" />
              <ProgramCard name="BA LLB (Hons)" fee="₹3.2L/year" duration="5 Years" />
              <ProgramCard name="BCA (Online/Distance)" fee="₹1.5L total" duration="3 Years" />
              <ProgramCard name="B.Sc Biotechnology" fee="₹1.8L/year" duration="3 Years" />
            </div>
          </section>
        )}

        {activeTab === 'campus' && (
          <section className="amity-section">
            <h2>World-Class Campus Life at Noida</h2>
            <div className="amity-grid">
              {[
                "500-Acre Wi-Fi Enabled Green Campus",
                "Olympic-Size Swimming Pool & International Sports Complex",
                "Air-Conditioned Hostels with Attached Washrooms",
                "400+ State-of-the-Art Research Labs",
                "24×7 Medical Center with On-Campus Ambulance",
                "Multi-Cuisine Food Courts & Cafes"
              ].map((facility, i) => (
                <FacilityItem key={i} text={facility} />
              ))}
            </div>
          </section>
        )}

        {activeTab === 'placement' && (
          <section className="amity-section">
            <h2>Industry-Leading Placements</h2>
            <div className="amity-placement-box">
              <div><strong>₹61.75 LPA</strong> Highest Package</div>
              <div><strong>₹6–8 LPA</strong> Average Package</div>
              <div><strong>2280+</strong> Recruiters in 2024–25</div>
            </div>
            <p className="amity-recruiters" style={{ textAlign: 'center', marginTop: '30px', fontSize: '1.4rem' }}>
              Google • Microsoft • Amazon • Deloitte • EY • KPMG • Accenture • TCS • Infosys • Cognizant
            </p>
          </section>
        )}

      </main>

      {/* FINAL CALL-TO-ACTION */}
      <section className="amity-final-cta">
        <h2>Join India’s Most Trusted University</h2>
        <p>Be part of 180,000+ success stories</p>
        <div className="amity-contact-info">
          <p><FaPhoneAlt /> +91-120-444-5444 / 4713600</p>
          <p><FaEnvelope /> admissions@amity.edu</p>
          <p><FaMapMarkerAlt /> Sector-125, Noida – 201313 (Delhi-NCR)</p>
        </div>
        <a
          href="https://www.amity.edu"
          className="amity-official-btn"
          target="_blank"
          rel="noopener"
        >
          Visit Official Website
        </a>
      </section>

    </div>
  );
}