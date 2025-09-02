import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";

export default function UploadProgram() {
  const navigate = useNavigate();

  const emptyForm = {
    id: null,
    university_name: "",
    course: "",
    course_name: "",
    colg_id: "",
    specialization: "",
    contact_no: "",
    whatsapp_no: "",
    duration_value: "",
    duration_unit: "months",
    schedule_type: "weekdays",
    mode_of_program: "offline",
    price_amount: "",
    price_period: "per_year",
    currency: "INR",
    course_image: null,
    university_logo: null,
    eligibility: "",
    language: "ENGLISH",
    deadline: "",
    description: "",
  };

  const [formData, setFormData] = useState(emptyForm);
  const [programs, setPrograms] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const isAuthenticated = !!localStorage.getItem('token');
    if (!isAuthenticated) {
      navigate('/student-login');
      return;
    }
    fetchPrograms();
  }, [navigate]);

  const fetchPrograms = async () => {
    try {
      const response = await fetch("http://13.202.103.156:5000/api/programs");
      const data = await response.json();
      setPrograms(data);
    } catch (error) {
      console.error("Error fetching programs:", error);
    }
  };

  const setField = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setField(name, files[0]);
    } else {
      setField(name, value);
    }
  };

  const allowDrag = (e) => e.preventDefault();
  const handleDrop = (e, key) => {
    e.preventDefault();
    const file = e.dataTransfer.files && e.dataTransfer.files.length ? e.dataTransfer.files[0] : null;
    if (file) setField(key, file);
  };

  const validate = () => {
    const req = ['university_name','course','course_name','contact_no','whatsapp_no','duration_value','price_amount'];
    const newErrors = {};
    req.forEach((k) => { if (!formData[k] || String(formData[k]).trim() === '') newErrors[k] = 'Required'; });
    if (formData.price_amount && Number(formData.price_amount) <= 0) newErrors.price_amount = 'Must be > 0';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const data = new FormData();
    Object.entries(formData).forEach(([k, v]) => {
      if (v !== null && v !== undefined) data.append(k, v);
    });

    try {
      setSubmitting(true);
      const url = isEditing ? `http://13.202.103.156:5000/api/programs/${formData.id}` : "http://13.202.103.156:5000/api/programs";
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, { method, body: data });
      if (response.ok) {
        alert(`${isEditing ? "Updated" : "Uploaded"} successfully!`);
        setFormData(emptyForm);
        setIsEditing(false);
        fetchPrograms();
      } else {
        const err = await response.json().catch(() => ({ msg: 'Failed' }));
        alert(err.msg || 'Failed to process request.');
      }
    } catch (error) {
      console.error("Error processing request:", error);
      alert("An error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (program) => {
    setFormData({
      id: program.id,
      university_name: program.university_name,
      course: program.course,
      course_name: program.course_name,
      colg_id: program.colg_id || "",
      specialization: program.specialization || "",
      contact_no: program.contact_no,
      whatsapp_no: program.whatsapp_no,
      duration_value: program.duration_value,
      duration_unit: program.duration_unit,
      schedule_type: program.schedule_type,
      mode_of_program: program.mode_of_program,
      price_amount: program.price_amount,
      price_period: program.price_period,
      currency: program.currency,
      course_image: null,
      university_logo: null,
      eligibility: program.eligibility || "",
      language: program.language || "ENGLISH",
      deadline: program.deadline || "",
      description: program.description || "",
    });
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reset = () => { setFormData(emptyForm); setErrors({}); setIsEditing(false); };

  const courseImgPreview = useMemo(() => formData.course_image instanceof File ? URL.createObjectURL(formData.course_image) : null, [formData.course_image]);
  const logoPreview = useMemo(() => formData.university_logo instanceof File ? URL.createObjectURL(formData.university_logo) : null, [formData.university_logo]);

  const styles = {
    container: { padding: "calc(20px + var(--header-height, 85px)) 20px 20px", maxWidth: "1200px", margin: "0 auto" },
    header: { textAlign: "center", marginBottom: "20px", color: "#3b3b62", fontSize: "32px", fontWeight: 800 },
    section: { background: "#fff", padding: 16, borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", marginBottom: 16 },
    sectionTitle: { margin: 0, marginBottom: 10, color: "#002147" },
    formGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 },
    group: { display: "flex", flexDirection: "column" },
    label: { fontWeight: 600, color: "#374151", marginBottom: 6 },
    input: { padding: "10px 12px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 14 },
    select: { padding: "10px 12px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 14 },
    fileZone: { border: "1.5px dashed #e5e7eb", borderRadius: 10, padding: 12, color: "#6b7280" },
    actions: { display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 12 },
    btn: { padding: "10px 16px", borderRadius: 8, fontWeight: 700, border: "1px solid #1976d2", color: "#1976d2", background: "#fff", cursor: "pointer" },
    primary: { background: "#1976d2", color: "#fff" },
    error: { color: "#d32f2f", fontSize: 12, marginTop: 4 },
    muted: { color: "#6b7280", fontSize: 12 },
    previewRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 8 },
    previewBox: { border: '1px solid #e5e7eb', borderRadius: 8, padding: 8, minHeight: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    listGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px,1fr))", gap: 16, marginTop: 20 },
    card: { background: "#fff", padding: 15, borderRadius: 8, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
    editBtn: { marginTop: 10, padding: '8px 14px', border: 'none', borderRadius: 6, cursor: 'pointer', background: '#20ad96', color: '#fff' },
  };

  const Field = ({ name, label, as = 'input', ...rest }) => (
    <div style={styles.group}>
      <label style={styles.label} htmlFor={name}>{label}</label>
      {as === 'select' ? (
        <select id={name} name={name} value={formData[name]} onChange={handleChange} style={styles.select} {...rest} />
      ) : as === 'textarea' ? (
        <textarea id={name} name={name} value={formData[name]} onChange={handleChange} style={{ ...styles.input, minHeight: 120 }} {...rest} />
      ) : (
        <input id={name} name={name} value={formData[name]} onChange={handleChange} style={styles.input} {...rest} />
      )}
      {errors[name] && <div style={styles.error}>{errors[name]}</div>}
    </div>
  );

  return (
    <div style={styles.container}>
      <h2 style={styles.header}>{isEditing ? 'Edit Program' : 'Upload Program'}</h2>
      {localStorage.getItem('token') ? (
        <>
          {/* Basic Info */}
          <form onSubmit={handleSubmit} encType="multipart/form-data">
            <section style={styles.section}>
              <h3 style={styles.sectionTitle}>Basic Details</h3>
              <div style={styles.formGrid}>
                <Field name="university_name" label="University Name" placeholder="e.g., Stanford University" required />
                <Field name="course" label="Course" placeholder="e.g., MBA" required />
                <Field name="course_name" label="Course Name" placeholder="e.g., Master of Business Administration" required />
                <Field name="colg_id" label="College Id" placeholder="e.g., COL-123" />
                <Field name="specialization" label="Specialization" placeholder="e.g., Finance" />
                <Field name="eligibility" label="Eligibility" placeholder="e.g., Min. 60% or equivalent" />
                <Field name="language" label="Language" as="select">
                  <option value="ENGLISH">English</option>
                  <option value="HINDI">Hindi</option>
                  <option value="OTHER">Other</option>
                </Field>
                <Field name="deadline" label="Application Deadline" type="date" />
              </div>
            </section>

            {/* Contact */}
            <section style={styles.section}>
              <h3 style={styles.sectionTitle}>Contacts</h3>
              <div style={styles.formGrid}>
                <Field name="contact_no" label="Contact No" placeholder="Primary contact" required />
                <Field name="whatsapp_no" label="WhatsApp No" placeholder="Support WhatsApp" required />
              </div>
            </section>

            {/* Schedule & Duration */}
            <section style={styles.section}>
              <h3 style={styles.sectionTitle}>Duration & Schedule</h3>
              <div style={styles.formGrid}>
                <Field name="duration_value" label="Duration Value" type="number" min="1" required />
                <Field name="duration_unit" label="Duration Unit" as="select">
                  <option value="weeks">Weeks</option>
                  <option value="months">Months</option>
                  <option value="years">Years</option>
                </Field>
                <Field name="schedule_type" label="Schedule Type" as="select">
                  <option value="weekdays">Weekdays</option>
                  <option value="weekends">Weekends</option>
                  <option value="both">Both</option>
                </Field>
                <Field name="mode_of_program" label="Mode of Program" as="select">
                  <option value="offline">Offline</option>
                  <option value="online">Online</option>
                  <option value="hybrid">Hybrid</option>
                </Field>
              </div>
            </section>

            {/* Pricing */}
            <section style={styles.section}>
              <h3 style={styles.sectionTitle}>Pricing</h3>
              <div style={styles.formGrid}>
                <Field name="price_amount" label="Amount" type="number" step="0.01" required />
                <Field name="price_period" label="Period" as="select">
                  <option value="per_year">Per Year</option>
                  <option value="per_semester">Per Semester</option>
                  <option value="total">Total</option>
                </Field>
                <Field name="currency" label="Currency" as="select">
                  <option value="INR">INR</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </Field>
              </div>
            </section>

            {/* Media Uploads */}
            <section style={styles.section}>
              <h3 style={styles.sectionTitle}>Images</h3>
              <div style={styles.formGrid}>
                <div style={styles.group}>
                  <label style={styles.label}>Course Image</label>
                  <div style={styles.fileZone} onDragOver={allowDrag} onDrop={(e)=>handleDrop(e,'course_image')}>
                    <input type="file" name="course_image" accept="image/*" onChange={handleChange} />
                    <div style={styles.muted}>Drag & drop or click to upload</div>
                  </div>
                </div>
                <div style={styles.group}>
                  <label style={styles.label}>University Logo</label>
                  <div style={styles.fileZone} onDragOver={allowDrag} onDrop={(e)=>handleDrop(e,'university_logo')}>
                    <input type="file" name="university_logo" accept="image/*" onChange={handleChange} />
                    <div style={styles.muted}>Drag & drop or click to upload</div>
                  </div>
                </div>
              </div>
              <div style={styles.previewRow}>
                <div style={styles.previewBox}>{courseImgPreview ? <img alt="course" src={courseImgPreview} style={{ maxWidth: '100%', maxHeight: 160 }} /> : <span style={styles.muted}>Course image preview</span>}</div>
                <div style={styles.previewBox}>{logoPreview ? <img alt="logo" src={logoPreview} style={{ maxWidth: '100%', maxHeight: 160 }} /> : <span style={styles.muted}>University logo preview</span>}</div>
              </div>
            </section>

            {/* Description */}
            <section style={styles.section}>
              <h3 style={styles.sectionTitle}>Description</h3>
              <Field name="description" label="Program Description" as="textarea" maxLength={2000} placeholder="Highlights, curriculum overview, outcomes, etc." />
              <div style={styles.muted}>{String(formData.description || '').length}/2000</div>
            </section>

            <section style={{ ...styles.section, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={styles.muted}>No new columns will be created. All fields map to existing backend parameters.</div>
              <div style={styles.actions}>
                <button type="button" style={styles.btn} onClick={reset} disabled={submitting}>Reset</button>
                <button type="submit" style={{ ...styles.btn, ...styles.primary }} disabled={submitting}>{submitting ? 'Submitting...' : (isEditing ? 'Update Program' : 'Upload Program')}</button>
              </div>
            </section>
          </form>

          {/* Existing programs */}
          <section style={styles.section}>
            <h3 style={styles.sectionTitle}>Programs</h3>
            <div style={styles.listGrid}>
              {programs.map((program) => (
                <div key={program.id} style={styles.card}>
                  <h3 style={{ marginTop: 0 }}>{program.course_name}</h3>
                  <p style={styles.muted}>University: {program.university_name}</p>
                  <p style={styles.muted}>Duration: {program.duration_value} {program.duration_unit}</p>
                  <p><strong>Price:</strong> {program.currency || 'INR'} {program.price_amount}/{program.price_period}</p>
                  <button style={styles.editBtn} onClick={() => handleEdit(program)}>Edit</button>
                </div>
              ))}
              {!programs.length && <div style={styles.muted}>No programs found.</div>}
            </div>
          </section>
        </>
      ) : (
        <div>Please login to continue.</div>
      )}
    </div>
  );
}