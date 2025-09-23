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
    navigate("/institutes/apply", { state: { institute } });
  };
  const goDetails = (institute) => {
    navigate("/institutes/details", { state: { institute } });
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
          <div style={{ padding: 16 }}>Loading...</div>
        ) : error ? (
          <div style={{ padding: 16, color: "red" }}>{error}</div>
        ) : (
          <div className="courses-grid">
            {items.map((item, idx) => (
              <div key={item.id || idx} className="course-card horizontal-card">
                <img
                  src={getImageUrl(item.image_url)}
                  alt={item.title}
                  className={`course-img course-img${(idx % 19) + 1}`}
                />
                <div className="course-info">
                  <h4>{(item.title || "").toUpperCase()}</h4>
                  <div className="course-desc">{item.description || ""}</div>
                  <div className="course-details">
                    <span>{item.duration_hours ? `${item.duration_hours} Hours` : ""}</span>
                    {item.schedule ? (
                      <>
                        {" "}| <span>{item.schedule}</span>
                      </>
                    ) : null}
                    {item.mode ? (
                      <>
                        {" "}| <span>{item.mode}</span>
                      </>
                    ) : null}
                    {item.price_amount ? (
                      <>
                        {" "}| <span>
                          {item.currency === "INR" ? "₹ " : ""}
                          {Number(item.price_amount).toLocaleString()}
                        </span>
                      </>
                    ) : null}
                  </div>
                  <div className="course-actions">
                    <button className="apply-btn" onClick={() => goApply(item)}>Apply</button>
                    <button className="details-btn" onClick={() => goDetails(item)}>Details</button>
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