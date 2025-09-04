import React, { useEffect, useMemo, useState } from "react";
import { BASE_URL } from "../../config";

// Manage Jobs page for Superadmin
// Superadmin page to manage Jobs (CRUD) using existing /api/jobs endpoints
// - No new backend tables or pages required
// - Uses POST /api/jobs, PUT /api/jobs/:id, DELETE /api/jobs/:id, GET /api/jobs
// - Simple Bootstrap UI with table + modal form

const API_BASE = `${BASE_URL}/api`;

const defaultJob = {
  title: "",
  location: "",
  experience: "",
  company: "",
  apply_url: "",
  details_url: "",
  role: "",
  description: "",
  skills: "",
  responsibilities: "",
  type: "",
  education: "",
};

export default function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultJob);
  const [editingId, setEditingId] = useState(null); // null = creating, number = editing
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter((j) =>
      [j.title, j.company, j.location, j.experience, j.role, j.type]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [jobs, query]);

  const fetchJobs = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/jobs`);
      if (!res.ok) throw new Error("Failed to load jobs");
      const data = await res.json();
      setJobs(data);
    } catch (e) {
      setError(e.message || "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(defaultJob);
    setShowModal(true);
  };

  const openEdit = (job) => {
    setEditingId(job.id);
    setForm({
      title: job.title || "",
      location: job.location || "",
      experience: job.experience || "",
      company: job.company || "",
      apply_url: job.apply_url || "",
      details_url: job.details_url || "",
      role: job.role || "",
      description: job.description || "",
      skills: job.skills || "",
      responsibilities: job.responsibilities || "",
      type: job.type || "",
      education: job.education || "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setForm(defaultJob);
    setEditingId(null);
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const validate = () => {
    if (!form.title.trim()) return "Title is required";
    if (!form.location.trim()) return "Location is required";
    return "";
  };

  const saveJob = async () => {
    const v = validate();
    if (v) {
      alert(v);
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form };
      // Normalize empties to empty string, backend handles null defaults
      Object.keys(payload).forEach((k) => {
        if (payload[k] === undefined) payload[k] = "";
      });

      let res;
      if (editingId) {
        res = await fetch(`${API_BASE}/jobs/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`${API_BASE}/jobs`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || "Failed to save job");
      }

      await fetchJobs();
      closeModal();
    } catch (e) {
      alert(e.message || "Failed to save job");
    } finally {
      setSaving(false);
    }
  };

  const deleteJob = async (job) => {
    if (!window.confirm(`Delete job: ${job.title}?`)) return;
    try {
      const res = await fetch(`${API_BASE}/jobs/${job.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete job");
      await fetchJobs();
    } catch (e) {
      alert(e.message || "Failed to delete job");
    }
  };

  return (
    <div className="container-fluid p-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h2 className="m-0">Manage Jobs</h2>
        <button className="btn btn-primary" onClick={openCreate}>
          <i className="fas fa-plus me-2" /> Add Job
        </button>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="row g-2 mb-3">
            <div className="col-12 col-md-6">
              <input
                className="form-control"
                placeholder="Search by title, company, location, role, type"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div>Loading...</div>
          ) : error ? (
            <div className="text-danger">{error}</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped align-middle">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Company</th>
                    <th>Location</th>
                    <th>Experience</th>
                    <th>Type</th>
                    <th>Education</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredJobs.length === 0 ? (
                    <tr><td colSpan={7} className="text-center">No jobs found</td></tr>
                  ) : (
                    filteredJobs.map((j) => (
                      <tr key={j.id}>
                        <td>{j.title}</td>
                        <td>{j.company}</td>
                        <td>{j.location}</td>
                        <td>{j.experience}</td>
                        <td>{j.type}</td>
                        <td>{j.education}</td>
                        <td>
                          <button className="btn btn-sm btn-outline-secondary me-2" onClick={() => openEdit(j)}>
                            <i className="fas fa-edit" />
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => deleteJob(j)}>
                            <i className="fas fa-trash" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal fade show" style={{ display: "block" }} tabIndex={-1}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editingId ? "Edit Job" : "Add Job"}</h5>
                <button type="button" className="btn-close" onClick={closeModal} disabled={saving} />
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Title *</label>
                    <input name="title" value={form.title} onChange={onChange} className="form-control" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Company</label>
                    <input name="company" value={form.company} onChange={onChange} className="form-control" />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Location *</label>
                    <input name="location" value={form.location} onChange={onChange} className="form-control" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Experience</label>
                    <input name="experience" value={form.experience} onChange={onChange} className="form-control" placeholder="e.g., 1-3 years" />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Work Type</label>
                    <input name="type" value={form.type} onChange={onChange} className="form-control" placeholder="e.g., Full-time / Remote" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Education</label>
                    <input name="education" value={form.education} onChange={onChange} className="form-control" placeholder="e.g., B.Tech / Any graduate" />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Apply URL</label>
                    <input name="apply_url" value={form.apply_url} onChange={onChange} className="form-control" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Details URL</label>
                    <input name="details_url" value={form.details_url} onChange={onChange} className="form-control" />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Role</label>
                    <input name="role" value={form.role} onChange={onChange} className="form-control" />
                  </div>

                  <div className="col-12">
                    <label className="form-label">Description</label>
                    <textarea name="description" value={form.description} onChange={onChange} className="form-control" rows={3} />
                  </div>

                  <div className="col-12">
                    <label className="form-label">Skills (comma separated)</label>
                    <input name="skills" value={form.skills} onChange={onChange} className="form-control" placeholder="e.g., React, Node.js, SQL" />
                  </div>

                  <div className="col-12">
                    <label className="form-label">Responsibilities (each in new line)</label>
                    <textarea name="responsibilities" value={form.responsibilities} onChange={onChange} className="form-control" rows={4} placeholder={"- Build UI\n- Write APIs"} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={closeModal} disabled={saving}>Cancel</button>
                <button className="btn btn-primary" onClick={saveJob} disabled={saving}>
                  {saving ? "Saving..." : (editingId ? "Save Changes" : "Create Job")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Backdrop for modal */}
      {showModal && <div className="modal-backdrop fade show"></div>}
    </div>
  );
}