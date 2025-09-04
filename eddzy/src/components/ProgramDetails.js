import React from "react";
import { useLocation, useNavigate } from "react-router-dom";


export default function ProgramDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const program = location.state?.program;

  if (!program) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.errorCard}>
          <h2 style={styles.errorTitle}>Program Not Found</h2>
          <p style={styles.errorText}>No program details available. Please go back and try again.</p>
          <button 
            style={styles.backButton} 
            onClick={() => navigate(-1)}
            onMouseOver={(e) => (e.target.style.backgroundColor = styles.backButtonHover.backgroundColor)}
            onMouseOut={(e) => (e.target.style.backgroundColor = styles.backButton.backgroundColor)}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const styles = {
    container: {
      minHeight: "100vh",
      backgroundColor: "#ffffff",
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    },
    content: {
      padding: "calc(20px + var(--header-height, 85px)) 24px 60px",
      maxWidth: "1200px",
      margin: "0 auto",
      display: "grid",
      gridTemplateColumns: "1fr 320px",
      gap: "48px",
    },
    mainContent: {
      minWidth: 0, // Prevents grid overflow
    },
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
      fontSize: "32px",
      fontWeight: "700",
      color: "#1a1a1a",
      lineHeight: "1.2",
      marginBottom: "8px",
      letterSpacing: "-0.025em",
    },
    university: {
      fontSize: "18px",
      color: "#6b7280",
      marginBottom: "32px",
      fontWeight: "500",
    },
    heroImage: {
      width: "100%",
      height: "400px",
      objectFit: "cover",
      borderRadius: "12px",
      marginBottom: "32px",
      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    },
    metaInfo: {
      display: "flex",
      flexWrap: "wrap",
      gap: "24px",
      marginBottom: "32px",
      padding: "20px",
      backgroundColor: "#f8fafc",
      borderRadius: "12px",
      border: "1px solid #e2e8f0",
    },
    metaItem: {
      display: "flex",
      flexDirection: "column",
      gap: "4px",
    },
    metaLabel: {
      fontSize: "12px",
      fontWeight: "600",
      color: "#6b7280",
      textTransform: "uppercase",
      letterSpacing: "0.05em",
    },
    metaValue: {
      fontSize: "14px",
      color: "#1a1a1a",
      fontWeight: "500",
    },
    descriptionCard: {
      backgroundColor: "#ffffff",
      borderRadius: "12px",
      padding: "32px",
      border: "1px solid #e2e8f0",
      boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
    },
    descriptionTitle: {
      fontSize: "24px",
      fontWeight: "600",
      color: "#1a1a1a",
      marginBottom: "16px",
      paddingBottom: "12px",
      borderBottom: "2px solid #3b82f6",
      display: "inline-block",
    },
    descriptionText: {
      fontSize: "16px",
      lineHeight: "1.7",
      color: "#374151",
      margin: 0,
    },
    sidebar: {
      position: "sticky",
      top: "calc(var(--header-height, 85px) + 24px)",
      height: "fit-content",
    },
    enrollmentCard: {
      backgroundColor: "#ffffff",
      borderRadius: "16px",
      padding: "32px",
      border: "1px solid #e2e8f0",
      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    },
    priceSection: {
      textAlign: "center",
      marginBottom: "32px",
      paddingBottom: "24px",
      borderBottom: "1px solid #e2e8f0",
    },
    priceAmount: {
      fontSize: "36px",
      fontWeight: "700",
      color: "#1a1a1a",
      marginBottom: "4px",
    },
    pricePeriod: {
      fontSize: "14px",
      color: "#6b7280",
      fontWeight: "500",
    },
    detailsList: {
      display: "flex",
      flexDirection: "column",
      gap: "16px",
      marginBottom: "32px",
    },
    detailItem: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: "12px",
    },
    detailLabel: {
      fontSize: "14px",
      fontWeight: "600",
      color: "#374151",
      minWidth: "80px",
    },
    detailValue: {
      fontSize: "14px",
      color: "#1a1a1a",
      textAlign: "right",
      fontWeight: "500",
    },
    enrollButton: {
      width: "100%",
      padding: "16px 24px",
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
    enrollButtonHover: {
      backgroundColor: "#2563eb",
      transform: "translateY(-1px)",
      boxShadow: "0 6px 8px -1px rgba(59, 130, 246, 0.4)",
    },
    footer: {
      textAlign: "center",
      marginTop: "48px",
      padding: "24px",
      color: "#6b7280",
      fontSize: "14px",
      borderTop: "1px solid #e2e8f0",
    },
    errorContainer: {
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#f8fafc",
      padding: "24px",
    },
    errorCard: {
      backgroundColor: "#ffffff",
      borderRadius: "16px",
      padding: "48px",
      textAlign: "center",
      maxWidth: "400px",
      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
      border: "1px solid #e2e8f0",
    },
    errorTitle: {
      fontSize: "24px",
      fontWeight: "600",
      color: "#1a1a1a",
      marginBottom: "16px",
    },
    errorText: {
      fontSize: "16px",
      color: "#6b7280",
      marginBottom: "32px",
      lineHeight: "1.6",
    },
    backButton: {
      padding: "12px 24px",
      backgroundColor: "#3b82f6",
      color: "#ffffff",
      border: "none",
      borderRadius: "8px",
      fontSize: "14px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "background-color 0.2s ease",
    },
    backButtonHover: {
      backgroundColor: "#2563eb",
    },
  };

  // Responsive styles
  const mediaQuery = window.matchMedia('(max-width: 1024px)');
  if (mediaQuery.matches) {
    styles.content.gridTemplateColumns = "1fr";
    styles.content.gap = "32px";
    styles.sidebar.position = "static";
    styles.heroImage.height = "250px";
  }

  return (
    <div style={styles.container}>
      {localStorage.getItem("token") ? (
        <div style={styles.content}>
          <main style={styles.mainContent}>
            <nav style={styles.breadcrumb}>
              <span 
                style={styles.breadcrumbLink}
                onClick={() => navigate(-1)}
              >
                ← Back to Programs
              </span>
            </nav>

            <h1 style={styles.title}>{program.course_name}</h1>
            <p style={styles.university}>{program.university_name}</p>

            <img
              src={program.course_image}
              alt={program.course_name}
              style={styles.heroImage}
            />

            <div style={styles.metaInfo}>
              <div style={styles.metaItem}>
                <span style={styles.metaLabel}>Course</span>
                <span style={styles.metaValue}>{program.course || "N/A"}</span>
              </div>
              <div style={styles.metaItem}>
                <span style={styles.metaLabel}>Specialization</span>
                <span style={styles.metaValue}>{program.specialization || "N/A"}</span>
              </div>
              <div style={styles.metaItem}>
                <span style={styles.metaLabel}>Mode</span>
                <span style={styles.metaValue}>{program.mode_of_program || "N/A"}</span>
              </div>
              <div style={styles.metaItem}>
                <span style={styles.metaLabel}>Schedule</span>
                <span style={styles.metaValue}>{program.schedule_type || "N/A"}</span>
              </div>
            </div>

            <div style={styles.descriptionCard}>
              <h2 style={styles.descriptionTitle}>About This Program</h2>
              <p style={styles.descriptionText}>
                {program.description || "No description available for this program."}
              </p>
            </div>

            <div style={styles.footer}>
              <p>Thank you for your interest in this program</p>
            </div>
          </main>

          <aside style={styles.sidebar}>
            <div style={styles.enrollmentCard}>
              <div style={styles.priceSection}>
                <div style={styles.priceAmount}>
                  ₹{program.price_amount || "N/A"}
                </div>
                <div style={styles.pricePeriod}>
                  per {program.price_period || "N/A"}
                </div>
              </div>

              <div style={styles.detailsList}>
                <div style={styles.detailItem}>
                  <span style={styles.detailLabel}>Duration:</span>
                  <span style={styles.detailValue}>
                    {program.duration_value || "N/A"} {program.duration_unit || ""}
                  </span>
                </div>
                <div style={styles.detailItem}>
                  <span style={styles.detailLabel}>Eligibility:</span>
                  <span style={styles.detailValue}>{program.eligibility || "N/A"}</span>
                </div>
                <div style={styles.detailItem}>
                  <span style={styles.detailLabel}>Deadline:</span>
                  <span style={styles.detailValue}>{program.deadline || "N/A"}</span>
                </div>
              </div>

              <button 
                style={styles.enrollButton}
                onClick={() => navigate("/enroll", { state: { program } })}
                onMouseOver={(e) => {
                  Object.assign(e.target.style, styles.enrollButtonHover);
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = styles.enrollButton.backgroundColor;
                  e.target.style.transform = "none";
                  e.target.style.boxShadow = styles.enrollButton.boxShadow;
                }}
              >
                Enroll Now
              </button>
            </div>
          </aside>
        </div>
      ) : (
        <div style={styles.errorContainer}>
          <div style={styles.errorCard}>
            <h2 style={styles.errorTitle}>Authentication Required</h2>
            <p style={styles.errorText}>Please log in to access this page.</p>
            <button
              style={styles.backButton}
              onClick={() => navigate("/student-login")}
              onMouseOver={(e) => (e.target.style.backgroundColor = styles.backButtonHover.backgroundColor)}
              onMouseOut={(e) => (e.target.style.backgroundColor = styles.backButton.backgroundColor)}
            >
              Go to Login
            </button>
          </div>
        </div>
      )}
    </div>
  );
}