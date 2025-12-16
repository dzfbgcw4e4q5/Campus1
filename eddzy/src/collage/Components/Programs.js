import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Programs.css";
import "../Styles/ContentPage.css"; 
import Sidebar from "./Sidebar";
import { FaTrashAlt, FaTimes, FaVideo, FaPlus, FaTrash, FaEdit, FaSave, FaFileAlt, FaBook, FaUpload, FaSearch, FaSpinner, FaUsers, FaFolderOpen, FaPause, FaPlay, FaEye } from "react-icons/fa";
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
    subjects: [],
    applicationEndDate: "",
    educationLevel: "Undergraduate",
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
    subjects: [],
    applicationEndDate: "",
    educationLevel: "Undergraduate",
  });
  const [editImageFile, setEditImageFile] = useState(null);
  const [showCustomSpecialization, setShowCustomSpecialization] = useState(false);
  const [showEditCustomSpecialization, setShowEditCustomSpecialization] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deletingProgramId, setDeletingProgramId] = useState(null);
  const [newSubject, setNewSubject] = useState('');
  const [editNewSubject, setEditNewSubject] = useState('');
  const [imageChanged, setImageChanged] = useState(false);

  // Content management states (unchanged)
  const [showContentModal, setShowContentModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [activeTab, setActiveTab] = useState('videos');
  const [contentLoading, setContentLoading] = useState(false);
  const [contentError, setContentError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Video states (unchanged)
  const [videos, setVideos] = useState([]);
  const [newVideo, setNewVideo] = useState({ title: '', url: '', description: '', semester: '', subject: '' });
  const [showVideoForm, setShowVideoForm] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [videoSearchTerm, setVideoSearchTerm] = useState('');
  const [videoSort, setVideoSort] = useState('newest');
  
  // Document states (unchanged)
  const [documents, setDocuments] = useState([]);
  const [newDocument, setNewDocument] = useState({ title: '', description: '', semester: '', subject: '' });
  const [documentFile, setDocumentFile] = useState(null);
  const [showDocumentForm, setShowDocumentForm] = useState(false);
  const [editingDocument, setEditingDocument] = useState(null);
  const [documentSearchTerm, setDocumentSearchTerm] = useState('');
  const [documentSort, setDocumentSort] = useState('newest');
  
  // Material states (unchanged)
  const [materials, setMaterials] = useState([]);
  const [newMaterial, setNewMaterial] = useState({ title: '', description: '', semester: '', subject: '' });
  const [materialFile, setMaterialFile] = useState(null);
  const [showMaterialForm, setShowMaterialForm] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [materialSearchTerm, setMaterialSearchTerm] = useState('');
  const [materialSort, setMaterialSort] = useState('newest');
  
  // Preview states (unchanged)
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [showVideoPreview, setShowVideoPreview] = useState(false);
  
  // Refs for auto-scroll (unchanged)
  const videoFormRef = useRef(null);
  const documentFormRef = useRef(null);
  const materialFormRef = useRef(null);
  
  // State for current program subjects (unchanged)
  const [currentProgramSubjects, setCurrentProgramSubjects] = useState([]);
  
  const navigate = useNavigate();
  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || BASE_URL;

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css";
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  // New function to fetch all courses
  const fetchAllCourses = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/all-courses`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch courses');
      const data = await response.json();
      // Extract just the course names for the dropdown
      const courseNames = data.map(course => course.course_name).filter(name => name !== null && name !== "");
      setCourses(courseNames);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setError('Failed to load courses: ' + error.message);
    }
  };

  // New function to fetch all specializations
  const fetchAllSpecializations = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/all-specializations`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem('adminToken')}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch specializations');
      const data = await response.json();
      setSpecializations(data.filter(spec => spec !== null && spec !== ""));
    } catch (error) {
      console.error('Error fetching specializations:', error);
      setError('Failed to load specializations: ' + error.message);
    }
  };

  // Get enrolled users count for a course (unchanged)
  const getEnrolledUsersCount = async (courseId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/enrollments/count?course_id=${courseId}`);
      if (response.ok) {
        const data = await response.json();
        return data.count || 0;
      }
    } catch (error) {
      console.error('Error fetching enrollment count:', error);
    }
    return 0;
  };

  // Load programs from backend based on logged-in colg_id (updated to remove course/specialization setting)
  const loadPrograms = async () => {
    const adminProfile = JSON.parse(localStorage.getItem('adminProfile'));
    if (!adminProfile || !adminProfile.colg_id) {
      setError('No admin profile or college ID found. Please log in again.');
      navigate('/login');
      return;
    }
    const colg_id = adminProfile.colg_id;
    setColgId(colg_id);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/programs?colg_id=${colg_id}`);
      if (!res.ok) throw new Error('Failed to load programs');
      const results = await res.json();
      
      // Get enrollment counts for each program
      const programsWithEnrollments = await Promise.all(
        results.map(async (p) => {
          const enrolledCount = await getEnrolledUsersCount(p.id);
          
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


          // Normalize education level from backend
        const normalizeEducationLevel = (level) => {
          if (!level) return 'Undergraduate';
          
          // Convert to lowercase for comparison
          const lowerLevel = level.toLowerCase();
          
          // Map various possible values to standard values
          if (lowerLevel === 'undergraduate' || lowerLevel === 'ug') return 'Undergraduate';
          if (lowerLevel === 'postgraduate' || lowerLevel === 'pg') return 'Postgraduate';
          if (lowerLevel === 'diploma') return 'Diploma';
          
          // Default to the original value if no match
          return level;
        };
          
          // In the loadPrograms function, update how subjects are normalized:
          // In the loadPrograms function, update how subjects are normalized:
          return {
            id: p.id,
            title: p.course_name || [p.course, p.specialization].filter(Boolean).join(' - ') || 'Program',
            course: p.course || '',
            specialization: p.specialization || '',
            description: p.description || '',
            duration: normalizeDuration(p),
            mode: p.mode_of_program || 'Online',
            fees: p.price_amount || 0,
            image: p.course_image || p.university_logo || null,
            totalSeats: Number(p.total_seats ?? 50),
            filledSeats: enrolledCount,
            status: p.status || 'Active',
            currency: p.currency || '₹',
            price_period: p.price_period || 'total',
            university_name: p.university_name || '',
            // Fix for subjects normalization - handle the double-stringified format
            subjects: p.subjects ? 
              (() => {
                try {
                  // First, try to parse as is
                  let parsed = JSON.parse(p.subjects);
                  
                  // If it's still a string, parse again
                  if (typeof parsed === 'string') {
                    parsed = JSON.parse(parsed);
                  }
                  
                  // If it's an array of strings with escaped quotes, handle that
                  if (Array.isArray(parsed)) {
                    return parsed.map(s => {
                      if (typeof s === 'string') {
                        // Remove escaped quotes if present
                        return s.replace(/^"|"$/g, '');
                      }
                      return s;
                    });
                  }
                  
                  return parsed;
                } catch (e) {
                  console.error('Error parsing subjects:', e);
                  // Try a more aggressive parsing approach for the specific format
                  try {
                    // Match strings inside quotes
                    const matches = p.subjects.match(/"([^"]+)"/g);
                    if (matches) {
                      return matches.map(match => match.replace(/"/g, ''));
                    }
                  } catch (e2) {
                    console.error('Error in fallback parsing:', e2);
                  }
                  return [];
                }
              })() : [],
            deadline: p.deadline || null,
            educationLevel: normalizeEducationLevel(p.education_level),
          };
        })
      );
      
      // Filter programs to only show those with total seats and fees
      const filteredPrograms = programsWithEnrollments.filter(p => p.totalSeats > 0 && p.fees > 0);

      setProgramList(filteredPrograms);
      if (programsWithEnrollments.length > 0) {
        setUniversityName(programsWithEnrollments[0].university_name);
      }

      // Removed the lines that set courses and specializations from filtered programs
      // We are now using the dedicated API endpoints for this
    } catch (e) {
      setError('Failed to load programs: ' + e.message);
    }
  };

  // Load distinct courses for the college (unchanged)
  const loadCourses = async () => {
    const adminProfile = JSON.parse(localStorage.getItem('adminProfile'));
    if (!adminProfile || !adminProfile.colg_id) {
      setError('No admin profile or college ID found. Please log in again.');
      return;
    }
    const colg_id = adminProfile.colg_id;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/courses?colg_id=${colg_id}`);
      if (!res.ok) throw new Error('Failed to load courses');
      const results = await res.json();
      setCourses(results);
    } catch (e) {
      setError('Failed to load courses: ' + e.message);
    }
  };

  // Load distinct specializations for the college (unchanged)
  const loadSpecializations = async () => {
    const adminProfile = JSON.parse(localStorage.getItem('adminProfile'));
    if (!adminProfile || !adminProfile.colg_id) {
      setError('No admin profile or college ID found. Please log in again.');
      return;
    }
    const colg_id = adminProfile.colg_id;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/specializations?colg_id=${colg_id}`);
      if (!res.ok) throw new Error('Failed to load specializations');
      const results = await res.json();
      setSpecializations(results);
    } catch (e) {
      setError('Failed to load specializations: ' + e.message);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      await loadPrograms();
      await fetchAllCourses();
      await fetchAllSpecializations();
    };
    
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Special validation for specific fields
    let processedValue = value;
    
    if (name === 'duration') {
      // Allow empty input during typing
      if (value === '') {
        processedValue = '';
      } else {
        // Ensure duration is between 1 and 60
        const numValue = parseInt(value);
        if (!isNaN(numValue)) {
          processedValue = Math.min(60, Math.max(1, numValue));
        } else {
          processedValue = '';
        }
      }
    }
    
    if (name === 'fees') {
      // Allow empty input during typing
      if (value === '') {
        processedValue = '';
      } else {
        // Ensure fees is non-negative
        const numValue = parseFloat(value);
        if (!isNaN(numValue)) {
          processedValue = Math.max(0, numValue);
        } else {
          processedValue = '';
        }
      }
    }
    
    if (name === 'totalSeats') {
      // Allow empty input during typing
      if (value === '') {
        processedValue = '';
      } else {
        // Ensure total seats is between 1 and 1000
        const numValue = parseInt(value);
        if (!isNaN(numValue)) {
          processedValue = Math.min(1000, Math.max(1, numValue));
        } else {
          processedValue = '';
        }
      }
      // Auto-adjust filled seats if they exceed new total
      if (processedValue !== '' && formData.filledSeats > processedValue) {
        setFormData(prev => ({
          ...prev,
          [name]: processedValue,
          filledSeats: processedValue
        }));
        return;
      }
    }
    
    setFormData({ ...formData, [name]: processedValue });
  };

const handleEditInputChange = (e) => {
  const { name, value } = e.target;
  
  // Special validation for specific fields
  let processedValue = value;
  
  if (name === 'duration') {
    // Allow empty input during typing
    if (value === '') {
      processedValue = '';
    } else {
      // Ensure duration is between 1 and 60
      const numValue = parseInt(value);
      if (!isNaN(numValue)) {
        processedValue = Math.min(60, Math.max(1, numValue));
      } else {
        processedValue = '';
      }
    }
  }
  
  if (name === 'fees') {
    // Allow empty input during typing
    if (value === '') {
      processedValue = '';
    } else {
      // Ensure fees is non-negative
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        processedValue = Math.max(0, numValue);
      } else {
        processedValue = '';
      }
    }
  }
  
  if (name === 'totalSeats') {
    // Allow empty input during typing
    if (value === '') {
      processedValue = '';
    } else {
      // Ensure total seats is between 1 and 1000
      const numValue = parseInt(value);
      if (!isNaN(numValue)) {
        processedValue = Math.min(1000, Math.max(1, numValue));
      } else {
        processedValue = '';
      }
    }
    // Auto-adjust filled seats if they exceed new total
    if (processedValue !== '' && editFormData.filledSeats > processedValue) {
      setEditFormData(prev => ({
        ...prev,
        [name]: processedValue,
        filledSeats: processedValue
      }));
      return;
    }
  }
  
  setEditFormData({ ...editFormData, [name]: processedValue });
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
      setImageChanged(true);
    }
  };

  // Subject management handlers (unchanged)
  const handleAddSubject = () => {
    if (newSubject.trim() !== '') {
      setFormData({
        ...formData,
        subjects: [...formData.subjects, newSubject.trim()]
      });
      setNewSubject('');
    }
  };

  const handleRemoveSubject = (index) => {
    const newSubjects = [...formData.subjects];
    newSubjects.splice(index, 1);
    setFormData({
      ...formData,
      subjects: newSubjects
    });
  };

  const handleEditAddSubject = () => {
    if (editNewSubject.trim() !== '') {
      setEditFormData({
        ...editFormData,
        subjects: [...editFormData.subjects, editNewSubject.trim()]
      });
      setEditNewSubject('');
    }
  };

  const handleEditRemoveSubject = (index) => {
    const newSubjects = [...editFormData.subjects];
    newSubjects.splice(index, 1);
    setEditFormData({
      ...editFormData,
      subjects: newSubjects
    });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");
  
  // Validate mandatory fields
  const mandatoryFields = ['title', 'specialization', 'duration', 'mode', 'fees', 'totalSeats', 'educationLevel'];
  const missingFields = mandatoryFields.filter(field => !formData[field] || formData[field].toString().trim() === '');
  
  if (missingFields.length > 0) {
    setError(`Please fill all mandatory fields: ${missingFields.join(', ')}`);
    return;
  }
  
  const formDataSend = new FormData();
  // Set both course and course_name to the title value
  formDataSend.append('course_name', formData.title);
  formDataSend.append('course', formData.title); // Same as course_name
  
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
  formDataSend.append('total_seats', formData.totalSeats);
  // Ensure subjects are properly stringified without extra escaping
  formDataSend.append('subjects', JSON.stringify(formData.subjects));
  formDataSend.append('deadline', formData.applicationEndDate);
  formDataSend.append('education_level', formData.educationLevel);
  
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
  }
  
  const url = formData.id ? `${API_BASE_URL}/api/programs/${formData.id}` : `${API_BASE_URL}/api/programs`;
  const method = formData.id ? 'PUT' : 'POST';
  
  try {
    const response = await fetch(url, { method, body: formDataSend });
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.msg || 'Operation failed');
    }
    loadPrograms();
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
      subjects: [],
      applicationEndDate: "",
      educationLevel: "Undergraduate",
    });
    setImageFile(null);
    setShowCustomSpecialization(false);
  } catch (err) {
    setError(err.message);
  }
};

  const handleEditSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError("");
  
  // Validate mandatory fields for edit
  const mandatoryFields = ['title', 'specialization', 'duration', 'mode', 'fees', 'totalSeats', 'educationLevel'];
  const missingFields = mandatoryFields.filter(field => !editFormData[field] || editFormData[field].toString().trim() === '');
  
  if (missingFields.length > 0) {
    setError(`Please fill all mandatory fields: ${missingFields.join(', ')}`);
    setLoading(false);
    return;
  }
  
  // Additional validation
  if (editFormData.duration && (parseInt(editFormData.duration) < 1 || parseInt(editFormData.duration) > 60)) {
    setError('Duration must be between 1 and 60 months');
    setLoading(false);
    return;
  }
  
  if (editFormData.fees && parseFloat(editFormData.fees) < 0) {
    setError('Fees must be a positive number');
    setLoading(false);
    return;
  }
  
  if (editFormData.totalSeats && (parseInt(editFormData.totalSeats) < 1 || parseInt(editFormData.totalSeats) > 1000)) {
    setError('Total seats must be between 1 and 1000');
    setLoading(false);
    return;
  }
  
  if (!editFormData.id) {
    setError('Program ID is missing. Cannot update program.');
    setLoading(false);
    return;
  }
  
  const formDataSend = new FormData();
  formDataSend.append('course_name', editFormData.title);
  formDataSend.append('course', editFormData.title);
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
  formDataSend.append('total_seats', editFormData.totalSeats);
  // Ensure subjects are properly stringified without extra escaping
  formDataSend.append('subjects', JSON.stringify(editFormData.subjects));
  formDataSend.append('deadline', editFormData.applicationEndDate);
  formDataSend.append('education_level', editFormData.educationLevel);
  
  // Add flags to indicate whether to keep existing images
  formDataSend.append('keep_course_image', editImageFile ? 'false' : 'true');
  formDataSend.append('keep_university_logo', 'true'); // Always keep university logo as it's not being updated
  
  if (editImageFile) {
    formDataSend.append('course_image', editImageFile);
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/programs/${editFormData.id}`, {
      method: 'PUT',
      body: formDataSend,
    });
    
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.msg || 'Update failed');
    }
    
    // After successful update, refresh the programs list
    await loadPrograms();
    setShowEditModal(false);
    setLoading(false);
  } catch (err) {
    setError(err.message);
    setLoading(false);
  }
};

  const handleEditClick = (program) => {
    if (program.status !== 'On Hold') {
      console.log('Editing program with ID:', program.id);
      
      // Parse subjects properly - handle both string and array formats
      let subjects = [];
      if (program.subjects) {
        if (Array.isArray(program.subjects)) {
          subjects = program.subjects;
        } else if (typeof program.subjects === 'string') {
          try {
            subjects = JSON.parse(program.subjects);
          } catch (e) {
            console.error('Error parsing subjects:', e);
            subjects = [];
          }
        }
      }
      
      setEditFormData({
        id: program.id,
        title: program.title,
        specialization: program.specialization,
        description: program.description,
        duration: program.duration,
        mode: program.mode,
        fees: program.fees,
        price_period: program.price_period,
        image: program.image, // Ensure this is the URL string, not a blob
        totalSeats: program.totalSeats,
        filledSeats: program.filledSeats,
        subjects: subjects, // Use the properly parsed array
        applicationEndDate: program.deadline || '',
        educationLevel: program.educationLevel ,
      });
      setEditImageFile(null); // Reset to null, will only be set when a new file is selected
      setShowEditCustomSpecialization(!specializations.includes(program.specialization));
      setShowEditModal(true);
      setImageChanged(false); // Reset image changed flag when opening edit modal
    }
  };

  const handleCloseModal = () => {
    setShowEditModal(false);
    setEditImageFile(null);
    setShowEditCustomSpecialization(false);
    setError("");
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/programs/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete program');
      loadPrograms();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleHold = async (id, currentStatus) => {
    const newStatus = currentStatus === 'Active' ? 'On Hold' : 'Active';
    try {
      const response = await fetch(`${API_BASE_URL}/api/programs/${id}/status`, {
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

  // Content management functions (unchanged)
  const fetchContent = useCallback(async () => {
    if (!selectedCourse || !selectedSpecialization || !colgId) return;
    
    setContentLoading(true);
    setContentError('');
    
    const commonParams = new URLSearchParams({
      colg_id: colgId,
      course: selectedCourse,
      specialization: selectedSpecialization
    });
    
    try {
      // Fetch videos
      const videoParams = new URLSearchParams(commonParams);
      videoParams.append('search', videoSearchTerm);
      videoParams.append('sort', videoSort);
      
      const videoResponse = await fetch(`${API_BASE_URL}/api/content/videos?${videoParams}`);
      if (videoResponse.ok) {
        const videoData = await videoResponse.json();
        setVideos(videoData);
      } else {
        console.error('Error fetching videos');
        setVideos([]);
      }
      
      // Fetch documents
      const documentParams = new URLSearchParams(commonParams);
      documentParams.append('search', documentSearchTerm);
      documentParams.append('sort', documentSort);
      
      const documentResponse = await fetch(`${API_BASE_URL}/api/content/documents?${documentParams}`);
      if (documentResponse.ok) {
        const documentData = await documentResponse.json();
        setDocuments(documentData);
      } else {
        console.error('Error fetching documents');
        setDocuments([]);
      }
      
      // Fetch materials
      const materialParams = new URLSearchParams(commonParams);
      materialParams.append('search', materialSearchTerm);
      materialParams.append('sort', materialSort);
      
      const materialResponse = await fetch(`${API_BASE_URL}/api/content/materials?${materialParams}`);
      if (materialResponse.ok) {
        const materialData = await materialResponse.json();
        setMaterials(materialData);
      } else {
        console.error('Error fetching materials');
        setMaterials([]);
      }
    } catch (error) {
      console.error('Error fetching content:', error);
      setContentError(error.message || 'Failed to fetch content');
      setVideos([]);
      setDocuments([]);
      setMaterials([]);
    } finally {
      setContentLoading(false);
    }
  }, [colgId, selectedCourse, selectedSpecialization, videoSearchTerm, videoSort, documentSearchTerm, documentSort, materialSearchTerm, materialSort, API_BASE_URL]);

  useEffect(() => {
    if (showContentModal && selectedCourse && selectedSpecialization && colgId) {
      fetchContent();
    } else {
      setVideos([]);
      setDocuments([]);
      setMaterials([]);
    }
  }, [showContentModal, selectedCourse, selectedSpecialization, colgId, fetchContent]);

  // File preview handlers (unchanged)
  const handleDocumentPreview = (document) => {
    const previewUrl = `${API_BASE_URL}/api/content/documents/${document.id}/preview`;
    window.open(previewUrl, '_blank');
  };

  const handleMaterialPreview = (material) => {
    const previewUrl = `${API_BASE_URL}/api/content/materials/${material.id}/preview`;
    window.open(previewUrl, '_blank');
  };

  // Auto-scroll to edit form functions (unchanged)
  const handleEditVideo = (video) => {
    setNewVideo({
      title: video.title,
      url: video.url,
      description: video.description,
      semester: video.semester,
      subject: video.subject
    });
    setEditingVideo(video);
    setShowVideoForm(true);
    
    // Scroll to form after a brief delay
    setTimeout(() => {
      videoFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleEditDocument = (document) => {
    setNewDocument({
      title: document.title,
      description: document.description,
      semester: document.semester,
      subject: document.subject
    });
    setEditingDocument(document);
    setShowDocumentForm(true);
    
    setTimeout(() => {
      documentFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleEditMaterial = (material) => {
    setNewMaterial({
      title: material.title,
      description: material.description,
      semester: material.semester,
      subject: material.subject
    });
    setEditingMaterial(material);
    setShowMaterialForm(true);
    
    setTimeout(() => {
      materialFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleAddVideo = async () => {
    if (!newVideo.title || !newVideo.url || !newVideo.semester || !newVideo.subject) {
      setUploadError('Title, URL, Semester, and Subject are required');
      return;
    }
    
    setUploading(true);
    setUploadError('');
    setSuccessMessage('');
    
    try {
      const videoData = {
        title: newVideo.title,
        url: newVideo.url,
        description: newVideo.description || '',
        college_id: colgId,
        course: selectedCourse,
        specialization: selectedSpecialization,
        semester: newVideo.semester,
        subject: newVideo.subject
      };
      
      if (editingVideo) {
        const response = await fetch(`${API_BASE_URL}/api/content/videos/${editingVideo.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(videoData),
        });
        
        if (response.ok) {
          setEditingVideo(null);
          setSuccessMessage('Video updated successfully');
        } else {
          const errorText = await response.text();
          setUploadError(`Error updating video: ${errorText}`);
        }
      } else {
        const response = await fetch(`${API_BASE_URL}/api/content/videos`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(videoData),
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          setUploadError(`Error adding video: ${errorText}`);
        } else {
          setSuccessMessage('Video added successfully');
        }
      }
      
      setNewVideo({ title: '', url: '', description: '', semester: '', subject: '' });
      setShowVideoForm(false);
      fetchContent();
    } catch (error) {
      console.error('Error saving video:', error);
      setUploadError(`Error saving video: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteVideo = async (id) => {
    if (!window.confirm('Are you sure you want to delete this video?')) return;
    
    setUploading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/content/videos/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setSuccessMessage('Video deleted successfully');
        fetchContent();
      } else {
        const errorText = await response.text();
        setUploadError(`Error deleting video: ${errorText}`);
      }
    } catch (error) {
      setUploadError(`Error deleting video: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleAddDocument = async () => {
    // Only require file for new documents, not for edits
    if (!newDocument.title || (!editingDocument && !documentFile) || !newDocument.semester || !newDocument.subject) {
      setUploadError('Title, File (for new documents), Semester, and Subject are required');
      return;
    }
    
    setUploading(true);
    setUploadError('');
    setSuccessMessage('');
    
    try {
      const formData = new FormData();
      formData.append('title', newDocument.title);
      formData.append('description', newDocument.description || '');
      formData.append('college_id', colgId);
      formData.append('course', selectedCourse);
      formData.append('specialization', selectedSpecialization);
      formData.append('semester', newDocument.semester);
      formData.append('subject', newDocument.subject);
      
      // Only append file if it's a new document or if a new file is provided during edit
      if (!editingDocument || documentFile) {
        formData.append('file', documentFile);
      }
      
      let url = `${API_BASE_URL}/api/content/documents`;
      let method = 'POST';
      
      if (editingDocument) {
        url = `${API_BASE_URL}/api/content/documents/${editingDocument.id}`;
        method = 'PUT';
      }
      
      const response = await fetch(url, {
        method,
        body: formData,
      });
      
      if (response.ok) {
        setSuccessMessage(editingDocument ? 'Document updated successfully' : 'Document added successfully');
        setEditingDocument(null);
        setNewDocument({ title: '', description: '', semester: '', subject: '' });
        setDocumentFile(null);
        setShowDocumentForm(false);
        fetchContent();
      } else {
        const errorText = await response.text();
        setUploadError(`Error saving document: ${errorText}`);
      }
    } catch (error) {
      setUploadError(`Error saving document: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    
    setUploading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/content/documents/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setSuccessMessage('Document deleted successfully');
        fetchContent();
      } else {
        const errorText = await response.text();
        setUploadError(`Error deleting document: ${errorText}`);
      }
    } catch (error) {
      setUploadError(`Error deleting document: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleAddMaterial = async () => {
    // Only require file for new materials, not for edits
    if (!newMaterial.title || (!editingMaterial && !materialFile) || !newMaterial.semester || !newMaterial.subject) {
      setUploadError('Title, File (for new materials), Semester, and Subject are required');
      return;
    }
    
    setUploading(true);
    setUploadError('');
    setSuccessMessage('');
    
    try {
      const formData = new FormData();
      formData.append('title', newMaterial.title);
      formData.append('description', newMaterial.description || '');
      formData.append('college_id', colgId);
      formData.append('course', selectedCourse);
      formData.append('specialization', selectedSpecialization);
      formData.append('semester', newMaterial.semester);
      formData.append('subject', newMaterial.subject);
      
      // Only append file if it's a new material or if a new file is provided during edit
      if (!editingMaterial || materialFile) {
        formData.append('file', materialFile);
      }
      
      let url = `${API_BASE_URL}/api/content/materials`;
      let method = 'POST';
      
      if (editingMaterial) {
        url = `${API_BASE_URL}/api/content/materials/${editingMaterial.id}`;
        method = 'PUT';
      }
      
      const response = await fetch(url, {
        method,
        body: formData,
      });
      
      if (response.ok) {
        setSuccessMessage(editingMaterial ? 'Material updated successfully' : 'Material added successfully');
        setEditingMaterial(null);
        setNewMaterial({ title: '', description: '', semester: '', subject: '' });
        setMaterialFile(null);
        setShowMaterialForm(false);
        fetchContent();
      } else {
        const errorText = await response.text();
        setUploadError(`Error saving material: ${errorText}`);
      }
    } catch (error) {
      setUploadError(`Error saving material: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteMaterial = async (id) => {
    if (!window.confirm('Are you sure you want to delete this material?')) return;
    
    setUploading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/content/materials/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setSuccessMessage('Material deleted successfully');
        fetchContent();
      } else {
        const errorText = await response.text();
        setUploadError(`Error deleting material: ${errorText}`);
      }
    } catch (error) {
      setUploadError(`Error deleting material: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

 const handleContentClick = (program) => {
  setSelectedCourse(program.course);
  setSelectedSpecialization(program.specialization);
  // Normalize subjects to ensure they're strings
  const normalizedSubjects = program.subjects ? program.subjects.map(subject => 
    typeof subject === 'string' ? subject : (subject.name || subject)
  ) : [];
  setCurrentProgramSubjects(normalizedSubjects);
  setShowContentModal(true);
};

  const handleCloseContentModal = () => {
    setShowContentModal(false);
    setActiveTab('videos');
    setSuccessMessage('');
    setUploadError('');
    setShowVideoForm(false);
    setShowDocumentForm(false);
    setShowMaterialForm(false);
    setEditingVideo(null);
    setEditingDocument(null);
    setEditingMaterial(null);
    setCurrentProgramSubjects([]);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'videos':
        return (
          <div className="tab-pane">
            <div className="section-header">
              <h3><FaVideo /> Videos</h3>
              <button 
                className="btn btn-primary" 
                onClick={() => {
                  setShowVideoForm(!showVideoForm);
                  setEditingVideo(null);
                  setNewVideo({ title: '', url: '', description: '', semester: '', subject: '' });
                }}
              >
                <FaPlus /> {showVideoForm ? 'Cancel' : 'Add Video'}
              </button>
            </div>
            
            {showVideoForm && (
              <div className="card mb-4" ref={videoFormRef}>
                <div className="card-header">
                  <h4>{editingVideo ? 'Edit Video' : 'Add New Video'}</h4>
                </div>
                <div className="card-body">
                  {uploadError && <div className="alert alert-danger">{uploadError}</div>}
                  {successMessage && <div className="alert alert-success">{successMessage}</div>}
                  
                  <div className="form-group">
                    <label>Title</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={newVideo.title}
                      onChange={(e) => setNewVideo({...newVideo, title: e.target.value})}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>URL</label>
                    <input 
                      type="url" 
                      className="form-control" 
                      value={newVideo.url}
                      onChange={(e) => setNewVideo({...newVideo, url: e.target.value})}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Description</label>
                    <textarea 
                      className="form-control" 
                      value={newVideo.description}
                      onChange={(e) => setNewVideo({...newVideo, description: e.target.value})}
                    />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Semester</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={newVideo.semester}
                        onChange={(e) => setNewVideo({...newVideo, semester: e.target.value})}
                        placeholder="e.g., Semester 1"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Subject</label>
                      <select
                        className="form-control"
                        value={newVideo.subject}
                        onChange={(e) => setNewVideo({...newVideo, subject: e.target.value})}
                      >
                        <option value="">Select a subject</option>
                        {currentProgramSubjects.map((subject, idx) => (
                          <option key={idx} value={subject.code || subject}>{subject.name || subject}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-actions">
                    <button 
                      className="btn btn-success" 
                      onClick={handleAddVideo}
                      disabled={uploading}
                    >
                      <FaSave /> {uploading ? 'Saving...' : (editingVideo ? 'Update' : 'Add')}
                    </button>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => setShowVideoForm(false)}
                      disabled={uploading}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            <div className="content-controls">
              <div className="search-box">
                <div className="input-group">
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Search videos..." 
                    value={videoSearchTerm}
                    onChange={(e) => setVideoSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="sort-controls">
                <label>Sort by:</label>
                <select 
                  className="form-control" 
                  value={videoSort}
                  onChange={(e) => setVideoSort(e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="title-asc">Title (A-Z)</option>
                  <option value="title-desc">Title (Z-A)</option>
                </select>
              </div>
            </div>
            
            {contentLoading ? (
              <div className="text-center py-5">
                <FaSpinner className="spin" size={32} />
              </div>
            ) : videos.length === 0 ? (
              <div className="no-content">
                <p>No videos found. Try changing your search criteria or add a new video.</p>
              </div>
            ) : (
              <div className="video-grid">
                {videos.map(video => (
                  <div key={video.id} className="video-card card">
                    <div className="card-body">
                      <h5 className="video-title">{video.title}</h5>
                      <p className="video-description">{video.description}</p>
                      <div className="video-meta">
                        <span className="badge badge-primary">
                          {video.semester || 'No Semester'}
                        </span>
                        <span className="badge badge-secondary">
                          {video.subject || 'No Subject'}
                        </span>
                        <span className="badge badge-info">
                          {new Date(video.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="video-actions">
                        <button className="btn btn-sm btn-outline-primary" onClick={() => handleEditVideo(video)}>
                          <FaEdit /> Edit
                        </button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteVideo(video.id)}>
                          <FaTrash /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      case 'documents':
        return (
          <div className="tab-pane">
            <div className="section-header">
              <h3><FaFileAlt /> Documents</h3>
              <button 
                className="btn btn-primary" 
                onClick={() => {
                  setShowDocumentForm(!showDocumentForm);
                  setEditingDocument(null);
                  setNewDocument({ title: '', description: '', semester: '', subject: '' });
                  setDocumentFile(null);
                }}
              >
                <FaPlus /> {showDocumentForm ? 'Cancel' : 'Add Document'}
              </button>
            </div>
            
            {showDocumentForm && (
              <div className="card mb-4" ref={documentFormRef}>
                <div className="card-header">
                  <h4>{editingDocument ? 'Edit Document' : 'Add New Document'}</h4>
                </div>
                <div className="card-body">
                  {uploadError && <div className="alert alert-danger">{uploadError}</div>}
                  {successMessage && <div className="alert alert-success">{successMessage}</div>}
                  
                  <div className="form-group">
                    <label>Title</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={newDocument.title}
                      onChange={(e) => setNewDocument({...newDocument, title: e.target.value})}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Description</label>
                    <textarea 
                      className="form-control" 
                      value={newDocument.description}
                      onChange={(e) => setNewDocument({...newDocument, description: e.target.value})}
                    />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Semester</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={newDocument.semester}
                        onChange={(e) => setNewDocument({...newDocument, semester: e.target.value})}
                        placeholder="e.g., Semester 1"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Subject</label>
                      <select
                        className="form-control"
                        value={newDocument.subject}
                        onChange={(e) => setNewDocument({...newDocument, subject: e.target.value})}
                      >
                        <option value="">Select a subject</option>
                        {currentProgramSubjects.map((subject, idx) => (
                          <option key={idx} value={subject.code || subject}>{subject.name || subject}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>File</label>
                    <div className="custom-file-upload">
                      <input 
                        type="file" 
                        id="document-file-input"
                        className="custom-file-input" 
                        onChange={(e) => setDocumentFile(e.target.files[0])}
                        accept=".pdf,.doc,.docx"
                      />
                      <label htmlFor="document-file-input" className="custom-file-label">
                        <FaUpload /> {documentFile ? documentFile.name : 'Choose file'}
                      </label>
                      {documentFile && <div className="file-info">{documentFile.name}</div>}
                    </div>
                  </div>
                  
                  <div className="form-actions">
                    <button 
                      className="btn btn-success" 
                      onClick={handleAddDocument}
                      disabled={uploading}
                    >
                      <FaSave /> {uploading ? 'Saving...' : (editingDocument ? 'Update' : 'Add')}
                    </button>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => setShowDocumentForm(false)}
                      disabled={uploading}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            <div className="content-controls">
              <div className="search-box">
                <div className="input-group">
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Search documents..." 
                    value={documentSearchTerm}
                    onChange={(e) => setDocumentSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="sort-controls">
                <label>Sort by:</label>
                <select 
                  className="form-control" 
                  value={documentSort}
                  onChange={(e) => setDocumentSort(e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="title-asc">Title (A-Z)</option>
                  <option value="title-desc">Title (Z-A)</option>
                </select>
              </div>
            </div>
            
            {contentLoading ? (
              <div className="text-center py-5">
                <FaSpinner className="spin" size={32} />
              </div>
            ) : documents.length === 0 ? (
              <div className="no-content">
                <p>No documents found. Try changing your search criteria or add a new document.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-striped documents-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Description</th>
                      <th>Semester</th>
                      <th>Subject</th>
                      <th>File</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.map(doc => (
                      <tr key={doc.id}>
                        <td>{doc.title}</td>
                        <td>{doc.description}</td>
                        <td>{doc.semester}</td>
                        <td>{doc.subject}</td>
                        <td>
                          <button 
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleDocumentPreview(doc)}
                          >
                            <FaEye /> Preview
                          </button>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button className="btn btn-sm btn-outline-primary" onClick={() => handleEditDocument(doc)}>
                              <FaEdit />
                            </button>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteDocument(doc.id)}>
                              <FaTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      case 'materials':
        return (
          <div className="tab-pane">
            <div className="section-header">
              <h3><FaBook /> Study Materials</h3>
              <button 
                className="btn btn-primary" 
                onClick={() => {
                  setShowMaterialForm(!showMaterialForm);
                  setEditingMaterial(null);
                  setNewMaterial({ title: '', description: '', semester: '', subject: '' });
                  setMaterialFile(null);
                }}
              >
                <FaPlus /> {showMaterialForm ? 'Cancel' : 'Add Material'}
              </button>
            </div>
            
            {showMaterialForm && (
              <div className="card mb-4" ref={materialFormRef}>
                <div className="card-header">
                  <h4>{editingMaterial ? 'Edit Material' : 'Add New Material'}</h4>
                </div>
                <div className="card-body">
                  {uploadError && <div className="alert alert-danger">{uploadError}</div>}
                  {successMessage && <div className="alert alert-success">{successMessage}</div>}
                  
                  <div className="form-group">
                    <label>Title</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={newMaterial.title}
                      onChange={(e) => setNewMaterial({...newMaterial, title: e.target.value})}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Description</label>
                    <textarea 
                      className="form-control" 
                      value={newMaterial.description}
                      onChange={(e) => setNewMaterial({...newMaterial, description: e.target.value})}
                    />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Semester</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={newMaterial.semester}
                        onChange={(e) => setNewMaterial({...newMaterial, semester: e.target.value})}
                        placeholder="e.g., Semester 1"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Subject</label>
                      <select
                        className="form-control"
                        value={newMaterial.subject}
                        onChange={(e) => setNewMaterial({...newMaterial, subject: e.target.value})}
                      >
                        <option value="">Select a subject</option>
                        {currentProgramSubjects.map((subject, idx) => (
                          <option key={idx} value={subject.code || subject}>{subject.name || subject}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>File</label>
                    <div className="custom-file-upload">
                      <input 
                        type="file" 
                        id="material-file-input"
                        className="custom-file-input" 
                        onChange={(e) => setMaterialFile(e.target.files[0])}
                        accept=".pdf,.ppt,.pptx,.zip"
                      />
                      <label htmlFor="material-file-input" className="custom-file-label">
                        <FaUpload /> {materialFile ? materialFile.name : 'Choose file'}
                      </label>
                      {materialFile && <div className="file-info">{materialFile.name}</div>}
                    </div>
                  </div>
                  
                  <div className="form-actions">
                    <button 
                      className="btn btn-success" 
                      onClick={handleAddMaterial}
                      disabled={uploading}
                    >
                      <FaSave /> {uploading ? 'Saving...' : (editingMaterial ? 'Update' : 'Add')}
                    </button>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => setShowMaterialForm(false)}
                      disabled={uploading}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            <div className="content-controls">
              <div className="search-box">
                <div className="input-group">
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Search materials..." 
                    value={materialSearchTerm}
                    onChange={(e) => setMaterialSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="sort-controls">
                <label>Sort by:</label>
                <select 
                  className="form-control" 
                  value={materialSort}
                  onChange={(e) => setMaterialSort(e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="title-asc">Title (A-Z)</option>
                  <option value="title-desc">Title (Z-A)</option>
                </select>
              </div>
            </div>
            
            {contentLoading ? (
              <div className="text-center py-5">
                <FaSpinner className="spin" size={32} />
              </div>
            ) : materials.length === 0 ? (
              <div className="no-content">
                <p>No study materials found. Try changing your search criteria or add a new material.</p>
              </div>
            ) : (
              <div className="materials-grid">
                {materials.map(material => (
                  <div key={material.id} className="material-card card">
                    <div className="card-body">
                      <div className="material-icon">
                        <FaBook />
                      </div>
                      <h5 className="material-title">{material.title}</h5>
                      <p className="material-description">{material.description}</p>
                      <div className="material-meta">
                        <span className="badge badge-primary">
                          {material.semester || 'No Semester'}
                        </span>
                        <span className="badge badge-secondary">
                          {material.subject || 'No Subject'}
                        </span>
                        <span className="file-size">{material.file_size}</span>
                      </div>
                      <div className="material-actions">
                        <button 
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => handleMaterialPreview(material)}
                        >
                          <FaEye /> Preview
                        </button>
                        <button 
                          className="btn btn-sm btn-outline-primary" 
                          onClick={() => handleEditMaterial(material)}
                        >
                          <FaEdit /> Edit
                        </button>
                        <button 
                          className="btn btn-sm btn-outline-danger" 
                          onClick={() => handleDeleteMaterial(material.id)}
                        >
                          <FaTrash /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  // Calculate min and max dates for application end date
  const today = new Date();
  const sixMonthsLater = new Date();
  sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6);
  
  const formatDateForInput = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  return (
    <div className="dashboard-root">
      <Sidebar />
      <main className="main-content">
        <header className="main-header">
          <h1>Programs</h1>
          <div className="main-actions">
            <button onClick={() => navigate("/college/notifications")}>
              <i className="fa-solid fa-bell"></i>
            </button>
            <button onClick={() => navigate("/college/profile")}>
              <i className="fa-solid fa-user"></i>
            </button>
          </div>
        </header>
        <div className="programs-container">
          {error && <p className="error-message">{error}</p>}
          <div className="filter-bar">
            <div className="filter-select-container">
              <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} className="filter-select">
                <option value="All">Course</option>
                {courses.map(course => (
                  <option key={course} value={course}>{course}</option>
                ))}
              </select>
            </div>
            <div className="filter-select-container">
              <select value={specializationFilter} onChange={(e) => setSpecializationFilter(e.target.value)} className="filter-select">
                <option value="All">Specialization</option>
                {specializations.filter(spec => spec !== null && spec !== "").map(spec => <option key={spec} value={spec}>{spec}</option>)}
              </select>
            </div>
            {(courseFilter !== "All" || specializationFilter !== "All") && (
              <button
                className="clear-filter-btn"
                onClick={() => {
                  setCourseFilter("All");
                  setSpecializationFilter("All");
                }}
                title="Clear all filters"
              >
                <FaTimes /> Clear Filters
              </button>
            )}
            <button 
              onClick={() => setShowForm(!showForm)} 
              className="add-program-btn"
            >
              {showForm ? (
                <>
                  <FaTimes /> Close
                </>
              ) : (
                <>
                  <FaPlus /> Add Program
                </>
              )}
            </button>
          </div>
          {showForm && (
            <div className="program-form-container">
              <h2>Add New Program</h2>
              <form className="program-form" onSubmit={handleSubmit}>
                {/* Course Details Section */}
                <div className="form-section">
                  <h3 className="section-heading">Course Details</h3>
                  <div className="form-row">
                    <div className="form-field">
                      <label>Course <span className="required-field">*</span></label>
                      <select
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select a course</option>
                        {courses.filter(course => course !== null && course !== "").map(course => (
  <option key={course} value={course}>{course}</option>
))}
                      </select>
                      <small className="field-hint">Name of the program/course</small>
                    </div>
                    <div className="form-field">
                      <label>Education Level <span className="required-field">*</span></label>
                      <select
                        name="educationLevel"
                        value={formData.educationLevel}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="Undergraduate">Undergraduate</option>
                        <option value="Postgraduate">Postgraduate</option>
                        <option value="Diploma">Diploma</option>
                      </select>
                      <small className="field-hint">Academic level of the program</small>
                    </div>
                    <div className="form-field">
                      <label>Specialization <span className="required-field">*</span></label>
                      <select
                        name="specialization"
                        value={showCustomSpecialization ? 'Other' : formData.specialization}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === 'Other') {
                            setShowCustomSpecialization(true);
                            setFormData({...formData, specialization: ''});
                          } else {
                            setShowCustomSpecialization(false);
                            setFormData({...formData, specialization: value});
                          }
                        }}
                        required
                      >
                        <option value="">Select Specialization</option>
                        {specializations.map(spec => <option key={spec} value={spec}>{spec}</option>)}
                        <option value="Other">Other (Add New)</option>
                      </select>
                      {showCustomSpecialization && (
                        <input
                          type="text"
                          value={formData.specialization}
                          onChange={(e) => setFormData({...formData, specialization: e.target.value})}
                          placeholder="Enter new specialization"
                          required
                        />
                      )}
                      <small className="field-hint">Specific field or focus area</small>
                    </div>
                    <div className="form-field full-width">
                      <label>Description <span className="required-field">*</span></label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        placeholder="Program description including key features, objectives, and outcomes"
                        required
                        rows="4"
                      />
                      <small className="field-hint">Minimum 50 characters describing the program</small>
                    </div>
                  </div>
                </div>

                {/* Program Structure Section */}
                <div className="form-section">
                  <h3 className="section-heading">Program Structure</h3>
                  <div className="form-row">
                    <div className="form-field">
                      <label>Duration (months) <span className="required-field">*</span></label>
                      <input
                        type="number"
                        name="duration"
                        value={formData.duration}
                        onChange={handleInputChange}
                        placeholder="Duration in months (e.g., 6)"
                        min="1"
                        max="60"
                        required
                      />
                      <small className="field-hint">Program length in months (1-60)</small>
                    </div>
                    <div className="form-field">
                      <label>Mode <span className="required-field">*</span></label>
                      <select name="mode" value={formData.mode} onChange={handleInputChange} required>
                        <option value="">Select Mode</option>
                        <option value="Online">Online</option>
                        <option value="Hybrid">Hybrid</option>
                        <option value="Offline">Offline</option>
                      </select>
                      <small className="field-hint">Delivery method of the program</small>
                    </div>
                    <div className="form-field">
                      <label>Price Period <span className="required-field">*</span></label>
                      <select name="price_period" value={formData.price_period} onChange={handleInputChange} required>
                        <option value="per_semester">Per Semester</option>
                        <option value="per_year">Per Year</option>
                        <option value="total">Entire Course</option>
                      </select>
                      <small className="field-hint">How the fee is structured</small>
                    </div>
                    {/* Add the new Application End Date field */}
                    <div className="form-field">
                      <label>Application End Date</label>
                      <input
                        type="date"
                        name="applicationEndDate"
                        value={formData.applicationEndDate}
                        onChange={handleInputChange}
                        min={formatDateForInput(today)}
                        max={formatDateForInput(sixMonthsLater)}
                      />
                      <small className="field-hint">Last date to apply for this program (from today to 6 months)</small>
                    </div>
                  </div>
                </div>

                {/* Pricing Section */}
                <div className="form-section">
                  <h3 className="section-heading">Pricing</h3>
                  <div className="form-row">
                    <div className="form-field">
                      <label>Fees (₹) <span className="required-field">*</span></label>
                      <input
                                              type="number"
                        name="fees"
                        value={formData.fees}
                        onChange={handleInputChange}
                        placeholder="Fees amount (e.g., 50400)"
                        min="0"
                        step="100"
                        required
                      />
                      <small className="field-hint">Total program fees in Indian Rupees</small>
                    </div>
                    <div className="form-field">
                      <label>Currency</label>
                      <input
                        type="text"
                        name="currency"
                        value="INR"
                        disabled
                        className="disabled-field"
                      />
                      <small className="field-hint">Currency is fixed to Indian Rupees</small>
                    </div>
                    <div className="form-field">
                      <div className="fee-preview">
                        <label>Fee Preview</label>
                        <div className="preview-value">
                          ₹{formData.fees ? Number(formData.fees).toLocaleString("en-IN") : '0'} / {getPricePeriodDisplay(formData.price_period)}
                        </div>
                        <small className="field-hint">How fees will appear to students</small>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Seating Section */}
                <div className="form-section">
                  <h3 className="section-heading">Seating Information</h3>
                  <div className="form-row">
                    <div className="form-field">
                      <label>Total Seats <span className="required-field">*</span></label>
                      <input
                        type="number"
                        name="totalSeats"
                        value={formData.totalSeats}
                        onChange={handleInputChange}
                        placeholder="Total seats available"
                        min="1"
                        max="1000"
                        required
                      />
                      <small className="field-hint">Maximum number of students (1-1000)</small>
                    </div>
                    <div className="form-field">
                      <label>Filled Seats</label>
                      <input
                        type="number"
                        name="filledSeats"
                        value={formData.filledSeats}
                        onChange={handleInputChange}
                        placeholder="Currently filled seats"
                        min="0"
                        max={formData.totalSeats || 1000}
                        disabled
                        className="disabled-field"
                      />
                      <small className="field-hint">Automatically calculated from enrollments</small>
                    </div>
                    <div className="form-field">
                      <div className="seats-preview">
                        <label>Availability</label>
                        <div className={`availability-status ${formData.totalSeats && formData.totalSeats > 0 ? 'available' : 'not-available'}`}>
                          {formData.totalSeats ? (
                            <>
                              <span className="seats-left">{formData.totalSeats - (formData.filledSeats || 0)}</span> seats available
                            </>
                          ) : (
                            'Set total seats first'
                          )}
                        </div>
                        <small className="field-hint">Current seat availability</small>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Subjects Section */}
                {/* <div className="form-section">
                  <h3 className="section-heading">Subjects</h3>
                  <div className="form-row">
                    <div className="form-field full-width">
                      <label>Program Subjects</label>
                      <div className="subject-input-container">
                        <input
                          type="text"
                          value={newSubject}
                          onChange={(e) => setNewSubject(e.target.value)}
                          placeholder="Add a subject"
                        />
                        <button type="button" onClick={handleAddSubject}>Add</button>
                      </div>
                      <ul className="subject-list">
                        {formData.subjects.map((subject, index) => (
                          <li key={index}>
                            {subject}
                            <button type="button" onClick={() => handleRemoveSubject(index)}>
                              <FaTimes />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div> */}

                {/* Image Upload Section */}
                <div className="form-section">
                  <h3 className="section-heading">Program Image</h3>
                  <div className="form-row">
                    <div className="form-field full-width">
                      <label>Upload Program Image</label>
                      <input
                        type="file"
                        name="image"
                        accept="image/*"
                        onChange={handleImageChange}
                        required={!formData.id}
                      />
                    </div>
                  </div>
                </div>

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
                    <div className="program-card-content">
                      {seatsLeft < 10 && program.totalSeats > 0 && (
                        <div className="hurry-banner">
                          <div className="hurry-scroll" aria-live="polite">
                            Hurry up! {seatsLeft} seats are left
                          </div>
                        </div>
                      )}
                      <div className="program-image-container">
                        <img
                          src={program.image || `https://via.placeholder.com/150?text=${encodeURIComponent(program.title || 'Program')}`}
                          alt={program.title}
                          className={`program-image${isHeld ? " held-image" : ""}`}
                          onError={(e) => {
                            e.target.src = `https://via.placeholder.com/150?text=${encodeURIComponent(program.title || 'Program')}`;
                          }}
                        />
                      </div>
                      <div className="program-info">
                        <h3 className="program-title">{program.title}</h3>
                        <div className="program-details">
                          <span className="detail-item">
                            <strong>Education Level:</strong> {program.educationLevel || 'Undergraduate'}
                          </span>
                          <span className="detail-item">
                            <strong>Specialization:</strong>
                            <span
                              className="clickable-specialization"
                              onClick={() => setSpecializationFilter(program.specialization)}
                              title="Click to filter by this specialization"
                            >
                              {program.specialization}
                            </span>
                          </span>
                          <span className="detail-item"><strong>Duration:</strong> {program.duration} Month</span>
                          <span className="detail-item"><strong>Mode:</strong> {program.mode}</span>
                          <span className="detail-item fees"><strong>Fees:</strong> {program.currency} {Number(program.fees).toLocaleString("en-IN")}/{getPricePeriodDisplay(program.price_period)}</span>
                          {program.deadline && (
                            <span className="detail-item"><strong>Application Deadline:</strong> {new Date(program.deadline).toLocaleDateString()}</span>
                          )}
                          <div className="seats-info-line">
                            <strong>Total Seats:</strong> {program.totalSeats} | Filled: {program.filledSeats} | Left: {seatsLeft}
                          </div>
                          <div className="program-subjects">
                            <strong>Subjects:</strong>
                            <div className="subject-tags">
                              {Array.isArray(program.subjects) && program.subjects.length > 0 ? (
                                <>
                                  {program.subjects.slice(0, 3).map((subject, idx) => (
                                    <span key={idx} className="subject-tag">
                                      {typeof subject === 'object' ? (subject.name || subject) : subject}
                                    </span>
                                  ))}
                                  {program.subjects.length > 3 && (
                                    <span className="subject-more">+{program.subjects.length - 3} more</span>
                                  )}
                                </>
                              ) : (
                                <span>No subjects available</span>
                              )}
                            </div>
                          </div>
                          
                        </div>
                      </div>
                    </div>
                    <div className="program-actions">
                      <button
                        className={`action-btn edit-btn${isHeld ? " btn-disabled" : ""}`}
                        onClick={() => handleEditClick(program)}
                        disabled={isHeld}
                        title="Edit Program"
                      >
                        <FaEdit />
                      </button>
                      <button
                        className={`action-btn view-users-btn${isHeld ? " btn-disabled" : ""}`}
                        onClick={() => {
                          if (!isHeld) {
                            navigate("/college/users", {
                              state: {
                                programTitle: program.title,
                                highlightUserId: null,
                              },
                            });
                          }
                        }}
                        disabled={isHeld}
                        title="View Users"
                      >
                        <FaEye />
                      </button>
                      <button
                        className={`action-btn content-btn${isHeld ? " btn-disabled" : ""}`}
                        onClick={() => handleContentClick(program)}
                        disabled={isHeld}
                        title="Manage Content"
                      >
                        <FaFolderOpen />
                      </button>
                      <button
                        className="action-btn hold-btn"
                        onClick={() => handleHold(program.id, program.status)}
                        title={isHeld ? 'Unhold Program' : 'Hold Program'}
                      >
                        {isHeld ? <FaPlay /> : <FaPause />}
                      </button>
                      <button
                        className={`action-btn delete-btn${isHeld ? " btn-disabled" : ""}`}
                        title="Delete Program"
                        onClick={() => !isHeld && setDeletingProgramId(program.id)}
                        disabled={isHeld}
                      >
                        <FaTrashAlt />
                      </button>
                    </div>
                    {isHeld && (
                      <div className="held-overlay">
                        <span>Program On Hold</span>
                      </div>
                    )}
                    
                    {deletingProgramId === program.id && (
                      <div className="delete-confirmation-overlay">
                        <div className="delete-confirmation-content">
                          <h4>Confirm Delete</h4>
                          <p>Are you sure you want to delete this program?</p>
                          <div className="confirmation-buttons">
                            <button
                              className="confirm-delete-btn"
                              onClick={() => {
                                handleDelete(program.id);
                                setDeletingProgramId(null);
                              }}
                            >
                              Yes, Delete
                            </button>
                            <button
                              className="cancel-delete-btn"
                              onClick={() => setDeletingProgramId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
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
                <label>Course</label>
                <input
                  type="text"
                  value={editFormData.title}
                  readOnly
                  />
                <small className="field-hint">Course cannot be changed after creation</small>
              </div>
              <div className="form-field">
                    <label>EDUCATION LEVEL <span className="required-field">*</span></label>
                    <input
                      type="text"
                      name="educationLevel"
                      value={editFormData.educationLevel}
                      readOnly
                      className="disabled-field"
                    />
                    <small className="field-hint">Education level cannot be changed after creation</small>
                  </div>
              <div className="form-group">
                <label>Specialization <span className="required-field">*</span></label>
                    <input
                      type="text"
                      name="specialization"
                      value={editFormData.specialization}
                      readOnly
                      className="disabled-field"
                    />
                    <small className="field-hint">Specialization cannot be changed after creation</small>
                {showEditCustomSpecialization && (
                  <input
                    type="text"
                    value={editFormData.specialization}
                    onChange={(e) => setEditFormData({...editFormData, specialization: e.target.value})}
                    placeholder="Enter new specialization"
                    required
                  />
                )}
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
                  max="60"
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
                  step="100"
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
                  max="1000"
                  required
                />
              </div>
              <div className="form-group">
                <label>Filled Seats (Auto-calculated)</label>
                <input
                  type="number"
                  name="filledSeats"
                  value={editFormData.filledSeats}
                  onChange={handleEditInputChange}
                  min="0"
                  max={editFormData.totalSeats}
                  required
                  disabled
                />
                <small>This field is automatically calculated based on actual enrollments</small>
              </div>
              
              {/* Add Application End Date field to Edit Modal */}
              <div className="form-group">
                <label>Application End Date</label>
                <input
                  type="date"
                  name="applicationEndDate"
                  value={editFormData.applicationEndDate}
                  onChange={handleEditInputChange}
                  min={formatDateForInput(today)}
                  max={formatDateForInput(sixMonthsLater)}
                />
              </div>
              
              {/* Subjects Section in Edit Modal */}
              <div className="form-group">
                <label>Subjects</label>
                <div className="subject-input-container">
                  <input
                    type="text"
                    value={editNewSubject}
                    onChange={(e) => setEditNewSubject(e.target.value)}
                    placeholder="Add a subject"
                  />
                  <button type="button" onClick={handleEditAddSubject}>Add</button>
                </div>
                <ul className="subject-list">
                  {editFormData.subjects.map((subject, index) => (
                    <li key={index}>
                      {subject}
                      <button type="button" onClick={() => handleEditRemoveSubject(index)}>
                        <FaTimes />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="form-section">
                <h3 className="section-heading">Program Image</h3>
                <div className="form-row">
                  <div className="form-field full-width">
                    <label>Program Image</label>
                    <div className="image-upload-container">
                      <input
                        type="file"
                        name="image"
                        accept="image/*"
                        onChange={handleEditImageChange}
                      />
                      {editImageFile ? (
                        <div className="image-preview">
                          <img 
                            src={URL.createObjectURL(editImageFile)} 
                            alt="Program preview" 
                          />
                        </div>
                      ) : editFormData.image ? (
                        <div className="image-preview">
                          <img 
                            src={editFormData.image} 
                            alt="Program preview" 
                          />
                        </div>
                      ) : null}
                    </div>
                    {editImageFile && (
                      <div className="file-info">New image selected: {editImageFile.name}</div>
                    )}
                    {imageChanged && (
                      <div className="image-change-notice">
                        <span className="text-warning">Image has been changed. Click Save to apply changes.</span>
                      </div>
                    )}
                  </div>
                </div>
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

      {/* Content Management Modal */}
      {showContentModal && (
        <div className="modal-overlay">
          <div className="modal-container content-modal" style={{ maxWidth: '90%', width: '1200px', maxHeight: '90vh' }}>
            <div className="modal-header">
              <h2>Manage Content for {selectedCourse} - {selectedSpecialization}</h2>
              <button className="modal-close-btn" onClick={handleCloseContentModal}>
                <FaTimes />
              </button>
            </div>
            {contentError && <div className="alert alert-danger">{contentError}</div>}
            <div className="content-tabs">
              <div className="tabs-header">
                <button 
                  className={`tab-btn ${activeTab === 'videos' ? 'active' : ''}`}
                  onClick={() => setActiveTab('videos')}
                >
                  <FaVideo /> Videos
                </button>
                <button 
                  className={`tab-btn ${activeTab === 'documents' ? 'active' : ''}`}
                  onClick={() => setActiveTab('documents')}
                >
                  <FaFileAlt /> Documents
                </button>
                <button 
                  className={`tab-btn ${activeTab === 'materials' ? 'active' : ''}`}
                  onClick={() => setActiveTab('materials')}
                >
                  <FaBook /> Study Materials
                </button>
              </div>
              <div className="tabs-content" style={{ overflowY: 'auto', maxHeight: 'calc(90vh - 250px)' }}>
                {renderTabContent()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Programs;