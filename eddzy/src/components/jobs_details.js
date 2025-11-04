import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Badge } from "react-bootstrap";
import { BASE_URL } from "../config";

export default function JobsDetails() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const job = state?.job;

  const [fullJob, setFullJob] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Merge full details (if fetched) over the passed job
  const viewJob = useMemo(() => ({ ...(job || {}), ...(fullJob || {}) }), [job, fullJob]);

  useEffect(() => {
    // If minimal job data was passed, fetch full details
    if (!job) return;
    const missingDetailFields = !job.description && !job.skills && !job.responsibilities && !job.role && !job.type && !job.education;
    if (missingDetailFields && job.id) {
      (async () => {
        try {
          setLoading(true);
          setError("");
          const res = await fetch(`${BASE_URL}/api/jobs?action=details&id=${job.id}`);
          if (!res.ok) throw new Error("Failed to load job details");
          const data = await res.json();
          setFullJob(data);
        } catch (e) {
          setError(e.message || "Failed to load job details");
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [job]);

  // Function to handle apply button click with authentication check
  const handleApply = (job) => {
    const isAuthenticated = !!localStorage.getItem("token");
    if (!isAuthenticated) {
      navigate("/student-login", { state: { from: "/jobs/details", job } });
      return;
    }
    navigate('/jobs/apply', { state: { job } });
  };

  const styles = {
    container: { minHeight: "100vh", backgroundColor: "#fff", fontFamily: "Inter, system-ui, sans-serif" },
    content: { padding: "calc(20px + var(--header-height, 85px)) 24px 60px", maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 320px", gap: 48 },
    main: { minWidth: 0 },
    breadcrumb: { fontSize: 14, color: "#6b7280", marginBottom: 16, display: "flex", gap: 8 },
    breadcrumbLink: { color: "#3b82f6", cursor: "pointer" },
    title: { fontSize: 32, fontWeight: 800, color: "#111827", marginBottom: 6 },
    subtitle: { fontSize: 16, color: "#6b7280", marginBottom: 24 },
    badgeRow: { display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 24 },
    badge: { background: "#eef2ff", color: "#3730a3", padding: "6px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700 },
    card: { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 24, boxShadow: "0 1px 2px rgba(0,0,0,0.05)", marginBottom: 24 },
    sectionTitle: { fontSize: 18, fontWeight: 700, marginBottom: 12, color: "#111827" },
    text: { fontSize: 14, color: "#374151", lineHeight: 1.7 },
    list: { paddingLeft: 18, margin: 0 },
    skillsContainer: { display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 },
    skillBadge: { fontSize: 12, padding: "4px 10px", borderRadius: 16, fontWeight: 600 },
    sidebar: { position: "sticky", top: "calc(var(--header-height, 85px) + 24px)", height: "fit-content" },
    asideCard: { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 24, boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" },
    detailItem: { display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 14 },
    label: { color: "#6b7280", fontWeight: 600 },
    value: { color: "#111827", fontWeight: 600 },
    primary: { width: "100%", padding: "14px 20px", background: "#3b82f6", color: "#fff", border: 0, borderRadius: 12, fontWeight: 800, cursor: "pointer" },

    errorContainer: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8fafc", padding: 24 },
    errorCard: { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 48, textAlign: "center" },
    errorTitle: { fontSize: 24, fontWeight: 700, color: "#111827", marginBottom: 10 },
    errorText: { color: "#6b7280", marginBottom: 24 },
    backButton: { padding: "10px 16px", background: "#3b82f6", color: "#fff", border: 0, borderRadius: 8, fontWeight: 700 },
    backButtonHover: { backgroundColor: "#2563eb" },
  };

  if (!job) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.errorCard}>
          <h2 style={styles.errorTitle}>Job Not Found</h2>
          <p style={styles.errorText}>No job details available. Please go back and try again.</p>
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

  // Responsive
  if (window.matchMedia('(max-width: 1024px)').matches) {
    styles.content.gridTemplateColumns = '1fr';
    styles.sidebar = { position: 'static' };
  }

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <main style={styles.main}>
          <nav style={styles.breadcrumb}>
            <span style={styles.breadcrumbLink} onClick={() => navigate(-1)}>← Back to Jobs</span>
          </nav>

          {loading && <div style={{ marginBottom: 12 }}>Loading details…</div>}
          {error && <div style={{ marginBottom: 12, color: 'red' }}>{error}</div>}

          <h1 style={styles.title}>{viewJob.title}</h1>
          <div style={styles.subtitle}>{viewJob.company} {viewJob.location ? `• ${viewJob.location}` : ''}</div>

          <div style={styles.badgeRow}>
            {viewJob.role && <span style={styles.badge}>{viewJob.role}</span>}
            {viewJob.experience && <span style={styles.badge}>{viewJob.experience}</span>}
            {viewJob.type && <span style={styles.badge}>{viewJob.type}</span>}
            {viewJob.education && <span style={styles.badge}>{viewJob.education}</span>}
          </div>

          {viewJob.description && (
            <section style={styles.card}>
              <div style={styles.sectionTitle}>Job Description</div>
              <p style={styles.text}>{viewJob.description}</p>
            </section>
          )}

          {viewJob.skills && (
            <section style={styles.card}>
              <div style={styles.sectionTitle}>Skills</div>
              <div style={styles.skillsContainer}>
                {String(viewJob.skills).split(',').map((skill, i) => (
                  <Badge 
                    key={i} 
                    bg="warning" 
                    text="dark" 
                    style={styles.skillBadge}
                  >
                    {skill.trim()}
                  </Badge>
                ))}
              </div>
            </section>
          )}

          {viewJob.responsibilities && (
            <section style={styles.card}>
              <div style={styles.sectionTitle}>Responsibilities</div>
              <ul style={styles.list}>
                {String(viewJob.responsibilities).split('\n').map((s, i) => <li key={i} style={styles.text}>{s.trim()}</li>)}
              </ul>
            </section>
          )}
        </main>

        <aside style={styles.sidebar}>
          <div style={styles.asideCard}>
            <div style={styles.detailItem}><span style={styles.label}>Role</span><span style={styles.value}>{viewJob.role || '—'}</span></div>
            <div style={styles.detailItem}><span style={styles.label}>Experience</span><span style={styles.value}>{viewJob.experience || '—'}</span></div>
            <div style={styles.detailItem}><span style={styles.label}>Work Type</span><span style={styles.value}>{viewJob.type || '—'}</span></div>
            <div style={styles.detailItem}><span style={styles.label}>Education</span><span style={styles.value}>{viewJob.education || '—'}</span></div>
            <div style={styles.detailItem}><span style={styles.label}>Posted On</span><span style={styles.value}>{viewJob.created_at ? new Date(viewJob.created_at).toLocaleDateString() : '—'}</span></div>

            <button
              style={styles.primary}
              onClick={() => handleApply(viewJob)}
            >
              Apply Now
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}