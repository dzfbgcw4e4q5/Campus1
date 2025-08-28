
import React, { useState, useEffect } from "react";
import "./Study_Abroad.css";
import Footer from "./Footer";

export default function StudyAbroad() {
  const [showScroll, setShowScroll] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setShowScroll(true);
      } else {
        setShowScroll(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="study-abroad-container">
      {/* Site Nav reused from Home */}


      <div className="subheading" style={{ marginTop: '80px' }}>All Abroad Courses</div>

      <div className="courses-container">Courses content coming soon...</div>

      
      {/* Scroll to Top Button */}
      {showScroll && (
        <button
          id="scrollTopBtn"
          title="Go to top"
          onClick={scrollToTop}
        >
          &#8679;
        </button>
      )}

          <Footer />
    </div>
    
    
  );

}
