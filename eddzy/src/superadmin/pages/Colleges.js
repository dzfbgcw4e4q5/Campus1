import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Table, Button, Form, Row, Col, Card, Tabs, Tab, FormControl, Badge, Modal, Breadcrumb, Pagination } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import { FaBook, FaGraduationCap, FaSearch, FaUniversity, FaPlus, FaEdit, FaPauseCircle, FaPlayCircle, FaTimes, FaBan, FaHome, FaKey, } from "react-icons/fa";
import "../css/CoursesPage.css";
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

// In Colleges.js, replace these three functions:
const checkDuplicateContact = async (contact_no, exclude_id = null) => {
  if (!contact_no || !validatePhoneNumber(contact_no)) return false;
  
  try {
    let url = `${BASE_URL}/api/programs/check-contact?contact_no=${encodeURIComponent(contact_no)}`;
    if (exclude_id) {
      url += `&exclude_id=${exclude_id}`;
    }
    const response = await fetch(url);
    
    // *** KEY FIX: Check if the response is OK before parsing JSON ***
    if (!response.ok) {
      // If the response is not 2xx, it's an error (like 404 Not Found or 500 Server Error).
      // Don't try to parse it as JSON. Just return false.
      console.error('Error checking duplicate contact - Server responded with:', response.status, response.statusText);
      return false; 
    }
    
    const data = await response.json();
    return data.exists;
  } catch (error) {
    console.error('Network or parsing error in checkDuplicateContact:', error);
    // Distinguish between network errors and JSON parsing errors
    if (error instanceof SyntaxError) {
      console.error('Failed to parse JSON response from checkDuplicateContact. The server likely returned an HTML error page.');
    }
    return false;
  }
};

const checkDuplicateWhatsApp = async (whatsapp_no, exclude_id = null) => {
  if (!whatsapp_no || !validatePhoneNumber(whatsapp_no)) return false;
  
  try {
    let url = `${BASE_URL}/api/programs/check-whatsapp?whatsapp_no=${encodeURIComponent(whatsapp_no)}`;
    if (exclude_id) {
      url += `&exclude_id=${exclude_id}`;
    }
    const response = await fetch(url);
    
    // *** KEY FIX: Check if the response is OK before parsing JSON ***
    if (!response.ok) {
      console.error('Error checking duplicate WhatsApp - Server responded with:', response.status, response.statusText);
      return false; 
    }
    
    const data = await response.json();
    return data.exists;
  } catch (error) {
    console.error('Network or parsing error in checkDuplicateWhatsApp:', error);
    // Distinguish between network errors and JSON parsing errors
    if (error instanceof SyntaxError) {
      console.error('Failed to parse JSON response from checkDuplicateWhatsApp. The server likely returned an HTML error page.');
    }
    return false;
  }
};

const checkDuplicateEmail = async (email, exclude_id = null) => {
  if (!email || !validateEmail(email)) return false;
  
  try {
    let url = `${BASE_URL}/api/programs/check-email?email=${encodeURIComponent(email)}`;
    if (exclude_id) {
      url += `&exclude_id=${exclude_id}`;
    }
    const response = await fetch(url);
    
    // *** KEY FIX: Check if the response is OK before parsing JSON ***
    if (!response.ok) {
      console.error('Error checking duplicate email - Server responded with:', response.status, response.statusText);
      return false; 
    }
    
    const data = await response.json();
    return data.exists;
  } catch (error) {
    console.error('Network or parsing error in checkDuplicateEmail:', error);
    // Distinguish between network errors and JSON parsing errors
    if (error instanceof SyntaxError) {
      console.error('Failed to parse JSON response from checkDuplicateEmail. The server likely returned an HTML error page.');
    }
    return false;
  }
};

const validateDeadline = (deadline) => {
  if (!deadline) return false;
  
  // Check if the date string is in YYYY-MM-DD format
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(deadline)) {
    return { valid: false, message: 'Invalid date format. Use YYYY-MM-DD' };
  }
  
  // Extract year and check if it's exactly 4 digits
  const year = deadline.split('-')[0];
  if (year.length !== 4) {
    return { valid: false, message: 'Year must be exactly 4 digits' };
  }
  
  // Check if the date is in the future
  const deadlineDate = new Date(deadline);
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Set to midnight for comparison
  
  if (deadlineDate <= today) {
    return { valid: false, message: 'Deadline must be a future date' };
  }
  
  return { valid: true };
};

const College = ({ setCollegesListForParent }) => {
  const navigate = useNavigate();
  
  // Modal states
  const [showCollegeModal, setShowCollegeModal] = useState(false);
  const [showProgramModal, setShowProgramModal] = useState(false);
  const [activeTab, setActiveTab] = useState("colleges");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUniversity, setSelectedUniversity] = useState(null);
  const [selectedColgId, setSelectedColgId] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedSpecialization, setSelectedSpecialization] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // Form data
  const emptyCollegeForm = {
    university_name: "",
    colg_id: "",
    contact_no: "",
    whatsapp_no: "",
    email: "",
    status: "Active",
    university_logo: null,
    university_logo_url: null
  };
  
  const emptyProgramForm = {
    id: null,
    university_name: "",
    colg_id: "",
    contact_no: "",
    whatsapp_no: "",
    email: "",
    course: "",
    course_name: "",
    specialization: "",
    eligibility: "",
    language: "ENGLISH",
    customLanguage: "",
    duration_value: "",
    duration_unit: "months",
    schedule_type: "weekdays",
    mode_of_program: "offline",
    price_amount: "",
    price_period: "per_year",
    currency: "INR",
    course_image: null,
    course_image_url: null,
    university_logo_url: null,
    deadline: "",
    description: "",
    status: "Active",
    total_seats: "",
    subjects: ""
  };
  
  const [collegeFormData, setCollegeFormData] = useState(emptyCollegeForm);
  const [programFormData, setProgramFormData] = useState(emptyProgramForm);
  
  // Editing states
  const [isEditingCollege, setIsEditingCollege] = useState(false);
  const [isEditingProgram, setIsEditingProgram] = useState(false);
  
  // Error states
  const [collegeErrors, setCollegeErrors] = useState({});
  const [programErrors, setProgramErrors] = useState({});
  
  // Submitting states
  const [submittingCollege, setSubmittingCollege] = useState(false);
  const [submittingProgram, setSubmittingProgram] = useState(false);
  
  // Data state
  const [programs, setPrograms] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [allSpecializations, setAllSpecializations] = useState([]);
  
  // Live validation helpers
  const [touched, setTouched] = useState({});
  const debounceTimers = useRef({});
  
  // Pagination state
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10
  });

  useEffect(() => {
    return () => {
      Object.values(debounceTimers.current).forEach(t => clearTimeout(t));
    };
  }, []);

  // Validate single field
  const validateField = (name, value, formType = 'college') => {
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

    if (formType === 'college') {
      setCollegeErrors(prev => ({ ...prev, [name]: msg }));
    } else {
      setProgramErrors(prev => ({ ...prev, [name]: msg }));
    }

    if (!msg && (name === "email" || name === "contact_no" || name === "whatsapp_no")) {
      if (debounceTimers.current[name]) clearTimeout(debounceTimers.current[name]);
      debounceTimers.current[name] = setTimeout(async () => {
        try {
          if (name === "email") {
            const exists = await checkDuplicateEmail(value, programFormData.id);
            setProgramErrors(prev => ({ ...prev, email: exists ? "Email already exists in another program" : "" }));
          } else if (name === "contact_no") {
            const exists = await checkDuplicateContact(value, programFormData.id);
            setProgramErrors(prev => ({ ...prev, contact_no: exists ? "Contact number already exists in another program" : "" }));
          } else if (name === "whatsapp_no") {
            const exists = await checkDuplicateWhatsApp(value, programFormData.id);
            setProgramErrors(prev => ({ ...prev, whatsapp_no: exists ? "WhatsApp number already exists in another program" : "" }));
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
    
    const fetchData = async () => {
      await fetchPrograms();
      const courses = await fetchAllCourses();
      const specializations = await fetchAllSpecializations();
      setAllCourses(courses);
      setAllSpecializations(specializations);
    };
    
    fetchData();
  }, [navigate, currentPage]);
  
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  const fetchAllCourses = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/admin/all-courses`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
        }
      });
      if (!response.ok) {
        throw new Error('Failed to fetch courses');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching courses:", error);
      alert("Failed to load courses. Please try again.");
      return [];
    }
  };

  const fetchAllSpecializations = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/admin/all-specializations`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
        }
      });
      if (!response.ok) {
        throw new Error('Failed to fetch specializations');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching specializations:", error);
      alert("Failed to load specializations. Please try again.");
      return [];
    }
  };

    const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordFormData, setPasswordFormData] = useState({
    colg_id: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [submittingPassword, setSubmittingPassword] = useState(false);

  // Add these functions with the other handlers
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordFormData(prev => ({ ...prev, [name]: value }));
    if (passwordErrors[name]) setPasswordErrors(prev => ({ ...prev, [name]: '' }));
  };

  // Enhanced password validation function
const validatePasswordStrength = (password) => {
  if (!password) return { valid: false, message: 'Password is required' };
  
  const errors = [];
  
  // Check length
  if (password.length < 8) {
    errors.push('at least 8 characters');
  }
  
  // Check for lowercase
  if (!/[a-z]/.test(password)) {
    errors.push('one lowercase letter');
  }
  
  // Check for uppercase
  if (!/[A-Z]/.test(password)) {
    errors.push('one uppercase letter');
  }
  
  // Check for number
  if (!/[0-9]/.test(password)) {
    errors.push('one number');
  }
  
  // Check for special character
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('one special character');
  }
  
  if (errors.length > 0) {
    return { 
      valid: false, 
      message: `Password must contain ${errors.join(', ')}` 
    };
  }
  
  return { valid: true };
};

const validatePassword = () => {
  const errors = {};
  
  // Validate password strength
  const passwordValidation = validatePasswordStrength(passwordFormData.newPassword);
  if (!passwordValidation.valid) {
    errors.newPassword = passwordValidation.message;
  }
  
  // Validate password confirmation
  if (!passwordFormData.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password';
  } else if (passwordFormData.newPassword !== passwordFormData.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }
  
  setPasswordErrors(errors);
  return Object.keys(errors).length === 0;
};

const handlePasswordSubmit = async (e) => {
  e.preventDefault();
  if (!validatePassword()) return;

  setSubmittingPassword(true);
  try {
    // Change from /api/programs/change-password to /api/change-password
    const response = await fetch(`${BASE_URL}/api/change-password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
      },
      body: JSON.stringify({
        colg_id: passwordFormData.colg_id,
        newPassword: passwordFormData.newPassword
      })
    });

    if (response.ok) {
      alert('Password updated successfully!');
      setShowPasswordModal(false);
    } else {
      const err = await response.json().catch(() => ({ msg: 'Failed to update password' }));
      alert(err.msg || 'Failed to update password');
    }
  } catch (error) {
    console.error('Error updating password:', error);
    alert('An error occurred while updating password.');
  } finally {
    setSubmittingPassword(false);
  }
};

  const handleChangePasswordClick = (colgId) => {
    setPasswordFormData({
      colg_id: colgId,
      newPassword: '',
      confirmPassword: ''
    });
    setPasswordErrors({});
    setShowPasswordModal(true);
  };

  const fetchPrograms = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/admin/programs?page=${currentPage}&limit=${itemsPerPage}`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
        }
      });
      if (!response.ok) {
        throw new Error('Failed to fetch programs');
      }
      const data = await response.json();
      setPrograms(data.programs || data || []);
      setPagination(data.pagination || {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10
      });
      if (setCollegesListForParent) {
        setCollegesListForParent(data.programs || data || []);
      }
    } catch (error) {
      console.error("Error fetching programs:", error);
      alert("Failed to load programs. Please try again.");
    }
  };

const getTodayDateString = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

const handleCollegeChange = (e) => {
  const { name, value, files, checked } = e.target;
  
  if (name === 'university_logo' && files) {
    setCollegeFormData((prev) => ({ 
      ...prev, 
      [name]: files[0],
      university_logo_url: null // Clear the URL when a new file is selected
    }));
  } else if (name === 'keep_university_logo') {
    setCollegeFormData((prev) => ({ 
      ...prev, 
      [name]: checked 
    }));
  } else {
    setCollegeFormData((prev) => ({ ...prev, [name]: value }));
  }
  
  if (collegeErrors[name]) setCollegeErrors((prev) => ({ ...prev, [name]: '' }));
};

const handleProgramChange = (e) => {
  const { name, value, files, checked } = e.target;

  // If file input
  if (files) {
    setProgramFormData((prev) => ({ ...prev, [name]: files[0] }));
    return;
  }
  
  // Handle checkbox for keeping logo
  if (name === 'keep_university_logo') {
    setProgramFormData((prev) => ({ ...prev, [name]: checked }));
    return;
  }

  // Alphabet-only validation for customLanguage
  if (name === "customLanguage") {
    const onlyLetters = /^[A-Za-z\s]*$/;
    if (!onlyLetters.test(value)) {
      return; // stop invalid keystroke
    }
  }

  setProgramFormData((prev) => ({ ...prev, [name]: value }));

  // Auto populate course_name based on course selection
  if (name === "course") {
    const selectedCourseObj = allCourses.find(
      (course) => course.course === value
    );

    if (selectedCourseObj) {
      setProgramFormData((prev) => ({
        ...prev,
        course: value,
        course_name: selectedCourseObj.course_name,
      }));
    }
  }

  if (programErrors[name]) {
    setProgramErrors((prev) => ({ ...prev, [name]: "" }));
  }
};

  // In Colleges.js, modify the handleProgramCollegeSelect function
const handleProgramCollegeSelect = async (e) => {
  const colgId = e.target.value;
  setProgramFormData((prev) => ({ ...prev, colg_id: colgId }));
  
  if (colgId) {
    const rep = collegeMap.get(colgId);
    if (rep) {
      setProgramFormData((prev) => ({
        ...prev,
        colg_id: colgId,
        university_name: rep.university_name,
        contact_no: rep.contact_no || '',
        whatsapp_no: rep.whatsapp_no || '',
        email: rep.email || '',
      }));
      
      // Fetch the university logo for this college
      try {
        const response = await fetch(`${BASE_URL}/api/programs/college-logo/${colgId}`, {
          headers: {
            "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.logo) {
            setProgramFormData((prev) => ({
              ...prev,
              university_logo_url: data.logo
            }));
          }
        }
      } catch (error) {
        console.error('Error fetching university logo:', error);
      }
    }
  } else {
    setProgramFormData((prev) => ({
      ...prev,
      university_name: '',
      contact_no: '',
      whatsapp_no: '',
      email: '',
      university_logo_url: null
    }));
  }
  
  if (programErrors.colg_id) setProgramErrors((prev) => ({ ...prev, colg_id: '' }));
};

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    if (name === "email" || name === "contact_no" || name === "whatsapp_no") {
      validateField(name, value, 'program');
    }
  };

  // Validation functions
  const validateCollege = () => {
    const req = ['university_name', 'colg_id', 'contact_no', 'whatsapp_no', 'email', 'status'];
    const newErrors = {};
    req.forEach((k) => {
      let val = collegeFormData[k];
      if (typeof val === 'string') val = val.trim();
      if (!val || val === '') newErrors[k] = 'Required';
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
    if (!isEditingCollege && collegeFormData.colg_id) {
      const isDuplicate = programs.some((program) => program.colg_id === collegeFormData.colg_id);
      if (isDuplicate) {
        newErrors.colg_id = 'College ID already exists';
      }
    }
    
    // Check for duplicate contact_no, whatsapp_no, and email when editing
    if (isEditingCollege) {
      const currentColgId = collegeFormData.colg_id;
      
      // Check for duplicate contact_no
      if (collegeFormData.contact_no) {
        const duplicateContact = programs.find(
          (program) => 
            program.colg_id !== currentColgId && 
            program.contact_no === collegeFormData.contact_no
        );
        if (duplicateContact) {
          newErrors.contact_no = 'This contact number is already used by another college';
        }
      }
      
      // Check for duplicate whatsapp_no
      if (collegeFormData.whatsapp_no) {
        const duplicateWhatsapp = programs.find(
          (program) => 
            program.colg_id !== currentColgId && 
            program.whatsapp_no === collegeFormData.whatsapp_no
        );
        if (duplicateWhatsapp) {
          newErrors.whatsapp_no = 'This WhatsApp number is already used by another college';
        }
      }
      
      // Check for duplicate email
      if (collegeFormData.email) {
        const duplicateEmail = programs.find(
          (program) => 
            program.colg_id !== currentColgId && 
            program.email === collegeFormData.email
        );
        if (duplicateEmail) {
          newErrors.email = 'This email is already used by another college';
        }
      }
    }
    
    setCollegeErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

// In Colleges.js

// ... other helper functions like validateDeadline, validatePhoneNumber, etc.

// Updated validateProgram function
const validateProgram = async () => {
  // Define the base list of required fields for adding a program
  const baseReq = [
    'colg_id', 'course', 'course_name', 'specialization', 'eligibility', 'language',
    'duration_value', 'duration_unit', 'schedule_type', 'mode_of_program',
    'price_amount', 'price_period', 'currency', 'deadline', 'description',
    'status', 'total_seats'
  ];

  // Conditionally add 'subjects' to the required fields ONLY if editing a program
  const req = isEditingProgram ? [...baseReq, 'subjects'] : baseReq;

  // If language is "Other", add customLanguage to required fields
  if (programFormData.language === "OTHER") {
    req.push('customLanguage');
  }
  
  const newErrors = {};
  req.forEach((k) => {
    let val = programFormData[k];
    if (typeof val === 'string') val = val.trim();
    if (!val || val === '') newErrors[k] = 'Required';
  });

  // Validate deadline with our function
  if (programFormData.deadline) {
    const deadlineValidation = validateDeadline(programFormData.deadline);
    if (!deadlineValidation.valid) {
      newErrors.deadline = deadlineValidation.message;
    }
  }

  // Validate numeric fields
  if (programFormData.price_amount && Number(programFormData.price_amount) <= 0) {
    newErrors.price_amount = 'Must be > 0';
  }
  if (programFormData.duration_value && Number(programFormData.duration_value) <= 0) {
    newErrors.duration_value = 'Must be > 0';
  }
  if (programFormData.total_seats && Number(programFormData.total_seats) < 0) {
    newErrors.total_seats = 'Must be >= 0';
  }

  // Validate format of contact fields
  if (programFormData.email && !validateEmail(programFormData.email)) {
    newErrors.email = 'Invalid email format';
  }
  if (programFormData.contact_no && !validatePhoneNumber(programFormData.contact_no)) {
    newErrors.contact_no = 'Phone number must be exactly 10 digits';
  }
  if (programFormData.whatsapp_no && !validatePhoneNumber(programFormData.whatsapp_no)) {
    newErrors.whatsapp_no = 'WhatsApp number must be exactly 10 digits';
  }
  
  // *** KEY FIX: Check for duplicates in the database ***
  // Use Promise.all to run all checks concurrently
  const [emailExists, contactExists, whatsappExists] = await Promise.all([
    checkDuplicateEmail(programFormData.email, programFormData.id),
    checkDuplicateContact(programFormData.contact_no, programFormData.id),
    checkDuplicateWhatsApp(programFormData.whatsapp_no, programFormData.id)
  ]);
  
  // *** Only set an error if a check explicitly returned true ***
  if (emailExists) {
    newErrors.email = 'Email already exists in another program';
  }
  if (contactExists) {
    newErrors.contact_no = 'Contact number already exists in another program';
  }
  if (whatsappExists) {
    newErrors.whatsapp_no = 'WhatsApp number already exists in another program';
  }
  
  setProgramErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};

const handleCollegeSubmit = async (e) => {
  e.preventDefault();
  if (!validateCollege()) return;
  setSubmittingCollege(true);
  try {
    const data = new FormData();
    Object.entries(collegeFormData).forEach(([k, v]) => {
      if (v !== null && v !== undefined && k !== 'university_logo_url') {
        data.append(k, v);
      }
    });

    const url = isEditingCollege ? `${BASE_URL}/api/colleges/${collegeFormData.colg_id}` : `${BASE_URL}/api/colleges`;
    const method = isEditingCollege ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      body: data,
      headers: {
        "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
      }
    });

    if (response.ok) {
      const result = await response.json();
      
      if (isEditingCollege) {
        // Update local state with the updated programs
        if (result.programs && result.programs.length > 0) {
          setPrograms(prevPrograms => {
            const updatedPrograms = [...prevPrograms];
            
            // Find and replace all programs with the same colg_id
            result.programs.forEach(updatedProgram => {
              const index = updatedPrograms.findIndex(p => p.id === updatedProgram.id);
              if (index !== -1) {
                updatedPrograms[index] = updatedProgram;
              }
            });
            
            return updatedPrograms;
          });
        }
        
        alert(`College updated successfully! ${result.updated_count} program(s) updated.`);
      } else {
        alert("College added successfully!");
        fetchPrograms(); // Refresh data for new college
      }
      
      resetCollege();
    } else {
      const err = await response.json().catch(() => ({ msg: 'Failed' }));
      alert(err.msg || `Failed to ${isEditingCollege ? 'update' : 'add'} college.`);
    }
  } catch (error) {
    console.error("Error processing request:", error);
    alert("An error occurred.");
  } finally {
    setSubmittingCollege(false);
  }
};



  // Edit handlers
  const handleEditCollege = (program) => {
    setCollegeFormData({
      university_name: program.university_name,
      colg_id: program.colg_id,
      contact_no: program.contact_no,
      whatsapp_no: program.whatsapp_no,
      email: program.email,
      status: program.status,
      university_logo: null,
      university_logo_url: program.university_logo
    });
    setIsEditingCollege(true);
    setShowCollegeModal(true);
  };
// In Colleges.js, modify the handleProgramSubmit function
// In Colleges.js

const handleProgramSubmit = async (e) => {
  e.preventDefault();
  
  const isValid = await validateProgram();
  if (!isValid) {
    console.error("Client-side validation failed. Errors:", programErrors);
    alert("Please fix validation errors in the form.");
    return;
  }
  
  setSubmittingProgram(true);
  try {
    const data = new FormData();
    
    // If language is "Other", use customLanguage value
    const languageValue = programFormData.language === "OTHER" 
      ? programFormData.customLanguage 
      : programFormData.language;
    
    Object.entries(programFormData).forEach(([k, v]) => {
      if (k === 'language') {
        data.append(k, languageValue);
      // To this:
        } else if (k === 'subjects') {
          // Ensure subjects is properly formatted as a comma-separated string
          let subjectsString = '';
          if (typeof v === 'string') {
            // Clean up the string
            subjectsString = v.split(',').map(s => s.trim()).filter(s => s).join(',');
          } else if (Array.isArray(v)) {
            // Convert array to comma-separated string
            subjectsString = v.map(s => String(s).trim()).filter(s => s).join(',');
          }
          
          // Send as comma-separated string
          data.append(k, subjectsString);
      } else if (v !== null && v !== undefined && k !== 'course_image_url' && k !== 'university_logo_url' && k !== 'customLanguage') {
        data.append(k, v);
      }
    });
    
    // Never include university_logo in form data
    // as it will be fetched from college
    data.delete('university_logo');
    
    if (isEditingProgram) {
      if (!programFormData.course_image && programFormData.course_image_url) {
        data.append('keep_course_image', 'true');
      }
      // Always keep university logo
      data.append('keep_university_logo', 'true');
    }

    const url = isEditingProgram ? `${BASE_URL}/api/programs/${programFormData.id}` : `${BASE_URL}/api/programs`;
    const method = isEditingProgram ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      body: data,
      headers: {
        "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
      }
    });

    if (response.ok) {
      alert(`${isEditingProgram ? "Updated" : "Added"} program successfully!`);
      
      if (isEditingProgram) {
        // --- KEY CHANGE IS HERE ---
        // For edits, fetch the specific updated program to update the state
        try {
          const updatedProgramResponse = await fetch(`${BASE_URL}/api/admin/programs/${programFormData.id}`, {
            headers: {
              "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
            }
          });
          
          if (updatedProgramResponse.ok) {
            const updatedProgram = await updatedProgramResponse.json();
            
            // Update the programs array with the new data
            setPrograms(prevPrograms => 
              prevPrograms.map(p => 
                p.id === updatedProgram.id ? updatedProgram : p
              )
            );
          } else {
            // Fallback to full refetch if single fetch fails
            console.error("Failed to fetch updated program, falling back to full refetch.");
            fetchPrograms();
          }
        } catch (error) {
          console.error("Error fetching updated program, falling back to full refetch:", error);
          fetchPrograms();
        }
      } else {
        // For new programs, the full refetch is necessary to get the new item in the list
        fetchPrograms();
      }
      
      resetProgram();
    } else {
      const err = await response.json().catch(() => ({ msg: 'Failed' }));
      alert(err.msg || 'Failed to process request.');
    }
  } catch (error) {
    console.error("Error processing request:", error);
    alert("An error occurred.");
  } finally {
    setSubmittingProgram(false);
  }
};

// Also update the handleEditProgram function to properly handle subjects when editing
const handleEditProgram = async (program) => {
  // Check if language is a custom value (not in predefined list)
  const predefinedLanguages = ["ENGLISH", "HINDI"];
  const isCustomLanguage = !predefinedLanguages.includes(program.language);
  
  // Fetch university logo for this college
  let universityLogoUrl = program.university_logo;
  
  // If no logo in program data, fetch from backend
  if (!universityLogoUrl && program.colg_id) {
    try {
      const response = await fetch(`${BASE_URL}/api/programs/college-logo/${program.colg_id}`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        universityLogoUrl = data.logo;
      }
    } catch (error) {
      console.error('Error fetching university logo:', error);
    }
  }
  
  // To this:
let subjectsString = '';
if (program.subjects) {
  if (Array.isArray(program.subjects)) {
    // Convert array to comma-separated string
    subjectsString = program.subjects.map(s => String(s).trim()).filter(s => s).join(', ');
  } else if (typeof program.subjects === 'string') {
    try {
      // Try to parse as JSON array first
      const parsed = JSON.parse(program.subjects);
      if (Array.isArray(parsed)) {
        // Convert array to comma-separated string
        subjectsString = parsed.map(s => String(s).trim()).filter(s => s).join(', ');
      } else {
        // Use as-is if not an array
        subjectsString = program.subjects;
      }
    } catch (e) {
      // If not valid JSON, use as-is (might already be comma-separated)
      subjectsString = program.subjects;
    }
  }
}
  
  setProgramFormData({
    id: program.id,
    university_name: program.university_name,
    colg_id: program.colg_id,
    contact_no: program.contact_no,
    whatsapp_no: program.whatsapp_no,
    email: program.email || "",
    course: program.course,
    course_name: program.course_name,
    specialization: program.specialization || "",
    eligibility: program.eligibility || "",
    language: isCustomLanguage ? "OTHER" : program.language,
    customLanguage: isCustomLanguage ? program.language : "",
    duration_value: program.duration_value,
    duration_unit: program.duration_unit,
    schedule_type: program.schedule_type,
    mode_of_program: program.mode_of_program,
    price_amount: program.price_amount,
    price_period: program.price_period,
    currency: program.currency,
    course_image: null,
    course_image_url: program.course_image,
    university_logo_url: universityLogoUrl,
    deadline: program.deadline ? new Date(program.deadline).toLocaleDateString('en-CA') : "",
    description: program.description || "",
    status: program.status || "Active",
    total_seats: program.total_seats || "",
    subjects: subjectsString, // Use the properly formatted string
    keep_university_logo: true // Always keep the existing logo
  });
  setIsEditingProgram(true);
  setShowProgramModal(true);
};

  // Reset functions
  const resetCollege = () => {
    setCollegeFormData(emptyCollegeForm);
    setCollegeErrors({});
    setIsEditingCollege(false);
    setShowCollegeModal(false);
  };

  const resetProgram = () => {
    setProgramFormData(emptyProgramForm);
    setProgramErrors({});
    setIsEditingProgram(false);
    setShowProgramModal(false);
  };

  // View handlers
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
  
  const handleBreadcrumbClick = (level) => {
    if (level === 'colleges') {
      setSelectedUniversity(null);
      setSelectedColgId(null);
      setSelectedCourse(null);
      setSelectedSpecialization(null);
      setActiveTab("colleges");
    } else if (level === 'courses') {
      setSelectedCourse(null);
      setSelectedSpecialization(null);
      setActiveTab("courses");
    } else if (level === 'specializations') {
      setSelectedSpecialization(null);
      setActiveTab("specializations");
    }
  };

  // Status toggle handlers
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
        setPrograms((programs) =>
          programs.map((program) =>
            program.id === programId ? { ...program, status: newStatus } : program
          )
        );
        alert(`Status updated to ${newStatus}`);
      } else {
        let errorMsg = "Failed to update status: Server error";
        try {
          const error = await response.json();
          errorMsg = error.msg || errorMsg;
        } catch { }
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
        setPrograms((programs) =>
          programs.map((program) =>
            program.colg_id === colgId ? { ...program, status: "On Hold" } : program
          )
        );
        alert(`All courses for ${universityName} have been placed on hold`);
      } else {
        let errorMsg = "Failed to hold college courses";
        try {
          const error = await response.json();
          errorMsg = error.msg || errorMsg;
        } catch { }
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
        setPrograms((programs) =>
          programs.map((program) =>
            program.colg_id === colgId ? { ...program, status: "Active" } : program
          )
        );
        alert(`All courses for ${universityName} have been activated`);
      } else {
        let errorMsg = "Failed to activate college courses";
        try {
          const error = await response.json();
          errorMsg = error.msg || errorMsg;
        } catch { }
        alert(errorMsg);
      }
    } catch (error) {
      console.error("Error activating college courses:", error);
      alert("An error occurred while activating college courses.");
    }
  };

  // Image previews
  const collegeLogoPreview = useMemo(() => {
    if (collegeFormData.university_logo instanceof File) return URL.createObjectURL(collegeFormData.university_logo);
    return collegeFormData.university_logo_url || null;
  }, [collegeFormData.university_logo, collegeFormData.university_logo_url]);

  const programCourseImgPreview = useMemo(() => {
    if (programFormData.course_image instanceof File) return URL.createObjectURL(programFormData.course_image);
    return programFormData.course_image_url || null;
  }, [programFormData.course_image, programFormData.course_image_url]);

  // Separate colleges and programs
  const colleges = useMemo(() => {
    // Create a map to store unique colleges
    const collegeMap = new Map();
    
    // First, add all colleges (records without courses)
    programs.filter(p => !p.course || p.course.trim() === '').forEach(college => {
      if (!collegeMap.has(college.colg_id)) {
        collegeMap.set(college.colg_id, {
          ...college,
          hasCourses: false,
          courseCount: 0
        });
      }
    });
    
    // Then, add colleges from programs (records with courses)
    programs.filter(p => p.course && p.course.trim() !== '').forEach(program => {
      if (collegeMap.has(program.colg_id)) {
        // Update existing college
        const college = collegeMap.get(program.colg_id);
        college.hasCourses = true;
        college.courseCount += 1;
      } else {
        // Add new college from program
        collegeMap.set(program.colg_id, {
          id: program.id,
          university_name: program.university_name,
          colg_id: program.colg_id,
          contact_no: program.contact_no,
          whatsapp_no: program.whatsapp_no,
          email: program.email,
          status: program.status,
          university_logo: program.university_logo,
          hasCourses: true,
          courseCount: 1
        });
      }
    });
    
    return Array.from(collegeMap.values());
  }, [programs]);

  // Filter colleges based on search query
  const filteredColleges = useMemo(() => {
    const q = String(searchQuery || '').trim().toLowerCase();
    return colleges.filter(c =>
      String(c.university_name || '').toLowerCase().includes(q) ||
      String(c.colg_id || '').toLowerCase().includes(q) ||
      String(c.email || '').toLowerCase().includes(q)
    );
  }, [colleges, searchQuery]);

  // Get all unique college IDs for dropdown
  const existingCollegeIds = useMemo(() => {
    const ids = colleges.map(c => c.colg_id).filter(Boolean);
    const unique = Array.from(new Set(ids));
    if (collegeFormData.colg_id && !unique.includes(collegeFormData.colg_id)) unique.push(collegeFormData.colg_id);
    return unique.sort();
  }, [colleges, collegeFormData.colg_id]);

  // Create a map of college data for quick lookup
  const collegeMap = useMemo(() => {
    const map = new Map();
    colleges.forEach(c => {
      if (c.colg_id) map.set(c.colg_id, c);
    });
    return map;
  }, [colleges]);

  // Get programs (records with courses)
  const programRecords = useMemo(() => {
    return programs.filter(p => p.course && p.course.trim() !== '');
  }, [programs]);

  // Get unique courses
  const uniqueCourses = useMemo(() => {
    let list = programRecords;
    
    // Always filter by selectedUniversity and selectedColgId if they are set
    if (selectedUniversity || selectedColgId) {
      list = programRecords.filter(p =>
        (!selectedUniversity || p.university_name === selectedUniversity) &&
        (!selectedColgId || String(p.colg_id || '') === String(selectedColgId || ''))
      );
    }
    
    const map = new Map();
    list.forEach(p => {
      const key = `${p.course}||${p.university_name}||${p.colg_id || ''}`;
      if (!map.has(key)) {
        map.set(key, {
          course: p.course,
          course_name: p.course_name,
          university_name: p.university_name,
          colg_id: p.colg_id,
          key,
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
    
    return Array.from(map.values())
      .sort((a, b) => a.university_name.localeCompare(b.university_name) || a.course.localeCompare(b.course));
  }, [programRecords, selectedUniversity, selectedColgId]);

  // Filter courses based on search query
  const uniqueCoursesFiltered = useMemo(() => {
    const q = String(searchQuery || '').trim().toLowerCase();
    return uniqueCourses.filter(c =>
      String(c.course || '').toLowerCase().includes(q) ||
      String(c.course_name || '').toLowerCase().includes(q) ||
      String(c.university_name || '').toLowerCase().includes(q) ||
      String(c.colg_id || '').toLowerCase().includes(q)
    );
  }, [uniqueCourses, searchQuery]);

  // Get specializations for selected college and course
  const specializationsForSelected = useMemo(() => {
    const list = programRecords.filter(p =>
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
  }, [programRecords, selectedUniversity, selectedColgId, selectedCourse]);

  // Filter specializations based on search query
  const specializationsFiltered = useMemo(() => {
    const q = String(searchQuery || '').trim().toLowerCase();
    return specializationsForSelected.filter(s =>
      String(s.name || '').toLowerCase().includes(q) ||
      String(s.university_name || '').toLowerCase().includes(q) ||
      String(s.colg_id || '').toLowerCase().includes(q)
    );
  }, [specializationsForSelected, searchQuery]);

  // Filter programs based on selected filters and search query
  const filteredPrograms = useMemo(() => {
    return programRecords.filter(p => 
      (!selectedUniversity || p.university_name === selectedUniversity) &&
      (!selectedColgId || String(p.colg_id || '') === String(selectedColgId || '')) &&
      (!selectedCourse || p.course === selectedCourse) &&
      (!selectedSpecialization || (p.specialization || 'General') === selectedSpecialization) &&
      (!searchQuery || 
        p.university_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.specialization || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.course_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.colg_id?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    );
  }, [programRecords, selectedUniversity, selectedColgId, selectedCourse, selectedSpecialization, searchQuery]);

  // Pagination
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
        <h2 className="page-title">College & Program Management</h2>
        <div>
          <Button variant="primary" onClick={() => {
            resetCollege();
            setShowCollegeModal(true);
          }} className="me-2">
            <FaPlus className="me-2" /> Add College
          </Button>
          <Button variant="success" onClick={() => {
            resetProgram();
            setShowProgramModal(true);
          }}>
            <FaPlus className="me-2" /> Add Program
          </Button>
        </div>
      </div>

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
        onSelect={(k) => {
          setActiveTab(k);
          // Clear filters when switching tabs directly (not through navigation)
          if (k === 'courses') {
            setSelectedUniversity(null);
            setSelectedColgId(null);
            setSelectedCourse(null);
            setSelectedSpecialization(null);
          } else if (k === 'specializations') {
            setSelectedUniversity(null);
            setSelectedColgId(null);
            setSelectedCourse(null);
            setSelectedSpecialization(null);
          } else if (k === 'programs') {
            setSelectedUniversity(null);
            setSelectedColgId(null);
            setSelectedCourse(null);
            setSelectedSpecialization(null);
          }
        }}
        className="mb-4"
      >
        {/* --- BREADCRUMBS --- */}
        {(selectedUniversity || selectedCourse) && (
          <Breadcrumb className="mb-3">
            <Breadcrumb.Item onClick={() => handleBreadcrumbClick('colleges')}><FaHome /> Colleges</Breadcrumb.Item>
            {selectedUniversity && <Breadcrumb.Item onClick={() => handleBreadcrumbClick('courses')}>Courses</Breadcrumb.Item>}
            {selectedCourse && <Breadcrumb.Item onClick={() => handleBreadcrumbClick('specializations')}>Specializations</Breadcrumb.Item>}
            {selectedSpecialization && <Breadcrumb.Item active>Programs</Breadcrumb.Item>}
          </Breadcrumb>
        )}

        {/* --- COLLEGES TAB --- */}
        <Tab eventKey="colleges" title={<><FaUniversity className="me-2" /> Colleges</>}>
          <Card className="shadow-sm border-0">
            <Table striped hover responsive className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>ID</th>
                  <th>University Name</th>
                  <th>College ID</th>
                  <th>Email</th>
                  <th>Courses</th>
                  <th>Status</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {getCurrentPageData(filteredColleges).map((college) => (
                  <tr key={college.colg_id}>
                    <td>{college.id}</td>
                    <td>{college.university_name}</td>
                    <td>{college.colg_id}</td>
                    <td>{college.email || '-'}</td>
                    <td>
                      {college.hasCourses ? (
                        <Badge bg="info">{college.courseCount} course{college.courseCount !== 1 ? 's' : ''}</Badge>
                      ) : (
                        <Badge bg="secondary">No courses</Badge>
                      )}
                    </td>
                    <td>
                      <Badge bg={college.status === "Active" ? "success" : "warning"}>
                        {college.status}
                      </Badge>
                    </td>
                    <td className="text-center">
                      {/* Edit Button */}
                      <Button 
                        variant="outline-primary" 
                        size="sm" 
                        onClick={() => handleEditCollege(college)} 
                        className="me-2"
                        title="Edit College"
                      >
                        <FaEdit />
                      </Button>

                      {/* View or Add Course Button (Conditional) */}
                      {college.hasCourses ? (
                        <Button
                          variant="outline-info"
                          size="sm"
                          onClick={() => handleViewCourses(college.university_name, college.colg_id)}
                          className="me-2"
                          title="View Courses"
                        >
                          <FaBook />
                        </Button>
                      ) : (
                        <Button
                          variant="outline-success"
                          size="sm"
                          onClick={() => {
                            // Pre-fill the program form with college details
                            setProgramFormData({
                              ...emptyProgramForm,
                              university_name: college.university_name,
                              colg_id: college.colg_id,
                              contact_no: college.contact_no,
                              whatsapp_no: college.whatsapp_no,
                              email: college.email
                            });
                            setShowProgramModal(true);
                          }}
                          className="me-2"
                          title="Add Course"
                        >
                          <FaPlus />
                        </Button>
                      )}

                      {/* Hold or Activate Button (Conditional) */}
                      {college.status === "Active" ? (
                        <Button
                          variant="outline-warning"
                          size="sm"
                          className="me-2"
                          onClick={() => handleHoldCollege(college.colg_id, college.university_name)}
                          title="Hold College"
                        >
                          <FaPauseCircle />
                        </Button>
                      ) : (
                        <Button
                          variant="outline-success"
                          size="sm"
                          className="me-2"
                          onClick={() => handleUnholdCollege(college.colg_id, college.university_name)}
                          title="Activate College"
                        >
                          <FaPlayCircle />
                        </Button>
                      )}

                      {/* Change Password Button */}
                      <Button 
                        variant="outline-secondary" 
                        size="sm" 
                        onClick={() => handleChangePasswordClick(college.colg_id)} 
                        className="me-2"
                        title="Change Password"
                      >
                        <FaKey />
                      </Button>
                    </td>
                  </tr>
                ))}
                {!filteredColleges.length && (
                  <tr>
                    <td colSpan={7} className="text-center text-muted">No colleges found.</td>
                  </tr>
                )}
              </tbody>
            </Table>
            {renderPagination(filteredColleges.length)}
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
                  <th>University</th>
                  <th>College ID</th>
                  <th>Specializations</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {getCurrentPageData(uniqueCoursesFiltered).map((cours) => (
                  <tr key={cours.key || `${cours.course}||${cours.university_name}||${cours.colg_id || ''}`}>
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

        {/* --- SPECIALIZATIONS TAB --- */}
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

        {/* --- PROGRAMS TAB --- */}
        <Tab eventKey="programs" title={<><FaEdit className="me-2" /> Programs</>}>
          <Card className="shadow-sm border-0">
            <Table striped hover responsive className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Course Name</th>
                  <th>University</th>
                  <th>Mode</th>
                  <th>Duration</th>
                  <th>Schedule</th>
                  <th>Price</th>
                  <th>Total Seats</th>
                  <th>Status</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {getCurrentPageData(filteredPrograms).map((program) => (
                  <tr key={program.id}>
                    <td>{program.course_name}</td>
                    <td>{program.university_name}</td>
                    <td>{program.mode_of_program}</td>
                    <td>{program.duration_value} {program.duration_unit}</td>
                    <td>{program.schedule_type}</td>
                    <td>{program.currency} {program.price_amount} / {program.price_period}</td>
                    <td>{program.total_seats || '-'}</td>
                    <td>
                      <Badge bg={program.status === "Active" ? "success" : "warning"}>
                        {program.status}
                      </Badge>
                    </td>
                    <td className="text-center">
                      <Button variant="outline-primary" size="sm" onClick={() => handleEditProgram(program)} className="me-2">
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
                    <td colSpan={10} className="text-center text-muted">No programs found.</td>
                  </tr>
                )}
              </tbody>
            </Table>
            {renderPagination(filteredPrograms.length)}
          </Card>
        </Tab>
      </Tabs>

      {/* College Modal */}
      <Modal show={showCollegeModal} onHide={resetCollege} size="lg" scrollable centered>
        <Modal.Header closeButton>
          <Modal.Title>{isEditingCollege ? 'Edit College' : 'Add New College'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleCollegeSubmit}>
            <h4 className="section-title">College Basics</h4>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="university_name">
                  <Form.Label>University Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    name="university_name"
                    value={collegeFormData.university_name}
                    onChange={handleCollegeChange}
                    isInvalid={!!collegeErrors.university_name}
                  />
                  <Form.Control.Feedback type="invalid">{collegeErrors.university_name}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="colg_id">
                  <Form.Label>College ID <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    name="colg_id"
                    value={collegeFormData.colg_id}
                    onChange={isEditingCollege ? undefined : handleCollegeChange}
                    disabled={isEditingCollege}
                    className={isEditingCollege ? "bg-light" : ""}
                    isInvalid={!!collegeErrors.colg_id}
                  />
                  <Form.Control.Feedback type="invalid">{collegeErrors.colg_id}</Form.Control.Feedback>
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
                    name="contact_no"
                    value={collegeFormData.contact_no}
                    onChange={handleCollegeChange}
                    isInvalid={!!collegeErrors.contact_no}
                  />
                  <Form.Control.Feedback type="invalid">{collegeErrors.contact_no}</Form.Control.Feedback>
                  <Form.Text className="text-muted">Enter a valid 10-digit phone number</Form.Text>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="whatsapp_no">
                  <Form.Label>WhatsApp No <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    name="whatsapp_no"
                    value={collegeFormData.whatsapp_no}
                    onChange={handleCollegeChange}
                    isInvalid={!!collegeErrors.whatsapp_no}
                  />
                  <Form.Control.Feedback type="invalid">{collegeErrors.whatsapp_no}</Form.Control.Feedback>
                  <Form.Text className="text-muted">Enter a valid 10-digit WhatsApp number</Form.Text>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="email">
                  <Form.Label>Email <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={collegeFormData.email}
                    onChange={handleCollegeChange}
                    isInvalid={!!collegeErrors.email}
                  />
                  <Form.Control.Feedback type="invalid">{collegeErrors.email}</Form.Control.Feedback>
                  <Form.Text className="text-muted">Enter a valid email address</Form.Text>
                </Form.Group>
              </Col>
            </Row>
            <h4 className="section-title">Status</h4>
            <Form.Group controlId="status" className="mb-4">
              <Form.Label>Status <span className="text-danger">*</span></Form.Label>
              <Form.Select
                name="status"
                value={collegeFormData.status}
                onChange={handleCollegeChange}
                isInvalid={!!collegeErrors.status}
              >
                <option value="Active">Active</option>
                <option value="On Hold">On Hold</option>
              </Form.Select>
              <Form.Control.Feedback type="invalid">{collegeErrors.status}</Form.Control.Feedback>
            </Form.Group>
            <h4 className="section-title">Images</h4>
            <Form.Group controlId="university_logo" className="mb-4">
              <Form.Label>University Logo</Form.Label>
              <Form.Control
                type="file"
                name="university_logo"
                onChange={handleCollegeChange}
                accept="image/*"
              />
              {collegeLogoPreview && <img src={collegeLogoPreview} alt="Logo Preview" className="mt-3 img-fluid rounded" style={{ maxHeight: '200px' }} />}
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={resetCollege} disabled={submittingCollege}>
            <FaTimes className="me-1" /> Cancel
          </Button>
          <Button variant="primary" onClick={handleCollegeSubmit} disabled={submittingCollege}>
            {submittingCollege ? 'Submitting...' : (isEditingCollege ? 'Update College' : 'Add College')}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Program Modal */}
      <Modal show={showProgramModal} onHide={resetProgram} size="lg" scrollable centered>
        <Modal.Header closeButton>
          <Modal.Title>{isEditingProgram ? 'Edit Program' : 'Add New Program'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleProgramSubmit}>
            <h4 className="section-title">College Selection</h4>
            <Form.Group controlId="colg_id" className="mb-4">
              <Form.Label>Select College <span className="text-danger">*</span></Form.Label>
              <Form.Select
                name="colg_id"
                value={programFormData.colg_id}
                onChange={isEditingProgram ? undefined : handleProgramCollegeSelect}
                disabled={isEditingProgram}
                isInvalid={!!programErrors.colg_id}
              >
                <option value="">{existingCollegeIds.length ? 'Select a college' : 'No colleges available'}</option>
                {existingCollegeIds.map((id) => {
                  const rep = collegeMap.get(id);
                  return (
                    <option key={id} value={id}>
                      {rep ? `${rep.university_name} (${id})` : id}
                    </option>
                  );
                })}
              </Form.Select>
              <Form.Control.Feedback type="invalid">{programErrors.colg_id}</Form.Control.Feedback>
            </Form.Group>
            <h4 className="section-title">Program Basics</h4>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="course" className="mb-4">
                  <Form.Label>Course <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="course"
                    value={programFormData.course}
                    onChange={handleProgramChange}
                    isInvalid={!!programErrors.course}
                  >
                    <option value="">Select a course</option>
                    {allCourses
                      .filter(course => course.course && course.course_name) // Filter out colleges
                      .map((course) => (
                        <option key={course.course} value={course.course}>
                          {course.course}
                        </option>
                      ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{programErrors.course}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="course_name">
                  <Form.Label>Course Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    name="course_name"
                    value={programFormData.course_name}
                    onChange={handleProgramChange}
                    readOnly
                    className="bg-light"
                    isInvalid={!!programErrors.course_name}
                  />
                  <Form.Control.Feedback type="invalid">{programErrors.course_name}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="specialization" className="mb-4">
                  <Form.Label>Specialization <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="specialization"
                    value={programFormData.specialization}
                    onChange={handleProgramChange}
                    isInvalid={!!programErrors.specialization}
                  >
                    <option value="">Select a specialization</option>
                    {allSpecializations
                      .filter(spec => spec && typeof spec === 'string') // Filter out colleges
                      .map((spec) => (
                        <option key={spec} value={spec}>
                          {spec}
                        </option>
                      ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{programErrors.specialization}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="total_seats">
                  <Form.Label>Total Seats <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="number"
                    min="0"
                    name="total_seats"
                    value={programFormData.total_seats}
                    onChange={handleProgramChange}
                    isInvalid={!!programErrors.total_seats}
                  />
                  <Form.Control.Feedback type="invalid">{programErrors.total_seats}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            <h4 className="section-title">Eligibility & Language</h4>
            <Row className="mb-4">
              <Col md={8}>
                <Form.Group controlId="eligibility">
                  <Form.Label>Eligibility <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    name="eligibility"
                    value={programFormData.eligibility}
                    onChange={handleProgramChange}
                    isInvalid={!!programErrors.eligibility}
                  />
                  <Form.Control.Feedback type="invalid">{programErrors.eligibility}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="language">
                  <Form.Label>Language <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="language"
                    value={programFormData.language}
                    onChange={handleProgramChange}
                    isInvalid={!!programErrors.language}
                  >
                    <option value="ENGLISH">English</option>
                    <option value="HINDI">Hindi</option>
                    <option value="OTHER">Other</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{programErrors.language}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            
            {/* Custom Language Input - Only shown when "Other" is selected */}
            {programFormData.language === "OTHER" && (
              <Row className="mb-4">
                <Col md={12}>
                  <Form.Group controlId="customLanguage">
                    <Form.Label>Specify Language <span className="text-danger">*</span></Form.Label>
                    <Form.Control
                      type="text"
                      name="customLanguage"
                      value={programFormData.customLanguage}
                      onChange={handleProgramChange}
                      placeholder="Enter the language name"
                      isInvalid={!!programErrors.customLanguage}
                    />
                    <Form.Control.Feedback type="invalid">{programErrors.customLanguage}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>
            )}
            
            <h4 className="section-title">Duration & Schedule</h4>
            <Row className="mb-4">
              <Col md={3}>
                <Form.Group controlId="duration_value">
                  <Form.Label>Duration Value <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    name="duration_value"
                    value={programFormData.duration_value}
                    onChange={handleProgramChange}
                    isInvalid={!!programErrors.duration_value}
                  />
                  <Form.Control.Feedback type="invalid">{programErrors.duration_value}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group controlId="duration_unit">
                  <Form.Label>Duration Unit <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="duration_unit"
                    value={programFormData.duration_unit}
                    onChange={handleProgramChange}
                    isInvalid={!!programErrors.duration_unit}
                  >
                    <option value="weeks">Weeks</option>
                    <option value="months">Months</option>
                    <option value="years">Years</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{programErrors.duration_unit}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group controlId="schedule_type">
                  <Form.Label>Schedule Type <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="schedule_type"
                    value={programFormData.schedule_type}
                    onChange={handleProgramChange}
                    isInvalid={!!programErrors.schedule_type}
                  >
                    <option value="weekdays">Weekdays</option>
                    <option value="weekends">Weekends</option>
                    <option value="both">Both</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{programErrors.schedule_type}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group controlId="mode_of_program">
                  <Form.Label>Mode of Program <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="mode_of_program"
                    value={programFormData.mode_of_program}
                    onChange={handleProgramChange}
                    isInvalid={!!programErrors.mode_of_program}
                  >
                    <option value="offline">Offline</option>
                    <option value="online">Online</option>
                    <option value="hybrid">Hybrid</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{programErrors.mode_of_program}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            <h4 className="section-title">Pricing</h4>
            <Row className="mb-4">
              <Col md={3}>
                <Form.Group controlId="price_amount">
                  <Form.Label>Amount <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    min="0.01"
                    name="price_amount"
                    value={programFormData.price_amount}
                    onChange={handleProgramChange}
                    isInvalid={!!programErrors.price_amount}
                  />
                  <Form.Control.Feedback type="invalid">{programErrors.price_amount}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group controlId="price_period">
                  <Form.Label>Period <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="price_period"
                    value={programFormData.price_period}
                    onChange={handleProgramChange}
                    isInvalid={!!programErrors.price_period}
                  >
                    <option value="per_year">Per Year</option>
                    <option value="per_semester">Per Semester</option>
                    <option value="total">Total</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{programErrors.price_period}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group controlId="currency">
                  <Form.Label>Currency <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="currency"
                    value={programFormData.currency}
                    onChange={handleProgramChange}
                    isInvalid={!!programErrors.currency}
                  >
                    <option value="INR">INR</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{programErrors.currency}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group controlId="status">
                  <Form.Label>Status <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="status"
                    value={programFormData.status}
                    onChange={handleProgramChange}
                    isInvalid={!!programErrors.status}
                  >
                    <option value="Active">Active</option>
                    <option value="On Hold">On Hold</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{programErrors.status}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            <h4 className="section-title">Timeline</h4>
            <Form.Group controlId="deadline" className="mb-4">
              <Form.Label>Application Deadline <span className="text-danger">*</span></Form.Label>
              <Form.Control
                type="date"
                name="deadline"
                value={programFormData.deadline}
                onChange={handleProgramChange}
                min={new Date().toISOString().split('T')[0]} // Set minimum date to today
                isInvalid={!!programErrors.deadline}
              />
              <Form.Control.Feedback type="invalid">{programErrors.deadline}</Form.Control.Feedback>
              <Form.Text className="text-muted">
                Deadline must be a future date with a 4-digit year (YYYY-MM-DD)
              </Form.Text>
            </Form.Group>
            <h4 className="section-title">Images</h4>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="course_image">
                  <Form.Label>
                    Course Image 
                    {isEditingProgram && !programFormData.course_image_url && !programFormData.course_image ? <span className="text-danger">*</span> : ''}
                  </Form.Label>
                  <Form.Control
                    type="file"
                    name="course_image"
                    onChange={handleProgramChange}
                    accept="image/*"
                    required={isEditingProgram ? (!programFormData.course_image_url && !programFormData.course_image) : false}
                  />
                  {programCourseImgPreview && <img src={programCourseImgPreview} alt="Course Preview" className="mt-3 img-fluid rounded" style={{ maxHeight: '200px' }} />}
                </Form.Group>
              </Col>
              {/* // In the Program Modal, replace the university logo field with this: */}

              {/* // In the Program Modal, replace the university logo field with this: */}

              <Col md={6}>
                <Form.Group controlId="university_logo">
                  <Form.Label>
                    University Logo
                    {!isEditingProgram && (
                      <span className="text-muted"> (Auto-fetched from college)</span>
                    )}
                    {isEditingProgram && (
                      <span className="text-muted"> (Cannot be edited)</span>
                    )}
                  </Form.Label>
                  
                  {/* Show logo for both new and edited programs */}
                  {programFormData.university_logo_url && (
                    <div className="mb-3">
                      <img 
                        src={programFormData.university_logo_url} 
                        alt="University Logo" 
                        className="img-fluid rounded" 
                        style={{ maxHeight: '200px', border: '1px solid #ddd' }} 
                      />
                      <Form.Text className="text-muted d-block mt-2">
                        {isEditingProgram ? 
                          "Logo fetched from college. This cannot be edited here." : 
                          "Logo fetched from college. This cannot be edited when adding a program."
                        }
                      </Form.Text>
                    </div>
                  )}
                  
                  {/* Show "No logo available" message if no logo */}
                  {!programFormData.university_logo_url && (
                    <div className="mb-3 p-3 bg-light rounded text-center">
                      <Form.Text className="text-muted">
                        No logo available for this college
                      </Form.Text>
                    </div>
                  )}
                  
                  {/* Never show file input for university logo */}
                  {/* Remove this file input completely */}
                </Form.Group>
              </Col>
            </Row>
            <h4 className="section-title">Description & Subjects</h4>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group controlId="description">
                  <Form.Label>Program Description <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={5}
                    name="description"
                    value={programFormData.description}
                    onChange={handleProgramChange}
                    maxLength={2000}
                    placeholder="Highlights, curriculum overview, outcomes, etc."
                    isInvalid={!!programErrors.description}
                  />
                  <Form.Control.Feedback type="invalid">{programErrors.description}</Form.Control.Feedback>
                  <Form.Text className="text-muted">{String(programFormData.description || '').length}/2000 characters</Form.Text>
                </Form.Group>
              </Col>
              {/* <Col md={6}>
                {isEditingProgram && (
            <Form.Group controlId="subjects">
              <Form.Label>Subjects</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                name="subjects"
                value={programFormData.subjects}
                onChange={handleProgramChange}
                placeholder="e.g., Math, Physics, Chemistry"
                // --- DISABLE THE FIELD SO IT CANNOT BE EDITED ---
                disabled={true} 
                className="bg-light"
                isInvalid={!!programErrors.subjects}
              />
              <Form.Control.Feedback type="invalid">{programErrors.subjects}</Form.Control.Feedback>
              <Form.Text className="text-muted">Subjects added by college admin. This field is read-only for superadmin.</Form.Text>
            </Form.Group>
          )}
              </Col> */}
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={resetProgram} disabled={submittingProgram}>
            <FaTimes className="me-1" /> Cancel
          </Button>
          <Button variant="primary" onClick={handleProgramSubmit} disabled={submittingProgram}>
            {submittingProgram ? 'Submitting...' : (isEditingProgram ? 'Update Program' : 'Add Program')}
          </Button>
        </Modal.Footer>
      </Modal>

            {/* Password Change Modal */}
      <Modal show={showPasswordModal} onHide={() => setShowPasswordModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Change Admin Password</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handlePasswordSubmit}>
            <Form.Group controlId="newPassword" className="mb-3">
              <Form.Label>New Password <span className="text-danger">*</span></Form.Label>
              <Form.Control
                type="password"
                name="newPassword"
                value={passwordFormData.newPassword}
                onChange={handlePasswordChange}
                isInvalid={!!passwordErrors.newPassword}
              />
              <Form.Control.Feedback type="invalid">{passwordErrors.newPassword}</Form.Control.Feedback>
              <Form.Text className="text-muted">
                Password must contain at least 8 characters, including uppercase, lowercase, number, and special character
              </Form.Text>
            </Form.Group>
            
            <Form.Group controlId="confirmPassword" className="mb-3">
              <Form.Label>Confirm New Password <span className="text-danger">*</span></Form.Label>
              <Form.Control
                type="password"
                name="confirmPassword"
                value={passwordFormData.confirmPassword}
                onChange={handlePasswordChange}
                isInvalid={!!passwordErrors.confirmPassword}
              />
              <Form.Control.Feedback type="invalid">{passwordErrors.confirmPassword}</Form.Control.Feedback>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPasswordModal(false)} disabled={submittingPassword}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handlePasswordSubmit} disabled={submittingPassword}>
            {submittingPassword ? 'Updating...' : 'Update Password'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default College;