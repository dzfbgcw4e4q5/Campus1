import React from "react";
import "./recruiter.css";
import Footer from "./Footer";

function ForRecruiter() {
  return (
    <div className="recruiter-container">
      {/* Section 1 - Background Image */}
      <section className="hero-section">
        <div className="hero-overlay">
          <h1>Job Internships</h1>
        </div>
      </section>

      {/* Section 2 - Theory Content */}
      <section className="theory-section">
        <p>
          We are an institute that offers Online Degree and PG courses to Students,
          Working professionals and People who wants to pursue their higher education
          from Home. These programs will help students and people sitting idle at home
          opting for higher education to get empowered and educated through our Job
          internship and Online Education Module. As per the modules designed, Edtecs
          offers job internship while pursuing online courses.
        </p>

        <p>
          The internships that we offer are suitable for students, housewives, and people
          seeking jobs from home. We offer Online Degree and PG courses to all three of
          these groups, as well as an internship program.
        </p>

        <p>
          Edtecs.com is one of the best institutes offering online degree and PG courses
          to people sitting at home. We provide job internship with placements for
          students who wish to pursue higher education, helping them to get empowered
          and educated with our online education modules.
        </p>

        <p>
          We are the one stop for students and housewives looking for work from home
          opportunities, who need to supplement their incomes and people sitting idle at
          home opting for higher education. We offer good paying jobs with reputed MNC
          companies like Wipro, Google, Facebook, Tech Mahindra, Tata, Conneqt,
          Teleperformance, HGS, Altruist, Sitel, Sutherland, 24/7. We also offer
          internship programs which help students and people sitting at home opting for
          higher education to get empowered and educated through our Paid Job internships
          with reputed MNC companies.
        </p>

        <p>
          Edtecs is an education and jobs portal which helps people seeking higher
          education and people sitting at homes opting for a better job. It facilitates
          students with internships with reputed MNC companies and provides them a chance
          to be empowered and educated. The jobs page displays all the requirements for
          different job positions in FM, IT, Telecoms, BPOs etc.
        </p>

        <p>
          Edtecs gives students and people looking for jobs from home a golden
          opportunity to get hired by reputed MNC companies. If you are interested in
          internships and want to gain skills, contact us!
        </p>
      </section>

      {/* Section 3 - COMPANIES Section */}
      <section className="companies-section">
        <h2 className="companies-title">COMPANIES</h2>
        <div className="companies-logos">
          <img src="/recruiter/recruiterGoogole.png" alt="Google" className="company-logo" />
          <img src="/recruiter/recruiterInfocepts.jpg" alt="Infocepts" className="company-logo" />
          <img src="/recruiter/recruiterWipro.jpg" alt="Wipro" className="company-logo" />
          <img src="/recruiter/recruiterGenpact.jpg" alt="Genpact" className="company-logo" />
          <img src="/recruiter/recruiterTechMahindra.jpg" alt="TechMahindra" className="company-logo" />
          <img src="/recruiter/recruiterTeleperformence.jpg" alt="Teleperformence" className="company-logo" />
          <img src="/recruiter/recruiterSykes.jpg" alt="Sykes" className="company-logo" />
        </div>
      </section>
      <Footer />
    </div>
  );
}

export default ForRecruiter;