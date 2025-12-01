import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { BASE_URL } from "../config";

const API_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}/api`;

export default function InstitueApply() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const institute = state?.institute || null;
  const userProfile = state?.userProfile || null; // Get the passed userProfile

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
  const [error, setError] = useState("");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  // Check if userProfile is passed and use it
  useEffect(() => {
    if (userProfile) {
      // Use the passed profile data
      setForm(prev => ({
        ...prev,
        name: userProfile.name || "",
        email: userProfile.email || "",
        phone: userProfile.phone || ""
      }));
      setLoadingProfile(false);
    } else {
      // Fetch profile data if not passed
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
    }
  }, [userProfile]); // Only re-run if userProfile changes

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };
// In the onSubmit function, after successful submission:
const onSubmit = async (e) => {
  e.preventDefault();
  setSubmitting(true);
  setMsg("");
  setError("");
  try {
    const payload = {
      institute_id: institute?.id || null,
      institute_title: institute?.title || "",
      ...form,
    };
    const res = await fetch(`${API_BASE}/institue-details`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error((await res.json()).msg || "Failed to submit");
    
    // Show success message
    setMsg("Application submitted successfully!");
    setShowSuccess(true);
    
    // Reset form
    setForm({
      name: userProfile?.name || "",
      email: userProfile?.email || "",
      phone: userProfile?.phone || "",
      current_company: "",
      previous_company: "",
      skills: "",
      notice_period: "",
    });
    
    // Redirect to institute page after 2 seconds
    setTimeout(() => {
      navigate('/institutes');
    }, 2000);
  } catch (err) {
    if (err.message.includes('already applied')) {
      setError("You have already applied to this institute.");
      // Redirect to institutes page after showing error
      setTimeout(() => {
        navigate('/institutes');
      }, 3000);
    } else {
      setError(err.message || "Submission failed");
    }
  } finally {
    setSubmitting(false);
  }
};

  const styles = {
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
        <button style={styles.back} onClick={() => navigate(-1)}>← Back</button>
      </div>

      <div style={styles.card}>
        {institute ? (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{institute.title}</div>
            <div style={{ color: "#6b7280" }}>{institute.description || ""}</div>
          </div>
        ) : null}

        <h2 style={{ margin: "8px 0 16px", fontWeight: 700 }}>Apply to Institute</h2>
        
        {/* Loading state */}
        {loadingProfile && (
          <div style={styles.loading}>
            Loading your profile information...
          </div>
        )}
        
        {/* Profile error state */}
        {profileError && (
          <div style={styles.alertErr}>
            {profileError}
          </div>
        )}

        <form onSubmit={onSubmit}>
          <div style={styles.grid}>
            <div>
              <div style={styles.label}>Name</div>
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
              <div style={styles.label}>Currently Working At</div>
              <input
                name="current_company"
                value={form.current_company}
                onChange={onChange}
                placeholder="Company name"
                style={styles.input}
              />
            </div>
            <div>
              <div style={styles.label}>Previously Worked</div>
              <input
                name="previous_company"
                value={form.previous_company}
                onChange={onChange}
                placeholder="Previous company"
                style={styles.input}
              />
            </div>
            <div style={styles.full}>
              <div style={styles.label}>Skills</div>
              <textarea
                name="skills"
                value={form.skills}
                onChange={onChange}
                placeholder="List your key skills"
                style={styles.textarea}
              />
            </div>
            <div>
              <div style={styles.label}>Notice Period</div>
              <input
                name="notice_period"
                value={form.notice_period}
                onChange={onChange}
                placeholder="e.g., 15 days / 30 days / Immediate"
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.actions}>
            <button type="submit" style={styles.submit} disabled={submitting || loadingProfile}>
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
            <button type="button" style={styles.back} onClick={() => navigate(-1)}>Cancel</button>
          </div>
          {msg && <div style={styles.alertOk}>{msg}</div>}
          {error && <div style={styles.alertErr}>{error}</div>}
        </form>
      </div>
      
      {/* Success Modal */}
      {showSuccess && (
        <div style={styles.successOverlay}>
          <div style={styles.successModal}>
            <div style={styles.successIcon}>✓</div>
            <div style={styles.successTitle}>Application Submitted!</div>
            <div style={styles.successMessage}>
              Your application has been successfully submitted to {institute?.title || "the institute"}.
            </div>
            <div style={styles.redirectMessage}>
              Redirecting to institutes page...
            </div>
          </div>
        </div>
      )}
    </div>
  );
}