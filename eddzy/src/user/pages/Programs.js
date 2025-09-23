import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../../config";
import { MdSchool, MdComputer, MdBusiness, MdScience, MdEngineering } from 'react-icons/md';
const API_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}/api`;
const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || `${BASE_URL}`;
const getImageUrl = (u) => (!u ? "" : u.startsWith("https") ? u : `${API_ORIGIN}${u}`);
const Programs = () => {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("institute"); // "institute" or "abroad"
  const [abroadPrograms, setAbroadPrograms] = useState([]);
  const [abroadLoading, setAbroadLoading] = useState(false);
  const [abroadError, setAbroadError] = useState("");
  const navigate = useNavigate();
  // Track viewport width for responsive layout
  const [viewportWidth, setViewportWidth] = useState(window.innerWidth);
  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  // Mock specializations based on program titles
  const getSpecializations = (title) => {
    if (title.toLowerCase().includes("python")) {
      return ["Data Analysis", "Machine Learning", "Web Development", "Automation"];
    } else if (title.toLowerCase().includes("data")) {
      return ["Data Analysis", "Big Data", "Data Visualization", "Machine Learning"];
    } else if (title.toLowerCase().includes("machine learning")) {
      return ["Supervised Learning", "Unsupervised Learning", "Deep Learning", "Reinforcement Learning"];
    } else if (title.toLowerCase().includes("full stack")) {
      return ["Frontend", "Backend", "Database", "DevOps"];
    } else if (title.toLowerCase().includes("cloud")) {
      return ["AWS", "Azure", "Google Cloud", "DevOps"];
    } else if (title.toLowerCase().includes("cybersecurity")) {
      return ["Network Security", "Ethical Hacking", "Cryptography", "Security Auditing"];
    } else {
      return ["Specialization 1", "Specialization 2", "Specialization 3"];
    }
  };
  // Get icon based on program title
  const getProgramIcon = (title) => {
    if (title.toLowerCase().includes("computer") || title.toLowerCase().includes("python") || title.toLowerCase().includes("full stack")) {
      return <MdComputer />;
    } else if (title.toLowerCase().includes("business") || title.toLowerCase().includes("management")) {
      return <MdBusiness />;
    } else if (title.toLowerCase().includes("engineering")) {
      return <MdEngineering />;
    } else if (title.toLowerCase().includes("science") || title.toLowerCase().includes("data")) {
      return <MdScience />;
    } else {
      return <MdSchool />;
    }
  };
  useEffect(() => {
    const loadPrograms = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_BASE}/institutes`);
        if (!res.ok) throw new Error("Failed to load programs");
        const data = await res.json();
        setPrograms(data);
      } catch (e) {
        setError(e.message || "Failed to load programs");
      } finally {
        setLoading(false);
      }
    };
    loadPrograms();
  }, []);
  useEffect(() => {
    if (tab === "abroad") {
      setAbroadLoading(true);
      setAbroadError("");
      fetch(`${API_BASE}/study-abroad`)
        .then(res => {
          if (!res.ok) throw new Error("Failed to load study abroad courses");
          return res.json();
        })
        .then(data => setAbroadPrograms(data))
        .catch(e => setAbroadError(e.message || "Failed to load study abroad courses"))
        .finally(() => setAbroadLoading(false));
    }
  }, [tab]);
  const goApply = (program) => {
    navigate("/institutes/apply", { state: { institute: program } });
  };
  const goDetails = (program) => {
    navigate("/institutes/details", { state: { institute: program } });
  };
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.titleWrap}>
          <div style={styles.titleBadge}>
            <MdSchool />
          </div>
          <h1 style={styles.pageTitle}>Academic Programs</h1>
        </div>
        <div style={styles.headerMeta}>Explore our programs and specializations</div>
      </div>

      {/* Tabs */}
      <div style={styles.tabsRow}>
        <button
          style={{
            ...styles.tabBtn,
            ...(tab === "institute" ? styles.tabBtnActive : {})
          }}
          onClick={() => setTab("institute")}
        >
          Indian Institutes
        </button>
        <button
          style={{
            ...styles.tabBtn,
            ...(tab === "abroad" ? styles.tabBtnActive : {})
          }}
          onClick={() => setTab("abroad")}
        >
          Abroad Institutes
        </button>
      </div>

      {/* Tab content */}
      {tab === "institute" && (
        <>
          <div style={styles.introSection}>
            <h2 style={styles.introTitle}>Welcome to Our Programs</h2>
            <p style={styles.introText}>
              Discover our specialized programs in Python, Data Analysis, Machine Learning, Deep Learning, Computer Vision, Natural Language Processing, Full Stack Development, Cloud Technologies, Cybersecurity, and more. Each course is designed to equip you with industry-relevant skills for a successful career.
            </p>
          </div>
          {loading ? (
            <div style={styles.loading}>Loading programs...</div>
          ) : error ? (
            <div style={styles.error}>{error}</div>
          ) : (
            <div style={{
              ...styles.programsGrid,
              gridTemplateColumns: viewportWidth < 640 ? '1fr' : viewportWidth < 1024 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)'
            }}>
              {programs.map((program) => (
                <div key={program.id} style={styles.programCard}>
                  <div style={styles.programHeader}>
                    <div style={styles.programIcon}>
                      {getProgramIcon(program.title)}
                    </div>
                    <h2 style={styles.programName}>{program.title}</h2>
                  </div>
                  <div style={styles.programImageContainer}>
                    <img
                      src={getImageUrl(program.image_url)}
                      alt={program.title}
                      style={styles.programImage}
                    />
                  </div>
                  <div style={styles.programDetails}>
                    <p style={styles.programDescription}>{program.description}</p>
                    <div style={styles.programMeta}>
                      {program.duration_hours && (
                        <span style={styles.metaItem}>
                          <strong>Duration:</strong> {program.duration_hours} Hours
                        </span>
                      )}
                      {program.schedule && (
                        <span style={styles.metaItem}>
                          <strong>Schedule:</strong> {program.schedule}
                        </span>
                      )}
                      {program.mode && (
                        <span style={styles.metaItem}>
                          <strong>Mode:</strong> {program.mode}
                        </span>
                      )}
                      {program.price_amount && (
                        <span style={styles.metaItem}>
                          <strong>Price:</strong> {program.currency === "INR" ? "₹ " : ""}{Number(program.price_amount).toLocaleString()}
                        </span>
                      )}
                    </div>
                    <div style={styles.specializationsSection}>
                      <h3 style={styles.specializationsTitle}>Specializations:</h3>
                      <div style={styles.specializationsList}>
                        {getSpecializations(program.title).map((spec, index) => (
                          <span key={index} style={styles.specializationTag}>
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div style={styles.programActions}>
                      <button 
                        style={styles.applyButton} 
                        onClick={() => goApply(program)}
                      >
                        Apply
                      </button>
                      <button 
                        style={styles.detailsButton} 
                        onClick={() => goDetails(program)}
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "abroad" && (
        <>
          <div style={styles.introSection}>
            <h2 style={styles.introTitle}>Study Abroad Programs</h2>
            <p style={styles.introText}>
              Explore our curated list of study abroad courses from top universities around the world.
            </p>
          </div>
          {abroadLoading ? (
            <div style={styles.loading}>Loading study abroad courses...</div>
          ) : abroadError ? (
            <div style={styles.error}>{abroadError}</div>
          ) : (
            <div style={{
              ...styles.programsGrid,
              gridTemplateColumns: viewportWidth < 640 ? '1fr' : viewportWidth < 1024 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)'
            }}>
              {abroadPrograms.map((p) => (
                <div key={p.id} style={styles.programCard}>
                  <div style={styles.programHeader}>
                    <div style={styles.programIcon}>
                      <MdSchool />
                    </div>
                    <h2 style={styles.programName}>{p.course_name}</h2>
                  </div>
                  <div style={styles.programImageContainer}>
                    {p.course_image ? (
                      <img
                        src={p.course_image}
                        alt={p.course_name}
                        style={styles.programImage}
                      />
                    ) : (
                      <div style={{
                        ...styles.programImage,
                        background: "#f3f4f6",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#9ca3af"
                      }}>
                        No Image
                      </div>
                    )}
                  </div>
                  <div style={styles.programDetails}>
                    <p style={styles.programDescription}>{p.description || p.course}</p>
                    <div style={styles.programMeta}>
                      <span style={styles.metaItem}>
                        <strong>University:</strong> {p.university_name}
                      </span>
                      {p.duration_value && (
                        <span style={styles.metaItem}>
                          <strong>Duration:</strong> {p.duration_value} {p.duration_unit}
                        </span>
                      )}
                      {p.schedule_type && (
                        <span style={styles.metaItem}>
                          <strong>Schedule:</strong> {p.schedule_type}
                        </span>
                      )}
                      {p.mode_of_program && (
                        <span style={styles.metaItem}>
                          <strong>Mode:</strong> {p.mode_of_program}
                        </span>
                      )}
                      {p.price_amount && (
                        <span style={styles.metaItem}>
                          <strong>Price:</strong> {p.currency === "INR" ? "₹ " : ""}{Number(p.price_amount).toLocaleString()}{p.price_period ? `/${p.price_period}` : ""}
                        </span>
                      )}
                    </div>
                    <div style={styles.programActions}>
                      <button
                        style={styles.applyButton}
                        onClick={() => navigate("/enroll", { state: { programId: p.id } })}
                      >
                        Apply
                      </button>
                      <button
                        style={styles.detailsButton}
                        onClick={() => navigate("/program-details", { state: { program: p } })}
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
const styles = {
  container: {
    padding: '20px',
    fontFamily: 'Inter, system-ui, Arial, sans-serif',
    color: '#111827',
    backgroundColor: '#eef2f7',
    minHeight: 'calc(100vh - 40px)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '24px',
  },
  titleWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  titleBadge: {
    width: '42px',
    height: '42px',
    borderRadius: '12px',
    background: '#2563eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontSize: '22px',
    boxShadow: '0 6px 24px rgba(37,99,235,0.35)',
  },
  pageTitle: {
    margin: 0,
    fontSize: '28px',
    fontWeight: '800',
  },
  headerMeta: {
    color: '#6b7280',
    fontSize: '14px',
  },
  introSection: {
    marginBottom: '30px',
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 8px 24px rgba(17,24,39,0.06)',
    border: '1px solid rgba(226,232,240,0.9)',
  },
  introTitle: {
    marginTop: 0,
    fontSize: '22px',
    fontWeight: '700',
    color: '#111827',
  },
  introText: {
    fontSize: '16px',
    lineHeight: '1.6',
    color: '#4b5563',
  },
  loading: {
    padding: '20px',
    textAlign: 'center',
    fontSize: '18px',
    color: '#6b7280',
  },
  error: {
    padding: '20px',
    textAlign: 'center',
    fontSize: '18px',
    color: '#ef4444',
    backgroundColor: '#fee2e2',
    borderRadius: '8px',
  },
  programsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)', // Changed to fixed 3 columns
    gap: '20px', // Reduced gap to fit more content
  },
  programCard: {
    background: '#fff',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 8px 24px rgba(17,24,39,0.06)',
    border: '1px solid rgba(226,232,240,0.9)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    display: 'flex',
    flexDirection: 'column',
  },
  programHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    borderBottom: '1px solid #e5e7eb',
  },
  programIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    background: '#dbeafe',
    color: '#2563eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
  },
  programName: {
    margin: 0,
    fontSize: '18px', // Reduced font size to fit better
    fontWeight: '700',
    color: '#111827',
  },
  programImageContainer: {
    height: '160px', // Reduced height to fit more content
    overflow: 'hidden',
  },
  programImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  programDetails: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    flex: 1,
  },
  programDescription: {
    margin: 0,
    fontSize: '13px', // Reduced font size
    lineHeight: '1.4',
    color: '#4b5563',
    maxHeight: '60px', // Added max height with ellipsis
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
  },
  programMeta: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px', // Reduced gap
  },
  metaItem: {
    fontSize: '11px', // Reduced font size
    padding: '3px 6px', // Reduced padding
    backgroundColor: '#f3f4f6',
    borderRadius: '4px',
    color: '#4b5563',
  },
  specializationsSection: {
    marginTop: '8px',
  },
  specializationsTitle: {
    margin: '0 0 6px 0', // Reduced margin
    fontSize: '14px', // Reduced font size
    fontWeight: '600',
    color: '#4b5563',
  },
  specializationsList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px', // Reduced gap
  },
  specializationTag: {
    fontSize: '11px', // Reduced font size
    padding: '3px 8px', // Reduced padding
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
    borderRadius: '12px',
    fontWeight: '500',
  },
  programActions: {
    display: 'flex',
    gap: '8px', // Reduced gap
    marginTop: 'auto',
  },
  applyButton: {
    flex: 1,
    padding: '8px 12px', // Reduced padding
    backgroundColor: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
    fontSize: '13px', // Reduced font size
  },
  detailsButton: {
    flex: 1,
    padding: '8px 12px', // Reduced padding
    backgroundColor: '#f3f4f6',
    color: '#111827',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
    fontSize: '13px', // Reduced font size
  },
  tabsRow: {
    display: 'flex',
    gap: '8px',
    marginBottom: '18px',
    marginTop: '8px',
  },
  tabBtn: {
    padding: '8px 24px',
    border: 'none',
    borderRadius: '8px 8px 0 0',
    background: '#e5e7eb',
    color: '#374151',
    fontWeight: 600,
    fontSize: '15px',
    cursor: 'pointer',
    outline: 'none',
    transition: 'background 0.2s',
  },
  tabBtnActive: {
    background: '#2563eb',
    color: '#fff',
    boxShadow: '0 4px 12px rgba(37,99,235,0.10)',
  },
};
export default Programs;