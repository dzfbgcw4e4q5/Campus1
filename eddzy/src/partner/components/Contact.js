import React, { useEffect, useState } from "react";
import "../styles/Contact.css";

const Contact = () => {
  const user = JSON.parse(localStorage.getItem("partnerUser")) || {};
  const [now, setNow] = useState(new Date());

  // Update time every second for the header
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const formattedTime = new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(now);

  return (
    <div className="contact-container">
      {/* Header Banner */}
      <div className="header-banner">
        <div className="header-banner__left">
          <div className="header-banner__icon" aria-hidden>📞</div>
          <div>
            <div className="header-banner__title">Contact Details</div>
          </div>
        </div>
        <div className="header-banner__right">
          <div className="time-chip">
            <span className="time-chip__dot" />
            {formattedTime}
          </div>
        </div>
      </div>

      <div className="contact-section">
        <div className="contact-card">
          <h2 className="contact-title">Contact Details</h2>
          <div className="contact-details">
            <div className="contact-detail">
              <i className="fa-solid fa-envelope"></i>
              <span>Email: {user.email || "N/A"}</span>
            </div>
            <div className="contact-detail">
              <i className="fa-solid fa-user"></i>
              <span>Contact Person: {user.contactPerson || "N/A"}</span>
            </div>
            <div className="contact-detail">
              <i className="fa-solid fa-phone"></i>
              <span>Contact Mobile: {user.contactMobile || "N/A"}</span>
            </div>
            <div className="contact-detail">
              <i className="fa-solid fa-building"></i>
              <span>Registered Office: {user.registeredOffice || "N/A"}</span>
            </div>
            <div className="contact-detail">
              <i className="fa-solid fa-map-marker-alt"></i>
              <span>Branch Office: {user.branchOffice || "N/A"}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;