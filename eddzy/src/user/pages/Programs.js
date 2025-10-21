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
  const [tab, setTab] = useState("institute");
  const [abroadPrograms, setAbroadPrograms] = useState([]);
  const [abroadLoading, setAbroadLoading] = useState(false);
  const [abroadError, setAbroadError] = useState("");
  const navigate = useNavigate();
  const [viewportWidth, setViewportWidth] = useState(window.innerWidth);
  
  // Modal states for institutes
  const [showDetails, setShowDetails] = useState(false);
  const [showApply, setShowApply] = useState(false);
  const [selectedInstitute, setSelectedInstitute] = useState(null);
  
  // Modal states for abroad programs
  const [showAbroadDetails, setShowAbroadDetails] = useState(false);
  const [selectedAbroadProgram, setSelectedAbroadProgram] = useState(null);
  const [showAbroadEnroll, setShowAbroadEnroll] = useState(false);
  
  // Apply form state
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

  // Check if mobile view
  const isMobile = viewportWidth <= 768;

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
    setSelectedAbroadProgram(program);
    setShowAbroadEnroll(true);
  };

  // Apply form handlers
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

  // Modal styles - improved for mobile view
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
    padding: isMobile ? '10px' : '0',
  };

  const modalContent = {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: isMobile ? '20px' : '30px',
    maxWidth: isMobile ? '100%' : '90vw',
    width: isMobile ? '100%' : '1200px',
    maxHeight: '90vh',
    height: 'auto',
    overflowY: 'auto',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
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
    zIndex: 10,
  };

  // Apply modal styles
  const applyStyles = {
    container: { 
      maxWidth: isMobile ? '100%' : 900, 
      margin: "0 auto", 
      padding: isMobile ? '10px' : "24px" 
    },
    header: { marginBottom: 16 },
    card: {
      background: "#fff",
      border: "1px solid #e5e7eb",
      borderRadius: 12,
      padding: isMobile ? '15px' : 24,
      boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
    },
    grid: { 
      display: "grid", 
      gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", 
      gap: isMobile ? '12px' : 16 
    },
    full: { gridColumn: "1 / -1" },
    label: { 
      fontWeight: 600, 
      fontSize: 14, 
      color: "#374151", 
      marginBottom: 6,
      marginTop: isMobile ? '8px' : '0'
    },
    input: {
      width: "100%",
      padding: isMobile ? '10px' : "10px 12px",
      border: "1px solid #d1d5db",
      borderRadius: 8,
      outline: "none",
      fontSize: isMobile ? '16px' : '14px', // Larger font for better mobile usability
    },
    textarea: {
      width: "100%",
      minHeight: 90,
      padding: isMobile ? '10px' : "10px 12px",
      border: "1px solid #d1d5db",
      borderRadius: 8,
      outline: "none",
      resize: "vertical",
      fontSize: isMobile ? '16px' : '14px',
    },
    actions: { 
      display: "flex", 
      gap: isMobile ? '10px' : 12, 
      marginTop: 16,
      flexDirection: isMobile ? 'column' : 'row'
    },
    submit: {
      padding: isMobile ? '14px' : "12px 18px",
      background: "#3b82f6",
      color: "#fff",
      border: "none",
      borderRadius: 10,
      fontWeight: 600,
      cursor: "pointer",
      fontSize: isMobile ? '16px' : '14px',
      width: isMobile ? '100%' : 'auto',
    },
    back: {
      padding: isMobile ? '14px' : "12px 18px",
      background: "#f3f4f6",
      color: "#111827",
      border: "1px solid #e5e7eb",
      borderRadius: 10,
      fontWeight: 600,
      cursor: "pointer",
      fontSize: isMobile ? '16px' : '14px',
      width: isMobile ? '100%' : 'auto',
    },
    alertOk: { 
      marginTop: 12, 
      color: "#065f46", 
      background: "#ecfdf5", 
      padding: 10, 
      borderRadius: 8 
    },
    alertErr: { 
      marginTop: 12, 
      color: "#991b1b", 
      background: "#fee2e2", 
      padding: 10, 
      borderRadius: 8 
    },
  };

  // Details styles
  const getDetailsStyles = () => {
    const baseStyles = {
      container: {
        minHeight: "auto",
        backgroundColor: "#ffffff",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      },
      content: {
        padding: isMobile ? "15px" : "20px 24px 40px",
        maxWidth: "1200px",
        margin: "0 auto",
        display: "grid",
        gridTemplateColumns: isMobile ? "1fr" : "1fr 320px",
        gap: isMobile ? "20px" : "32px",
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
        fontSize: isMobile ? "22px" : "28px",
        fontWeight: "700",
        color: "#1a1a1a",
        lineHeight: "1.2",
        marginBottom: "8px",
        letterSpacing: "-0.025em",
      },
      subtitle: { 
        fontSize: isMobile ? "14px" : "16px", 
        color: "#6b7280", 
        marginBottom: "24px", 
        fontWeight: 500 
      },
      heroImage: {
        width: "100%",
        height: isMobile ? "200px" : "300px",
        objectFit: "cover",
        borderRadius: "12px",
        marginBottom: "24px",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
      },
      metaInfo: {
        display: "flex",
        flexWrap: "wrap",
        gap: isMobile ? "10px" : "16px",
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
      metaValue: { 
        fontSize: isMobile ? "13px" : "14px", 
        color: "#1a1a1a", 
        fontWeight: "500" 
      },
      descriptionCard: {
        backgroundColor: "#ffffff",
        borderRadius: "12px",
        padding: isMobile ? "15px" : "24px",
        border: "1px solid #e2e8f0",
        boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
      },
      descriptionTitle: {
        fontSize: isMobile ? "18px" : "20px",
        fontWeight: "600",
        color: "#1a1a1a",
        marginBottom: "12px",
        paddingBottom: "8px",
        borderBottom: "2px solid #3b82f6",
        display: "inline-block",
      },
      descriptionText: { 
        fontSize: isMobile ? "14px" : "15px", 
        lineHeight: "1.6", 
        color: "#374151", 
        margin: 0 
      },
      sidebar: { 
        position: isMobile ? "static" : "relative", 
        height: "fit-content" 
      },
      enrollmentCard: {
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        padding: isMobile ? "20px" : "24px",
        border: "1px solid #e2e8f0",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
      },
      priceSection: { 
        textAlign: "center", 
        marginBottom: "24px", 
        paddingBottom: "16px", 
        borderBottom: "1px solid #e2e8f0" 
      },
      priceAmount: { 
        fontSize: isMobile ? "28px" : "32px", 
        fontWeight: "700", 
        color: "#1a1a1a", 
        marginBottom: "4px" 
      },
      pricePeriod: { 
        fontSize: "14px", 
        color: "#6b7280", 
        fontWeight: "500" 
      },
      detailsList: { 
        display: "flex", 
        flexDirection: "column", 
        gap: isMobile ? "10px" : "12px", 
        marginBottom: "24px" 
      },
      detailItem: { 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "flex-start", 
        gap: "12px" 
      },
      detailLabel: { 
        fontSize: isMobile ? "13px" : "14px", 
        fontWeight: "600", 
        color: "#374151", 
        minWidth: "100px" 
      },
      detailValue: { 
        fontSize: isMobile ? "13px" : "14px", 
        color: "#1a1a1a", 
        textAlign: "right", 
        fontWeight: "500" 
      },
      applyButton: {
        width: "100%",
        padding: isMobile ? "14px" : "14px 20px",
        backgroundColor: "#3b82f6",
        color: "#ffffff",
        border: "none",
        borderRadius: "12px",
        fontSize: isMobile ? "16px" : "16px",
        fontWeight: "600",
        cursor: "pointer",
        transition: "all 0.2s ease",
        boxShadow: "0 4px 6px -1px rgba(59, 130, 246, 0.3)",
      },
      applyButtonHover: { 
        backgroundColor: "#2563eb", 
        transform: "translateY(-1px)", 
        boxShadow: "0 6px 8px -1px rgba(59, 130, 246, 0.4)" 
      },
      footer: { 
        textAlign: "center", 
        marginTop: "32px", 
        padding: "20px", 
        color: "#6b7280", 
        fontSize: "14px", 
        borderTop: "1px solid #e2e8f0" 
      },
    };

    return baseStyles;
  };

  const detailsStyles = getDetailsStyles();

  // Styles object moved inside the component
  const styles = {
    container: {
      padding: isMobile ? '15px' : '20px',
      fontFamily: 'Inter, system-ui, Arial, sans-serif',
      color: '#111827',
      backgroundColor: '#eef2f7',
      minHeight: 'calc(100vh - 40px)',
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: isMobile ? '20px' : '24px',
      flexDirection: isMobile ? 'column' : 'row',
      gap: isMobile ? '10px' : '0'
    },
    titleWrap: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    },
    titleBadge: {
      width: isMobile ? '36px' : '42px',
      height: isMobile ? '36px' : '42px',
      borderRadius: '12px',
      background: '#2563eb',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#fff',
      fontSize: isMobile ? '18px' : '22px',
      boxShadow: '0 6px 24px rgba(37,99,235,0.35)',
    },
    pageTitle: {
      margin: 0,
      fontSize: isMobile ? '24px' : '28px',
      fontWeight: '800',
    },
    headerMeta: {
      color: '#6b7280',
      fontSize: isMobile ? '13px' : '14px',
      textAlign: isMobile ? 'center' : 'left'
    },
    introSection: {
      marginBottom: isMobile ? '20px' : '30px',
      backgroundColor: '#fff',
      borderRadius: '16px',
      padding: isMobile ? '15px' : '20px',
      boxShadow: '0 8px 24px rgba(17,24,39,0.06)',
      border: '1px solid rgba(226,232,240,0.9)',
    },
    introTitle: {
      marginTop: 0,
      fontSize: isMobile ? '18px' : '22px',
      fontWeight: '700',
      color: '#111827',
    },
    introText: {
      fontSize: isMobile ? '14px' : '16px',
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
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: isMobile ? '15px' : '20px',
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
      padding: isMobile ? '12px' : '16px',
      borderBottom: '1px solid #e5e7eb',
    },
    programIcon: {
      width: isMobile ? '36px' : '40px',
      height: isMobile ? '36px' : '40px',
      borderRadius: '10px',
      background: '#dbeafe',
      color: '#2563eb',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: isMobile ? '18px' : '20px',
    },
    programName: {
      margin: 0,
      fontSize: isMobile ? '16px' : '18px',
      fontWeight: '700',
      color: '#111827',
    },
    programImageContainer: {
      height: isMobile ? '140px' : '160px',
      overflow: 'hidden',
    },
    programImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
    },
    programDetails: {
      padding: isMobile ? '12px' : '16px',
      display: 'flex',
      flexDirection: 'column',
      gap: isMobile ? '10px' : '12px',
      flex: 1,
    },
    programDescription: {
      margin: 0,
      fontSize: isMobile ? '13px' : '13px',
      lineHeight: '1.4',
      color: '#4b5563',
      maxHeight: '60px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      display: '-webkit-box',
      WebkitLineClamp: 3,
      WebkitBoxOrient: 'vertical',
    },
    programMeta: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '6px',
    },
    metaItem: {
      fontSize: isMobile ? '10px' : '11px',
      padding: '3px 6px',
      backgroundColor: '#f3f4f6',
      borderRadius: '4px',
      color: '#4b5563',
    },
    specializationsSection: {
      marginTop: '8px',
    },
    specializationsTitle: {
      margin: '0 0 6px 0',
      fontSize: isMobile ? '13px' : '14px',
      fontWeight: '600',
      color: '#4b5563',
    },
    specializationsList: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '6px',
    },
    specializationTag: {
      fontSize: isMobile ? '10px' : '11px',
      padding: '3px 8px',
      backgroundColor: '#e0f2fe',
      color: '#0369a1',
      borderRadius: '12px',
      fontWeight: '500',
    },
    programActions: {
      display: 'flex',
      gap: isMobile ? '8px' : '8px',
      marginTop: 'auto',
    },
    applyButton: {
      flex: 1,
      padding: isMobile ? '10px 8px' : '8px 12px',
      backgroundColor: '#2563eb',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'background-color 0.2s ease',
      fontSize: isMobile ? '13px' : '13px',
    },
    detailsButton: {
      flex: 1,
      padding: isMobile ? '10px 8px' : '8px 12px',
      backgroundColor: '#f3f4f6',
      color: '#111827',
      border: 'none',
      borderRadius: '8px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'background-color 0.2s ease',
      fontSize: isMobile ? '13px' : '13px',
    },
    tabsRow: {
      display: 'flex',
      gap: isMobile ? '6px' : '8px',
      marginBottom: isMobile ? '15px' : '18px',
      marginTop: '8px',
      overflowX: 'auto'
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
      whiteSpace: 'nowrap'
    },
    tabBtnActive: {
      background: '#2563eb',
      color: '#fff',
      boxShadow: '0 4px 12px rgba(37,99,235,0.10)',
    },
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
            ...(tab === "institute" ? styles.tabBtnActive : {}),
            padding: isMobile ? '12px 16px' : '8px 24px',
            fontSize: isMobile ? '14px' : '15px'
          }}
          onClick={() => setTab("institute")}
        >
          Indian Institutes
        </button>
        <button
          style={{
            ...styles.tabBtn,
            ...(tab === "abroad" ? styles.tabBtnActive : {}),
            padding: isMobile ? '12px 16px' : '8px 24px',
            fontSize: isMobile ? '14px' : '15px'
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
              gridTemplateColumns: isMobile ? '1fr' : viewportWidth < 1024 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)'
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
              gridTemplateColumns: isMobile ? '1fr' : viewportWidth < 1024 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)'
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

      {/* Details Modal */}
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

      {/* Abroad Details Modal */}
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

      {/* Abroad Enrollment Modal */}
      {showAbroadEnroll && selectedAbroadProgram && (
        <div style={modalOverlay} onClick={() => setShowAbroadEnroll(false)}>
          <div style={modalContent} onClick={(e) => e.stopPropagation()}>
            <button style={closeButton} onClick={() => setShowAbroadEnroll(false)}>&times;</button>
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: isMobile ? '10px' : '20px' }}>
              <div style={{ marginBottom: '20px' }}>
                <h2 style={{ margin: '0 0 10px 0', fontSize: isMobile ? '20px' : '24px', fontWeight: '700' }}>
                  Enrollment Form
                </h2>
                <p style={{ margin: '0', color: '#6b7280', fontSize: isMobile ? '14px' : '16px' }}>
                  {selectedAbroadProgram.course_name} - {selectedAbroadProgram.university_name}
                </p>
              </div>
              
              <div style={{ backgroundColor: '#fff', borderRadius: '12px', padding: isMobile ? '15px' : '30px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                <AbroadEnrollForm
                  program={selectedAbroadProgram}
                  onClose={() => setShowAbroadEnroll(false)}
                  isMobile={isMobile}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Apply Modal */}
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
                    <div style={{ fontSize: isMobile ? '16px' : 18, fontWeight: 700 }}>{selectedInstitute.title}</div>
                    <div style={{ color: "#6b7280", fontSize: isMobile ? '14px' : '16px' }}>{selectedInstitute.description || ""}</div>
                  </div>
                ) : null}

                <h2 style={{ margin: "8px 0 16px", fontWeight: 700, fontSize: isMobile ? '18px' : '20px' }}>Apply to Institute</h2>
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

// Abroad Enroll Form Component
const AbroadEnrollForm = ({ program, onClose, isMobile }) => {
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
      <div className="form-group" style={{ marginBottom: isMobile ? '12px' : '16px' }}>
        <label className="form-label" htmlFor={name} style={{ 
          display: 'block', 
          marginBottom: '4px', 
          fontWeight: '500',
          fontSize: isMobile ? '14px' : '14px'
        }}>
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
              padding: isMobile ? '10px' : '8px 12px',
              border: errors[name] ? '1px solid #ef4444' : '1px solid #d1d5db',
              borderRadius: '6px',
              outline: 'none',
              fontSize: isMobile ? '16px' : '14px'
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
              padding: isMobile ? '10px' : '8px 12px',
              border: errors[name] ? '1px solid #ef4444' : '1px solid #d1d5db',
              borderRadius: '6px',
              outline: 'none',
              fontSize: isMobile ? '16px' : '14px'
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
              padding: isMobile ? '10px' : '8px 12px',
              border: errors[name] ? '1px solid #ef4444' : '1px solid #d1d5db',
              borderRadius: '6px',
              outline: 'none',
              fontSize: isMobile ? '16px' : '14px'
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
      
      <div style={{ 
        display: 'flex', 
        gap: isMobile ? '8px' : '20px', 
        marginBottom: isMobile ? '16px' : '24px', 
        borderBottom: '1px solid #e5e7eb', 
        paddingBottom: isMobile ? '12px' : '16px',
        overflowX: 'auto'
      }}>
        {steps.map((label, index) => (
          <div
            key={label}
            style={{
              padding: isMobile ? '8px 12px' : '8px 16px',
              borderRadius: '6px',
              backgroundColor: step === index ? '#3b82f6' : '#f3f4f6',
              color: step === index ? '#fff' : '#6b7280',
              cursor: 'pointer',
              fontSize: isMobile ? '12px' : '14px',
              fontWeight: '500',
              whiteSpace: 'nowrap',
              flexShrink: 0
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
            <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
              <h3 style={{ marginBottom: isMobile ? '12px' : '16px', fontSize: isMobile ? '16px' : '18px', fontWeight: '600' }}>Personal Information</h3>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
                gap: isMobile ? '12px' : '16px' 
              }}>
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
            
            <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
              <h3 style={{ marginBottom: isMobile ? '12px' : '16px', fontSize: isMobile ? '16px' : '18px', fontWeight: '600' }}>Contact Information</h3>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
                gap: isMobile ? '12px' : '16px' 
              }}>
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
            
            <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
              <h3 style={{ marginBottom: isMobile ? '12px' : '16px', fontSize: isMobile ? '16px' : '18px', fontWeight: '600' }}>Family / Guardian Information</h3>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
                gap: isMobile ? '12px' : '16px' 
              }}>
                {renderInput('FatherName', 'Father Name')}
                {renderInput('FatherOccupation', 'Father Occupation')}
                {renderInput('FatherPhone', 'Father Phone')}
              </div>
            </div>
            
            <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
              <h3 style={{ marginBottom: isMobile ? '12px' : '16px', fontSize: isMobile ? '16px' : '18px', fontWeight: '600' }}>Documents / Identity</h3>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
                gap: isMobile ? '12px' : '16px' 
              }}>
                {renderInput('Photo', 'Photo', 'file')}
                {renderInput('AadharCard', 'Aadhar Card', 'file')}
                {renderInput('PanCard', 'PAN Card', 'file')}
              </div>
            </div>
          </>
        )}
        
        {step === 1 && (
          <>
            <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
              <h3 style={{ marginBottom: isMobile ? '12px' : '16px', fontSize: isMobile ? '16px' : '18px', fontWeight: '600' }}>Academic Details</h3>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
                gap: isMobile ? '12px' : '16px' 
              }}>
                {renderInput('SscYear', 'SSC Year')}
                {renderInput('SscPercentage', 'SSC %')}
                {renderInput('SscInstitution', 'SSC Institution')}
                {renderInput('SscMarksheet', 'SSC Marksheet', 'file')}
                {renderInput('SscLeaving', 'SSC Leaving', 'file')}
              </div>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
                gap: isMobile ? '12px' : '16px', 
                marginTop: isMobile ? '12px' : '16px' 
              }}>
                {renderInput('HsscYear', 'HSSC Year')}
                {renderInput('HsscPercentage', 'HSSC %')}
                {renderInput('HsscInstitution', 'HSSC Institution')}
                {renderInput('HsscMarksheet', 'HSSC Marksheet', 'file')}
                {renderInput('HsscLeaving', 'HSSC Leaving', 'file')}
              </div>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
                gap: isMobile ? '12px' : '16px', 
                marginTop: isMobile ? '12px' : '16px' 
              }}>
                {renderInput('GradYear', 'Graduation Year')}
                {renderInput('GradPercentage', 'Graduation %')}
                {renderInput('GradInstitution', 'Graduation Institution')}
                {renderInput('GradMarksheet', 'Graduation Marksheet', 'file')}
                {renderInput('GradLeaving', 'Graduation Leaving', 'file')}
              </div>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
                gap: isMobile ? '12px' : '16px', 
                marginTop: isMobile ? '12px' : '16px' 
              }}>
                {renderInput('PgYear', 'PG Year')}
                {renderInput('PgPercentage', 'PG %')}
                {renderInput('PgInstitution', 'PG Institution')}
                {renderInput('PgMarksheet', 'PG Marksheet', 'file')}
                {renderInput('PgLeaving', 'PG Leaving', 'file')}
              </div>
            </div>
            
            <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
              <h3 style={{ marginBottom: isMobile ? '12px' : '16px', fontSize: isMobile ? '16px' : '18px', fontWeight: '600' }}>Course / College / University</h3>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
                gap: isMobile ? '12px' : '16px' 
              }}>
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
            
            <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
              <h3 style={{ marginBottom: isMobile ? '12px' : '16px', fontSize: isMobile ? '16px' : '18px', fontWeight: '600' }}>Finance / Fees</h3>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
                gap: isMobile ? '12px' : '16px' 
              }}>
                {renderInput('CourseFees', 'Course Fees', 'number')}
                {renderInput('PaidStatus', 'Paid Status', 'number')}
                {renderInput('GstNo', 'GST Number')}
              </div>
            </div>
          </>
        )}
        
        {step === 2 && (
          <>
            <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
              <h3 style={{ marginBottom: isMobile ? '12px' : '16px', fontSize: isMobile ? '16px' : '18px', fontWeight: '600' }}>Business / Corporate Fields</h3>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
                gap: isMobile ? '12px' : '16px' 
              }}>
                {renderInput('ContactPersonName', 'Contact Person Name')}
                {renderInput('Designation', 'Designation')}
              </div>
            </div>
            
            <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
              <h3 style={{ marginBottom: isMobile ? '12px' : '16px', fontSize: isMobile ? '16px' : '18px', fontWeight: '600' }}>System / Metadata</h3>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
                gap: isMobile ? '12px' : '16px' 
              }}>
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
        
        <div style={{ 
          display: 'flex', 
          gap: isMobile ? '10px' : '12px', 
          justifyContent: 'flex-end',
          flexDirection: isMobile ? 'column-reverse' : 'row'
        }}>
          {step > 0 && (
            <button
              type="button"
              style={{
                padding: isMobile ? '12px' : '10px 20px',
                backgroundColor: '#f3f4f6',
                color: '#111827',
                border: '1px solid #e5e7eb',
                borderRadius: '6px',
                fontWeight: '500',
                cursor: 'pointer',
                fontSize: isMobile ? '16px' : '14px',
                width: isMobile ? '100%' : 'auto'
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
                padding: isMobile ? '12px' : '10px 20px',
                backgroundColor: '#3b82f6',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                fontWeight: '500',
                cursor: 'pointer',
                fontSize: isMobile ? '16px' : '14px',
                width: isMobile ? '100%' : 'auto'
              }}
              onClick={handleNext}
            >
              Next
            </button>
          ) : (
            <button
              type="submit"
              style={{
                padding: isMobile ? '12px' : '10px 20px',
                backgroundColor: '#10b981',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                fontWeight: '500',
                cursor: 'pointer',
                fontSize: isMobile ? '16px' : '14px',
                width: isMobile ? '100%' : 'auto'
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

export default Programs;