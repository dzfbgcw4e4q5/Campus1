import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Table, Button, Form, Row, Col, Card, Tabs, Tab, FormControl, Badge, Modal, Breadcrumb, Pagination } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import { FaBook, FaGraduationCap, FaSearch, FaUniversity, FaPlus, FaEdit, FaPauseCircle, FaPlayCircle, FaTimes, FaBan, FaHome } from "react-icons/fa";
import "../css/StudyAbroad.css";
import { BASE_URL } from "../../config";

// Phone number validation function - exactly 10 digits
const validatePhoneNumber = (phone) => {
  if (!phone) return false;
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length === 10;
};

// Email validation function
const validateEmail = (email) => {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Check for duplicate contact number in database
const checkDuplicateContact = async (contact_no, exclude_id = null) => {
  if (!contact_no || !validatePhoneNumber(contact_no)) return false;
  
  try {
    let url = `${BASE_URL}/api/study-abroad/check-contact?contact_no=${encodeURIComponent(contact_no)}`;
    if (exclude_id) {
      url += `&exclude_id=${exclude_id}`;
    }
    const response = await fetch(url);
    const data = await response.json();
    return data.exists;
  } catch (error) {
    console.error('Error checking duplicate contact:', error);
    return false;
  }
};

// Check for duplicate WhatsApp number in database
const checkDuplicateWhatsApp = async (whatsapp_no, exclude_id = null) => {
  if (!whatsapp_no || !validatePhoneNumber(whatsapp_no)) return false;
  
  try {
    let url = `${BASE_URL}/api/study-abroad/check-whatsapp?whatsapp_no=${encodeURIComponent(whatsapp_no)}`;
    if (exclude_id) {
      url += `&exclude_id=${exclude_id}`;
    }
    const response = await fetch(url);
    const data = await response.json();
    return data.exists;
  } catch (error) {
    console.error('Error checking duplicate WhatsApp:', error);
    return false;
  }
};

// Check for duplicate email in database
const checkDuplicateEmail = async (email, exclude_id = null) => {
  if (!email || !validateEmail(email)) return false;
  
  try {
    let url = `${BASE_URL}/api/study-abroad/check-email?email=${encodeURIComponent(email)}`;
    if (exclude_id) {
      url += `&exclude_id=${exclude_id}`;
    }
    const response = await fetch(url);
    const data = await response.json();
    return data.exists;
  } catch (error) {
    console.error('Error checking duplicate email:', error);
    return false;
  }
};

const StudyAbroad = ({ setStudyAbroadListForParent }) => {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [showCollegeModal, setShowCollegeModal] = useState(false);
  const [showProgramModal, setShowProgramModal] = useState(false);
  const [activeTab, setActiveTab] = useState("universities");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUniversity, setSelectedUniversity] = useState(null);
  const [selectedProgramId, setSelectedProgramId] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedSpecialization, setSelectedSpecialization] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const emptyForm = {
    id: null,
    university_name: "",
    course: "",
    course_name: "",
    program_id: "",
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

  const emptyCollegeForm = {
    university_name: "",
    program_id: "",
    contact_no: "",
    whatsapp_no: "",
    email: "",
    status: "Active",
    university_logo: null,
    university_logo_url: null
  };

  const [formData, setFormData] = useState(emptyForm);
  const [collegeFormData, setCollegeFormData] = useState(emptyCollegeForm);
  const [programs, setPrograms] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingCollege, setIsEditingCollege] = useState(false);
  const [errors, setErrors] = useState({});
  const [collegeErrors, setCollegeErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittingCollege, setSubmittingCollege] = useState(false);
  const [programIdMode, setProgramIdMode] = useState('create');
  const [selectedCollegeForProgram, setSelectedCollegeForProgram] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10
  });

  // Live validation helpers
  const [touched, setTouched] = useState({});
  const debounceTimers = useRef({});

  useEffect(() => {
    return () => {
      Object.values(debounceTimers.current).forEach(t => clearTimeout(t));
    };
  }, []);

  // Validate single field
  const validateField = (name, value) => {
    let msg = "";

    if (!value || String(value).trim() === "") {
      msg = "Required";
    }

    if (!msg) {
      if (name === "email") {
        if (!validateEmail(value)) msg = "Invalid email format";
      } else if (name === "contact_no" || name === "whatsapp_no") {
        const cleaned = String(value).replace(/\D/g, "");
        if (cleaned.length !== 10) msg = "Phone must be exactly 10 digits";
      }
    }

    setErrors(prev => ({ ...prev, [name]: msg }));

    if (!msg && (name === "email" || name === "contact_no" || name === "whatsapp_no")) {
      if (debounceTimers.current[name]) clearTimeout(debounceTimers.current[name]);
      debounceTimers.current[name] = setTimeout(async () => {
        try {
          if (name === "email") {
            const exists = await checkDuplicateEmail(value, formData.id);
            setErrors(prev => ({ ...prev, email: exists ? "Email already exists in another program" : "" }));
          } else if (name === "contact_no") {
            const exists = await checkDuplicateContact(value, formData.id);
            setErrors(prev => ({ ...prev, contact_no: exists ? "Contact number already exists in another program" : "" }));
          } else if (name === "whatsapp_no") {
            const exists = await checkDuplicateWhatsApp(value, formData.id);
            setErrors(prev => ({ ...prev, whatsapp_no: exists ? "WhatsApp number already exists in another program" : "" }));
          }
        } catch (e) {
          console.error("Async validation error:", e);
        }
      }, 600);
    }
  };

  useEffect(() => {
    const isAuthenticated = !!localStorage.getItem('adminToken');
    if (!isAuthenticated) {
      navigate('/superadmin/login');
      return;
    }
    fetchPrograms();
    fetchUniversities();
  }, [navigate, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  const fetchPrograms = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/admin/study-abroad?page=${currentPage}&limit=${itemsPerPage}`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
        }
      });
      const data = await response.json();
      setPrograms(data.programs || []);
      setPagination(data.pagination || {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10
      });
      if (setStudyAbroadListForParent) {
        setStudyAbroadListForParent(data.programs || []);
      }
    } catch (error) {
      console.error("Error fetching study abroad programs:", error);
    }
  };

  const fetchUniversities = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/admin/study-abroad-universities?page=${currentPage}&limit=${itemsPerPage}&search=${searchQuery}`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
        }
      });
      const data = await response.json();
      setUniversities(data.universities || []);
      setPagination(data.pagination || {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10
      });
    } catch (error) {
      console.error("Error fetching universities:", error);
    }
  };

  const setField = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const setCollegeField = (name, value) => {
    setCollegeFormData((prev) => ({ ...prev, [name]: value }));
    if (collegeErrors[name]) setCollegeErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setField(name, files[0]);
    } else {
      setField(name, value);
      setTouched(prev => ({ ...prev, [name]: true }));
      if (name === "email" || name === "contact_no" || name === "whatsapp_no") {
        validateField(name, value);
      }
    }
  };

  const handleCollegeChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setCollegeField(name, files[0]);
    } else {
      setCollegeField(name, value);
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    if (name === "email" || name === "contact_no" || name === "whatsapp_no") {
      validateField(name, value);
    }
  };

  const handleProgramIdChange = (e) => {
    const selectedProgramId = e.target.value;
    setField('program_id', selectedProgramId);
  };

  const handleCollegeSelect = (e) => {
    const selectedId = e.target.value;
    const selectedCollege = programs.find((p) => String(p.id) === String(selectedId));
    
    if (!selectedCollege) return;

    setSelectedCollegeForProgram(selectedCollege);

    setFormData((prev) => ({
      ...prev,
      university_name: selectedCollege.university_name,
      contact_no: selectedCollege.contact_no || "",
      whatsapp_no: selectedCollege.whatsapp_no || "",
      email: selectedCollege.email || "",
      program_id: selectedCollege.program_id || "",
      university_logo_url: selectedCollege.university_logo || ""
    }));
  };

  const validateCollege = () => {
    const req = ['university_name', 'program_id', 'contact_no', 'whatsapp_no', 'email', 'status'];
    const newErrors = {};
    req.forEach((k) => {
      if (!collegeFormData[k] || String(collegeFormData[k]).trim() === '') {
        newErrors[k] = 'Required';
      }
    });
    
    if (collegeFormData.contact_no && !validatePhoneNumber(collegeFormData.contact_no)) {
      newErrors.contact_no = 'Phone number must be exactly 10 digits';
    }
    
    if (collegeFormData.whatsapp_no && !validatePhoneNumber(collegeFormData.whatsapp_no)) {
      newErrors.whatsapp_no = 'WhatsApp number must be exactly 10 digits';
    }
    
    if (collegeFormData.email && !validateEmail(collegeFormData.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    setCollegeErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validate = async () => {
    const req = [
      'university_name', 'course', 'course_name', 'program_id', 'specialization', 
      'contact_no', 'whatsapp_no', 'email', 'duration_value', 'duration_unit', 
      'schedule_type', 'mode_of_program', 'price_amount', 'price_period', 
      'currency', 'eligibility', 'language', 'deadline', 'description', 'status'
    ];
    
    const newErrors = {};
    req.forEach((k) => { 
      if (!formData[k] || String(formData[k]).trim() === '') newErrors[k] = 'Required'; 
    });
    
    if (formData.price_amount && Number(formData.price_amount) <= 0) newErrors.price_amount = 'Must be > 0';
    
    const isLinkingToCollege = !!selectedCollegeForProgram;

    if (!isLinkingToCollege) {
      if (formData.email && !validateEmail(formData.email)) {
        newErrors.email = 'Invalid email format';
      } else if (formData.email && await checkDuplicateEmail(formData.email, formData.id)) {
        newErrors.email = 'Email already exists in another program';
      }
      
      if (formData.contact_no && !validatePhoneNumber(formData.contact_no)) {
        newErrors.contact_no = 'Phone number must be exactly 10 digits';
      } else if (formData.contact_no && await checkDuplicateContact(formData.contact_no, formData.id)) {
        newErrors.contact_no = 'Contact number already exists in another program';
      }
      
      if (formData.whatsapp_no && !validatePhoneNumber(formData.whatsapp_no)) {
        newErrors.whatsapp_no = 'WhatsApp number must be exactly 10 digits';
      } else if (formData.whatsapp_no && await checkDuplicateWhatsApp(formData.whatsapp_no, formData.id)) {
        newErrors.whatsapp_no = 'WhatsApp number already exists in another program';
      }
    } else {
      if (formData.email && !validateEmail(formData.email)) {
        newErrors.email = 'Invalid email format';
      }
      if (formData.contact_no && !validatePhoneNumber(formData.contact_no)) {
        newErrors.contact_no = 'Phone number must be exactly 10 digits';
      }
      if (formData.whatsapp_no && !validatePhoneNumber(formData.whatsapp_no)) {
        newErrors.whatsapp_no = 'WhatsApp number must be exactly 10 digits';
      }
    }
    
    if (formData.program_id && formData.university_name) {
      const isDuplicate = programs.some(program => 
        program.program_id === formData.program_id && 
        program.university_name !== formData.university_name &&
        (!isEditing || program.id !== formData.id)
      );
      
      if (isDuplicate) {
        newErrors.program_id = 'Program ID already exists under a different university';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const readFileAsBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const handleCollegeSubmit = async (e) => {
    e.preventDefault();
    if (!validateCollege()) return;

    try {
      const checkResp = await fetch(`${BASE_URL}/api/admin/study-abroad?program_id=${encodeURIComponent(collegeFormData.program_id)}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
      });
      const checkJson = await checkResp.json().catch(() => null);
      if (Array.isArray(checkJson) && checkJson.length > 0) {
        alert(`Program ID "${collegeFormData.program_id}" already exists in system.`);
        return;
      }
    } catch (err) {
      console.warn('Could not validate program_id existence before submit', err);
    }

    const payload = {
      university_name: collegeFormData.university_name,
      program_id: collegeFormData.program_id,
      contact_no: collegeFormData.contact_no,
      whatsapp_no: collegeFormData.whatsapp_no,
      email: collegeFormData.email || '',
      status: collegeFormData.status,
      university_logo: null
    };
    
    if (collegeFormData.university_logo instanceof File) {
      try {
        const dataUrl = await readFileAsBase64(collegeFormData.university_logo);
        payload.university_logo = dataUrl;
      } catch (err) {
        console.error('Error reading logo file:', err);
        alert('Failed to read logo file. Please try again.');
        return;
      }
    }

    try {
      setSubmittingCollege(true);
      const response = await fetch(`${BASE_URL}/api/study-abroad/college`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        alert("University added successfully!");
        setCollegeFormData(emptyCollegeForm);
        setShowCollegeModal(false);
        fetchPrograms();
        fetchUniversities();
      } else {
        let err;
        try {
          err = await response.json();
        } catch (_) {
          err = { msg: `Failed (${response.status})` };
        }
        console.error('Failed to save program', response.status, err);
        alert(err.msg || err.message || `Failed (${response.status}) to save program. See console for details.`);
      }
    } catch (error) {
      console.error("Error processing request:", error);
      alert("An error occurred.");
    } finally {
      setSubmittingCollege(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const isValid = await validate();
    if (!isValid) {
      console.error("Client-side validation failed. Errors:", errors);
      alert("Please fix the validation errors in the form.");
      return;
    }

    const payload = { ...formData };
    
    if (payload.course_image instanceof File) {
      payload.course_image = await readFileAsBase64(payload.course_image);
    } else {
      delete payload.course_image;
    }

    if (payload.university_logo instanceof File) {
      payload.university_logo = await readFileAsBase64(payload.university_logo);
    } else {
      delete payload.university_logo;
    }
    
    delete payload.id;
    delete payload.course_image_url;
    delete payload.university_logo_url;

    try {
      setSubmitting(true);
      const url = `${BASE_URL}/api/study-abroad`;
      const token = localStorage.getItem('adminToken');

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      const responseData = await response.json();

      if (response.ok) {
        alert("Program added successfully!");
        setFormData(emptyForm);
        setShowProgramModal(false);
        setSelectedCollegeForProgram(null);
        fetchPrograms();
        fetchUniversities();
      } else {
        console.error('Failed to save program. Server response:', responseData);
        alert(`Error: ${responseData.msg || 'An unknown error occurred.'}`);
      }
    } catch (error) {
      console.error("Network or processing error:", error);
      alert("A network error occurred. Please check console for details.");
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
      program_id: program.program_id || "",
      specialization: program.specialization || "",
      contact_no: program.contact_no,
      whatsapp_no: program.whatsapp_no,
      email: program.email || "",
      duration_value: program.duration_value,
      duration_unit: program.duration_unit,
      schedule_type: program.schedule_type,
      mode_of_program: program.mode_of_program,
      price_amount: program.price_amount,
      price_period: program.price_period,
      currency: program.currency,
      course_image: null,
      university_logo: null,
      course_image_url: program.course_image || null,
      university_logo_url: program.university_logo || null,
      eligibility: program.eligibility || "",
      language: program.language || "ENGLISH",
      deadline: program.deadline ? new Date(program.deadline).toLocaleDateString('en-CA') : "",
      description: program.description || "",
      status: program.status || "Active"
    });
    setIsEditing(true);
    setProgramIdMode(program.program_id ? "select" : "create");
    setShowModal(true);
  };

  const handleEditCollege = (university) => {
    setCollegeFormData({
      university_name: university.university_name,
      program_id: university.program_id,
      contact_no: university.contact_no || "",
      whatsapp_no: university.whatsapp_no || "",
      email: university.email || "",
      status: "Active",
      university_logo: null,
      university_logo_url: null
    });
    setIsEditingCollege(true);
    setShowCollegeModal(true);
  };

  const handleStatusToggle = async (programId, currentStatus) => {
    const newStatus = currentStatus === "Active" ? "On Hold" : "Active";
    try {
      const response = await fetch(`${BASE_URL}/api/study-abroad/${programId}/status`, {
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
        fetchUniversities();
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

  const handleHoldUniversity = async (programId, universityName) => {
    if (!programId) {
      alert("Program ID is required");
      return;
    }
    if (!window.confirm(`Are you sure you want to hold all programs for ${universityName} (${programId})? This will make all programs from this university invisible to users.`)) {
      return;
    }
    try {
      const response = await fetch(`${BASE_URL}/api/study-abroad/university/${programId}/hold`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
        },
        body: JSON.stringify({ status: "On Hold" }),
      });
      if (response.ok) {
        alert(`All programs for ${universityName} have been placed on hold`);
        fetchPrograms();
        fetchUniversities();
      } else {
        let errorMsg = "Failed to hold university programs";
        try {
          const error = await response.json();
          errorMsg = error.msg || errorMsg;
        } catch { }
        alert(errorMsg);
      }
    } catch (error) {
      console.error("Error holding university programs:", error);
      alert("An error occurred while holding university programs.");
    }
  };

  const handleUnholdUniversity = async (programId, universityName) => {
    if (!programId) {
      alert("Program ID is required");
      return;
    }
    if (!window.confirm(`Are you sure you want to activate all programs for ${universityName} (${programId})? This will make all programs from this university visible to users.`)) {
      return;
    }
    try {
      const response = await fetch(`${BASE_URL}/api/study-abroad/university/${programId}/hold`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
        },
        body: JSON.stringify({ status: "Active" }),
      });
      if (response.ok) {
        alert(`All programs for ${universityName} have been activated`);
        fetchPrograms();
        fetchUniversities();
      } else {
        let errorMsg = "Failed to activate university programs";
        try {
          const error = await response.json();
          errorMsg = error.msg || errorMsg;
        } catch { }
        alert(errorMsg);
      }
    } catch (error) {
      console.error("Error activating university programs:", error);
      alert("An error occurred while activating university programs.");
    }
  };

  const reset = () => {
    setFormData(emptyForm);
    setErrors({});
    setIsEditing(false);
    setProgramIdMode('create');
    setSelectedCollegeForProgram(null);
  };

  const resetCollege = () => {
    setCollegeFormData(emptyCollegeForm);
    setCollegeErrors({});
    setIsEditingCollege(false);
  };

  const handleViewCourses = (universityName, programId) => {
    setSelectedUniversity(universityName);
    setSelectedProgramId(programId);
    setSelectedCourse(null);
    setSelectedSpecialization(null);
    setActiveTab("courses");
  };

  const handleViewSpecializations = (universityName, programId, course) => {
    setSelectedUniversity(universityName);
    setSelectedProgramId(programId);
    setSelectedCourse(course);
    setSelectedSpecialization(null);
    setActiveTab("specializations");
  };

  const handleViewPrograms = (universityName, programId, course, specialization) => {
    setSelectedUniversity(universityName);
    setSelectedProgramId(programId);
    setSelectedCourse(course);
    setSelectedSpecialization(specialization || 'General');
    setActiveTab("programs");
  };
  
  const handleBreadcrumbClick = (level) => {
    if (level === 'universities') {
      setSelectedUniversity(null);
      setSelectedProgramId(null);
      setSelectedCourse(null);
      setSelectedSpecialization(null);
      setActiveTab("universities");
    } else if (level === 'courses') {
      setSelectedCourse(null);
      setSelectedSpecialization(null);
      setActiveTab("courses");
    } else if (level === 'specializations') {
      setSelectedSpecialization(null);
      setActiveTab("specializations");
    }
  };

  const courseImgPreview = useMemo(() => {
    if (formData.course_image instanceof File) return URL.createObjectURL(formData.course_image);
    return formData.course_image_url || null;
  }, [formData.course_image, formData.course_image_url]);

  const logoPreview = useMemo(() => {
    if (formData.university_logo instanceof File) return URL.createObjectURL(formData.university_logo);
    return formData.university_logo_url || null;
  }, [formData.university_logo, formData.university_logo_url]);

  const collegeLogoPreview = useMemo(() => {
    if (collegeFormData.university_logo instanceof File) return URL.createObjectURL(collegeFormData.university_logo);
    return collegeFormData.university_logo_url || null;
  }, [collegeFormData.university_logo, collegeFormData.university_logo_url]);

  const existingProgramIds = useMemo(() => {
    const ids = programs.map(p => p.program_id).filter(Boolean);
    const unique = Array.from(new Set(ids));
    if (formData.program_id && !unique.includes(formData.program_id)) unique.push(formData.program_id);
    return unique.sort();
  }, [programs, formData.program_id]);

  // Separate university records from program records
  const universityRecords = useMemo(() => {
    return programs.filter(p => !p.course || p.course.trim() === '');
  }, [programs]);

  const programRecords = useMemo(() => {
    return programs.filter(p => p.course && p.course.trim() !== '');
  }, [programs]);

  // Filter functions - FIXED LOGIC
  const uniqueUniversitiesFiltered = useMemo(() => {
    const unique = new Map();
    universityRecords
      .filter(p => 
        !searchQuery || 
        p.university_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.program_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.email?.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .forEach(p => {
        const key = `${p.university_name}||${p.program_id || 'NO_ID'}`;
        if (!unique.has(key)) {
          unique.set(key, { 
            university_name: p.university_name, 
            program_id: p.program_id, 
            email: p.email, 
            status: p.status,
            id: p.id
          });
        }
      });
    return Array.from(unique.values());
  }, [universityRecords, searchQuery]);

  const uniqueCoursesFiltered = useMemo(() => {
    const unique = new Map();
    programRecords
      .filter(p => 
        (!selectedUniversity || p.university_name === selectedUniversity) &&
        (!selectedProgramId || p.program_id === selectedProgramId) &&
        (!searchQuery || 
          p.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.course_name.toLowerCase().includes(searchQuery.toLowerCase())
        )
      )
      .forEach(p => {
        const key = `${p.university_name}||${p.program_id}||${p.course}`;
        if (!unique.has(key)) {
          unique.set(key, { ...p });
        }
      });
    return Array.from(unique.values());
  }, [programRecords, selectedUniversity, selectedProgramId, searchQuery]);

  const specializationsFiltered = useMemo(() => {
    const unique = new Map();
    programRecords
      .filter(p => 
        (!selectedUniversity || p.university_name === selectedUniversity) &&
        (!selectedProgramId || p.program_id === selectedProgramId) &&
        (!selectedCourse || p.course === selectedCourse) &&
        (!searchQuery || 
          (p.specialization || '').toLowerCase().includes(searchQuery.toLowerCase())
        )
      )
      .forEach(p => {
        const name = p.specialization || 'General';
        const key = `${p.university_name}||${p.program_id}||${p.course}||${name}`;
        if (!unique.has(key)) {
          unique.set(key, { ...p, specialization_name: name });
        }
      });
    return Array.from(unique.values());
  }, [programRecords, selectedUniversity, selectedProgramId, selectedCourse, searchQuery]);

  const filteredPrograms = useMemo(() => {
    return programRecords.filter(p => 
      (!selectedUniversity || p.university_name === selectedUniversity) &&
      (!selectedProgramId || p.program_id === selectedProgramId) &&
      (!selectedCourse || p.course === selectedCourse) &&
      (!selectedSpecialization || (p.specialization || 'General') === selectedSpecialization) &&
      (!searchQuery || 
        p.university_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.specialization || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.course_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.program_id?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    );
  }, [programRecords, selectedUniversity, selectedProgramId, selectedCourse, selectedSpecialization, searchQuery]);

  // Pagination component
  const renderPagination = () => {
    if (pagination.totalPages <= 1) return null;
    
    return (
      <Pagination className="justify-content-center mt-3">
        <Pagination.First
          onClick={() => setCurrentPage(1)}
          disabled={pagination.currentPage === 1}
        />
        <Pagination.Prev
          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
          disabled={pagination.currentPage === 1}
        />
       
        {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
          <Pagination.Item
            key={page}
            active={page === pagination.currentPage}
            onClick={() => setCurrentPage(page)}
          >
            {page}
          </Pagination.Item>
        ))}
       
        <Pagination.Next
          onClick={() => setCurrentPage(prev => Math.min(prev + 1, pagination.totalPages))}
          disabled={pagination.currentPage === pagination.totalPages}
        />
        <Pagination.Last
          onClick={() => setCurrentPage(pagination.totalPages)}
          disabled={pagination.currentPage === pagination.totalPages}
        />
      </Pagination>
    );
  };

  return (
    <div className="programs-container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="page-title">Study Abroad Management</h2>
        <div>
          <Button variant="primary" onClick={() => setShowCollegeModal(true)} className="me-2">
            <FaPlus className="me-2" />
            Add University
          </Button>
          <Button variant="success" onClick={() => {
            reset();
            setShowProgramModal(true);
          }}>
            <FaPlus className="me-2" />
            Add Program
          </Button>
        </div>
      </div>

      {/* University Form Modal */}
      <Modal 
        show={showCollegeModal} 
        onHide={() => {
          setShowCollegeModal(false);
          resetCollege();
        }}
        size="lg"
        className="program-form-modal"
      >
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>{isEditingCollege ? 'Edit University' : 'Add New University'}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-scrollable">
          <Form onSubmit={handleCollegeSubmit}>
            <h4 className="section-title">University Basics</h4>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="university_name">
                  <Form.Label>University Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control 
                    type="text" 
                    placeholder="e.g., Harvard University" 
                    name="university_name" 
                    value={collegeFormData.university_name} 
                    onChange={handleCollegeChange} 
                    isInvalid={!!collegeErrors.university_name}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{collegeErrors.university_name}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="program_id">
                  <Form.Label>Program ID <span className="text-danger">*</span></Form.Label>
                  <Form.Control 
                    type="text" 
                    placeholder="e.g., PROG-123" 
                    name="program_id" 
                    value={collegeFormData.program_id} 
                    onChange={isEditingCollege ? undefined : handleCollegeChange}
                    disabled={isEditingCollege}
                    className={isEditingCollege ? "bg-light" : ""}
                    isInvalid={!!collegeErrors.program_id}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{collegeErrors.program_id}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <h4 className="section-title">Contacts</h4>
            <Row className="mb-4">
              <Col md={4}>
                <Form.Group controlId="contact_no">
                  <Form.Label>Contact No <span className="text-danger">*</span></Form.Label>
                  <Form.Control 
                    type="text" 
                    placeholder="Primary contact" 
                    name="contact_no" 
                    value={collegeFormData.contact_no} 
                    onChange={handleCollegeChange} 
                    isInvalid={!!collegeErrors.contact_no}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{collegeErrors.contact_no}</Form.Control.Feedback>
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
                    value={collegeFormData.whatsapp_no} 
                    onChange={handleCollegeChange} 
                    isInvalid={!!collegeErrors.whatsapp_no}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{collegeErrors.whatsapp_no}</Form.Control.Feedback>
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
                    placeholder="e.g., contact@university.edu" 
                    name="email" 
                    value={collegeFormData.email} 
                    onChange={handleCollegeChange} 
                    isInvalid={!!collegeErrors.email}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{collegeErrors.email}</Form.Control.Feedback>
                  <Form.Text className="text-muted">
                    Enter a valid email address (e.g., name@domain.com)
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>

            <h4 className="section-title">Status</h4>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="status">
                  <Form.Label>Status <span className="text-danger">*</span></Form.Label>
                  <Form.Select 
                    name="status" 
                    value={collegeFormData.status} 
                    onChange={handleCollegeChange} 
                    isInvalid={!!collegeErrors.status}
                    required
                  >
                    <option value="Active">Active</option>
                    <option value="On Hold">On Hold</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{collegeErrors.status}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <h4 className="section-title">Images</h4>
            <Row className="mb-4">
              <Col md={12}>
                <Form.Group controlId="university_logo">
                  <Form.Label>University Logo <span className="text-danger">*</span></Form.Label>
                  <Form.Control 
                    type="file" 
                    name="university_logo" 
                    onChange={handleCollegeChange} 
                    accept="image/*" 
                    required
                  />
                  {collegeLogoPreview && <img src={collegeLogoPreview} alt="Logo Preview" className="mt-3 img-fluid rounded" style={{ maxHeight: '200px' }} />}
                </Form.Group>
              </Col>
            </Row>

            <div className="d-flex justify-content-end gap-3">
              <Button variant="secondary" onClick={() => {
                setShowCollegeModal(false);
                resetCollege();
              }} disabled={submittingCollege}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={submittingCollege}>
                {submittingCollege ? 'Submitting...' : (isEditingCollege ? 'Update University' : 'Add University')}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Program Form Modal */}
      <Modal 
        show={showProgramModal} 
        onHide={() => {
          setShowProgramModal(false);
          reset();
        }}
        size="lg"
        className="program-form-modal"
      >
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title>{isEditing ? 'Edit Program' : 'Add New Program'}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-scrollable">
          <Form onSubmit={handleSubmit}>
            {!isEditing && (
              <>
                <h4 className="section-title">Select University</h4>
                <Row className="mb-4">
                  <Col md={12}>
                    <Form.Group controlId="college_select">
                      <Form.Label>University <span className="text-danger">*</span></Form.Label>
                      <Form.Select 
                        name="college_select" 
                        value={selectedCollegeForProgram ? selectedCollegeForProgram.id : ''} 
                        onChange={handleCollegeSelect} 
                        required
                      >
                        <option value="">Select a university</option>
                        {Array.from(
                          new Map(universityRecords.map(p => [p.university_name, p])).values()
                        ).map((uni) => (
                          <option key={uni.id} value={uni.id}>
                            {uni.university_name}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>
              </>
            )}

            <h4 className="section-title">Program Basics</h4>
            <Row className="mb-4">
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
              <Col md={6}>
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
            </Row>
            <Row className="mb-4">
              <Col md={6}>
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
            </Row>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="language">
                  <Form.Label>Language <span className="text-danger">*</span></Form.Label>
                  <Form.Select name="language" value={formData.language} onChange={handleChange} isInvalid={!!errors.language} required>
                    <option value="ENGLISH">English</option>
                    <option value="HINDI">Hindi</option>
                    <option value="OTHER">Other</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.language}</Form.Control.Feedback>
                </Form.Group>
              </Col>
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
            </Row>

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
                  <Form.Select name="duration_unit" value={formData.duration_unit} onChange={handleChange} isInvalid={!!errors.duration_unit} required>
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
                  <Form.Select name="schedule_type" value={formData.schedule_type} onChange={handleChange} isInvalid={!!errors.schedule_type} required>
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
                  <Form.Select name="mode_of_program" value={formData.mode_of_program} onChange={handleChange} isInvalid={!!errors.mode_of_program} required>
                    <option value="offline">Offline</option>
                    <option value="online">Online</option>
                    <option value="hybrid">Hybrid</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.mode_of_program}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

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
                  <Form.Select name="price_period" value={formData.price_period} onChange={handleChange} isInvalid={!!errors.price_period} required>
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
                  <Form.Select name="currency" value={formData.currency} onChange={handleChange} isInvalid={!!errors.currency} required>
                    <option value="INR">INR</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.currency}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <h4 className="section-title">Images</h4>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="course_image">
                  <Form.Label>
                    Course Image 
                    {isEditing && !formData.course_image_url && !formData.course_image ? <span className="text-danger">*</span> : ''}
                  </Form.Label>
                  <Form.Control 
                    type="file" 
                    name="course_image" 
                    onChange={handleChange} 
                    accept="image/*" 
                    required={isEditing ? (!formData.course_image_url && !formData.course_image) : false}
                  />
                  {courseImgPreview && <img src={courseImgPreview} alt="Course Preview" className="mt-3 img-fluid rounded" style={{ maxHeight: '200px' }} />}
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="university_logo">
                  <Form.Label>
                    University Logo 
                    {isEditing && !formData.university_logo_url && !formData.university_logo ? <span className="text-danger">*</span> : ''}
                  </Form.Label>
                  <Form.Control 
                    type="file" 
                    name="university_logo" 
                    onChange={handleChange} 
                    accept="image/*" 
                    required={isEditing ? (!formData.university_logo_url && !formData.university_logo) : false}
                  />
                  {logoPreview && <img src={logoPreview} alt="Logo Preview" className="mt-3 img-fluid rounded" style={{ maxHeight: '200px' }} />}
                </Form.Group>
              </Col>
            </Row>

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

            <div className="d-flex justify-content-end gap-3">
              <Button variant="secondary" onClick={() => {
                setShowProgramModal(false);
                reset();
              }} disabled={submitting}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : (isEditing ? 'Update Program' : ' Add Program')}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Edit Program Modal */}
      <Modal 
        show={showModal} 
        onHide={() => {
          setShowModal(false);
          reset();
        }}
        size="lg"
        className="program-form-modal"
      >
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Edit Program</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-scrollable">
          <Form onSubmit={handleSubmit}>
            <h4 className="section-title">Program Basics</h4>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="university_name">
                  <Form.Label>University Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control 
                    type="text" 
                    placeholder="e.g., Harvard University" 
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
                <Form.Group controlId="program_id">
                  <Form.Label>Program ID <span className="text-danger">*</span></Form.Label>
                  <div className="mb-2">
                    <Form.Check
                      inline
                      type="radio"
                      id="program-id-mode-create"
                      name="program_id_mode"
                      label="Create new"
                      checked={programIdMode === 'create'}
                      onChange={() => setProgramIdMode('create')}
                      required
                    />
                    <Form.Check
                      inline
                      type="radio"
                      id="program-id-mode-select"
                      name="program_id_mode"
                      label="Select existing"
                      checked={programIdMode === 'select'}
                      onChange={() => setProgramIdMode('select')}
                      required
                    />
                  </div>
                  {programIdMode === 'create' ? (
                    <Form.Control
                      type="text"
                      placeholder="e.g., PROG-123"
                      name="program_id"
                      value={formData.program_id}
                      onChange={handleChange}
                      isInvalid={!!errors.program_id}
                      required
                    />
                  ) : (
                    <Form.Select
                      name="program_id"
                      value={formData.program_id || ''}
                      onChange={handleProgramIdChange}
                      disabled={!existingProgramIds.length}
                      isInvalid={!!errors.program_id}
                      required
                    >
                      <option value="">{existingProgramIds.length ? 'Select an existing ID' : 'No IDs available'}</option>
                      {existingProgramIds.map((id) => (
                        <option key={id} value={id}>{id}</option>
                      ))}
                    </Form.Select>
                  )}
                  <Form.Control.Feedback type="invalid">{errors.program_id}</Form.Control.Feedback>
                  {errors.program_id === 'Program ID already exists under a different university' && (
                    <div className="text-danger mt-1">
                      This Program ID is already in use by a different university.
                    </div>
                  )}
                </Form.Group>
              </Col>
              <Col md={4}>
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
                  <Form.Select name="language" value={formData.language} onChange={handleChange} isInvalid={!!errors.language} required>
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
                  <Form.Select name="status" value={formData.status} onChange={handleChange} isInvalid={!!errors.status} required>
                    <option value="Active">Active</option>
                    <option value="On Hold">On Hold</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.status}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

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
                    onBlur={handleBlur}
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
                    onBlur={handleBlur}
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
                    placeholder="e.g., contact@university.edu" 
                    name="email" 
                    value={formData.email} 
                    onChange={handleChange} 
                    onBlur={handleBlur}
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
                  <Form.Select name="duration_unit" value={formData.duration_unit} onChange={handleChange} isInvalid={!!errors.duration_unit} required>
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
                  <Form.Select name="schedule_type" value={formData.schedule_type} onChange={handleChange} isInvalid={!!errors.schedule_type} required>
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
                  <Form.Select name="mode_of_program" value={formData.mode_of_program} onChange={handleChange} isInvalid={!!errors.mode_of_program} required>
                    <option value="offline">Offline</option>
                    <option value="online">Online</option>
                    <option value="hybrid">Hybrid</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.mode_of_program}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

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
                  <Form.Select name="price_period" value={formData.price_period} onChange={handleChange} isInvalid={!!errors.price_period} required>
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
                  <Form.Select name="currency" value={formData.currency} onChange={handleChange} isInvalid={!!errors.currency} required>
                    <option value="INR">INR</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.currency}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <h4 className="section-title">Images</h4>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="course_image">
                  <Form.Label>
                    Course Image 
                    {isEditing && !formData.course_image_url && !formData.course_image ? <span className="text-danger">*</span> : ''}
                  </Form.Label>
                  <Form.Control 
                    type="file" 
                    name="course_image" 
                    onChange={handleChange} 
                    accept="image/*" 
                    required={isEditing ? (!formData.course_image_url && !formData.course_image) : false}
                  />
                  {courseImgPreview && <img src={courseImgPreview} alt="Course Preview" className="mt-3 img-fluid rounded" style={{ maxHeight: '200px' }} />}
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="university_logo">
                  <Form.Label>
                    University Logo 
                    {isEditing && !formData.university_logo_url && !formData.university_logo ? <span className="text-danger">*</span> : ''}
                  </Form.Label>
                  <Form.Control 
                    type="file" 
                    name="university_logo" 
                    onChange={handleChange} 
                    accept="image/*" 
                    required={isEditing ? (!formData.university_logo_url && !formData.university_logo) : false}
                  />
                  {logoPreview && <img src={logoPreview} alt="Logo Preview" className="mt-3 img-fluid rounded" style={{ maxHeight: '200px' }} />}
                </Form.Group>
              </Col>
            </Row>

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

            <div className="d-flex justify-content-end gap-3">
              <Button variant="secondary" onClick={() => {
                setShowModal(false);
                reset();
              }} disabled={submitting}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Update Program'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      <Form.Group className="mb-4 search-bar">
        <Form.Label className="visually-hidden">Search Programs</Form.Label>
        <div className="input-group">
          <span className="input-group-text"><FaSearch /></span>
          <FormControl
            type="text"
            placeholder="Search by university, course name, specialization, program ID, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </Form.Group>

      <Tabs
        activeKey={activeTab}
        onSelect={(k) => {
          setActiveTab(k);
          // Clear filters when switching tabs directly (not through navigation)
          if (k === 'courses') {
            setSelectedUniversity(null);
            setSelectedProgramId(null);
            setSelectedCourse(null);
            setSelectedSpecialization(null);
          } else if (k === 'specializations') {
            setSelectedUniversity(null);
            setSelectedProgramId(null);
            setSelectedCourse(null);
            setSelectedSpecialization(null);
          } else if (k === 'programs') {
            setSelectedUniversity(null);
            setSelectedProgramId(null);
            setSelectedCourse(null);
            setSelectedSpecialization(null);
          }
        }}
        className="mb-4"
      >
        {/* --- BREADCRUMBS --- */}
        {(selectedUniversity || selectedCourse) && (
          <Breadcrumb className="mb-3">
            <Breadcrumb.Item onClick={() => handleBreadcrumbClick('universities')}><FaHome /> Universities</Breadcrumb.Item>
            {selectedUniversity && <Breadcrumb.Item onClick={() => handleBreadcrumbClick('courses')}>Courses</Breadcrumb.Item>}
            {selectedCourse && <Breadcrumb.Item onClick={() => handleBreadcrumbClick('specializations')}>Specializations</Breadcrumb.Item>}
            {selectedSpecialization && <Breadcrumb.Item active>Programs</Breadcrumb.Item>}
          </Breadcrumb>
        )}

        {/* --- UNIVERSITIES TAB WITH PAGINATION AND HOLD FUNCTIONALITY --- */}
        <Tab eventKey="universities" title={<><FaUniversity className="me-2" /> Universities</>}>
          <Card className="shadow-sm border-0">
            <Table striped hover responsive className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>University Name</th>
                  <th>Program ID</th>
                  <th>Email</th>
                  <th>Contact</th>
                  <th>Programs</th>
                  <th>Active</th>
                  <th>On Hold</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {universities.map((uni) => (
                  <tr key={uni.program_id}>
                    <td>{uni.university_name}</td>
                    <td>{uni.program_id}</td>
                    <td>{uni.email || '-'}</td>
                    <td>{uni.contact_no || '-'}</td>
                    <td>{uni.program_count}</td>
                    <td>
                      <Badge bg="success">{uni.active_count}</Badge>
                    </td>
                    <td>
                      <Badge bg="warning">{uni.on_hold_count}</Badge>
                    </td>
                    <td className="text-center">
                      <Button variant="outline-primary" size="sm" onClick={() => handleEditCollege(uni)} className="me-2">
                        <FaEdit className="me-1" /> Edit
                      </Button>
                      <Button
                        variant="outline-info"
                        size="sm"
                        onClick={() => handleViewCourses(uni.university_name, uni.program_id)}
                        className="me-2"
                      >
                        <FaBook className="me-1" /> Programs
                      </Button>
                      {uni.active_count > 0 ? (
                        <Button
                          variant="outline-warning"
                          size="sm"
                          onClick={() => handleHoldUniversity(uni.program_id, uni.university_name)}
                        >
                          <FaBan className="me-1" /> Hold All
                        </Button>
                      ) : (
                        <Button
                          variant="outline-success"
                          size="sm"
                          onClick={() => handleUnholdUniversity(uni.program_id, uni.university_name)}
                        >
                          <FaPlayCircle className="me-1" /> Activate All
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
                {!universities.length && (
                  <tr>
                    <td colSpan={8} className="text-center text-muted">No universities found.</td>
                  </tr>
                )}
              </tbody>
            </Table>
            {renderPagination()}
          </Card>
        </Tab>

        {/* --- COURSES TAB --- */}
        <Tab eventKey="courses" title={<><FaBook className="me-2" /> Courses</>}>
          <Card className="shadow-sm border-0">
            <Table striped hover responsive className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Course</th>
                  <th>Full Name</th>
                  <th>Specializations</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {uniqueCoursesFiltered.map((cours) => (
                  <tr key={`${cours.university_name}||${cours.program_id}||${cours.course}`}>
                    <td>{cours.course}</td>
                    <td>{cours.course_name}</td>
                    <td>{programRecords.filter(p => p.university_name === cours.university_name && p.program_id === cours.program_id && p.course === cours.course && p.specialization).length}</td>
                    <td className="text-center">
                      <Button
                        variant="outline-info"
                        size="sm"
                        onClick={() => handleViewSpecializations(cours.university_name, cours.program_id, cours.course)}
                      >
                        <FaGraduationCap className="me-1" /> View Specializations
                      </Button>
                    </td>
                  </tr>
                ))}
                {!uniqueCoursesFiltered.length && (
                  <tr>
                    <td colSpan={4} className="text-center text-muted">No courses found for this university.</td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Card>
        </Tab>

        {/* --- SPECIALIZATIONS TAB --- */}
        <Tab eventKey="specializations" title={<><FaGraduationCap className="me-2" /> Specializations</>}>
          <Card className="shadow-sm border-0">
            <Table striped hover responsive className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Specialization</th>
                  <th>Programs</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {specializationsFiltered.map((spec) => (
                  <tr key={`${spec.university_name}||${spec.program_id}||${spec.course}||${spec.specialization_name}`}>
                    <td>{spec.specialization_name}</td>
                    <td>{programRecords.filter(p => p.university_name === spec.university_name && p.program_id === spec.program_id && p.course === spec.course && (p.specialization || 'General') === spec.specialization_name).length}</td>
                    <td className="text-center">
                      <Button
                        variant="outline-info"
                        size="sm"
                        onClick={() => handleViewPrograms(spec.university_name, spec.program_id, spec.course, spec.specialization_name)}
                      >
                        <FaEdit className="me-1" /> View Programs
                      </Button>
                    </td>
                  </tr>
                ))}
                {!specializationsFiltered.length && (
                  <tr>
                    <td colSpan={3} className="text-center text-muted">No specializations found for this course.</td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Card>
        </Tab>

        {/* --- PROGRAMS TAB WITH PAGINATION --- */}
        <Tab eventKey="programs" title={<><FaEdit className="me-2" /> Programs</>}>
          <Card className="shadow-sm border-0">
            <Table striped hover responsive className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Course Name</th>
                  <th>University</th>
                  <th>Mode</th>
                  <th>Duration</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPrograms.map((program) => (
                  <tr key={program.id}>
                    <td>{program.course_name}</td>
                    <td>{program.university_name}</td>
                    <td>{program.mode_of_program}</td>
                    <td>{program.duration_value} {program.duration_unit}</td>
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
                      >
                        {program.status === "Active" ? <FaPauseCircle /> : <FaPlayCircle />}
                      </Button>
                    </td>
                  </tr>
                ))}
                {!filteredPrograms.length && (
                  <tr>
                    <td colSpan={7} className="text-center text-muted">No programs found matching your criteria.</td>
                  </tr>
                )}
              </tbody>
            </Table>
            {renderPagination()}
          </Card>
        </Tab>
      </Tabs>
    </div>
  );
};

export default StudyAbroad;