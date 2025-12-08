

import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { BASE_URL } from "../config";

const API_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}/api`;

export default function JobsApply() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const job = state?.job;

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    years_experience: "",
    education: "",
    skills: "",
    current_company: "",
    previous_company: "",
    notice_period: "",
  });
  const [resume, setResume] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  // Check if user is authenticated and fetch profile data
  useEffect(() => {
    const isAuthenticated = !!localStorage.getItem("token");
    if (!isAuthenticated) {
      navigate("/student-login", { state: { from: "/jobs/apply", job } });
      return;
    }

    // Fetch profile data
    const fetchProfile = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setProfileError("Authentication token not found. Please login again.");
        setLoadingProfile(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE}/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch profile');
        }

        const profileData = await response.json();
        
        // Update form with profile data
        setForm(prev => ({
          ...prev,
          name: `${profileData.fname || ''} ${profileData.lname || ''}`.trim(),
          email: profileData.email || '',
          phone: profileData.phone || ''
        }));
      } catch (err) {
        setProfileError(err.message || "Error fetching profile data");
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
  }, [navigate, job]);

  if (!job) {
    return (
      <div style={{ padding: 24 }}>
        <h3>Job not found</h3>
        <button onClick={() => navigate(-1)}>Go Back</button>
      </div>
    );
  }

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg("");
    setError("");
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("email", form.email);
      fd.append("phone", form.phone);
      fd.append("years_experience", form.years_experience);
      fd.append("education", form.education);
      fd.append("skills", form.skills);
      fd.append("current_company", form.current_company);
      fd.append("previous_company", form.previous_company);
      fd.append("notice_period", form.notice_period);
      if (resume) fd.append("resume", resume);

      const res = await fetch(`${API_BASE}/jobs?action=apply&id=${job.id}`, {
        method: "POST",
        body: fd,
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.msg || "Failed to submit application");
      }
      
      // Show success message
      setMsg("Application submitted successfully!");
      setShowSuccess(true);
      
      // Reset form (keep name, email, phone)
      setForm(prev => ({
        ...prev,
        years_experience: "",
        education: "",
        skills: "",
        current_company: "",
        previous_company: "",
        notice_period: ""
      }));
      setResume(null);
      
      // Redirect to jobs page after 2 seconds
      setTimeout(() => {
        navigate('/jobs');
      }, 2000);
    } catch (err) {
      setError(err.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  const styles = {
    container: { maxWidth: 900, margin: "0 auto", padding: 24 },
    header: { marginBottom: 16 },
    card: { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 24 },
    grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
    full: { gridColumn: "1 / -1" },
    label: { fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 },
    input: { width: "100%", padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: 8 },
    textarea: { width: "100%", minHeight: 90, padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: 8, resize: "vertical" },
    file: { display: "block" },
    actions: { display: "flex", gap: 12, marginTop: 16 },
    primary: { padding: "12px 18px", background: "#3b82f6", color: "#fff", border: 0, borderRadius: 10, fontWeight: 700 },
    secondary: { padding: "12px 18px", background: "#f3f4f6", color: "#111827", border: "1px solid #e5e7eb", borderRadius: 10, fontWeight: 700 },
    ok: { marginTop: 12, color: "#065f46", background: "#ecfdf5", padding: 10, borderRadius: 8 },
    err: { marginTop: 12, color: "#991b1b", background: "#fee2e2", padding: 10, borderRadius: 8 },
    loading: { padding: 20, textAlign: "center", color: "#6b7280" },
    successOverlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1000,
    },
    successModal: {
      backgroundColor: "white",
      padding: "30px",
      borderRadius: "12px",
      textAlign: "center",
      maxWidth: "400px",
      width: "90%",
    },
    successIcon: {
      fontSize: "48px",
      color: "#10b981",
      marginBottom: "16px",
    },
    successTitle: {
      fontSize: "20px",
      fontWeight: "bold",
      marginBottom: "8px",
    },
    successMessage: {
      fontSize: "16px",
      color: "#6b7280",
      marginBottom: "16px",
    },
    redirectMessage: {
      fontSize: "14px",
      color: "#9ca3af",
      fontStyle: "italic",
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button style={styles.secondary} onClick={() => navigate(-1)}>← Back</button>
      </div>

      <div style={styles.card}>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 18, fontWeight: 800 }}>{job.title}</div>
          <div style={{ color: "#6b7280" }}>{job.company} {job.location ? `• ${job.location}` : ""}</div>
        </div>

        <h2 style={{ margin: "8px 0 16px", fontWeight: 700 }}>Apply for Job</h2>
        
        {/* Loading state */}
        {loadingProfile && (
          <div style={styles.loading}>
            Loading your profile information...
          </div>
        )}
        
        {/* Profile error state */}
        {profileError && (
          <div style={styles.err}>
            {profileError}
          </div>
        )}

        <form onSubmit={onSubmit}>
          <div style={styles.grid}>
            <div>
              <div style={styles.label}>Full Name</div>
              <input 
                required 
                name="name" 
                value={form.name} 
                onChange={onChange} 
                placeholder="Your full name" 
                style={styles.input}
                disabled={loadingProfile}
                readOnly
              />
            </div>
            <div>
              <div style={styles.label}>Email</div>
              <input 
                required 
                type="email" 
                name="email" 
                value={form.email} 
                onChange={onChange} 
                placeholder="you@example.com" 
                style={styles.input}
                disabled={loadingProfile}
                readOnly
              />
            </div>
            <div>
              <div style={styles.label}>Phone</div>
              <input 
                required 
                name="phone" 
                value={form.phone} 
                onChange={onChange} 
                placeholder="9876543210" 
                style={styles.input}
                disabled={loadingProfile}
                readOnly
              />
            </div>
            <div>
              <div style={styles.label}>Years of Experience</div>
              <input 
                name="years_experience" 
                value={form.years_experience} 
                onChange={onChange} 
                placeholder="e.g., 2" 
                style={styles.input} 
              />
            </div>
            <div>
              <div style={styles.label}>Current Company</div>
              <input 
                name="current_company" 
                value={form.current_company} 
                onChange={onChange} 
                placeholder="e.g., Google" 
                style={styles.input} 
              />
            </div>
            <div>
              <div style={styles.label}>Previous Company</div>
              <input 
                name="previous_company" 
                value={form.previous_company} 
                onChange={onChange} 
                placeholder="e.g., Microsoft" 
                style={styles.input} 
              />
            </div>
            <div>
              <div style={styles.label}>Notice Period (Days)</div>
              <input 
                name="notice_period" 
                value={form.notice_period} 
                onChange={onChange} 
                placeholder="e.g., 30, 60, 90" 
                style={styles.input} 
              />
            </div>
            <div style={styles.full}>
              <div style={styles.label}>Education</div>
              <input 
                name="education" 
                value={form.education} 
                onChange={onChange} 
                placeholder="e.g., B.Tech in CSE" 
                style={styles.input} 
              />
            </div>
            <div style={styles.full}>
              <div style={styles.label}>Skills</div>
              <textarea 
                name="skills" 
                value={form.skills} 
                onChange={onChange} 
                placeholder="List relevant skills" 
                style={styles.textarea} 
              />
            </div>
            <div style={styles.full}>
              <div style={styles.label}>Resume (PDF/DOC)</div>
              <input 
                type="file" 
                accept=".pdf,.doc,.docx" 
                style={styles.file} 
                onChange={(e) => setResume(e.target.files?.[0] || null)} 
              />
            </div>
          </div>

          <div style={styles.actions}>
            <button 
              type="submit" 
              style={styles.primary} 
              disabled={submitting || loadingProfile}
            >
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
            <button 
              type="button" 
              style={styles.secondary} 
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
          </div>
          {msg && <div style={styles.ok}>{msg}</div>}
          {error && <div style={styles.err}>{error}</div>}
        </form>
      </div>
      
      {/* Success Modal */}
      {showSuccess && (
        <div style={styles.successOverlay}>
          <div style={styles.successModal}>
            <div style={styles.successIcon}>✓</div>
            <div style={styles.successTitle}>Application Submitted!</div>
            <div style={styles.successMessage}>
              Your application has been successfully submitted to {job.company} for the {job.title} position.
            </div>
            <div style={styles.redirectMessage}>
              Redirecting to jobs page...
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
