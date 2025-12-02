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
  // Modal states for abroad enrollment
  const [showAbroadEnroll, setShowAbroadEnroll] = useState(false);
  // Add this state to track successful application
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);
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
  const [appliedInstituteIds, setAppliedInstituteIds] = useState(new Set());
  const [checkingApplied, setCheckingApplied] = useState(true);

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
// REPLACE WITH THIS useEffect BLOCK
useEffect(() => {
  if (tab === "abroad") {
    setAbroadLoading(true);
    setAbroadError("");
    
    // Use the same endpoint and logic as your Study_Abroad.js component
    fetch(`${API_BASE}/admin/study-abroad`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      }
    })
    .then(res => {
      if (!res.ok) throw new Error("Failed to load study abroad courses");
      return res.json();
    })
    .then(data => {
      // Handle different possible response structures
      let programsData = [];
      if (Array.isArray(data)) {
        // Direct array response
        programsData = data;
      } else if (data && Array.isArray(data.programs)) {
        // Response with programs property
        programsData = data.programs;
      } else if (data && Array.isArray(data.data)) {
        // Response with data property
        programsData = data.data;
      }
      
      // Ensure we always have an array to prevent the .map() error
      if (!Array.isArray(programsData)) {
        console.error("Could not extract programs array from response:", data);
        setAbroadPrograms([]); // Set to empty array on failure
        return;
      }

      // Filter out university records (those without course data)
      const programRecords = programsData.filter(p => p.course && p.course.trim() !== '');
      
      setAbroadPrograms(programRecords);
    })
    .catch(e => {
      console.error("Error fetching study abroad programs:", e);
      setAbroadError(e.message || "Failed to load study abroad courses");
      setAbroadPrograms([]); // Set to empty array on error
    })
    .finally(() => setAbroadLoading(false));
  }
}, [tab]);
  // Fetch applied institute IDs for logged-in student
  useEffect(() => {
    const fetchApplied = async () => {
      setCheckingApplied(true);
      const token = localStorage.getItem('token');
      if (!token) {
        setCheckingApplied(false);
        return;
      }

      try {
        const profileRes = await fetch(`${API_BASE}/profile`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!profileRes.ok) {
          setCheckingApplied(false);
          return;
        }
        const profile = await profileRes.json();
        const email = profile.email;
        if (!email) {
          setCheckingApplied(false);
          return;
        }

        const appsRes = await fetch(`${API_BASE}/institutes/applied-ids?email=${encodeURIComponent(email)}`);
        if (!appsRes.ok) {
          setCheckingApplied(false);
          return;
        }
        const apps = await appsRes.json();
        const ids = new Set((apps.appliedIds || []).map((i) => Number(i)).filter(Boolean));
        setAppliedInstituteIds(ids);
      } catch (e) {
        console.error('Failed to fetch applied institute ids', e);
      } finally {
        setCheckingApplied(false);
      }
    };
    fetchApplied();
  }, []);

  const isInstituteApplied = (id) => appliedInstituteIds.has(id);
  const addAppliedId = (id) => setAppliedInstituteIds(prev => {
    const s = new Set(prev);
    s.add(Number(id));
    return s;
  });

  const goApply = async (program) => {
    // Prevent apply if already applied
    if (isInstituteApplied(program.id)) return;
    const isAuthenticated = !!localStorage.getItem("token");
    if (!isAuthenticated) {
      navigate("/student-login", { state: { from: "/programs", institute: program } });
      return;
    }
    // Prefill student details from backend profile
    const student = JSON.parse(localStorage.getItem('user') || '{}');
    let name = "";
    let email = student?.email || "";
    let phone = "";
    if (email) {
      try {
        const resp = await fetch(`${BASE_URL}/api/auth/student-by-email?email=${encodeURIComponent(email)}`);
        if (resp.ok) {
          const data = await resp.json();
          name = data?.username || "";
          phone = data?.mobile_number || "";
        }
      } catch {
        // fallback to localStorage values if backend fails
        name = student?.username || student?.fname || "";
        phone = student?.mobile_number || student?.phone || "";
      }
    }
    setForm((prev) => ({
      ...prev,
      name,
      email,
      phone,
    }));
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
    setSelectedAbroadProgram(program);
    setShowAbroadEnroll(true);
  };
  // Apply form handlers (adapted from institue_apply.js)
  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };
  // Modify the onSubmit function in the Apply Modal
  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg("");
    setApplyError("");
    // block if already applied
    if (isInstituteApplied(selectedInstitute.id)) {
      setApplyError('You have already applied to this institute.');
      setSubmitting(false);
      return;
    }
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
      if (!res.ok) {
        const j = await res.json().catch(()=>({}));
        if (res.status === 409 && j.msg) {
          setApplyError(j.msg);
          // ensure the UI flags it as applied
          addAppliedId(selectedInstitute.id);
          setTimeout(() => {
            setShowApply(false);
          }, 1600);
          setSubmitting(false);
          return;
        }
        throw new Error(j.msg || "Failed to submit");
      }
      setMsg("Application submitted successfully!");
      addAppliedId(selectedInstitute.id); // reflect in UI
      setForm({
        name: "",
        email: "",
        phone: "",
        current_company: "",
        previous_company: "",
        skills: "",
        notice_period: "",
      });
      
      // Close modal & show success
      setTimeout(() => {
        setShowApply(false);
        setApplicationSubmitted(true);
        setTimeout(() => setApplicationSubmitted(false), 5000);
      }, 1500);
    } catch (err) {
      setApplyError(err.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  // Add this notification component to the Programs component return
  {applicationSubmitted && (
    <div style={{
      position: 'fixed',
      top: '20px',
      right: '20px',
      backgroundColor: '#10b981',
      color: 'white',
      padding: '12px 20px',
      borderRadius: '8px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      zIndex: 2000,
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    }}>
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" style={{width: '20px', height: '20px'}}>
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
      </svg>
      Application submitted successfully! Redirecting to Programs...
    </div>
  )}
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
      applyButtonHover: { backgroundColor: "#2563eb", transform: "translateY(-1px)", boxShadow: "0 6px 8px -1px rgba(59, 130,246, 0.4)" },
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

                    <div style={styles.programActions}>
                      <button 
                        style={styles.applyButton} 
                        onClick={() => goApply(program)}
                        disabled={isInstituteApplied(program.id) || checkingApplied}
                      >
                        { isInstituteApplied(program.id) ? "Applied" : (checkingApplied ? "Checking..." : "Apply") }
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

      {/* Abroad Enrollment Modal (content from Enroll.js) */}
      {showAbroadEnroll && selectedAbroadProgram && (
        <div style={modalOverlay} onClick={() => setShowAbroadEnroll(false)}>
          <div style={modalContent} onClick={(e) => e.stopPropagation()}>
            <button style={closeButton} onClick={() => setShowAbroadEnroll(false)}>&times;</button>
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
              <div style={{ marginBottom: '20px' }}>
                <h2 style={{ margin: '0 0 10px 0', fontSize: '24px', fontWeight: '700' }}>
                  Enrollment Form
                </h2>
                <p style={{ margin: '0', color: '#6b7280' }}>
                  {selectedAbroadProgram.course_name} - {selectedAbroadProgram.university_name}
                </p>
              </div>
              
              {/* Import and render Enroll component */}
              <div style={{ backgroundColor: '#fff', borderRadius: '12px', padding: '30px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                <AbroadEnrollForm
                  program={selectedAbroadProgram}
                  onClose={() => setShowAbroadEnroll(false)}
                />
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

// Abroad Enroll Form Component (adapted from Enroll.js)
const AbroadEnrollForm = ({ program, onClose }) => {
  const initialState = {
    id: '',
    CustomerId: '',
    ColgId: program?.colg_id || '',
    Fname: '',
    Mname: '',
    Lname: '',
    Phone: '',
    Phone2: '',
    EmailId: '',
    Password: '',
    CountryId: '',
    StateId: '',
    CityId: '',
    Address: '',
    Pincode: '',
    Photo: null,
    GstNo: '',
    Roll: '',
    Status: '',
    CreatedBy: '',
    ModifiedBy: '',
    CreatedDate: '',
    ModifiedDate: '',
    Options: '',
    CatId: '',
    CourseId: String(program?.id || ''),
    Details: '',
    CourseFees: String(program?.price_amount || ''),
    Period: String(program?.price_period || ''),
    PaidStatus: '',
    ColgId2: '',
    CourseId2: '',
    PartnerId: '',
    DegreeCourses: program?.course_name || '',
    Approval: '',
    Dob: '',
    Gender: '',
    StudChoice: '',
    ExpertRating: '4.2',
    Tokens: '',
    latitude: '',
    longitude: '',
    AadharCard: null,
    PanCard: null,
    Religion: '',
    Cast: '',
    Nationality: '',
    FatherName: '',
    FatherOccupation: '',
    FatherPhone: '',
    Address2: '',
    SscYear: '',
    SscPercentage: '',
    SscInstitution: '',
    SscMarksheet: null,
    SscLeaving: null,
    HsscYear: '',
    HsscPercentage: '',
    HsscInstitution: '',
    HsscMarksheet: null,
    HsscLeaving: null,
    GradYear: '',
    GradPercentage: '',
    GradInstitution: '',
    GradMarksheet: null,
    GradLeaving: null,
    PgYear: '',
    PgPercentage: '',
    PgInstitution: '',
    PgMarksheet: null,
    PgLeaving: null,
    UniversityId: String(program?.university_name || ''),
    CreatedTime: '',
    url: '',
    ContactPersonName: '',
    Designation: '',
  };

  const steps = ['Basic, Contact & Address', 'Academic Details', 'Documents & Misc'];

  const [values, setValues] = useState({ ...initialState });
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(0);

  // Define required fields for each step
  const requiredFieldsByStep = {
    0: ['Fname', 'Lname', 'Phone', 'EmailId', 'Address', 'Pincode'],
    1: ['SscYear', 'SscPercentage', 'SscInstitution'],
    2: [] // No required fields in the last step
  };

  // Auto-fill from navigation state and fetch referral_id for PartnerId
  useEffect(() => {
    const student = JSON.parse(localStorage.getItem('user'));
    if (student && student.email) {
      setValues((prev) => ({ ...prev, EmailId: student.email }));
      // Fetch student details including referral_id from backend using email
      fetch(`${BASE_URL}/api/auth/student-by-email?email=${encodeURIComponent(student.email)}`)
        .then((res) => res.ok ? res.json() : null)
        .then((data) => {
          if (data && data.username && data.mobile_number) {
            // Split username into Fname and Lname if possible
            const [Fname, ...rest] = data.username.split(' ');
            const Lname = rest.join(' ');
            setValues((prev) => ({
              ...prev,
              Fname: Fname || prev.Fname,
              Lname: Lname || prev.Lname,
              Phone: data.mobile_number || prev.Phone,
              PartnerId: data.referral_id || prev.PartnerId, // Set referral_id as PartnerId
            }));
          }
        })
        .catch(() => {});
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setValues((prev) => ({ ...prev, [name]: files && files.length ? files[0] : null }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = (requiredKeys) => {
    const newErrors = {};
    requiredKeys.forEach((key) => {
      const v = values[key];
      if (!v || (typeof v === 'string' && v.trim() === '')) {
        newErrors[key] = `${key.replace(/([A-Z])/g, ' $1').trim()} is required`;
      }
    });

    if (values.EmailId && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.EmailId)) {
      newErrors.EmailId = 'Invalid email';
    }
    if (values.Phone && !/^\+?[0-9\-\s]{7,15}$/.test(values.Phone)) {
      newErrors.Phone = 'Invalid phone';
    }
    if (values.Pincode && !/^[0-9]{4,10}$/.test(values.Pincode)) {
      newErrors.Pincode = 'Invalid pincode';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    
    const requiredKeys = requiredFieldsByStep[step] || [];
    if (!validate(requiredKeys)) return;
    
    setTimeout(() => {
      setStep((s) => Math.min(s + 1, steps.length - 1));
    }, 0);
  };

  const handleBack = () => setStep((s) => Math.max(s - 1, 0));

  const handleReset = () => {
    setValues({ ...initialState });
    setErrors({});
    setSubmitted(false);
    setStep(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(false);

    if (step < steps.length - 1) {
      handleNext(e);
      return;
    }

    // Validate all required fields from all steps
    const allRequiredFields = [
      ...requiredFieldsByStep[0],
      ...requiredFieldsByStep[1],
      ...requiredFieldsByStep[2]
    ];
    if (!validate(allRequiredFields)) return;

    try {
      const formData = new FormData();
      Object.keys(values).forEach((k) => {
        const v = values[k];
        if (v !== null && v !== undefined && !(v instanceof File)) {
          formData.append(k, v);
        }
      });
      const fileKeys = [
        'Photo', 'AadharCard', 'PanCard',
        'SscMarksheet', 'SscLeaving', 'HsscMarksheet', 'HsscLeaving',
        'GradMarksheet', 'GradLeaving', 'PgMarksheet', 'PgLeaving'
      ];
      fileKeys.forEach((k) => {
        const f = values[k];
        if (f instanceof File) formData.append(k, f);
      });

      const resp = await fetch(`${BASE_URL}/api/students/enroll`, {
        method: 'POST',
        body: formData,
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({ msg: 'Submission failed' }));
        alert(err.msg || 'Submission failed');
        return;
      }

      const data = await resp.json();
      console.log('Enrollment success:', data);
      alert('Enrollment submitted successfully!');
      onClose();
      handleReset();
    } catch (err) {
      console.error('Enrollment error:', err);
      alert('Failed to submit. Please try again.');
    }
  };

  const readOnlyFields = [
    'ColgId', 'ColgId2', 'UniversityId', 'CourseId', 'CourseId2',
    'DegreeCourses', 'Period', 'CatId', 'PartnerId', 'Approval',
    'CourseFees', 'PaidStatus', 'GstNo'
  ];

  const renderInput = (name, label, type = 'text', options = null) => {
    const isRequired = requiredFieldsByStep[step].includes(name);
    
    return (
      <div className="form-group" style={{ marginBottom: '16px' }}>
        <label className="form-label" htmlFor={name} style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
          {label}
          {isRequired && <span style={{ color: '#ef4444' }}>*</span>}
        </label>
        {type === 'select' ? (
          <select
            id={name}
            name={name}
            value={values[name] ?? ''}
            onChange={handleChange}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: errors[name] ? '1px solid #ef4444' : '1px solid #d1d5db',
              borderRadius: '6px',
              outline: 'none'
            }}
            disabled={readOnlyFields.includes(name)}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        ) : type === 'file' ? (
          <input
            type="file"
            id={name}
            name={name}
            onChange={handleFileChange}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: errors[name] ? '1px solid #ef4444' : '1px solid #d1d5db',
              borderRadius: '6px',
              outline: 'none'
            }}
          />
        ) : (
          <input
            type={type}
            id={name}
            name={name}
            value={values[name] ?? ''}
            onChange={handleChange}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: errors[name] ? '1px solid #ef4444' : '1px solid #d1d5db',
              borderRadius: '6px',
              outline: 'none'
            }}
            placeholder={`Enter ${label}`}
            readOnly={readOnlyFields.includes(name) || name === 'EmailId' || name === 'Fname' || name === 'Lname' || name === 'Phone'}
          />
        )}
        {errors[name] && <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors[name]}</div>}
      </div>
    );
  };

  return (
    <div>
      {submitted && (
        <div style={{
          padding: '12px',
          marginBottom: '16px',
          backgroundColor: '#ecfdf5',
          color: '#065f46',
          borderRadius: '6px',
          border: '1px solid #a7f3d0'
        }}>
          Form submitted successfully!
        </div>
      )}
      
      <div style={{ display: 'flex', gap: '20px', marginBottom: '24px', borderBottom: '1px solid #e5e7eb', paddingBottom: '16px' }}>
        {steps.map((label, index) => (
          <div
            key={label}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              backgroundColor: step === index ? '#3b82f6' : '#f3f4f6',
              color: step === index ? '#fff' : '#6b7280',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
            onClick={() => {
              if (index <= step || index === step + 1) {
                if (index > step) {
                  const requiredKeys = requiredFieldsByStep[step] || [];
                  if (validate(requiredKeys)) {
                    setStep(index);
                  }
                } else {
                  setStep(index);
                }
              }
            }}
          >
            {label}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        {step === 0 && (
          <>
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>Personal Information</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {renderInput('Fname', 'First Name')}
                {renderInput('Mname', 'Middle Name')}
                {renderInput('Lname', 'Last Name')}
                {renderInput('Dob', 'Date of Birth', 'date')}
                {renderInput('Gender', 'Gender', 'select', [
                  { value: '', label: 'Select Gender' },
                  { value: 'Male', label: 'Male' },
                  { value: 'Female', label: 'Female' },
                  { value: 'Other', label: 'Other' },
                ])}
                {renderInput('Nationality', 'Nationality')}
                {renderInput('Religion', 'Religion')}
                {renderInput('Cast', 'Caste')}
                {renderInput('StudChoice', 'Student Choice')}
              </div>
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>Contact Information</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {renderInput('Phone', 'Phone')}
                {renderInput('Phone2', 'Alternate Phone')}
                {renderInput('EmailId', 'Email', 'email')}
                {renderInput('Address', 'Address')}
                {renderInput('Address2', 'Address 2')}
                {renderInput('CityId', 'City Id', 'number')}
                {renderInput('StateId', 'State Id')}
                {renderInput('CountryId', 'Country Id', 'number')}
                {renderInput('Pincode', 'Pincode')}
                {renderInput('latitude', 'Latitude')}
                {renderInput('longitude', 'Longitude')}
              </div>
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>Family / Guardian Information</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {renderInput('FatherName', 'Father Name')}
                {renderInput('FatherOccupation', 'Father Occupation')}
                {renderInput('FatherPhone', 'Father Phone')}
              </div>
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>Documents / Identity</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {renderInput('Photo', 'Photo', 'file')}
                {renderInput('AadharCard', 'Aadhar Card', 'file')}
                {renderInput('PanCard', 'PAN Card', 'file')}
              </div>
            </div>
          </>
        )}
        
        {step === 1 && (
          <>
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>Academic Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {renderInput('SscYear', 'SSC Year')}
                {renderInput('SscPercentage', 'SSC %')}
                {renderInput('SscInstitution', 'SSC Institution')}
                {renderInput('SscMarksheet', 'SSC Marksheet', 'file')}
                {renderInput('SscLeaving', 'SSC Leaving', 'file')}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
                {renderInput('HsscYear', 'HSSC Year')}
                {renderInput('HsscPercentage', 'HSSC %')}
                {renderInput('HsscInstitution', 'HSSC Institution')}
                {renderInput('HsscMarksheet', 'HSSC Marksheet', 'file')}
                {renderInput('HsscLeaving', 'HSSC Leaving', 'file')}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
                {renderInput('GradYear', 'Graduation Year')}
                {renderInput('GradPercentage', 'Graduation %')}
                {renderInput('GradInstitution', 'Graduation Institution')}
                {renderInput('GradMarksheet', 'Graduation Marksheet', 'file')}
                {renderInput('GradLeaving', 'Graduation Leaving', 'file')}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
                {renderInput('PgYear', 'PG Year')}
                {renderInput('PgPercentage', 'PG %')}
                {renderInput('PgInstitution', 'PG Institution')}
                {renderInput('PgMarksheet', 'PG Marksheet', 'file')}
                {renderInput('PgLeaving', 'PG Leaving', 'file')}
              </div>
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>Course / College / University</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {renderInput('ColgId', 'College Id')}
                {renderInput('ColgId2', 'College Id 2')}
                {renderInput('UniversityId', 'University Id')}
                {renderInput('CourseId', 'Course Id')}
                {renderInput('CourseId2', 'Course Id 2')}
                {renderInput('DegreeCourses', 'Degree Courses')}
                {renderInput('Period', 'Period')}
                {renderInput('CatId', 'Cat Id')}
                {renderInput('PartnerId', 'Partner Id')}
                {renderInput('Approval', 'Approval')}
              </div>
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>Finance / Fees</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {renderInput('CourseFees', 'Course Fees', 'number')}
                {renderInput('PaidStatus', 'Paid Status', 'number')}
                {renderInput('GstNo', 'GST Number')}
              </div>
            </div>
          </>
        )}
        
        {step === 2 && (
          <>
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>Business / Corporate Fields</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {renderInput('ContactPersonName', 'Contact Person Name')}
                {renderInput('Designation', 'Designation')}
              </div>
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>System / Metadata</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {renderInput('Password', 'Password', 'password')}
                {renderInput('Status', 'Status', 'number')}
                {renderInput('ExpertRating', 'Expert Rating', 'number')}
                {renderInput('Tokens', 'Tokens')}
                {renderInput('Options', 'Options')}
                {renderInput('CreatedBy', 'Created By')}
                {renderInput('ModifiedBy', 'Modified By')}
                {renderInput('CreatedTime', 'Created Time', 'time')}
                {renderInput('url', 'Website URL', 'url')}
              </div>
            </div>
          </>
        )}
        
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          {step > 0 && (
            <button
              type="button"
              style={{
                padding: '10px 20px',
                backgroundColor: '#f3f4f6',
                color: '#111827',
                border: '1px solid #e5e7eb',
                borderRadius: '6px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
              onClick={handleBack}
            >
              Previous
            </button>
          )}
          {step < steps.length - 1 ? (
            <button
              type="button"
              style={{
                padding: '10px 20px',
                backgroundColor: '#3b82f6',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
              onClick={handleNext}
            >
              Next
            </button>
          ) : (
            <button
              type="submit"
              style={{
                padding: '10px 20px',
                backgroundColor: '#10b981',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              Submit Enrollment
            </button>
          )}
        </div>
      </form>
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
