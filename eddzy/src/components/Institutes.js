
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Institutes.css";
import Footer from "./Footer";
import { BASE_URL } from "../config";

const API_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}/api`;
const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || `${BASE_URL}`;
const getImageUrl = (u) => (!u ? "" : u.startsWith("http") ? u : `${API_ORIGIN}${u}`);

const Institutes = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_BASE}/institutes`);
        if (!res.ok) throw new Error("Failed to load institutes");
        const data = await res.json();
        setItems(data);
      } catch (e) {
        setError(e.message || "Failed to load institutes");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const goApply = (institute) => {
    const isAuthenticated = !!localStorage.getItem("token");
    if (!isAuthenticated) {
      navigate("/student-register", { state: { from: "/institutes", institute } });
      return;
    }
    navigate("/institutes/apply", { state: { institute } });
  };
  const goDetails = (institute) => {
    navigate("/institutes/details", { state: { institute } });
  };

  const formatPrice = (amount, currency) => {
    if (!amount) return "";
    const formatted = Number(amount).toLocaleString();
    return currency === "INR" ? `₹ ${formatted}` : formatted;
  };

  return (
    <div className="institutes-container">
      <div className="institutes-banner">
        <img
          src="https://images.unsplash.com/photo-1503676382389-4809596d5290?auto=format&fit=crop&w=1200&q=80"
          alt="Institutes Banner"
        />
        <div className="institutes-banner-overlay">
          <h1>Institutes</h1>
        </div>
      </div>
      <div className="institutes-content">
        <h2>Welcome to Our Institutes Page</h2>
        <p>
          Discover our specialized programs in Python, Data Analysis, Machine Learning, Deep Learning, Computer Vision, Natural Language Processing, Full Stack Development, Cloud Technologies, Cybersecurity, and more. Each course is designed to equip you with industry-relevant skills for a successful career.
        </p>

        <h3>All Institute Courses</h3>
        {loading ? (
          <div className="loading-container">Loading...</div>
        ) : error ? (
          <div className="error-container">{error}</div>
        ) : (
          <div className="courses-grid">
            {items.map((item, idx) => (
              <div key={item.id || idx} className="course-card">
                <img
                  src={getImageUrl(item.image_url)}
                  alt={item.title}
                  className="course-img"
                />
                <div className="course-info">
                  <div className="course-category">Training Programs</div>
                  <h4>{item.title || ""}</h4>
                  <div className="course-desc">{item.description || ""}</div>
                  
                  <div className="course-details">
                    {item.duration_hours && (
                      <div className="course-detail-item duration">
                        {item.duration_hours} Hours
                      </div>
                    )}
                    {item.schedule && (
                      <div className="course-detail-item schedule">
                        {item.schedule}
                      </div>
                    )}
                    {item.mode && (
                      <div className="course-detail-item mode">
                        {item.mode}
                      </div>
                    )}
                    {item.price_amount && (
                      <div className="course-detail-item price">
                        {formatPrice(item.price_amount, item.currency)}
                      </div>
                    )}
                  </div>
                  
                  <div className="course-actions">
                    <button className="apply-btn" onClick={() => goApply(item)}>
                      Apply
                    </button>
                    <button className="details-btn" onClick={() => goDetails(item)}>
                      Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Institutes;
