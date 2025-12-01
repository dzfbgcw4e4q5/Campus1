import React, { useEffect, useMemo, useState } from "react";
import { BASE_URL } from "../../config";
import { Tabs, Tab, Modal, Spinner, Card, Badge, Button, Row, Col } from "react-bootstrap";
import { FaUser, FaBriefcase, FaEnvelope, FaPhone, FaEye, FaDownload, FaEdit, FaTrash, FaPlus, FaTimes, FaExternalLinkAlt, FaInfoCircle } from "react-icons/fa";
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

const defaultUser = {
  name: "",
  email: "",
  phone: "",
  years_experience: "",
  education: "",
  skills: "",
};

// User Detail Modal Component
const UserDetailModal = ({ show, user, jobDetails, onClose }) => {
  const [showAllUserSkills, setShowAllUserSkills] = useState(false);
  const [showAllJobSkills, setShowAllJobSkills] = useState(false);

  if (!user) return null;

  // Process user skills
  const userSkills = user.skills ? user.skills.split(',').map(skill => skill.trim()) : [];
  const displayedUserSkills = showAllUserSkills ? userSkills : userSkills.slice(0, 10);
  const hasMoreUserSkills = userSkills.length > 10;

  // Process job skills
  const jobSkills = jobDetails?.skills ? jobDetails.skills.split(',').map(skill => skill.trim()) : [];
  const displayedJobSkills = showAllJobSkills ? jobSkills : jobSkills.slice(0, 10);
  const hasMoreJobSkills = jobSkills.length > 10;

  return (
    <Modal 
      show={show} 
      onHide={onClose} 
      centered 
      size="xl"
      className="user-detail-modal"
      dialogClassName="modal-90w"
    >
      <Modal.Header closeButton className="bg-gradient-primary text-white border-0">
        <Modal.Title className="d-flex align-items-center">
          <div className="bg-white rounded-circle p-2 me-3">
            <FaUser className="text-primary fs-4" />
          </div>
          <div>
            <h4 className="mb-0">Applicant Details</h4>
            <small className="opacity-75">ID: {user.id}</small>
          </div>
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body className="p-0">
        <div className="row g-0">
          {/* User Details Section */}
          <div className="col-lg-5 bg-gradient-light p-4 p-md-5 border-end">
            <div className="d-flex align-items-center mb-4">
              <div className="bg-primary rounded-circle p-3 me-3">
                <FaUser className="text-white fs-5" />
              </div>
              <h5 className="text-primary mb-0">Personal Information</h5>
            </div>
            
            <div className="info-card mb-4 p-3 bg-white rounded shadow-sm">
              <div className="mb-3">
                <h6 className="text-muted mb-1">Full Name</h6>
                <p className="fw-bold fs-5 mb-0">{user.name}</p>
              </div>
              
              <div className="mb-3">
                <h6 className="text-muted mb-1">Email Address</h6>
                <p className="d-flex align-items-center mb-0">
                  <FaEnvelope className="text-primary me-2" />
                  {user.email}
                </p>
              </div>
              
              <div className="mb-3">
                <h6 className="text-muted mb-1">Phone Number</h6>
                <p className="d-flex align-items-center mb-0">
                  <FaPhone className="text-primary me-2" />
                  {user.phone}
                </p>
              </div>
              
              <div className="mb-3">
                <h6 className="text-muted mb-1">Experience</h6>
                <p className="mb-0">
                  <Badge bg="info" className="me-2">
                    {user.years_experience || "Not specified"}
                  </Badge>
                  <span className="text-muted">years</span>
                </p>
              </div>
              
              <div className="mb-3">
                <h6 className="text-muted mb-1">Education</h6>
                <p className="mb-0">{user.education || "Not specified"}</p>
              </div>
            </div>
            
            <div className="info-card p-3 bg-white rounded shadow-sm">
              <h6 className="text-muted mb-3">Skills</h6>
              <div className="d-flex flex-wrap gap-2 mb-2">
                {displayedUserSkills.length > 0 ? 
                  displayedUserSkills.map((skill, idx) => (
                    <Badge key={idx} bg="secondary" pill className="skill-badge">
                      {skill}
                    </Badge>
                  )) : 
                  <span className="text-muted">Not specified</span>
                }
              </div>
              {hasMoreUserSkills && (
                <Button 
                  variant="link" 
                  className="p-0 mt-2 btn-sm text-primary fw-bold"
                  onClick={() => setShowAllUserSkills(!showAllUserSkills)}
                >
                  {showAllUserSkills ? "Show Less" : `Show More (${userSkills.length - 10} more)`}
                </Button>
              )}
            </div>
            
            <div className="info-card p-3 bg-white rounded shadow-sm mt-4">
              <h6 className="text-muted mb-3">Resume</h6>
              {user.has_resume ? (
                <div className="d-flex flex-column flex-sm-row gap-2">
                  <Button 
                    variant="outline-primary" 
                    size="sm"
                    className="d-flex align-items-center justify-content-center"
                    href={`${API_BASE}/job-users/${user.id}/resume`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FaEye className="me-1" /> View
                  </Button>
                  <Button 
                    variant="outline-success" 
                    size="sm"
                    className="d-flex align-items-center justify-content-center"
                    href={`${API_BASE}/job-users/${user.id}/resume`}
                    download={user.resume_filename || "resume"}
                  >
                    <FaDownload className="me-1" /> Download
                  </Button>
                </div>
              ) : (
                <p className="text-muted mb-0">No resume uploaded</p>
              )}
            </div>
          </div>
          
          {/* Job Details Section */}
          <div className="col-lg-7 p-4 p-md-5">
            <div className="d-flex align-items-center mb-4">
              <div className="bg-primary rounded-circle p-3 me-3">
                <FaBriefcase className="text-white fs-5" />
              </div>
              <h5 className="text-primary mb-0">Applied Position</h5>
            </div>
            
            <Card className="border-0 shadow-sm mb-4">
              <Card.Header className="bg-gradient-primary text-white border-0">
                <h4 className="mb-0">{jobDetails?.title || user.job_title || "Position Details"}</h4>
              </Card.Header>
              <Card.Body className="p-4">
                <Row className="mb-4">
                  <Col md={6} className="mb-3 mb-md-0">
                    <h6 className="text-muted mb-1">Company</h6>
                    <p className="fw-bold mb-0">{jobDetails?.company || "Not specified"}</p>
                  </Col>
                  <Col md={6}>
                    <h6 className="text-muted mb-1">Location</h6>
                    <p className="fw-bold mb-0">{jobDetails?.location || "Not specified"}</p>
                  </Col>
                </Row>
                
                <Row className="mb-4">
                  <Col md={6} className="mb-3 mb-md-0">
                    <h6 className="text-muted mb-1">Experience Required</h6>
                    <p className="mb-0">
                      <Badge bg="info" className="me-2">
                        {jobDetails?.experience || "Not specified"}
                      </Badge>
                    </p>
                  </Col>
                  <Col md={6}>
                    <h6 className="text-muted mb-1">Job Type</h6>
                    <p className="mb-0">
                      <Badge bg="success">
                        {jobDetails?.type || "Not specified"}
                      </Badge>
                    </p>
                  </Col>
                </Row>
                
                <div className="mb-4">
                  <h6 className="text-muted mb-2">Education Required</h6>
                  <p className="mb-0">{jobDetails?.education || "Not specified"}</p>
                </div>
                
                <div className="mb-4">
                  <h6 className="text-muted mb-2">Job Description</h6>
                  <p className="mb-0">{jobDetails?.description || "No description available"}</p>
                </div>
                
                {/* Updated section for application URLs - showing as plain text links */}
                <div className="mb-4">
                  <h6 className="text-muted mb-2">Application Links</h6>
                  <div className="d-flex flex-column gap-2">
                    {jobDetails?.apply_url && (
                      <div>
                        <small className="text-muted me-2">Apply URL:</small>
                        <a 
                          href={jobDetails.apply_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary text-break"
                        >
                          {jobDetails.apply_url}
                        </a>
                      </div>
                    )}
                    {jobDetails?.details_url && (
                      <div>
                        <small className="text-muted me-2">Details URL:</small>
                        <a 
                          href={jobDetails.details_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-info text-break"
                        >
                          {jobDetails.details_url}
                        </a>
                      </div>
                    )}
                    {!jobDetails?.apply_url && !jobDetails?.details_url && (
                      <span className="text-muted">No URLs available</span>
                    )}
                  </div>
                </div>
                
                <div className="mb-4">
                  <h6 className="text-muted mb-2">Required Skills</h6>
                  <div className="d-flex flex-wrap gap-2 mb-2">
                    {displayedJobSkills.length > 0 ? 
                      displayedJobSkills.map((skill, idx) => (
                        <Badge key={idx} bg="warning" text="dark" className="skill-badge">
                          {skill}
                        </Badge>
                      )) : 
                      <span className="text-muted">Not specified</span>
                    }
                  </div>
                  {hasMoreJobSkills && (
                    <Button 
                      variant="link" 
                      className="p-0 mt-2 btn-sm text-primary fw-bold"
                      onClick={() => setShowAllJobSkills(!showAllJobSkills)}
                    >
                      {showAllJobSkills ? "Show Less" : `Show More (${jobSkills.length - 10} more)`}
                    </Button>
                  )}
                </div>
                
                <div>
                  <h6 className="text-muted mb-2">Responsibilities</h6>
                  {jobDetails?.responsibilities ? (
                    <ul className="mb-0">
                      {jobDetails.responsibilities.split('\n').map((item, idx) => (
                        <li key={idx}>{item.replace(/^- /, '')}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted mb-0">No responsibilities listed</p>
                  )}
                </div>
              </Card.Body>
            </Card>
            
            <div className="text-center mt-4">
              <small className="text-muted">
                Applied on: {user.applied_at ? new Date(user.applied_at).toLocaleString() : "Unknown"}
              </small>
            </div>
          </div>
        </div>
      </Modal.Body>
      
      <Modal.Footer className="bg-light border-0">
        <Button variant="secondary" onClick={onClose} className="px-4">
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultJob);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");

  const [activeTab, setActiveTab] = useState("jobs");
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState(defaultUser);
  const [userFormErrors, setUserFormErrors] = useState({});
  const [userSaving, setUserSaving] = useState(false);
  
  // New state for user detail modal
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserDetailModal, setShowUserDetailModal] = useState(false);
  const [selectedJobDetails, setSelectedJobDetails] = useState(null);
  const [jobDetailsLoading, setJobDetailsLoading] = useState(false);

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

  const fetchUsers = async () => {
    setUsersLoading(true);
    setUsersError("");
    try {
      const res = await fetch(`${API_BASE}/job-users`);
      if (!res.ok) throw new Error("Failed to load users");
      const data = await res.json();
      setUsers(data);
    } catch (e) {
      setUsersError(e.message || "Failed to load users");
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchJobDetails = async (jobId) => {
    setJobDetailsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/jobs?action=details&id=${jobId}`);
      if (!res.ok) throw new Error("Failed to load job details");
      const data = await res.json();
      setSelectedJobDetails(data);
    } catch (e) {
      console.error(e);
      setSelectedJobDetails(null);
    } finally {
      setJobDetailsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    if (activeTab === "users") fetchUsers();
  }, [activeTab]);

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

  const openUserEdit = (user) => {
    setEditingUser(user);
    setUserForm({ ...user });
    setShowUserModal(true);
    setUserFormErrors({});
  };
  
  const closeUserModal = () => {
    if (userSaving) return;
    setShowUserModal(false);
    setEditingUser(null);
    setUserForm(defaultUser);
    setUserFormErrors({});
  };
  
  const handleUserChange = (e) => {
    const { name, value } = e.target;
    setUserForm((f) => ({ ...f, [name]: value }));
  };
  
  const validateUserForm = () => {
    const errs = {};
    if (!userForm.name?.trim()) errs.name = "Name required";
    if (!userForm.email?.trim()) errs.email = "Email required";
    if (!userForm.phone?.trim()) errs.phone = "Phone required";
    return errs;
  };
  
  const saveUser = async (e) => {
    e.preventDefault();
    const errs = validateUserForm();
    if (Object.keys(errs).length) {
      setUserFormErrors(errs);
      return;
    }
    setUserSaving(true);
    try {
      const url = `${API_BASE}/job-users/${editingUser.id}`;
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userForm),
      });
      if (!res.ok) throw new Error(await res.text());
      setShowUserModal(false);
      await fetchUsers();
    } catch (e) {
      setUserFormErrors((prev) => ({ ...prev, submit: e.message || "Failed to update" }));
    } finally {
      setUserSaving(false);
    }
  };
  
  const deleteUser = async (user) => {
    if (!window.confirm(`Delete user: ${user.name}?`)) return;
    try {
      const url = `${API_BASE}/job-users/${user.id}`;
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      await fetchUsers();
    } catch (e) {
      alert(e.message || "Delete failed");
    }
  };
  
  // New function to open user detail modal
  const openUserDetail = async (user) => {
    setSelectedUser(user);
    setShowUserDetailModal(true);
    
    // Fetch job details if we have a job_id
    if (user.job_id) {
      await fetchJobDetails(user.job_id);
    } else {
      setSelectedJobDetails(null);
    }
  };
  
  // New function to close user detail modal
  const closeUserDetailModal = () => {
    setShowUserDetailModal(false);
    setSelectedUser(null);
    setSelectedJobDetails(null);
  };

  return (
    <div className="container-fluid p-4">
      <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-4">
        <Tab eventKey="jobs" title="Jobs">
          <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4">
            <h2 className="m-0 mb-3 mb-md-0">Manage Jobs</h2>
            <button className="btn btn-primary d-flex align-items-center" onClick={openCreate}>
              <FaPlus className="me-2" /> Add Job
            </button>
          </div>

          <div className="card shadow-sm">
            <div className="card-body">
              <div className="row g-2 mb-4">
                <div className="col-12 col-md-6">
                  <input
                    className="form-control form-control-lg"
                    placeholder="Search by title, company, location, role, type"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
              </div>

              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" className="me-2" />
                  <span>Loading jobs...</span>
                </div>
              ) : error ? (
                <div className="text-danger py-5 text-center">{error}</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Title</th>
                        <th>Company</th>
                        <th>Location</th>
                        <th>Experience</th>
                        <th>Type</th>
                        <th>Education</th>
                        <th className="text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredJobs.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-4 text-muted">
                            No jobs found
                          </td>
                        </tr>
                      ) : (
                        filteredJobs.map((j) => (
                          <tr key={j.id}>
                            <td className="fw-bold">{j.title}</td>
                            <td>{j.company}</td>
                            <td>{j.location}</td>
                            <td>{j.experience}</td>
                            <td>
                              <Badge bg="success">{j.type}</Badge>
                            </td>
                            <td>{j.education}</td>
                            <td className="text-center">
                              <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(j)}>
                                <FaEdit />
                              </button>
                              <button className="btn btn-sm btn-outline-danger" onClick={() => deleteJob(j)}>
                                <FaTrash />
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

          {/* Job Modal */}
          {showModal && (
            <div className="modal fade show" style={{ display: "block" }} tabIndex={-1}>
              <div className="modal-dialog modal-lg modal-dialog-scrollable">
                <div className="modal-content">
                  <div className="modal-header bg-primary text-white">
                    <h5 className="modal-title">{editingId ? "Edit Job" : "Add Job"}</h5>
                    <button type="button" className="btn-close btn-close-white" onClick={closeModal} disabled={saving} />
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
                          <input
                          name="experience"
                          value={form.experience}
                          placeholder="e.g., 1-3 or 1.5-2.5"
                          onChange={(e) => {
                            let v = e.target.value;

                            // Allow ONLY digits, dot, dash, letters, spaces
                            v = v.replace(/[^0-9a-zA-Z.\-\s]/g, "");

                            // Block negative values
                            if (v.startsWith("-")) return;

                            // ❌ Block large continuous numbers like 111111, 999999
                            if (/^\d{3,}$/.test(v)) return;

                            // ❌ Block long second part after hyphen (22..., 3333...)
                            if (/^\d{1,2}-\d{3,}$/.test(v)) return;

                            // ❌ Block multiple hyphens
                            if ((v.match(/-/g) || []).length > 1) return;

                            // ❌ Block more than 2 digits before hyphen
                            if (/^\d{3,}-/.test(v)) return;

                            // ❌ Allow only ONE dot per number part (1.5 or 1.2.3 is optional)
                            const parts = v.split("-");
                            for (let p of parts) {
                              if ((p.match(/\./g) || []).length > 2) return; // allow max 2 dots per part
                              if (/^\d{3,}$/.test(p)) return; // block 111, 222
                            }

                            setForm((prev) => ({ ...prev, experience: v }));
                          }}
                          className="form-control"
                        />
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

          {showModal && <div className="modal-backdrop fade show"></div>}
        </Tab>
        
        <Tab eventKey="users" title="Users">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4">
            <h2 className="mb-0 mb-3 mb-md-0 fw-bold text-dark">👥 Job Applicants</h2>
          </div>
          
          {usersError && (
            <div className="alert alert-danger mb-4">{usersError}</div>
          )}
          
          {usersLoading ? (
            <div className="text-center py-5">
              <Spinner animation="border" className="me-2" />
              <span>Loading applicants...</span>
            </div>
          ) : users.length === 0 ? (
            <div className="text-center text-muted py-5 bg-light rounded">
              <h4>No applicants found</h4>
              <p>There are no job applicants at the moment.</p>
            </div>
          ) : (
            <div className="card shadow-sm">
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>#</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Job Title</th>
                        {/* <th className="text-center">Actions</th> */}
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user, idx) => (
                        <tr 
                          key={user.id} 
                          className="cursor-pointer" 
                          onClick={() => openUserDetail(user)}
                        >
                          <td>{idx + 1}</td>
                          <td className="fw-bold">{user.name}</td>
                          <td>{user.email}</td>
                          <td>{user.job_title || "-"}</td>
                          {/* <td className="text-center" onClick={(e) => e.stopPropagation()}>
                            <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openUserEdit(user)}>
                              <FaEdit />
                            </button>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => deleteUser(user)}>
                              <FaTrash />
                            </button>
                          </td> */}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
          
          {/* User Detail Modal */}
          <UserDetailModal 
            show={showUserDetailModal} 
            user={selectedUser} 
            jobDetails={selectedJobDetails}
            onClose={closeUserDetailModal} 
          />
          
          {/* User Edit Modal */}
          <Modal show={showUserModal} onHide={closeUserModal} centered size="md">
            <form onSubmit={saveUser} noValidate>
              <Modal.Header closeButton className="bg-primary text-white">
                <Modal.Title>Edit User</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                {userFormErrors.submit && (
                  <div className="alert alert-danger mb-3">{userFormErrors.submit}</div>
                )}
                <div className="mb-3">
                  <label className="form-label">Name *</label>
                  <input name="name" value={userForm.name || ""} onChange={handleUserChange} className="form-control" />
                  {userFormErrors.name && <div className="text-danger small mt-1">{userFormErrors.name}</div>}
                </div>
                <div className="mb-3">
                  <label className="form-label">Email *</label>
                  <input name="email" value={userForm.email || ""} onChange={handleUserChange} className="form-control" />
                  {userFormErrors.email && <div className="text-danger small mt-1">{userFormErrors.email}</div>}
                </div>
                <div className="mb-3">
                  <label className="form-label">Phone *</label>
                  <input name="phone" value={userForm.phone || ""} onChange={handleUserChange} className="form-control" />
                  {userFormErrors.phone && <div className="text-danger small mt-1">{userFormErrors.phone}</div>}
                </div>
                <div className="mb-3">
                  <label className="form-label">Years of Experience</label>
                  <input name="years_experience" value={userForm.years_experience || ""} onChange={handleUserChange} className="form-control" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Education</label>
                  <input name="education" value={userForm.education || ""} onChange={handleUserChange} className="form-control" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Skills</label>
                  <input name="skills" value={userForm.skills || ""} onChange={handleUserChange} className="form-control" />
                </div>
              </Modal.Body>
              <Modal.Footer>
                <button className="btn btn-secondary" onClick={closeUserModal} disabled={userSaving} type="button">Cancel</button>
                <button className="btn btn-primary" type="submit" disabled={userSaving}>
                  {userSaving ? "Saving..." : "Update"}
                </button>
              </Modal.Footer>
            </form>
          </Modal>
        </Tab>
      </Tabs>
      
      <style jsx>{`
        .bg-gradient-primary {
          background: linear-gradient(45deg, #4e73df, #224abe);
        }
        .bg-gradient-light {
          background: linear-gradient(45deg, #f8f9fc, #e9ecef);
        }
        .skill-badge {
          font-size: 0.75rem;
          padding: 0.4em 0.8em;
        }
        .info-card {
          transition: transform 0.2s;
        }
        .info-card:hover {
          transform: translateY(-2px);
        }
        @media (max-width: 768px) {
          .modal-90w {
            max-width: 95%;
            margin: 10px auto;
          }
          .user-detail-modal .modal-body {
            padding: 1rem;
          }
          .user-detail-modal .modal-footer {
            padding: 0.5rem 1rem;
          }
        }
      `}</style>
    </div>
  );
}