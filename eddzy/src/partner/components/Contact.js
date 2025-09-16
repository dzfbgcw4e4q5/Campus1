import React, { useEffect, useState } from "react";
import "../styles/Contact.css";
import { BASE_URL } from '../../config';

const Contact = () => {
  const [contactData, setContactData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [now, setNow] = useState(new Date());

  // Update time every second for the header
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Fetch contact data from backend
  useEffect(() => {
    const fetchContactData = async () => {
      try {
        const token = localStorage.getItem('partnerToken');
        const response = await fetch(`${BASE_URL}/api/partners/contact`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        const data = await response.json();
        
        if (data.success) {
          setContactData(data.contact);
        } else {
          setError(data.message || 'Failed to fetch contact data');
        }
      } catch (err) {
        console.error(err);
        setError('An error occurred while fetching contact data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchContactData();
  }, []);

  const formattedTime = new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(now);

  if (loading) {
    return (
      <div className="contact-container">
        <div className="loading-spinner">Loading contact details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="contact-container">
        <div className="error-message">{error}</div>
      </div>
    );
  }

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
              <span>Email: {contactData.email || "N/A"}</span>
            </div>
            <div className="contact-detail">
              <i className="fa-solid fa-user"></i>
              <span>Contact Person: {contactData.contactPerson || "N/A"}</span>
            </div>
            <div className="contact-detail">
              <i className="fa-solid fa-phone"></i>
              <span>Contact Mobile: {contactData.contactMobile || "N/A"}</span>
            </div>
            <div className="contact-detail">
              <i className="fa-solid fa-building"></i>
              <span>Registered Office: {contactData.registeredOffice || "N/A"}</span>
            </div>
            <div className="contact-detail">
              <i className="fa-solid fa-map-marker-alt"></i>
              <span>Branch Office: {contactData.branchOffice || "N/A"}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;