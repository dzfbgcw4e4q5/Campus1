import React, { useEffect, useState } from "react";
import { FiType, FiHash, FiCreditCard, FiMapPin, FiGlobe } from "react-icons/fi";
import { FaUniversity } from "react-icons/fa";
import { AiOutlineNumber, AiOutlineIdcard } from "react-icons/ai";
import "../styles/AdministrationDetails.css";
import { BASE_URL } from '../../config';

const AdministrationDetails = () => {
  const [adminData, setAdminData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [now, setNow] = useState(new Date());
  const [hoveredCard, setHoveredCard] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);

  // Update time every second for the header
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Fetch administration data from backend
  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const token = localStorage.getItem('partnerToken');
        const response = await fetch(`${BASE_URL}/api/partners/administration`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        const data = await response.json();
        
        if (data.success) {
          setAdminData(data.administration);
        } else {
          setError(data.message || 'Failed to fetch administration data');
        }
      } catch (err) {
        console.error(err);
        setError('An error occurred while fetching administration data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchAdminData();
  }, []);

  const formattedTime = new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(now);

  const fields = [
    { label: "Company Name", icon: <FiType />, value: adminData.companyName || "CYE TECHNOLOGY" },
    { label: "Company Type", icon: <FiGlobe />, value: adminData.companyType || "Private Limited" },
    { label: "GST", icon: <FiHash />, value: adminData.gst || "27ABCDE1234F1Z5" },
    { label: "Aadhaar", icon: <AiOutlineIdcard />, value: adminData.aadhaar || "123456789012" },
    { label: "PAN", icon: <FiCreditCard />, value: adminData.pan || "BWJPV3020R" },
    { label: "Company PAN", icon: <FiCreditCard />, value: adminData.companyPan || "XYZAB9876K" },
    { label: "Company GST", icon: <FiHash />, value: adminData.companyGst || "29XYZAB9876K1Z3" },
    { label: "Bank Name", icon: <FaUniversity />, value: adminData.bankName || "State Bank of India" },
    { label: "Account Number", icon: <AiOutlineNumber />, value: adminData.accountNumber || "213456789012345" },
    { label: "IFSC", icon: <FiHash />, value: adminData.ifsc || "SBIN0001234" },
    { label: "Branch", icon: <FiMapPin />, value: adminData.branch || "Main Branch, Mumbai" },
  ];

  const copyToClipboard = async (text, index) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1400);
    } catch (e) {
      console.warn("Copy failed", e);
    }
  };

  if (loading) {
    return (
      <div className="admin-container">
        <div className="loading-spinner">Loading administration details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-container">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      {/* Header Banner */}
      <div className="header-banner">
        <div className="header-banner__left">
          <div className="header-banner__icon" aria-hidden>💼</div>
          <div>
            <div className="header-banner__title">Administration Details</div>
          </div>
        </div>
        <div className="header-banner__right">
          <div className="time-chip">
            <span className="time-chip__dot" />
            {formattedTime}
          </div>
        </div>
      </div>

      <div className="admin-section">
        <div className="admin-grid">
          {fields.map((field, index) => {
            const isHovered = hoveredCard === index;
            const isCopied = copiedIndex === index;

            return (
              <div
                key={index}
                className={`admin-card ${isHovered ? "admin-card--hovered" : ""}`}
                onMouseEnter={() => setHoveredCard(index)}
                onMouseLeave={() => setHoveredCard(null)}
                onClick={() => copyToClipboard(field.value, index)}
                title="Click to copy value"
              >
                <div className="admin-label">
                  <span className="admin-icon">{field.icon}</span>
                  {field.label}
                </div>
                <div className="admin-value">{field.value}</div>
                {isCopied && <div className="copied-badge">Copied!</div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AdministrationDetails;