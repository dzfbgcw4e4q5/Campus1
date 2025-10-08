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
  // Modal states for institutes
  const [showDetails, setShowDetails] = useState(false);
  const [showApply, setShowApply] = useState(false);
  const [selectedInstitute, setSelectedInstitute] = useState(null);
  // Modal states for abroad programs
  const [showAbroadDetails, setShowAbroadDetails] = useState(false);
  const [selectedAbroadProgram, setSelectedAbroadProgram] = useState(null);
  // Apply form state (copied and adapted from institue_apply.js)
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    current_company: "",
    previous_company: "",
    skills: "",
    notice_period: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState("");
  const [applyError, setApplyError] = useState("");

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
    const isAuthenticated = !!localStorage.getItem("token");
    if (!isAuthenticated) {
      navigate("/student-login", { state: { from: "/programs", institute: program } });
      return;
    }
    setSelectedInstitute(program);
    setShowApply(true);
  };
  const goDetails = (program) => {
    setSelectedInstitute(program);
    setShowDetails(true);
  };
  const goAbroadDetails = (program) => {
    const isAuthenticated = !!localStorage.getItem("token");
    if (!isAuthenticated) {
      navigate("/student-login");
      return;
    }
    setSelectedAbroadProgram(program);
    setShowAbroadDetails(true);
  };
  const goAbroadApply = (program) => {
    const isAuthenticated = !!localStorage.getItem("token");
    if (!isAuthenticated) {
      navigate("/student-login");
      return;
    }
    navigate("/enroll", { state: { programId: program.id } });
  };
  // Apply form handlers (adapted from institue_apply.js)
  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };
  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg("");
    setApplyError("");
    try {
      const payload = {
        institute_id: selectedInstitute?.id || null,
        institute_title: selectedInstitute?.title || "",
        ...form,
      };
      const res = await fetch(`${API_BASE}/institue-details`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error((await res.json()).msg || "Failed to submit");
      setMsg("Application submitted successfully!");
      setForm({
        name: "",
        email: "",
        phone: "",
        current_company: "",
        previous_company: "",
        skills: "",
        notice_period: "",
      });
    } catch (err) {
      setApplyError(err.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };
  // Modal styles - improved for better view: larger width, height to 90vh, centered, with shadow
  const modalOverlay = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1050,
  };
  const modalContent = {
    backgroundColor: '#fff',
    borderRadius: '12px', // Slightly larger radius for better look
    padding: '30px', // Increased padding for better spacing
    maxWidth: '90vw',
    width: '1200px', // Wider for details content
    maxHeight: '90vh',
    height: 'auto', // Auto height to fit content, but capped by maxHeight
    overflowY: 'auto',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)', // Added shadow for depth
    position: 'relative',
  };
  const closeButton = {
    position: 'absolute',
    top: '10px',
    right: '10px',
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#6b7280',
  };
  // Apply modal styles (copied from institue_apply.js)
  const applyStyles = {
    container: { maxWidth: 900, margin: "0 auto", padding: "24px" },
    header: { marginBottom: 16 },
    card: {
      background: "#fff",
      border: "1px solid #e5e7eb",
      borderRadius: 12,
      padding: 24,
      boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
    },
    grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
    full: { gridColumn: "1 / -1" },
    label: { fontWeight: 600, fontSize: 14, color: "#374151", marginBottom: 6 },
    input: {
      width: "100%",
      padding: "10px 12px",
      border: "1px solid #d1d5db",
      borderRadius: 8,
      outline: "none",
    },
    textarea: {
      width: "100%",
      minHeight: 90,
      padding: "10px 12px",
      border: "1px solid #d1d5db",
      borderRadius: 8,
      outline: "none",
      resize: "vertical",
    },
    actions: { display: "flex", gap: 12, marginTop: 16 },
    submit: {
      padding: "12px 18px",
      background: "#3b82f6",
      color: "#fff",
      border: "none",
      borderRadius: 10,
      fontWeight: 600,
      cursor: "pointer",
    },
    back: {
      padding: "12px 18px",
      background: "#f3f4f6",
      color: "#111827",
      border: "1px solid #e5e7eb",
      borderRadius: 10,
      fontWeight: 600,
      cursor: "pointer",
    },
    alertOk: { marginTop: 12, color: "#065f46", background: "#ecfdf5", padding: 10, borderRadius: 8 },
    alertErr: { marginTop: 12, color: "#991b1b", background: "#fee2e2", padding: 10, borderRadius: 8 },
  };
  // Details styles (copied from institue_details.js)
  const getDetailsStyles = () => {
    const baseStyles = {
      container: {
        minHeight: "auto", // Adjusted for modal
        backgroundColor: "#ffffff",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      },
      content: {
        padding: "20px 24px 40px", // Reduced padding for modal fit
        maxWidth: "1200px",
        margin: "0 auto",
        display: "grid",
        gridTemplateColumns: "1fr 320px",
        gap: "32px", // Reduced gap
      },
      mainContent: { minWidth: 0 },
      breadcrumb: {
        fontSize: "14px",
        color: "#6b7280",
        marginBottom: "16px",
        display: "flex",
        alignItems: "center",
        gap: "8px",
      },
      breadcrumbLink: {
        color: "#3b82f6",
        textDecoration: "none",
        cursor: "pointer",
        transition: "color 0.2s ease",
      },
      title: {
        fontSize: "28px", // Slightly smaller for modal
        fontWeight: "700",
        color: "#1a1a1a",
        lineHeight: "1.2",
        marginBottom: "8px",
        letterSpacing: "-0.025em",
      },
      subtitle: { fontSize: "16px", color: "#6b7280", marginBottom: "24px", fontWeight: 500 },
      heroImage: {
        width: "100%",
        height: "300px", // Reduced height for better fit
        objectFit: "cover",
        borderRadius: "12px",
        marginBottom: "24px",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
      },
      metaInfo: {
        display: "flex",
        flexWrap: "wrap",
        gap: "16px", // Reduced gap
        marginBottom: "24px",
        padding: "16px",
        backgroundColor: "#f8fafc",
        borderRadius: "12px",
        border: "1px solid #e2e8f0",
      },
      metaItem: { display: "flex", flexDirection: "column", gap: "4px" },
      metaLabel: {
        fontSize: "12px",
        fontWeight: "600",
        color: "#6b7280",
        textTransform: "uppercase",
        letterSpacing: "0.05em",
      },
      metaValue: { fontSize: "14px", color: "#1a1a1a", fontWeight: "500" },
      descriptionCard: {
        backgroundColor: "#ffffff",
        borderRadius: "12px",
        padding: "24px", // Reduced padding
        border: "1px solid #e2e8f0",
        boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
      },
      descriptionTitle: {
        fontSize: "20px", // Smaller for modal
        fontWeight: "600",
        color: "#1a1a1a",
        marginBottom: "12px",
        paddingBottom: "8px",
        borderBottom: "2px solid #3b82f6",
        display: "inline-block",
      },
      descriptionText: { fontSize: "15px", lineHeight: "1.6", color: "#374151", margin: 0 },
      sidebar: { position: "relative", height: "fit-content" }, // Changed to relative for modal
      enrollmentCard: {
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        padding: "24px", // Reduced
        border: "1px solid #e2e8f0",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
      },
      priceSection: { textAlign: "center", marginBottom: "24px", paddingBottom: "16px", borderBottom: "1px solid #e2e8f0" },
      priceAmount: { fontSize: "32px", fontWeight: "700", color: "#1a1a1a", marginBottom: "4px" },
      pricePeriod: { fontSize: "14px", color: "#6b7280", fontWeight: "500" },
      detailsList: { display: "flex", flexDirection: "column", gap: "12px", marginBottom: "24px" },
      detailItem: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" },
      detailLabel: { fontSize: "14px", fontWeight: "600", color: "#374151", minWidth: "100px" },
      detailValue: { fontSize: "14px", color: "#1a1a1a", textAlign: "right", fontWeight: "500" },
      applyButton: {
        width: "100%",
        padding: "14px 20px",
        backgroundColor: "#3b82f6",
        color: "#ffffff",
        border: "none",
        borderRadius: "12px",
        fontSize: "16px",
        fontWeight: "600",
        cursor: "pointer",
        transition: "all 0.2s ease",
        boxShadow: "0 4px 6px -1px rgba(59, 130, 246, 0.3)",
      },
      applyButtonHover: { backgroundColor: "#2563eb", transform: "translateY(-1px)", boxShadow: "0 6px 8px -1px rgba(59, 130, 246, 0.4)" },
      footer: { textAlign: "center", marginTop: "32px", padding: "20px", color: "#6b7280", fontSize: "14px", borderTop: "1px solid #e2e8f0" },
      // Error styles not needed for modal
    };
    // Responsive adjustments (adapted for modal)
    const mediaQuery = window.matchMedia('(max-width: 1024px)');
    if (mediaQuery.matches) {
      baseStyles.content = {
        ...baseStyles.content,
        gridTemplateColumns: "1fr",
        gap: "24px",
        padding: "10px 12px 30px",
      };
      baseStyles.sidebar = { position: "static" };
      baseStyles.heroImage.height = "200px";
      baseStyles.title.fontSize = "24px";
      baseStyles.descriptionTitle.fontSize = "18px";
    }
    return baseStyles;
  };
  const detailsStyles = getDetailsStyles();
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
                  {program.image_url ? (
                    <div style={styles.programImageContainer}>
                      <img src={program.image_url} alt={program.title} style={styles.programImage} />
                    </div>
                  ) : null}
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
                        onClick={() => goAbroadApply(p)}
                      >
                        Apply
                      </button>
                      <button
                        style={styles.detailsButton}
                        onClick={() => goAbroadDetails(p)}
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

      {/* Details Modal (content adapted from institue_details.js) */}
      {showDetails && selectedInstitute && (
        <div style={modalOverlay} onClick={() => setShowDetails(false)}>
          <div style={modalContent} onClick={(e) => e.stopPropagation()}>
            <button style={closeButton} onClick={() => setShowDetails(false)}>&times;</button>
            <div style={detailsStyles.container}>
              <div style={detailsStyles.content}>
                <main style={detailsStyles.mainContent}>
                  <nav style={detailsStyles.breadcrumb}>
                    <span 
                      style={detailsStyles.breadcrumbLink}
                      onClick={() => setShowDetails(false)}
                    >
                      ← Back to Institutes
                    </span>
                  </nav>

                  <h1 style={detailsStyles.title}>{selectedInstitute.title}</h1>
                  <p style={detailsStyles.subtitle}>{selectedInstitute.description || ""}</p>

                  {selectedInstitute.image_url ? (
                    <img src={selectedInstitute.image_url} alt={selectedInstitute.title} style={detailsStyles.heroImage} />
                  ) : null}

                  <div style={detailsStyles.metaInfo}>
                    <div style={detailsStyles.metaItem}>
                      <span style={detailsStyles.metaLabel}>Duration</span>
                      <span style={detailsStyles.metaValue}>{selectedInstitute.duration_hours ? `${selectedInstitute.duration_hours} Hours` : "N/A"}</span>
                    </div>
                    <div style={detailsStyles.metaItem}>
                      <span style={detailsStyles.metaLabel}>Schedule</span>
                      <span style={detailsStyles.metaValue}>{selectedInstitute.schedule || "N/A"}</span>
                    </div>
                    <div style={detailsStyles.metaItem}>
                      <span style={detailsStyles.metaLabel}>Mode</span>
                      <span style={detailsStyles.metaValue}>{selectedInstitute.mode || "N/A"}</span>
                    </div>
                    <div style={detailsStyles.metaItem}>
                      <span style={detailsStyles.metaLabel}>Price</span>
                      <span style={detailsStyles.metaValue}>
                        {selectedInstitute.currency === 'INR' ? '₹' : ''}{selectedInstitute.price_amount ? Number(selectedInstitute.price_amount).toLocaleString() : 'N/A'} {selectedInstitute.currency !== 'INR' ? selectedInstitute.currency : ''}
                      </span>
                    </div>
                    <div style={detailsStyles.metaItem}>
                      <span style={detailsStyles.metaLabel}>Language</span>
                      <span style={detailsStyles.metaValue}>{selectedInstitute.language || 'N/A'}</span>
                    </div>
                  </div>

                  <div style={detailsStyles.descriptionCard}>
                    <h2 style={detailsStyles.descriptionTitle}>About This Institute Program</h2>
                    <p style={detailsStyles.descriptionText}>
                      {selectedInstitute.description || "No description available for this institute."}
                    </p>
                  </div>

                  <div style={detailsStyles.footer}>
                    <p>Thanks for your interest in this institute program.</p>
                  </div>
                </main>

                <aside style={detailsStyles.sidebar}>
                  <div style={detailsStyles.enrollmentCard}>
                    <div style={detailsStyles.priceSection}>
                      <div style={detailsStyles.priceAmount}>
                        {selectedInstitute.currency === 'INR' ? '₹' : ''}{selectedInstitute.price_amount ? Number(selectedInstitute.price_amount).toLocaleString() : 'N/A'}
                      </div>
                      <div style={detailsStyles.pricePeriod}>One-time price</div>
                    </div>

                    <div style={detailsStyles.detailsList}>
                      <div style={detailsStyles.detailItem}>
                        <span style={detailsStyles.detailLabel}>Duration</span>
                        <span style={detailsStyles.detailValue}>{selectedInstitute.duration_hours ? `${selectedInstitute.duration_hours} Hours` : 'N/A'}</span>
                      </div>
                      <div style={detailsStyles.detailItem}>
                        <span style={detailsStyles.detailLabel}>Schedule</span>
                        <span style={detailsStyles.detailValue}>{selectedInstitute.schedule || 'N/A'}</span>
                      </div>
                      <div style={detailsStyles.detailItem}>
                        <span style={detailsStyles.detailLabel}>Mode</span>
                        <span style={detailsStyles.detailValue}>{selectedInstitute.mode || 'N/A'}</span>
                      </div>
                      <div style={detailsStyles.detailItem}>
                        <span style={detailsStyles.detailLabel}>Currency</span>
                        <span style={detailsStyles.detailValue}>{selectedInstitute.currency || 'INR'}</span>
                      </div>
                      <div style={detailsStyles.detailItem}>
                        <span style={detailsStyles.detailLabel}>Language</span>
                        <span style={detailsStyles.detailValue}>{selectedInstitute.language || 'N/A'}</span>
                      </div>
                    </div>

                    <button 
                      style={detailsStyles.applyButton}
                      onClick={() => {
                        setShowDetails(false);
                        goApply(selectedInstitute);
                      }}
                      onMouseOver={(e) => { Object.assign(e.target.style, detailsStyles.applyButtonHover); }}
                      onMouseOut={(e) => {
                        e.target.style.backgroundColor = detailsStyles.applyButton.backgroundColor;
                        e.target.style.transform = "none";
                        e.target.style.boxShadow = detailsStyles.applyButton.boxShadow;
                      }}
                    >
                      Apply Now
                    </button>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Abroad Details Modal (adapted similarly to institute details) */}
      {showAbroadDetails && selectedAbroadProgram && (
        <div style={modalOverlay} onClick={() => setShowAbroadDetails(false)}>
          <div style={modalContent} onClick={(e) => e.stopPropagation()}>
            <button style={closeButton} onClick={() => setShowAbroadDetails(false)}>&times;</button>
            <div style={detailsStyles.container}>
              <div style={detailsStyles.content}>
                <main style={detailsStyles.mainContent}>
                  <nav style={detailsStyles.breadcrumb}>
                    <span 
                      style={detailsStyles.breadcrumbLink}
                      onClick={() => setShowAbroadDetails(false)}
                    >
                      ← Back to Programs
                    </span>
                  </nav>

                  <h1 style={detailsStyles.title}>{selectedAbroadProgram.course_name}</h1>
                  <p style={detailsStyles.subtitle}>{selectedAbroadProgram.university_name}</p>

                  {selectedAbroadProgram.course_image ? (
                    <img src={selectedAbroadProgram.course_image} alt={selectedAbroadProgram.course_name} style={detailsStyles.heroImage} />
                  ) : null}

                  <div style={detailsStyles.metaInfo}>
                    <div style={detailsStyles.metaItem}>
                      <span style={detailsStyles.metaLabel}>Duration</span>
                      <span style={detailsStyles.metaValue}>{selectedAbroadProgram.duration_value ? `${selectedAbroadProgram.duration_value} ${selectedAbroadProgram.duration_unit}` : "N/A"}</span>
                    </div>
                    <div style={detailsStyles.metaItem}>
                      <span style={detailsStyles.metaLabel}>Schedule</span>
                      <span style={detailsStyles.metaValue}>{selectedAbroadProgram.schedule_type || "N/A"}</span>
                    </div>
                    <div style={detailsStyles.metaItem}>
                      <span style={detailsStyles.metaLabel}>Mode</span>
                      <span style={detailsStyles.metaValue}>{selectedAbroadProgram.mode_of_program || "N/A"}</span>
                    </div>
                    <div style={detailsStyles.metaItem}>
                      <span style={detailsStyles.metaLabel}>Price</span>
                      <span style={detailsStyles.metaValue}>
                        {selectedAbroadProgram.currency === 'INR' ? '₹' : ''}{selectedAbroadProgram.price_amount ? Number(selectedAbroadProgram.price_amount).toLocaleString() : 'N/A'} {selectedAbroadProgram.price_period ? `/${selectedAbroadProgram.price_period}` : ''}
                      </span>
                    </div>
                    <div style={detailsStyles.metaItem}>
                      <span style={detailsStyles.metaLabel}>Deadline</span>
                      <span style={detailsStyles.metaValue}>{selectedAbroadProgram.deadline || 'N/A'}</span>
                    </div>
                  </div>

                  <div style={detailsStyles.descriptionCard}>
                    <h2 style={detailsStyles.descriptionTitle}>About This Program</h2>
                    <p style={detailsStyles.descriptionText}>
                      {selectedAbroadProgram.description || "No description available for this program."}
                    </p>
                  </div>

                  <div style={detailsStyles.footer}>
                    <p>Thanks for your interest in this program.</p>
                  </div>
                </main>

                <aside style={detailsStyles.sidebar}>
                  <div style={detailsStyles.enrollmentCard}>
                    <div style={detailsStyles.priceSection}>
                      <div style={detailsStyles.priceAmount}>
                        {selectedAbroadProgram.currency === 'INR' ? '₹' : ''}{selectedAbroadProgram.price_amount ? Number(selectedAbroadProgram.price_amount).toLocaleString() : 'N/A'}
                      </div>
                      <div style={detailsStyles.pricePeriod}>{selectedAbroadProgram.price_period ? `per ${selectedAbroadProgram.price_period}` : 'One-time'}</div>
                    </div>

                    <div style={detailsStyles.detailsList}>
                      <div style={detailsStyles.detailItem}>
                        <span style={detailsStyles.detailLabel}>Duration</span>
                        <span style={detailsStyles.detailValue}>{selectedAbroadProgram.duration_value ? `${selectedAbroadProgram.duration_value} ${selectedAbroadProgram.duration_unit}` : 'N/A'}</span>
                      </div>
                      <div style={detailsStyles.detailItem}>
                        <span style={detailsStyles.detailLabel}>Schedule</span>
                        <span style={detailsStyles.detailValue}>{selectedAbroadProgram.schedule_type || 'N/A'}</span>
                      </div>
                      <div style={detailsStyles.detailItem}>
                        <span style={detailsStyles.detailLabel}>Mode</span>
                        <span style={detailsStyles.detailValue}>{selectedAbroadProgram.mode_of_program || 'N/A'}</span>
                      </div>
                      <div style={detailsStyles.detailItem}>
                        <span style={detailsStyles.detailLabel}>Currency</span>
                        <span style={detailsStyles.detailValue}>{selectedAbroadProgram.currency || 'INR'}</span>
                      </div>
                      <div style={detailsStyles.detailItem}>
                        <span style={detailsStyles.detailLabel}>Deadline</span>
                        <span style={detailsStyles.detailValue}>{selectedAbroadProgram.deadline || 'N/A'}</span>
                      </div>
                    </div>

                    <button 
                      style={detailsStyles.applyButton}
                      onClick={() => goAbroadApply(selectedAbroadProgram)}
                      onMouseOver={(e) => { Object.assign(e.target.style, detailsStyles.applyButtonHover); }}
                      onMouseOut={(e) => {
                        e.target.style.backgroundColor = detailsStyles.applyButton.backgroundColor;
                        e.target.style.transform = "none";
                        e.target.style.boxShadow = detailsStyles.applyButton.boxShadow;
                      }}
                    >
                      Enroll Now
                    </button>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Apply Modal (content adapted from institue_apply.js) */}
      {showApply && selectedInstitute && (
        <div style={modalOverlay} onClick={() => setShowApply(false)}>
          <div style={modalContent} onClick={(e) => e.stopPropagation()}>
            <button style={closeButton} onClick={() => setShowApply(false)}>&times;</button>
            <div style={applyStyles.container}>
              <div style={applyStyles.header}>
                <button style={applyStyles.back} onClick={() => setShowApply(false)}>← Back</button>
              </div>

              <div style={applyStyles.card}>
                {selectedInstitute ? (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>{selectedInstitute.title}</div>
                    <div style={{ color: "#6b7280" }}>{selectedInstitute.description || ""}</div>
                  </div>
                ) : null}

                <h2 style={{ margin: "8px 0 16px", fontWeight: 700 }}>Apply to Institute</h2>
                <form onSubmit={onSubmit}>
                  <div style={applyStyles.grid}>
                    <div>
                      <div style={applyStyles.label}>Name</div>
                      <input
                        required
                        name="name"
                        value={form.name}
                        onChange={onChange}
                        placeholder="Your full name"
                        style={applyStyles.input}
                      />
                    </div>
                    <div>
                      <div style={applyStyles.label}>Email</div>
                      <input
                        required
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={onChange}
                        placeholder="you@example.com"
                        style={applyStyles.input}
                      />
                    </div>
                    <div>
                      <div style={applyStyles.label}>Phone</div>
                      <input
                        required
                        name="phone"
                        value={form.phone}
                        onChange={onChange}
                        placeholder="9876543210"
                        style={applyStyles.input}
                      />
                    </div>
                    <div>
                      <div style={applyStyles.label}>Currently Working At</div>
                      <input
                        name="current_company"
                        value={form.current_company}
                        onChange={onChange}
                        placeholder="Company name"
                        style={applyStyles.input}
                      />
                    </div>
                    <div>
                      <div style={applyStyles.label}>Previously Worked</div>
                      <input
                        name="previous_company"
                        value={form.previous_company}
                        onChange={onChange}
                        placeholder="Previous company"
                        style={applyStyles.input}
                      />
                    </div>
                    <div style={applyStyles.full}>
                      <div style={applyStyles.label}>Skills</div>
                      <textarea
                        name="skills"
                        value={form.skills}
                        onChange={onChange}
                        placeholder="List your key skills"
                        style={applyStyles.textarea}
                      />
                    </div>
                    <div>
                      <div style={applyStyles.label}>Notice Period</div>
                      <input
                        name="notice_period"
                        value={form.notice_period}
                        onChange={onChange}
                        placeholder="e.g., 15 days / 30 days / Immediate"
                        style={applyStyles.input}
                      />
                    </div>
                  </div>

                  <div style={applyStyles.actions}>
                    <button type="submit" style={applyStyles.submit} disabled={submitting}>
                      {submitting ? "Submitting..." : "Submit Application"}
                    </button>
                    <button type="button" style={applyStyles.back} onClick={() => setShowApply(false)}>Cancel</button>
                  </div>
                  {msg && <div style={applyStyles.alertOk}>{msg}</div>}
                  {applyError && <div style={applyStyles.alertErr}>{applyError}</div>}
                </form>
              </div>
            </div>
          </div>
        </div>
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