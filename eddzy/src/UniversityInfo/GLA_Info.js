// src/UniversityInfo/GLA_Info.js
import React from 'react';
import {
  FaGlobe, FaAward, FaTrophy, FaUsers, FaLaptop, FaStar,
  FaCheckCircle, FaPhone, FaEnvelope, FaMapMarkerAlt
} from 'react-icons/fa';
import Footer from '../components/Footer';
import './GLA_Info.css';

// Reusable Components
const StatCard = ({ value, label }) => (
  <div className="gla-qstat">{value}<br /><small>{label}</small></div>
);

const WhyCard = ({ icon: Icon, title, desc }) => (
  <div className="gla-why-card">
    <div className="gla-why-icon-circle">
      <Icon />
    </div>
    <h3>{title}</h3>
    <p>{desc}</p>
  </div>
);

const ProgramCard = ({ name, specs, fees }) => (
  <div className="gla-program-card">
    <h3>{name}</h3>
    <p className="gla-program-spec">{specs}</p>
    <div className="gla-fee-badge">{fees}</div>
  </div>
);

const RankingItem = ({ text }) => (
  <div className="gla-ranking-item">
    <FaCheckCircle className="gla-rank-check" />
    <span>{text}</span>
  </div>
);

const VisionMissionCard = ({ icon: Icon, title, children }) => (
  <div className="gla-vm-block">
    <Icon className="gla-vm-icon" />
    <h3>{title}</h3>
    <p>{children}</p>
  </div>
);

export default function GLA_Info() {
  return (
    <div className="gla-master-page">

      {/* HERO SECTION - Bright Full Cover (matches CSS exactly) */}
      <section className="gla-hero-section">
        <div className="gla-hero-content">
          <h1>GLA University</h1>
          <p className="gla-hero-tagline">
            Mathura | NAAC A+ | NIRF Top 150 | Excellence in Education & Innovation
          </p>
          <div className="gla-quick-stats">
            <StatCard value="86%" label="Placement" />
            <StatCard value="60 LPA" label="Highest Package" />
            <StatCard value="26,000+" label="Students" />
            <StatCard value="850+" label="Faculty" />
          </div>
        </div>
      </section>

      <div className="gla-main-container">

        {/* ABOUT SECTION */}
        <section className="gla-info-section">
          <div className="gla-section-header">
            <h2>About GLA University</h2>
            <p className="gla-section-subtitle">
              Established in 2010 | 110-Acre Green Campus | Globally Recognized
            </p>
          </div>
          <div className="gla-about-content">
            <p>
              GLA University, located in Mathura, Uttar Pradesh, is one of India's fastest-growing private universities known for 
              academic excellence, cutting-edge research, and outstanding placement records. With NAAC A+ accreditation and 
              consistent rankings in NIRF, QS Asia, and Times Higher Education, GLA has established itself as a leader in 
              technical and management education.
            </p>

            <div className="gla-vision-mission-duo">
              <VisionMissionCard icon={FaGlobe} title="Our Vision">
                To be a globally recognized institution that nurtures innovation, leadership, and societal transformation.
              </VisionMissionCard>
              <VisionMissionCard icon={FaTrophy} title="Our Mission">
                To deliver world-class education with ethical values, industry relevance, and research-driven learning.
              </VisionMissionCard>
            </div>
          </div>
        </section>

        {/* WHY CHOOSE GLA */}
        <section className="gla-info-section">
          <div className="gla-section-header">
            <h2>Why Choose GLA University?</h2>
            <p className="gla-section-subtitle">What Makes Us Different</p>
          </div>
          <div className="gla-why-grid">
            <WhyCard
              icon={FaAward}
              title="NAAC A+ Accredited"
              desc="Highest grade for quality education & infrastructure"
            />
            <WhyCard icon={FaStar} title="NIRF Ranked #150" desc="Among India's top universities" />
            <WhyCard icon={FaLaptop} title="Industry 4.0 Labs" desc="AI, IoT, Robotics, Cloud & Blockchain centers" />
            <WhyCard icon={FaUsers} title="Global Faculty" desc="850+ professors from IITs, NITs & international universities" />
            <WhyCard icon={FaTrophy} title="60 LPA Highest Package" desc="Microsoft, Amazon, Deloitte, Goldman Sachs" />
            <WhyCard icon={FaGlobe} title="International Collaborations" desc="USA, UK, Germany, Canada exchange programs" />
          </div>
        </section>

        {/* FLAGSHIP PROGRAMS */}
        <section className="gla-info-section">
          <div className="gla-section-header">
            <h2>Flagship Academic Programs</h2>
            <p className="gla-section-subtitle">Industry-Aligned | UGC Approved | Excellent Placement Record</p>
          </div>
          <div className="gla-programs-showcase">
            <ProgramCard
              name="B.Tech Computer Science"
              specs="AI & ML | Data Science | Cyber Security | Cloud Computing"
              fees="₹1.85L – ₹2.3L/year"
            />
            <ProgramCard
              name="Master of Business Administration (MBA)"
              specs="Finance | Marketing | HR | Business Analytics | Logistics"
              fees="₹2.1L – ₹2.5L/year"
            />
            <ProgramCard
              name="Bachelor of Pharmacy (B.Pharm)"
              specs="PCI Approved | 100% Placement | Modern Labs"
              fees="₹1.6L/year"
            />
            <ProgramCard
              name="B.Tech Mechanical & Automation"
              specs="Robotics | EV Technology | Smart Manufacturing"
              fees="₹1.9L/year"
            />
            <ProgramCard
              name="Bachelor of Computer Applications (BCA)"
              specs="Full Stack | Data Science | Digital Marketing"
              fees="₹1.2L/year"
            />
            <ProgramCard
              name="B.Sc (Hons.) Agriculture"
              specs="4-Year Research Program | Modern Farming Techniques"
              fees="₹1.1L/year"
            />
          </div>
        </section>

        {/* RANKINGS */}
        <section className="gla-info-section">
          <div className="gla-section-header">
            <h2>Rankings & Accreditations</h2>
            <p className="gla-section-subtitle">Recognized by Top National & International Bodies</p>
          </div>
          <div className="gla-rankings-grid">
            {[
              "NAAC A+ Grade",
              "NIRF Overall Rank #150",
              "Times Higher Education All India #44",
              "QS Asia University Rankings #781–790",
              "ARIIA Band Excellent (Govt. of India)",
              "UGC 12B Status",
              "IACBE Accredited Business School",
              "86% Placement Rate (5-Year Average)",
              "Member – Confederation of Indian Private Universities"
            ].map((item, i) => (
              <RankingItem key={i} text={item} />
            ))}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="gla-final-contact-section">
          <h2>Begin Your Journey at GLA University</h2>
          <p>Join 26,000+ students from across India and abroad</p>
          <div className="gla-contact-details">
            <div className="gla-contact-line">
              <FaPhone /> <strong>Admission Helpline:</strong> +91-90270 68068
            </div>
            <div className="gla-contact-line">
              <FaEnvelope /> <strong>Email:</strong> admission@gla.ac.in
            </div>
            <div className="gla-contact-line">
              <FaMapMarkerAlt /> <strong>Campus:</strong> 17km Stone, NH-19, Mathura-Delhi Road, Mathura, UP
            </div>
          </div>
        </section>

      </div>

      <Footer />
    </div>
  );
}