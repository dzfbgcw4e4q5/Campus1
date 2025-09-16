import React, { useEffect, useState } from "react";
import { FiType, FiHash, FiCreditCard, FiMapPin, FiGlobe } from "react-icons/fi";
import { FaUniversity } from "react-icons/fa";
import { AiOutlineNumber, AiOutlineIdcard } from "react-icons/ai";
import "../styles/AdministrationDetails.css";

const AdministrationDetails = () => {
  const user = JSON.parse(localStorage.getItem("partnerUser")) || {};
  const [now, setNow] = useState(new Date());
  const [hoveredCard, setHoveredCard] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);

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

  const fields = [
    { label: "Company Name", icon: <FiType />, value: user.companyName || "CYE TECHNOLOGY" },
    { label: "Company Type", icon: <FiGlobe />, value: user.companyType || "Private Limited" },
    { label: "GST", icon: <FiHash />, value: user.gst || "27ABCDE1234F1Z5" },
    { label: "Aadhaar", icon: <AiOutlineIdcard />, value: user.aadhaar || "123456789012" },
    { label: "PAN", icon: <FiCreditCard />, value: user.pan || "BWJPV3020R" },
    { label: "Company PAN", icon: <FiCreditCard />, value: user.companyPan || "XYZAB9876K" },
    { label: "Company GST", icon: <FiHash />, value: user.companyGst || "29XYZAB9876K1Z3" },
    { label: "Bank Name", icon: <FaUniversity />, value: user.bankName || "State Bank of India" },
    { label: "Account Number", icon: <AiOutlineNumber />, value: user.accountNumber || "213456789012345" },
    { label: "IFSC", icon: <FiHash />, value: user.ifsc || "SBIN0001234" },
    { label: "Branch", icon: <FiMapPin />, value: user.branch || "Main Branch, Mumbai" },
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