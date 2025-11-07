import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Table, Button, Form, Row, Col, Card, Tabs, Tab, FormControl, Badge, Modal, Pagination } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import { FaBook, FaGraduationCap, FaSearch, FaUniversity, FaPlus, FaEdit, FaPauseCircle, FaPlayCircle, FaTimes, FaBan } from "react-icons/fa";
import "../css/CoursesPage.css";
import { BASE_URL } from "../../config";

// Phone number validation function - exactly 10 digits
const validatePhoneNumber = (phone) => {
  if (!phone) return false;
  
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Check if the cleaned number has exactly 10 digits
  return cleaned.length === 10;
};

// Email validation function
const validateEmail = (email) => {
  if (!email) return false;
  
  // Regular expression for email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const College = ({ setCollegesListForParent }) => {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState("colleges");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUniversity, setSelectedUniversity] = useState(null);
  const [selectedColgId, setSelectedColgId] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedSpecialization, setSelectedSpecialization] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const emptyForm = {
    id: null,
    university_name: "",
    course: "",
    course_name: "",
    education_level: "undergraduate",
    colg_id: "",
    specialization: "",
    contact_no: "",
    whatsapp_no: "",
    email: "",
    duration_value: "",
    duration_unit: "months",
    schedule_type: "weekdays",
    mode_of_program: "offline",
    price_amount: "",
    price_period: "per_year",
    currency: "INR",
    course_image: null,
    university_logo: null,
    course_image_url: null,
    university_logo_url: null,
    eligibility: "",
    language: "ENGLISH",
    deadline: "",
    description: "",
    status: "Active"
  };

  const [formData, setFormData] = useState(emptyForm);
  const [programs, setPrograms] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [colgIdMode, setColgIdMode] = useState('create');

  useEffect(() => {
    const isAuthenticated = !!localStorage.getItem('adminToken');
    if (!isAuthenticated) {
      navigate('/superadmin/login');
      return;
    }
    fetchPrograms();
  }, [navigate]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  const fetchPrograms = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/admin/programs`);
      const data = await response.json();
      console.log('Fetched programs:', data);
      // Log education levels to see what values we're getting
      data.forEach(program => {
        console.log(`Program ID: ${program.id}, Education Level: "${program.education_level}"`);
      });
      setPrograms(data);
      if (setCollegesListForParent) {
        setCollegesListForParent(data);
      }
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

  // New helper: check uniqueness via backend
  const checkUniqueField = async (field, value) => {
    if (!value) return null;
    try {
      const url = new URL(`${BASE_URL}/api/programs/check-unique`);
      url.searchParams.append(field, value);
      if (formData.id) url.searchParams.append('exclude_id', formData.id);
      if (formData.colg_id) url.searchParams.append('colg_id', formData.colg_id);
      const res = await fetch(url.toString());
      if (res.status === 409) {
        const body = await res.json().catch(() => ({}));
        // return details about conflicts
        return body.conflicts || [{ field }];
      }
      if (!res.ok) return null;
      const body = await res.json();
      return body.exists ? [{ field }] : null;
    } catch (e) {
      console.error('Error checking uniqueness:', e);
      return null;
    }
  };

  // onBlur handlers for contact/whatsapp/email
  const handleBlurUnique = async (e) => {
    const { name, value } = e.target;
    if (!value) return;
    const conflicts = await checkUniqueField(name, value);
    if (conflicts && conflicts.length) {
      // set error for that field
      setErrors(prev => ({ ...prev, [name]: `${name.replace('_',' ')} already exists in another program` }));
    } else {
      // clear error if any
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    // All fields are now required
    const req = [
      'university_name', 'course', 'course_name', 'education_level', 'colg_id', 'specialization', 
      'contact_no', 'whatsapp_no', 'email', 'duration_value', 'duration_unit', 
      'schedule_type', 'mode_of_program', 'price_amount', 'price_period', 
      'currency', 'eligibility', 'language', 'deadline', 'description', 'status'
    ];
    
    const newErrors = {};
    req.forEach((k) => { 
      if (!formData[k] || String(formData[k]).trim() === '') newErrors[k] = 'Required'; 
    });
    
    if (formData.price_amount && Number(formData.price_amount) <= 0) newErrors.price_amount = 'Must be > 0';
    
    // Email validation
    if (formData.email && !validateEmail(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    // Phone number validation
    if (formData.contact_no && !validatePhoneNumber(formData.contact_no)) {
      newErrors.contact_no = 'Phone number must be exactly 10 digits';
    }
    
    if (formData.whatsapp_no && !validatePhoneNumber(formData.whatsapp_no)) {
      newErrors.whatsapp_no = 'WhatsApp number must be exactly 10 digits';
    }
    
    // Check for duplicate College ID only when creating a new program
    if (!isEditing && formData.colg_id) {
      const isDuplicate = programs.some(program => 
        program.colg_id === formData.colg_id
      );
      
      if (isDuplicate) {
        newErrors.colg_id = 'College ID already exists';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      setSubmitting(true);

      // perform checks in parallel
      const checks = await Promise.all([
        checkUniqueField('contact_no', formData.contact_no),
        checkUniqueField('whatsapp_no', formData.whatsapp_no),
        checkUniqueField('email', formData.email)
      ]);

      const newErrors = { ...errors };
      let hasConflict = false;

      // checkUniqueField returns conflicts array (when conflict) or null/[] when ok
      if (checks[0] && checks[0].length) {
        newErrors.contact_no = 'Contact number already exists in another program';
        hasConflict = true;
      }
      if (checks[1] && checks[1].length) {
        newErrors.whatsapp_no = 'WhatsApp number already exists in another program';
        hasConflict = true;
      }
      if (checks[2] && checks[2].length) {
        newErrors.email = 'Email already exists in another program';
        hasConflict = true;
      }

      if (hasConflict) {
        setErrors(newErrors);
        setSubmitting(false);
        // prevent submission
        return;
      }

      const data = new FormData();
      Object.entries(formData).forEach(([k, v]) => {
        if (v !== null && v !== undefined) data.append(k, v);
      });

      const url = isEditing ? `${BASE_URL}/api/programs/${formData.id}` : `${BASE_URL}/api/programs`;
      const method = isEditing ? "PUT" : "POST";
      const response = await fetch(url, { method, body: data });
      if (response.ok) {
        alert(`${isEditing ? "Updated" : "Uploaded"} successfully!`);
        reset();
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
    console.log('Editing program:', program);
    console.log('Education level from DB:', program.education_level);
    
    // Create a new form data object with the program data
    const updatedFormData = {
      id: program.id,
      university_name: program.university_name || "",
      course: program.course || "",
      course_name: program.course_name || "",
      education_level: program.education_level || "undergraduate", // Ensure we get the correct value
      colg_id: program.colg_id || "",
      specialization: program.specialization || "",
      contact_no: program.contact_no || "",
      whatsapp_no: program.whatsapp_no || "",
      email: program.email || "",
      duration_value: program.duration_value || "",
      duration_unit: program.duration_unit || "months",
      schedule_type: program.schedule_type || "weekdays",
      mode_of_program: program.mode_of_program || "offline",
      price_amount: program.price_amount || "",
      price_period: program.price_period || "per_year",
      currency: program.currency || "INR",
      course_image: null,
      university_logo: null,
      course_image_url: program.course_image || null,
      university_logo_url: program.university_logo || null,
      eligibility: program.eligibility || "",
      language: program.language || "ENGLISH",
      deadline: program.deadline || "",
      description: program.description || "",
      status: program.status || "Active"
    };
    
    console.log('Form data after setting:', updatedFormData);
    
    // Set the form data
    setFormData(updatedFormData);
    setIsEditing(true);
    setColgIdMode(program.colg_id ? "select" : "create");
    
    // Open the modal after setting the form data
    setShowModal(true);
  };

  const handleStatusToggle = async (programId, currentStatus) => {
    const newStatus = currentStatus === "Active" ? "On Hold" : "Active";
    try {
      const response = await fetch(`${BASE_URL}/api/programs/${programId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) {
        setPrograms(programs.map(program =>
          program.id === programId ? { ...program, status: newStatus } : program
        ));
        alert(`Status updated to ${newStatus}`);
      } else {
        let errorMsg = "Failed to update status: Server error";
        try {
          const error = await response.json();
          errorMsg = error.msg || errorMsg;
        } catch {
          // If response is not JSON or has no msg, keep default errorMsg
        }
        alert(errorMsg);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      alert("An error occurred while updating status.");
    }
  };

  const handleHoldCollege = async (colgId, universityName) => {
    if (!colgId) {
      alert("College ID is required");
      return;
    }

    if (!window.confirm(`Are you sure you want to hold all courses for ${universityName} (${colgId})? This will make all courses from this college invisible to users.`)) {
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/programs/college/${colgId}/hold`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
        },
        body: JSON.stringify({ status: "On Hold" }),
      });

      if (response.ok) {
        // Update the local state to reflect the change
        setPrograms(programs.map(program =>
          program.colg_id === colgId ? { ...program, status: "On Hold" } : program
        ));
        alert(`All courses for ${universityName} have been placed on hold`);
      } else {
        let errorMsg = "Failed to hold college courses";
        try {
          const error = await response.json();
          errorMsg = error.msg || errorMsg;
        } catch {
          // If response is not JSON or has no msg, keep default errorMsg
        }
        alert(errorMsg);
      }
    } catch (error) {
      console.error("Error holding college courses:", error);
      alert("An error occurred while holding college courses.");
    }
  };

  const handleUnholdCollege = async (colgId, universityName) => {
    if (!colgId) {
      alert("College ID is required");
      return;
    }

    if (!window.confirm(`Are you sure you want to activate all courses for ${universityName} (${colgId})? This will make all courses from this college visible to users.`)) {
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/programs/college/${colgId}/hold`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
        },
        body: JSON.stringify({ status: "Active" }),
      });

      if (response.ok) {
        // Update the local state to reflect the change
        setPrograms(programs.map(program =>
          program.colg_id === colgId ? { ...program, status: "Active" } : program
        ));
        alert(`All courses for ${universityName} have been activated`);
      } else {
        let errorMsg = "Failed to activate college courses";
        try {
          const error = await response.json();
          errorMsg = error.msg || errorMsg;
        } catch {
          // If response is not JSON or has no msg, keep default errorMsg
        }
        alert(errorMsg);
      }
    } catch (error) {
      console.error("Error activating college courses:", error);
      alert("An error occurred while activating college courses.");
    }
  };

  const reset = () => {
    setFormData(emptyForm);
    setErrors({});
    setIsEditing(false);
    setShowModal(false);
    setColgIdMode('create');
  };

  const handleViewCourses = (universityName, colgId) => {
    setSelectedUniversity(universityName);
    setSelectedColgId(colgId);
    setSelectedCourse(null);
    setSelectedSpecialization(null);
    setActiveTab("courses");
  };

  const handleViewSpecializations = (universityName, colgId, course) => {
    setSelectedUniversity(universityName);
    setSelectedColgId(colgId);
    setSelectedCourse(course);
    setSelectedSpecialization(null);
    setActiveTab("specializations");
  };

  const handleViewPrograms = (universityName, colgId, specialization) => {
    setSelectedUniversity(universityName);
    setSelectedColgId(colgId);
    setSelectedSpecialization(specialization ?? null);
    setActiveTab("programs");
  };

  const courseImgPreview = useMemo(() => {
    if (formData.course_image instanceof File) return URL.createObjectURL(formData.course_image);
    return formData.course_image_url || null;
  }, [formData.course_image, formData.course_image_url]);

  const logoPreview = useMemo(() => {
    if (formData.university_logo instanceof File) return URL.createObjectURL(formData.university_logo);
    return formData.university_logo_url || null;
  }, [formData.university_logo, formData.university_logo_url]);

  const existingCollegeIds = useMemo(() => {
    const ids = programs.map(p => p.colg_id).filter(Boolean);
    const unique = Array.from(new Set(ids));
    if (formData.colg_id && !unique.includes(formData.colg_id)) unique.push(formData.colg_id);
    return unique.sort();
  }, [programs, formData.colg_id]);

  const filteredPrograms = programs.filter(program =>
    (!selectedUniversity || program.university_name === selectedUniversity) &&
    (!selectedColgId || String(program.colg_id || '') === String(selectedColgId || '')) &&
    (!selectedCourse || program.course === selectedCourse) &&
    (!selectedSpecialization || String(program.specialization || '') === String(selectedSpecialization || '')) &&
    (program.university_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      program.course_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(program.email || '').toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const uniqueColleges = useMemo(() => {
    const map = new Map();
    programs.forEach(p => {
      const key = `${p.university_name}||${p.colg_id || ''}`;
      if (!map.has(key)) {
        map.set(key, { key, university_name: p.university_name, colg_id: p.colg_id || '', program: p });
      }
    });
    return Array.from(map.values());
  }, [programs]);

  const uniqueCollegesFiltered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return uniqueColleges.filter(c =>
      c.university_name.toLowerCase().includes(q) ||
      String(c.colg_id || '').toLowerCase().includes(q) ||
      String(c.program.email || '').toLowerCase().includes(q)
    );
  }, [uniqueColleges, searchQuery]);

  const uniqueCourses = useMemo(() => {
    const list = programs.filter(p =>
      (!selectedUniversity || p.university_name === selectedUniversity) &&
      (!selectedColgId || String(p.colg_id || '') === String(selectedColgId || ''))
    );
    const map = new Map();
    list.forEach(p => {
      const key = p.course;
      if (!map.has(key)) {
        map.set(key, {
          course: p.course,
          course_name: p.course_name,
          university_name: p.university_name,
          colg_id: p.colg_id,
          specCount: 0,
          specs: new Set(),
          programCount: 0
        });
      }
      const entry = map.get(key);
      entry.programCount += 1;
      entry.specs.add(p.specialization || 'General');
      entry.specCount = entry.specs.size;
    });
    return Array.from(map.values()).sort((a, b) => a.course.localeCompare(b.course));
  }, [programs, selectedUniversity, selectedColgId]);

  const uniqueCoursesFiltered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return uniqueCourses.filter(c =>
      c.course.toLowerCase().includes(q) ||
      c.course_name.toLowerCase().includes(q) ||
      c.university_name.toLowerCase().includes(q) ||
      String(c.colg_id || '').toLowerCase().includes(q)
    );
  }, [uniqueCourses, searchQuery]);

  const specializationsForSelected = useMemo(() => {
    const list = programs.filter(p =>
      (!selectedUniversity || p.university_name === selectedUniversity) &&
      (!selectedColgId || String(p.colg_id || '') === String(selectedColgId || '')) &&
      (!selectedCourse || p.course === selectedCourse)
    );
    const map = new Map();
    list.forEach(p => {
      const name = p.specialization || '';
      const uni = p.university_name;
      const colg = p.colg_id || '';
      const key = `${uni}||${colg}||${name}`;
      if (!map.has(key)) {
        map.set(key, { name, university_name: uni, colg_id: colg, count: 0 });
      }
      map.get(key).count += 1;
    });
    return Array.from(map.values()).sort((a, b) => {
      const u = String(a.university_name).localeCompare(String(b.university_name));
      if (u !== 0) return u;
      const c = String(a.colg_id).localeCompare(String(b.colg_id));
      if (c !== 0) return c;
      return String(a.name).localeCompare(String(b.name));
    });
  }, [programs, selectedUniversity, selectedColgId, selectedCourse]);

  const specializationsFiltered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return specializationsForSelected.filter(s =>
      String(s.name || '').toLowerCase().includes(q) ||
      String(s.university_name || '').toLowerCase().includes(q) ||
      String(s.colg_id || '').toLowerCase().includes(q)
    );
  }, [specializationsForSelected, searchQuery]);

  // Pagination logic
  const getCurrentPageData = (data) => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    return data.slice(indexOfFirstItem, indexOfLastItem);
  };

  const renderPagination = (totalItems) => {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    
    if (totalPages <= 1) return null;
    
    return (
      <Pagination className="justify-content-center mt-3">
        <Pagination.First 
          onClick={() => setCurrentPage(1)} 
          disabled={currentPage === 1} 
        />
        <Pagination.Prev 
          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} 
          disabled={currentPage === 1} 
        />
        
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
          <Pagination.Item 
            key={page} 
            active={page === currentPage} 
            onClick={() => setCurrentPage(page)}
          >
            {page}
          </Pagination.Item>
        ))}
        
        <Pagination.Next 
          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} 
          disabled={currentPage === totalPages} 
        />
        <Pagination.Last 
          onClick={() => setCurrentPage(totalPages)} 
          disabled={currentPage === totalPages} 
        />
      </Pagination>
    );
  };

  return (
    <div className="programs-container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="page-title">Program Management</h2>
        <Button variant="primary" onClick={() => {
          reset();
          setShowModal(true);
        }}>
          <FaPlus className="me-2" />
          Add College
        </Button>
      </div>

      {/* Edit Modal */}
      <Modal
        show={showModal}
        onHide={reset}
        size="xl"
        scrollable
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>{isEditing ? 'Edit Program' : 'Add New Program'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            {/* Program Basics */}
            <h4 className="section-title">Program Basics</h4>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="university_name">
                  <Form.Label>University Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g., Osmania University"
                    name="university_name"
                    value={formData.university_name}
                    onChange={handleChange}
                    isInvalid={!!errors.university_name}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{errors.university_name}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="course">
                  <Form.Label>Course <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g., MBA"
                    name="course"
                    value={formData.course}
                    onChange={handleChange}
                    isInvalid={!!errors.course}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{errors.course}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-4">
              <Col md={4}>
                <Form.Group controlId="course_name">
                  <Form.Label>Course Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g., Master of Business Administration"
                    name="course_name"
                    value={formData.course_name}
                    onChange={handleChange}
                    isInvalid={!!errors.course_name}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{errors.course_name}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="education_level">
                  <Form.Label>Education Level <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="education_level"
                    value={formData.education_level || "undergraduate"} // Default to "undergraduate" if empty
                    onChange={handleChange}
                    isInvalid={!!errors.education_level}
                    required
                  >
                    <option value="">Select Education Level</option>
                    <option value="undergraduate">Undergraduate</option>
                    <option value="postgraduate">Postgraduate</option>
                    <option value="diploma">Diploma</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.education_level}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="colg_id">
                  <Form.Label>College Id <span className="text-danger">*</span></Form.Label>
                  
                  {/* Show radio buttons only when not editing */}
                  {!isEditing && (
                    <div className="mb-2">
                      <Form.Check
                        inline
                        type="radio"
                        id="colg-id-mode-create"
                        name="colg_id_mode"
                        label="Create new"
                        checked={colgIdMode === 'create'}
                        onChange={() => setColgIdMode('create')}
                        required
                      />
                      <Form.Check
                        inline
                        type="radio"
                        id="colg-id-mode-select"
                        name="colg_id_mode"
                        label="Select existing"
                        checked={colgIdMode === 'select'}
                        onChange={() => setColgIdMode('select')}
                        required
                      />
                    </div>
                  )}
                  
                  {/* Show College ID value when editing */}
                  {isEditing ? (
                    <Form.Control
                      type="text"
                      value={formData.colg_id}
                      disabled
                      className="bg-light"
                    />
                  ) : (
                    <>
                      {/* Create new College ID input */}
                      {colgIdMode === 'create' ? (
                        <Form.Control
                          type="text"
                          placeholder="e.g., COL-123"
                          name="colg_id"
                          value={formData.colg_id}
                          onChange={handleChange}
                          isInvalid={!!errors.colg_id}
                          required
                        />
                      ) : (
                        /* Select existing College ID dropdown */
                        <Form.Select
                          name="colg_id"
                          value={formData.colg_id || ''}
                          onChange={handleChange}
                          disabled={!existingCollegeIds.length}
                          isInvalid={!!errors.colg_id}
                          required
                        >
                          <option value="">{existingCollegeIds.length ? 'Select an existing ID' : 'No IDs available'}</option>
                          {existingCollegeIds.map((id) => (
                            <option key={id} value={id}>{id}</option>
                          ))}
                        </Form.Select>
                      )}
                    </>
                  )}
                  
                  <Form.Control.Feedback type="invalid">{errors.colg_id}</Form.Control.Feedback>
                  {errors.colg_id === 'College ID already exists' && (
                    <div className="text-danger mt-1">
                      This College ID is already in use. Please use a different ID.
                    </div>
                  )}
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-4">
              <Col md={12}>
                <Form.Group controlId="specialization">
                  <Form.Label>Specialization <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g., Finance"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    isInvalid={!!errors.specialization}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{errors.specialization}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="eligibility">
                  <Form.Label>Eligibility <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g., Min. 60% or equivalent"
                    name="eligibility"
                    value={formData.eligibility}
                    onChange={handleChange}
                    isInvalid={!!errors.eligibility}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{errors.eligibility}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="language">
                  <Form.Label>Language <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="language"
                    value={formData.language}
                    onChange={handleChange}
                    isInvalid={!!errors.language}
                    required
                  >
                    <option value="ENGLISH">English</option>
                    <option value="HINDI">Hindi</option>
                    <option value="OTHER">Other</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.language}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="deadline">
                  <Form.Label>Application Deadline <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    isInvalid={!!errors.deadline}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{errors.deadline}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="status">
                  <Form.Label>Status <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    isInvalid={!!errors.status}
                    required
                  >
                    <option value="Active">Active</option>
                    <option value="On Hold">On Hold</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.status}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            {/* Contacts */}
            <h4 className="section-title">Contacts</h4>
            <Row className="mb-4">
              <Col md={4}>
                <Form.Group controlId="contact_no">
                  <Form.Label>Contact No <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Primary contact"
                    name="contact_no"
                    value={formData.contact_no}
                    onChange={handleChange}
                    onBlur={handleBlurUnique}
                    isInvalid={!!errors.contact_no}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{errors.contact_no}</Form.Control.Feedback>
                  <Form.Text className="text-muted">
                    Enter a valid 10-digit phone number
                  </Form.Text>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="whatsapp_no">
                  <Form.Label>WhatsApp No <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Support WhatsApp"
                    name="whatsapp_no"
                    value={formData.whatsapp_no}
                    onChange={handleChange}
                    onBlur={handleBlurUnique}
                    isInvalid={!!errors.whatsapp_no}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{errors.whatsapp_no}</Form.Control.Feedback>
                  <Form.Text className="text-muted">
                    Enter a valid 10-digit WhatsApp number
                  </Form.Text>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="email">
                  <Form.Label>Email <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Enter email here"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleBlurUnique}
                    isInvalid={!!errors.email}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
                  <Form.Text className="text-muted">
                    Enter a valid email address (e.g., name@domain.com)
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>

            {/* Duration & Schedule */}
            <h4 className="section-title">Duration & Schedule</h4>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="duration_value">
                  <Form.Label>Duration Value <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    name="duration_value"
                    value={formData.duration_value}
                    onChange={handleChange}
                    isInvalid={!!errors.duration_value}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{errors.duration_value}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="duration_unit">
                  <Form.Label>Duration Unit <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="duration_unit"
                    value={formData.duration_unit}
                    onChange={handleChange}
                    isInvalid={!!errors.duration_unit}
                    required
                  >
                    <option value="weeks">Weeks</option>
                    <option value="months">Months</option>
                    <option value="years">Years</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.duration_unit}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="schedule_type">
                  <Form.Label>Schedule Type <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="schedule_type"
                    value={formData.schedule_type}
                    onChange={handleChange}
                    isInvalid={!!errors.schedule_type}
                    required
                  >
                    <option value="weekdays">Weekdays</option>
                    <option value="weekends">Weekends</option>
                    <option value="both">Both</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.schedule_type}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="mode_of_program">
                  <Form.Label>Mode of Program <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="mode_of_program"
                    value={formData.mode_of_program}
                    onChange={handleChange}
                    isInvalid={!!errors.mode_of_program}
                    required
                  >
                    <option value="offline">Offline</option>
                    <option value="online">Online</option>
                    <option value="hybrid">Hybrid</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.mode_of_program}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            {/* Pricing */}
            <h4 className="section-title">Pricing</h4>
            <Row className="mb-4">
              <Col md={4}>
                <Form.Group controlId="price_amount">
                  <Form.Label>Amount <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    name="price_amount"
                    value={formData.price_amount}
                    onChange={handleChange}
                    isInvalid={!!errors.price_amount}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{errors.price_amount}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="price_period">
                  <Form.Label>Period <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="price_period"
                    value={formData.price_period}
                    onChange={handleChange}
                    isInvalid={!!errors.price_period}
                    required
                  >
                    <option value="per_year">Per Year</option>
                    <option value="per_semester">Per Semester</option>
                    <option value="total">Total</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.price_period}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="currency">
                  <Form.Label>Currency <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    isInvalid={!!errors.currency}
                    required
                  >
                    <option value="INR">INR</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.currency}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            {/* Images */}
            <h4 className="section-title">Images</h4>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="course_image">
                  <Form.Label>Course Image</Form.Label>
                  <Form.Control
                    type="file"
                    name="course_image"
                    onChange={handleChange}
                    accept="image/*"
                  />
                  {courseImgPreview && <img src={courseImgPreview} alt="Course Preview" className="mt-3 img-fluid rounded" style={{ maxHeight: '200px' }} />}
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="university_logo">
                  <Form.Label>University Logo</Form.Label>
                  <Form.Control
                    type="file"
                    name="university_logo"
                    onChange={handleChange}
                    accept="image/*"
                  />
                  {logoPreview && <img src={logoPreview} alt="Logo Preview" className="mt-3 img-fluid rounded" style={{ maxHeight: '200px' }} />}
                </Form.Group>
              </Col>
            </Row>

            {/* Description */}
            <h4 className="section-title">Description</h4>
            <Form.Group controlId="description" className="mb-4">
              <Form.Label>Program Description <span className="text-danger">*</span></Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                name="description"
                value={formData.description}
                onChange={handleChange}
                maxLength={2000}
                placeholder="Highlights, curriculum overview, outcomes, etc."
                isInvalid={!!errors.description}
                required
              />
              <Form.Control.Feedback type="invalid">{errors.description}</Form.Control.Feedback>
              <Form.Text className="text-muted">{String(formData.description || '').length}/2000 characters</Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={reset} disabled={submitting}>
            <FaTimes className="me-1" /> Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Submitting...' : (isEditing ? 'Update Program' : 'Add Program')}
          </Button>
        </Modal.Footer>
      </Modal>

      <Form.Group className="mb-4 search-bar">
        <Form.Label className="visually-hidden">Search Programs</Form.Label>
        <div className="input-group">
          <span className="input-group-text"><FaSearch /></span>
          <FormControl
            type="text"
            placeholder="Search by university, course name, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </Form.Group>

      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-4"
      >
        <Tab eventKey="colleges" title={<><FaUniversity className="me-2" /> Colleges</>}>
          <Card className="shadow-sm border-0">
            <Table striped hover responsive className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>ID</th>
                  <th>University Name</th>
                  <th>College ID</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {getCurrentPageData(uniqueCollegesFiltered).map((group) => (
                  <tr key={group.key}>
                    <td>{group.program.id}</td>
                    <td>{group.university_name}</td>
                    <td>{group.colg_id}</td>
                    <td>{group.program.email || '-'}</td>
                    <td>
                      <Badge bg={group.program.status === "Active" ? "success" : "warning"}>
                        {group.program.status}
                      </Badge>
                    </td>
                    <td className="text-center">
                      <Button variant="outline-primary" size="sm" onClick={() => handleEdit(group.program)} className="me-2">
                        <FaEdit className="me-1" /> Edit
                      </Button>
                      <Button
                        variant="outline-info"
                        size="sm"
                        onClick={() => handleViewCourses(group.university_name, group.colg_id)}
                        className="me-2"
                      >
                        <FaBook className="me-1" /> Courses
                      </Button>
                      {group.program.status === "Active" ? (
                        <Button
                          variant="outline-warning"
                          size="sm"
                          onClick={() => handleHoldCollege(group.colg_id, group.university_name)}
                        >
                          <FaBan className="me-1" /> Hold
                        </Button>
                      ) : (
                        <Button
                          variant="outline-success"
                          size="sm"
                          onClick={() => handleUnholdCollege(group.colg_id, group.university_name)}
                        >
                          <FaPlayCircle className="me-1" /> Activate
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
                {!uniqueCollegesFiltered.length && (
                  <tr>
                    <td colSpan={6} className="text-center text-muted">No colleges found.</td>
                  </tr>
                )}
              </tbody>
            </Table>
            {renderPagination(uniqueCollegesFiltered.length)}
          </Card>
        </Tab>
        <Tab eventKey="courses" title={<><FaBook className="me-2" /> Courses</>}>
          <Card className="shadow-sm border-0">
            <Table striped hover responsive className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Course</th>
                  <th>Full Name</th>
                  <th>University</th>
                  <th>College ID</th>
                  <th>Specializations</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {getCurrentPageData(uniqueCoursesFiltered).map((cours) => (
                  <tr key={cours.course}>
                    <td>{cours.course}</td>
                    <td>{cours.course_name}</td>
                    <td>{cours.university_name}</td>
                    <td>{cours.colg_id}</td>
                    <td>{cours.specCount}</td>
                    <td className="text-center">
                      <Button
                        variant="outline-info"
                        size="sm"
                        onClick={() => handleViewSpecializations(cours.university_name, cours.colg_id, cours.course)}
                      >
                        <FaGraduationCap className="me-1" /> Specializations
                      </Button>
                    </td>
                  </tr>
                ))}
                {!uniqueCoursesFiltered.length && (
                  <tr>
                    <td colSpan={6} className="text-center text-muted">No courses found.</td>
                  </tr>
                )}
              </tbody>
            </Table>
            {renderPagination(uniqueCoursesFiltered.length)}
          </Card>
        </Tab>
        <Tab eventKey="specializations" title={<><FaGraduationCap className="me-2" /> Specializations</>}>
          <Card className="shadow-sm border-0">
            <Table striped hover responsive className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Specialization</th>
                  <th>University</th>
                  <th>College ID</th>
                  <th>Programs</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {getCurrentPageData(specializationsFiltered).map((spec) => (
                  <tr key={`${spec.university_name}||${spec.colg_id}||${spec.name || 'General'}`}>
                    <td>{spec.name || 'General'}</td>
                    <td>{spec.university_name}</td>
                    <td>{spec.colg_id}</td>
                    <td>{spec.count}</td>
                    <td className="text-center">
                      <Button
                        variant="outline-info"
                        size="sm"
                        onClick={() => handleViewPrograms(spec.university_name, spec.colg_id, spec.name || '')}
                      >
                        <FaEdit className="me-1" /> Programs
                      </Button>
                    </td>
                  </tr>
                ))}
                {!specializationsFiltered.length && (
                  <tr>
                    <td colSpan={5} className="text-center text-muted">No specializations found.</td>
                  </tr>
                )}
              </tbody>
            </Table>
            {renderPagination(specializationsFiltered.length)}
          </Card>
        </Tab>
        <Tab eventKey="programs" title={<><FaEdit className="me-2" /> Programs</>}>
          <Card className="shadow-sm border-0">
            <Table striped hover responsive className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Course Name</th>
                  <th>University</th>
                  <th>Email</th>
                  <th>Mode</th>
                  <th>Duration</th>
                  <th>Schedule</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {getCurrentPageData(filteredPrograms).map((program) => (
                  <tr key={program.id}>
                    <td>{program.course_name}</td>
                    <td>{program.university_name}</td>
                    <td>{program.email || '-'}</td>
                    <td>{program.mode_of_program}</td>
                    <td>{program.duration_value} {program.duration_unit}</td>
                    <td>{program.schedule_type}</td>
                    <td>{program.currency} {program.price_amount} / {program.price_period}</td>
                    <td>
                      <Badge bg={program.status === "Active" ? "success" : "warning"}>
                        {program.status}
                      </Badge>
                    </td>
                    <td className="text-center">
                      <Button variant="outline-primary" size="sm" onClick={() => handleEdit(program)} className="me-2">
                        <FaEdit className="me-1" /> Edit
                      </Button>
                      <Button
                        variant={program.status === "Active" ? "warning" : "success"}
                        size="sm"
                        onClick={() => handleStatusToggle(program.id, program.status)}
                        className="me-2"
                      >
                        {program.status === "Active" ? <FaPauseCircle className="me-1" /> : <FaPlayCircle className="me-1" />}
                        {program.status === "Active" ? "Hold" : "Activate"}
                      </Button>
                    </td>
                  </tr>
                ))}
                {!filteredPrograms.length && (
                  <tr>
                    <td colSpan={9} className="text-center text-muted">No programs found.</td>
                  </tr>
                )}
              </tbody>
            </Table>
            {renderPagination(filteredPrograms.length)}
          </Card>
        </Tab>
      </Tabs>
    </div>
  );
};

export default College;