import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Programs.css";
import Sidebar from "./Sidebar";
import { FaTrashAlt, FaTimes } from "react-icons/fa";
import { BASE_URL } from "../../config";

function Programs() {
  const [courseFilter, setCourseFilter] = useState("All");
  const [specializationFilter, setSpecializationFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [programList, setProgramList] = useState([]);
  const [formData, setFormData] = useState({
    id: null,
    title: "",
    specialization: "",
    description: "",
    duration: "",
    mode: "",
    fees: "",
    price_period: "total",
    image: null,
    totalSeats: "",
    filledSeats: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");
  const [universityName, setUniversityName] = useState("");
  const [colgId, setColgId] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState({
    id: null,
    title: "",
    specialization: "",
    description: "",
    duration: "",
    mode: "",
    fees: "",
    price_period: "total",
    image: null,
    totalSeats: "",
    filledSeats: "",
  });
  const [editImageFile, setEditImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css";
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  // Load programs from backend based on logged-in colg_id
  const loadPrograms = async () => {
    const adminProfile = JSON.parse(localStorage.getItem('adminProfile'));
    if (!adminProfile || !adminProfile.colg_id) {
      setError('No admin profile or college ID found. Please log in again.');
      navigate('/login');
      return;
    }
    const colg_id = adminProfile.colg_id;
    setColgId(colg_id);
    const baseUrl = process.env.REACT_APP_API_BASE_URL || `${BASE_URL}`;
    try {
      const res = await fetch(`${baseUrl}/api/admin/programs?colg_id=${colg_id}`);
      if (!res.ok) throw new Error('Failed to load programs');
      const results = await res.json();
      const mapped = results.map((p, idx) => {
        const normalizeDuration = (p) => {
          let m = p.duration_months || p.months || 0;
          let y = p.duration_years || p.years || 0;
          const t = p.duration || p.duration_text || p.course_duration || '';
          if (p.duration_value && p.duration_unit) {
            const unitLower = p.duration_unit.toLowerCase();
            if (unitLower.includes('year')) {
              y = p.duration_value;
            } else if (unitLower.includes('month')) {
              m = p.duration_value;
            }
          }
          if (m || y) return (y * 12 + m).toString();
          if (typeof t === 'string') {
            const yearMatch = t.match(/(\d+(?:\.\d+)?)\s*year/i);
            const monthMatch = t.match(/(\d+)\s*month/i);
            if (yearMatch) return (parseFloat(yearMatch[1]) * 12).toString();
            if (monthMatch) return parseInt(monthMatch[1], 10).toString();
          }
          return t || '';
        };
        return {
          id: p.id ?? idx + 1,
          title: p.course_name || [p.course, p.specialization].filter(Boolean).join(' - ') || 'Program',
          course: p.course || '',
          specialization: p.specialization || '',
          description: p.description || '',
          duration: normalizeDuration(p),
          mode: p.mode_of_program || 'Online',
          fees: p.price_amount || 0,
          image: p.course_image || p.university_logo || null,
          totalSeats: Number(p.total_seats ?? 0),
          filledSeats: Number(p.filled_seats ?? 0),
          status: p.status || 'Active',
          currency: p.currency || '₹',
          price_period: p.price_period || 'total',
          university_name: p.university_name || '',
        };
      });
      setProgramList(mapped);
      if (mapped.length > 0) {
        setUniversityName(mapped[0].university_name);
      }
    } catch (e) {
      setError('Failed to load programs: ' + e.message);
    }
  };

  // Load distinct courses for the college
  const loadCourses = async () => {
    const adminProfile = JSON.parse(localStorage.getItem('adminProfile'));
    if (!adminProfile || !adminProfile.colg_id) {
      setError('No admin profile or college ID found. Please log in again.');
      return;
    }
    const colg_id = adminProfile.colg_id;
    const baseUrl = process.env.REACT_APP_API_BASE_URL || `${BASE_URL}`;
    try {
      const res = await fetch(`${baseUrl}/api/admin/courses?colg_id=${colg_id}`);
      if (!res.ok) throw new Error('Failed to load courses');
      const results = await res.json();
      setCourses(results);
    } catch (e) {
      setError('Failed to load courses: ' + e.message);
    }
  };

  // Load distinct specializations for the college
  const loadSpecializations = async () => {
    const adminProfile = JSON.parse(localStorage.getItem('adminProfile'));
    if (!adminProfile || !adminProfile.colg_id) {
      setError('No admin profile or college ID found. Please log in again.');
      return;
    }
    const colg_id = adminProfile.colg_id;
    const baseUrl = process.env.REACT_APP_API_BASE_URL || `${BASE_URL}`;
    try {
      const res = await fetch(`${baseUrl}/api/admin/specializations?colg_id=${colg_id}`);
      if (!res.ok) throw new Error('Failed to load specializations');
      const results = await res.json();
      setSpecializations(results);
    } catch (e) {
      setError('Failed to load specializations: ' + e.message);
    }
  };

  useEffect(() => {
    loadPrograms();
    loadCourses();
    loadSpecializations();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData({ ...editFormData, [name]: value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setFormData({ ...formData, image: URL.createObjectURL(file) });
    }
  };

  const handleEditImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditImageFile(file);
      setEditFormData({ ...editFormData, image: URL.createObjectURL(file) });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const baseUrl = process.env.REACT_APP_API_BASE_URL || `${BASE_URL}`;
    const formDataSend = new FormData();
    formDataSend.append('course_name', formData.title);
    // Use specialization as course for new programs
    formDataSend.append('course', formData.specialization || 'Certification');
    formDataSend.append('specialization', formData.specialization);
    formDataSend.append('description', formData.description);
    formDataSend.append('duration_value', formData.duration);
    formDataSend.append('duration_unit', 'months');
    formDataSend.append('schedule_type', 'weekdays');
    formDataSend.append('mode_of_program', formData.mode);
    formDataSend.append('price_amount', formData.fees);
    formDataSend.append('price_period', formData.price_period);
    formDataSend.append('currency', 'INR');
    formDataSend.append('status', 'Active');
    if (imageFile) {
      formDataSend.append('course_image', imageFile);
    }
    if (!formData.id) {
      if (!universityName || !colgId) {
        setError('Missing university name or college ID for new program');
        return;
      }
      formDataSend.append('university_name', universityName);
      formDataSend.append('colg_id', colgId);
      formDataSend.append('contact_no', '0000000000');
      formDataSend.append('whatsapp_no', '0000000000');
      formDataSend.append('eligibility', 'Graduate');
      formDataSend.append('language', 'English');
      formDataSend.append('deadline', '');
    }
    const url = formData.id ? `${baseUrl}/api/programs/${formData.id}` : `${baseUrl}/api/programs`;
    const method = formData.id ? 'PUT' : 'POST';
    try {
      const response = await fetch(url, { method, body: formDataSend });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.msg || 'Operation failed');
      }
      loadPrograms();
      loadCourses();
      loadSpecializations();
      setShowForm(false);
      setFormData({
        id: null,
        title: "",
        specialization: "",
        description: "",
        duration: "",
        mode: "",
        fees: "",
        price_period: "total",
        image: null,
        totalSeats: "",
        filledSeats: "",
      });
      setImageFile(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const baseUrl = process.env.REACT_APP_API_BASE_URL || `${BASE_URL}`;
    const formDataSend = new FormData();
    formDataSend.append('course_name', editFormData.title);
    formDataSend.append('course', editFormData.specialization || 'Certification');
    formDataSend.append('specialization', editFormData.specialization);
    formDataSend.append('description', editFormData.description);
    formDataSend.append('duration_value', editFormData.duration);
    formDataSend.append('duration_unit', 'months');
    formDataSend.append('schedule_type', 'weekdays');
    formDataSend.append('mode_of_program', editFormData.mode);
    formDataSend.append('price_amount', editFormData.fees);
    formDataSend.append('price_period', editFormData.price_period);
    formDataSend.append('currency', 'INR');
    formDataSend.append('status', 'Active');
    if (editImageFile) {
      formDataSend.append('course_image', editImageFile);
    }
    try {
      const response = await fetch(`${baseUrl}/api/programs/${editFormData.id}`, {
        method: 'PUT',
        body: formDataSend,
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.msg || 'Update failed');
      }
      loadPrograms();
      loadCourses();
      loadSpecializations();
      setShowEditModal(false);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleEditClick = (program) => {
    if (program.status !== 'On Hold') {
      setEditFormData({
        id: program.id,
        title: program.title,
        specialization: program.specialization,
        description: program.description,
        duration: program.duration,
        mode: program.mode,
        fees: program.fees,
        price_period: program.price_period,
        image: program.image,
        totalSeats: program.totalSeats,
        filledSeats: program.filledSeats,
      });
      setEditImageFile(null);
      setShowEditModal(true);
    }
  };

  const handleCloseModal = () => {
    setShowEditModal(false);
    setEditImageFile(null);
    setError("");
  };

  const handleDelete = async (id) => {
    const baseUrl = process.env.REACT_APP_API_BASE_URL || `${BASE_URL}`;
    try {
      const response = await fetch(`${baseUrl}/api/programs/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete program');
      loadPrograms();
      loadCourses();
      loadSpecializations();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleHold = async (id, currentStatus) => {
    const baseUrl = process.env.REACT_APP_API_BASE_URL || `${BASE_URL}`;
    const newStatus = currentStatus === 'Active' ? 'On Hold' : 'Active';
    try {
      const response = await fetch(`${baseUrl}/api/programs/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!response.ok) throw new Error('Failed to update status');
      loadPrograms();
    } catch (err) {
      setError(err.message);
    }
  };

  const getPricePeriodDisplay = (period) => {
    switch (period) {
      case 'per_semester':
        return 'Per Semester';
      case 'per_year':
        return 'Per Year';
      case 'total':
        return 'Entire Course';
      default:
        return period;
    }
  };

  const filteredPrograms = programList.filter((program) => {
    const courseMatch = courseFilter === "All" || program.course === courseFilter;
    const specializationMatch =
      specializationFilter === "All" || program.specialization === specializationFilter;
    const searchMatch =
      searchTerm === "" ||
      program.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      program.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      program.mode.toLowerCase().includes(searchTerm.toLowerCase());
    return courseMatch && specializationMatch && searchMatch;
  });

  return (
    <div className="dashboard-root">
      <Sidebar />
      <main className="main-content">
        <header className="main-header">
          <h1>Programs</h1>
          <div className="main-actions">
            <button>
              <i className="fa-solid fa-bell"></i>
            </button>
            <button onClick={() => navigate("/collage/profile")}>
              <i className="fa-solid fa-user"></i>
            </button>
          </div>
        </header>
        <div className="programs-container">
          {error && <p className="error-message">{error}</p>}
          <div className="filter-bar">
            <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} className="filter-select">
              <option value="All">Course</option>
              {courses.map(course => (
                <option key={course} value={course}>{course}</option>
              ))}
            </select>
            <select value={specializationFilter} onChange={(e) => setSpecializationFilter(e.target.value)} className="filter-select">
              <option value="All">Specialization</option>
              {specializations.map(spec => (
                <option key={spec} value={spec}>{spec}</option>
              ))}
            </select>
            <button onClick={() => setShowForm(true)} className="add-program-btn">
              Add Program
            </button>
          </div>
          {showForm && (
            <div className="program-form-container">
              <h2>Add New Program</h2>
              <form className="program-form" onSubmit={handleSubmit}>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Program Title"
                  required
                />
                <input
                  type="text"
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleInputChange}
                  placeholder="Specialization (e.g., Data Science, Management)"
                  required
                />
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Description"
                  required
                />
                <input
                  type="text"
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  placeholder="Duration (e.g., 6)"
                  required
                />
                <select name="mode" value={formData.mode} onChange={handleInputChange} required>
                  <option value="">Select Mode</option>
                  <option value="Online">Online</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Offline">Offline</option>
                </select>
                <input
                  type="text"
                  name="fees"
                  value={formData.fees}
                  onChange={handleInputChange}
                  placeholder="Fees (e.g., 50400)"
                  required
                />
                <select name="price_period" value={formData.price_period} onChange={handleInputChange} required>
                  <option value="per_semester">Per Semester</option>
                  <option value="per_year">Per Year</option>
                  <option value="total">Entire Course</option>
                </select>
                <input
                  type="number"
                  name="totalSeats"
                  value={formData.totalSeats}
                  onChange={handleInputChange}
                  placeholder="Total Seats"
                  min="1"
                  required
                />
                <input
                  type="number"
                  name="filledSeats"
                  value={formData.filledSeats}
                  onChange={handleInputChange}
                  placeholder="Filled Seats"
                  min="0"
                  max={formData.totalSeats || 9999}
                  required
                />
                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleImageChange}
                  required={!formData.id}
                />
                <div className="form-actions">
                  <button type="submit">Submit</button>
                  <button type="button" onClick={() => setShowForm(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
          <div className="programs-grid">
            {filteredPrograms.length > 0 ? (
              filteredPrograms.map((program) => {
                const seatsLeft = program.totalSeats - program.filledSeats;
                const isHeld = program.status === 'On Hold';
                return (
                  <div key={program.id} className={`program-card${isHeld ? " held" : ""}`}>
                    {seatsLeft < 10 && program.totalSeats > 0 && (
                      <div className="hurry-banner">
                        <div className="hurry-scroll" aria-live="polite">
                          Hurry up! {seatsLeft} seats are left
                        </div>
                      </div>
                    )}
                    <div className="program-image-container">
                      <img
                        src={program.image || "https://via.placeholder.com/150"}
                        alt={program.title}
                        className={`program-image${isHeld ? " held-image" : ""}`}
                        onError={(e) => {
                          e.target.src = "https://via.placeholder.com/150?text=" + encodeURIComponent(program.title);
                        }}
                      />
                      <div className="program-details-hover">
                        <h3 className="hover-title">{program.title}</h3>
                        <div className="program-details">
                          <span className="detail-items"><strong>Description:</strong> {program.description}</span>
                          <span className="detail-items"><strong>Duration:</strong> {program.duration} Month</span>
                          <span className="detail-items"><strong>Mode:</strong> {program.mode}</span>
                          <span className="detail-items fees"><strong>Fees:</strong> {program.currency} {Number(program.fees).toLocaleString("en-IN")}/{getPricePeriodDisplay(program.price_period)}</span>
                          <div className="seats-info-line">
                            <strong>Total Seats:</strong> {program.totalSeats} | Filled: {program.filledSeats} | Left: {seatsLeft}
                          </div>
                        </div>
                        <div className="program-actions">
                          <button
                            className={`edit-btn${isHeld ? " btn-disabled" : ""}`}
                            onClick={() => handleEditClick(program)}
                            disabled={isHeld}
                          >
                            Edit
                          </button>
                          <button
                            className={`view-users-btn${isHeld ? " btn-disabled" : ""}`}
                            onClick={() => {
                              if (!isHeld) {
                                navigate("/collage/users", {
                                  state: {
                                    programTitle: program.title,
                                    highlightUserId: null,
                                  },
                                });
                              }
                            }}
                            disabled={isHeld}
                          >
                            View Users
                          </button>
                          <button
                            className="hold-btn"
                            onClick={() => handleHold(program.id, program.status)}
                          >
                            {isHeld ? "Unhold" : "Hold"}
                          </button>
                          <button
                            className={`delete-icon${isHeld ? " delete-icon-disabled" : ""}`}
                            title="Delete Program"
                            onClick={() => !isHeld && handleDelete(program.id)}
                            disabled={isHeld}
                          >
                            <FaTrashAlt />
                          </button>
                        </div>
                        {isHeld && (
                          <div className="held-overlay">
                            <span>Program Holded. Please unhold</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="program-info">
                      <h3 style={{ textAlign: "center", wordBreak: "break-word" }}>{program.title}</h3>
                      <div className="program-details-static">
                        <span className="detail-item"><strong></strong> {program.description}</span>
                        <span className="detail-item"><strong>Duration:</strong> {program.duration} Month</span>
                        <span className="detail-item"><strong>Mode:</strong> {program.mode}</span>
                        <span className="detail-item fees"><strong>Fees:</strong> {program.currency} {Number(program.fees).toLocaleString("en-IN")}/{getPricePeriodDisplay(program.price_period)}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p>No programs found. Please adjust your filters or add a new program.</p>
            )}
          </div>
        </div>
      </main>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>Edit Program</h2>
              <button className="modal-close-btn" onClick={handleCloseModal}>
                <FaTimes />
              </button>
            </div>
            {error && <p className="error-message">{error}</p>}
            <form className="modal-form" onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label>Program Title</label>
                <input
                  type="text"
                  name="title"
                  value={editFormData.title}
                  onChange={handleEditInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Specialization</label>
                <input
                  type="text"
                  name="specialization"
                  value={editFormData.specialization}
                  onChange={handleEditInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={editFormData.description}
                  onChange={handleEditInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Duration (months)</label>
                <input
                  type="number"
                  name="duration"
                  value={editFormData.duration}
                  onChange={handleEditInputChange}
                  min="1"
                  required
                />
              </div>
              <div className="form-group">
                <label>Mode</label>
                <select
                  name="mode"
                  value={editFormData.mode}
                  onChange={handleEditInputChange}
                  required
                >
                  <option value="Online">Online</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Offline">Offline</option>
                </select>
              </div>
              <div className="form-group">
                <label>Fees</label>
                <input
                  type="number"
                  name="fees"
                  value={editFormData.fees}
                  onChange={handleEditInputChange}
                  min="0"
                  required
                />
              </div>
              <div className="form-group">
                <label>Price Period</label>
                <select
                  name="price_period"
                  value={editFormData.price_period}
                  onChange={handleEditInputChange}
                  required
                >
                  <option value="per_semester">Per Semester</option>
                  <option value="per_year">Per Year</option>
                  <option value="total">Entire Course</option>
                </select>
              </div>
              <div className="form-group">
                <label>Total Seats</label>
                <input
                  type="number"
                  name="totalSeats"
                  value={editFormData.totalSeats}
                  onChange={handleEditInputChange}
                  min="1"
                  required
                />
              </div>
              <div className="form-group">
                <label>Filled Seats</label>
                <input
                  type="number"
                  name="filledSeats"
                  value={editFormData.filledSeats}
                  onChange={handleEditInputChange}
                  min="0"
                  max={editFormData.totalSeats}
                  required
                />
              </div>
              <div className="form-group">
                <label>Program Image</label>
                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleEditImageChange}
                />
                {editFormData.image && (
                  <div className="image-preview">
                    <img 
                      src={editImageFile ? URL.createObjectURL(editImageFile) : editFormData.image} 
                      alt="Program preview" 
                    />
                  </div>
                )}
              </div>
              <div className="modal-actions">
                <button type="submit" disabled={loading}>
                  {loading ? "Saving..." : "Save Changes"}
                </button>
                <button type="button" onClick={handleCloseModal}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Programs;