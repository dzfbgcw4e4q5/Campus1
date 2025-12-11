import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import { BASE_URL } from "../../config";
import "../Styles/ExamPapers.css";

function ExamPapers() {
  const [examPapers, setExamPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [specializations, setSpecializations] = useState([]);
  const [selectedSpecialization, setSelectedSpecialization] = useState("");
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [adminProfile, setAdminProfile] = useState(null);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [loadingSpecializations, setLoadingSpecializations] = useState(false);
  const [courseIdMap, setCourseIdMap] = useState({});
  const navigate = useNavigate();

  // Check session and get admin profile
  useEffect(() => {
    const checkSession = () => {
      const isLoggedIn = localStorage.getItem("isLoggedIn");
      const tokenExpiration = localStorage.getItem("tokenExpiration");
      const adminProfileData = localStorage.getItem('adminProfile');
      
      if (isLoggedIn !== "true" || (tokenExpiration && new Date(tokenExpiration) <= new Date())) {
        handleLogout();
        return false;
      }
      
      if (adminProfileData) {
        try {
          const profile = JSON.parse(adminProfileData);
          setAdminProfile(profile);
          
          if (!profile?.colg_id) {
            setError("College ID not found in admin profile");
            setLoading(false);
            return false;
          }
          return true;
        } catch (e) {
          console.error("Error parsing admin profile:", e);
          setError("Invalid admin profile");
          setLoading(false);
          return false;
        }
      } else {
        setError("Admin profile not found");
        setLoading(false);
        return false;
      }
    };

    if (!checkSession()) {
      return;
    }

    const sessionCheckInterval = setInterval(checkSession, 60000);
    
    return () => {
      clearInterval(sessionCheckInterval);
    };
  }, []);

  // Fetch exam papers
  useEffect(() => {
    if (!adminProfile) return;
    
    const fetchExamPapers = async () => {
      try {
        const colgId = adminProfile?.colg_id;
        
        if (!colgId) {
          setError("College ID not found");
          setLoading(false);
          return;
        }

        const response = await fetch(`${BASE_URL}/api/exam-papers?colg_id=${colgId}`);
        if (!response.ok) {
          if (response.status === 401) {
            handleLogout();
            return;
          }
          throw new Error('Failed to fetch exam papers');
        }
        
        const data = await response.json();
        setExamPapers(data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching exam papers:', err);
        setError('Failed to load exam papers');
        setLoading(false);
      }
    };

    fetchExamPapers();
  }, [adminProfile]);

  // Fetch courses using programs endpoint - UPDATED VERSION
  useEffect(() => {
    if (!adminProfile) return;
    
    const fetchCourses = async () => {
      try {
        const colgId = adminProfile?.colg_id;
        
        if (!colgId) {
          console.error("College ID not available");
          return;
        }

        console.log("Fetching courses for college ID:", colgId);
        const url = `${BASE_URL}/api/programs?colg_id=${colgId}`;
        console.log("Fetching from URL:", url);
        
        const response = await fetch(url);
        console.log("Response status:", response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error("Error response:", errorText);
          throw new Error(`Failed to fetch courses: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log("Fetched programs data:", data);
        
        // Create a map that includes both course name AND specialization as key
        const newCourseIdMap = {};
        const uniqueCourseNames = new Set();
        
        data.forEach(program => {
          if (program.course) {
            // Create a unique key that includes both course and specialization
            const courseKey = program.specialization ? 
              `${program.course}||${program.specialization}` : 
              `${program.course}||no-specialization`;
            
            // Store in courseIdMap for quick lookup
            newCourseIdMap[courseKey] = program.id;
            
            // Also store in simplified format for fallback
            uniqueCourseNames.add(program.course);
          }
        });
        
        console.log("Course ID map with specializations:", newCourseIdMap);
        
        // Set both maps for use in the component
        setCourseIdMap(newCourseIdMap);
        
        // Extract just the course names for the dropdown (without specializations)
        const courseNames = Array.from(uniqueCourseNames);
        console.log("Course names:", courseNames);
        setCourses(courseNames);
      } catch (err) {
        console.error('Error fetching courses:', err);
        setError('Failed to load courses');
      }
    };

    fetchCourses();
  }, [adminProfile]);

  // Add this helper function inside your ExamPapers component
  const parseJsonSafely = (data) => {
    if (!data) return [];

    const str = String(data).trim();

    // Handle the specific double-escaped case from your DB: `["[\"item1\"", "\"item2\""]`
    if (str.startsWith('["') && str.endsWith('"]')) {
      try {
        // Example: `["[\"machine learning\"", "\"wdsef\"]"`
        // 1. Get inner content: `[\\"machine learning\"", "\\"wdsef\\"`
        const innerContent = str.substring(2, str.length - 2);
        
        // 2. Split by the comma delimiter: `[\\"machine learning\\"`, `\\"wdsef\\"`
        const items = innerContent.split('","');
        
        // 3. Remove escape characters and trim whitespace: `["machine learning", "wdsef"]`
        const cleanedItems = items.map(item => item.replace(/\\"/g, '').trim());
        
        if (cleanedItems.length > 0) {
          return cleanedItems;
        }
      } catch (e) {
        // This specific parsing failed
      }
    }

    // Fallback: Try parsing as a standard JSON string
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) {
        return parsed.map(item => String(item).trim()).filter(item => item);
      }
    } catch (e) {
      // Final fallback: Return as a single-item array
      return [str.replace(/"/g, '').trim()].filter(item => item);
    }
  };

  // Fetch specializations when a course is selected
  useEffect(() => {
    if (!selectedCourse || !adminProfile) {
      setSpecializations([]);
      setSelectedSpecialization("");
      return;
    }
    
    const fetchSpecializations = async () => {
      setLoadingSpecializations(true);
      try {
        const colgId = adminProfile?.colg_id;
        
        if (!colgId) {
          console.error("College ID not available");
          return;
        }

        console.log("Fetching specializations for course:", selectedCourse);
        // Use the existing programs endpoint with course filter
        const url = `${BASE_URL}/api/programs?colg_id=${colgId}&course=${encodeURIComponent(selectedCourse)}`;
        console.log("Fetching specializations from:", url);
        
        const response = await fetch(url);
        console.log("Response status:", response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error("Error response:", errorText);
          throw new Error(`Failed to fetch specializations: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log("Programs data for specializations:", data);
        
        // Extract all unique specializations for this course
        const specializationsSet = new Set();
        
        data.forEach(program => {
          if (program.specialization) {
            try {
              // Handle different data formats
              if (typeof program.specialization === 'string') {
                if (program.specialization.trim().startsWith('[') || program.specialization.trim().startsWith('{')) {
                  const parsed = JSON.parse(program.specialization);
                  if (Array.isArray(parsed)) {
                    parsed.forEach(spec => specializationsSet.add(spec));
                  } else if (typeof parsed === 'object') {
                    Object.values(parsed).forEach(spec => specializationsSet.add(spec));
                  } else {
                    specializationsSet.add(program.specialization);
                  }
                } else {
                  specializationsSet.add(program.specialization);
                }
              } else if (Array.isArray(program.specialization)) {
                program.specialization.forEach(spec => specializationsSet.add(spec));
              } else if (typeof program.specialization === 'object' && program.specialization !== null) {
                Object.values(program.specialization).forEach(spec => specializationsSet.add(spec));
              } else {
                specializationsSet.add(String(program.specialization));
              }
            } catch (parseErr) {
              console.error('Error parsing specialization:', parseErr);
              specializationsSet.add(String(program.specialization));
            }
          }
        });
        
        const specializationsArray = Array.from(specializationsSet).filter(spec => spec && spec.trim() !== '');
        console.log("Processed specializations array:", specializationsArray);
        setSpecializations(specializationsArray);
      } catch (err) {
        console.error('Error fetching specializations:', err);
        setSpecializations([]);
      } finally {
        setLoadingSpecializations(false);
      }
    };

    fetchSpecializations();
  }, [selectedCourse, adminProfile]);

  // Fetch subjects when both course and specialization are selected
  useEffect(() => {
    if (!selectedCourse || !selectedSpecialization || !adminProfile) {
      setSubjects([]);
      setSelectedSubject("");
      return;
    }
    
    const fetchSubjects = async () => {
      setLoadingSubjects(true);
      try {
        const colgId = adminProfile?.colg_id;
        
        if (!colgId) {
          console.error("College ID not available");
          return;
        }

        console.log("Fetching subjects for course:", selectedCourse, "specialization:", selectedSpecialization);
        // Use the existing programs endpoint with both filters
        const url = `${BASE_URL}/api/programs?colg_id=${colgId}&course=${encodeURIComponent(selectedCourse)}&specialization=${encodeURIComponent(selectedSpecialization)}`;
        console.log("Fetching subjects from:", url);
        
        const response = await fetch(url);
        console.log("Response status:", response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error("Error response:", errorText);
          throw new Error(`Failed to fetch subjects: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log("Programs data for subjects:", data);
        
        // Extract all unique subjects for this course and specialization combination
        const subjectsSet = new Set();
        
        data.forEach(program => {
          // Use the new helper function to parse the subjects field
          const parsedSubjects = parseJsonSafely(program.subjects);
          parsedSubjects.forEach(subject => subjectsSet.add(subject));
        });
        
        const subjectsArray = Array.from(subjectsSet).filter(subject => subject && subject.trim() !== '');
        console.log("Processed subjects array:", subjectsArray);
        setSubjects(subjectsArray);
      } catch (err) {
        console.error('Error fetching subjects:', err);
        setSubjects([]);
      } finally {
        setLoadingSubjects(false);
      }
    };

    fetchSubjects();
  }, [selectedCourse, selectedSpecialization, adminProfile]);

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("adminProfile");
    localStorage.removeItem("tokenExpiration");
    localStorage.removeItem("adminToken");
    navigate("/");
  };

  // Handle file change
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      
      if (!selectedFile.name.toLowerCase().endsWith('.json')) {
        alert("Only JSON files are supported. Please select a .json file.");
        e.target.value = "";
        return;
      }
      
      if (selectedFile.size > 10 * 1024 * 1024) {
        alert("File size exceeds the limit of 10MB");
        e.target.value = "";
        return;
      }
      
      setFile(selectedFile);
    }
  };

  // Function to get the correct course ID - NEW FUNCTION
  const getCorrectCourseId = async (courseName, specialization) => {
    if (!adminProfile || !adminProfile.colg_id) {
      throw new Error("Admin profile not available");
    }
    
    try {
      // First try to get it from our local map
      const courseKey = specialization ? 
        `${courseName}||${specialization}` : 
        `${courseName}||no-specialization`;
      
      if (courseIdMap[courseKey]) {
        console.log("Found course ID in local map:", courseIdMap[courseKey], "for key:", courseKey);
        return courseIdMap[courseKey];
      }
      
      // If not found in local map, fetch from server
      const params = new URLSearchParams({
        course_name: courseName,
        colg_id: adminProfile.colg_id
      });
      
      if (specialization) {
        params.append('specialization', specialization);
      }
      
      const response = await fetch(
        `${BASE_URL}/api/exam-papers/course-id-by-details?${params.toString()}`
      );
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get course ID');
      }
      
      const data = await response.json();
      console.log("Fetched course ID from server:", data.id, "for course:", courseName, "specialization:", specialization);
      return data.id;
    } catch (err) {
      console.error('Error getting course ID:', err);
      throw err;
    }
  };

  // Handle form submission - UPDATED VERSION
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file || !title || !selectedCourse || !selectedSpecialization) {
      alert("Please select a file, enter a title, select a course and specialization");
      return;
    }
    
    if (!adminProfile || !adminProfile.colg_id) {
      setError("Session expired. Please log in again.");
      handleLogout();
      return;
    }
    
    setUploading(true);
    
    try {
      const colgId = adminProfile.colg_id;
      
      // Get the correct course ID based on both course name AND specialization
      const courseId = await getCorrectCourseId(selectedCourse, selectedSpecialization);
      
      if (!courseId) {
        throw new Error("Could not find the correct course ID");
      }
      
      console.log("Using course ID:", courseId, "for course:", selectedCourse, "specialization:", selectedSpecialization);
      
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onload = async () => {
        const base64Data = reader.result;
        
        const payload = {
          title,
          description: description || '',
          colg_id: colgId,
          course_id: courseId, // Use the correctly fetched course ID
          subject: selectedSubject,
          specialization: selectedSpecialization,
          file_data: base64Data,
          file_name: file.name,
          file_mime: file.type
        };
        
        console.log("Sending payload with course ID:", courseId, payload);
        
        const response = await fetch(`${BASE_URL}/api/exam-papers`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
        
        if (!response.ok) {
          if (response.status === 401) {
            handleLogout();
            return;
          }
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to upload exam paper');
        }
        
        // Reset form
        setFile(null);
        setTitle("");
        setDescription("");
        setSelectedCourse("");
        setSelectedSubject("");
        setSelectedSpecialization("");
        setShowUploadForm(false);
        
        // Refresh exam papers list
        const updatedResponse = await fetch(`${BASE_URL}/api/exam-papers?colg_id=${colgId}`);
        const updatedData = await updatedResponse.json();
        setExamPapers(updatedData);
        
        alert("Exam paper uploaded successfully!");
        setUploading(false);
      };
      
      reader.onerror = (error) => {
        console.error('Error reading file:', error);
        alert('Failed to read file');
        setUploading(false);
      };
    } catch (err) {
      console.error('Error uploading exam paper:', err);
      alert(`Failed to upload exam paper: ${err.message}`);
      setUploading(false);
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this exam paper?")) {
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/exam-papers/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        if (response.status === 401) {
          handleLogout();
          return;
        }
        throw new Error('Failed to delete exam paper');
      }

      setExamPapers(examPapers.filter(paper => paper.id !== id));
      alert("Exam paper deleted successfully!");
    } catch (err) {
      console.error('Error deleting exam paper:', err);
      alert('Failed to delete exam paper');
    }
  };

  // Toggle upload form
  const toggleUploadForm = () => {
    setShowUploadForm(!showUploadForm);
    if (showUploadForm) {
      setFile(null);
      setTitle("");
      setDescription("");
      setSelectedCourse("");
      setSelectedSubject("");
      setSelectedSpecialization("");
    }
  };

  // Get course name by ID - UPDATED VERSION
  const getCourseNameById = (courseId) => {
    console.log("Looking for course with ID:", courseId, "in courseIdMap:", courseIdMap);
    
    // Find the course by ID in our map
    for (const [key, id] of Object.entries(courseIdMap)) {
      if (String(id) === String(courseId)) {
        // Extract course name from the key (format: "course||specialization")
        const [courseName] = key.split('||');
        return courseName;
      }
    }
    
    // If not found in map, return the ID itself
    return `Course ID: ${courseId}`;
  };

  // Retry fetching data
  const retryFetch = () => {
    setLoading(true);
    setError(null);
    
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    const tokenExpiration = localStorage.getItem("tokenExpiration");
    const adminProfileData = localStorage.getItem('adminProfile');
    
    if (isLoggedIn !== "true" || (tokenExpiration && new Date(tokenExpiration) <= new Date()) || !adminProfileData) {
      handleLogout();
      return;
    }
    
    try {
      const profile = JSON.parse(adminProfileData);
      setAdminProfile(profile);
    } catch (e) {
      console.error("Error parsing admin profile:", e);
      setError("Invalid admin profile");
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-root">
        <Sidebar />
        <div className="frame-root">
          <header className="main-header">
            <h1>Exam Papers</h1>
            <div className="main-actions">
              <button onClick={() => navigate("/college/notifications")}>
                <i className="fa-solid fa-bell"></i>
              </button>
              <button onClick={() => navigate("/college/profile")}>
                <i className="fa-solid fa-user"></i>
              </button>
            </div>
          </header>
          <main className="main-content">
            <div className="loading-container">
              <div className="spinner"></div>
              <p>Loading exam papers...</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-root">
        <Sidebar />
        <div className="frame-root">
          <header className="main-header">
            <h1>Exam Papers</h1>
            <div className="main-actions">
              <button onClick={() => navigate("/college/notifications")}>
                <i className="fa-solid fa-bell"></i>
              </button>
              <button onClick={() => navigate("/college/profile")}>
                <i className="fa-solid fa-user"></i>
              </button>
            </div>
          </header>
          <main className="main-content">
            <div className="error-container">
              <i className="fa-solid fa-exclamation-triangle"></i>
              <p>{error}</p>
              <button onClick={retryFetch}>Try Again</button>
              <button onClick={handleLogout} className="logout-btn">Back to Login</button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-root">
      <Sidebar />
      <div className="frame-root">
        <header className="main-header">
          <h1>Exam Papers</h1>
          <div className="main-actions">
            <button onClick={() => navigate("/college/notifications")}>
              <i className="fa-solid fa-bell"></i>
            </button>
            <button onClick={() => navigate("/college/profile")}>
              <i className="fa-solid fa-user"></i>
            </button>
          </div>
        </header>
        
        <main className="main-content">
          <div className="exam-papers-container">
            <div className="exam-papers-header">
              <h1>Exam Papers Management</h1>
              <p>Upload and manage exam papers for your institution</p>
              <button className="btn-toggle-upload" onClick={toggleUploadForm}>
                {showUploadForm ? "Cancel Upload" : "Upload New Exam Paper"}
              </button>
            </div>

            {showUploadForm && (
              <div className="upload-form">
                <h2>Upload New Exam Paper</h2>
                <form onSubmit={handleSubmit} encType="multipart/form-data">
                  <div className="form-group">
                    <label htmlFor="course">Course *</label>
                    <select
                      id="course"
                      value={selectedCourse}
                      onChange={(e) => {
                        setSelectedCourse(e.target.value);
                        setSelectedSubject("");
                        setSelectedSpecialization("");
                      }}
                      required
                    >
                      <option value="">Select a course</option>
                      {courses.map((course, index) => (
                        <option key={index} value={course}>
                          {course}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="specialization">Specialization *</label>
                    <select
                      id="specialization"
                      value={selectedSpecialization}
                      onChange={(e) => {
                        setSelectedSpecialization(e.target.value);
                        setSelectedSubject("");
                      }}
                      disabled={!selectedCourse || loadingSpecializations}
                      required
                    >
                      <option value="">
                        {loadingSpecializations ? "Loading specializations..." : "Select a specialization"}
                      </option>
                      {specializations.map((spec, index) => (
                        <option key={index} value={spec}>
                          {spec}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="subject">Subject</label>
                    <select
                      id="subject"
                      value={selectedSubject}
                      onChange={(e) => setSelectedSubject(e.target.value)}
                      disabled={!selectedCourse || !selectedSpecialization || loadingSubjects}
                    >
                      <option value="">
                        {loadingSubjects ? "Loading subjects..." : "Select a subject"}
                      </option>
                      {subjects.map((subject, index) => (
                        <option key={index} value={subject}>
                          {subject}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="title">Title *</label>
                    <input
                      type="text"
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="description">Description</label>
                    <textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows="3"
                    ></textarea>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="file">File (JSON only) *</label>
                    <input
                      type="file"
                      id="file"
                      name="file"
                      onChange={handleFileChange}
                      accept=".json"
                      required
                    />
                    {file && (
                      <div className="file-info">
                        <p>Selected file: {file.name}</p>
                        <p>Type: {file.type}</p>
                        <p>Size: {(file.size / 1024).toFixed(2)} KB</p>
                      </div>
                    )}
                  </div>
                  
                  <button type="submit" disabled={uploading}>
                    {uploading ? 'Uploading...' : 'Upload Exam Paper'}
                  </button>
                </form>
              </div>
            )}

            <div className="exam-papers-list">
              <h2>Uploaded Exam Papers</h2>
              {examPapers.length === 0 ? (
                <div className="no-data-message">
                  <p>No exam papers uploaded yet.</p>
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Course</th>
                      <th>Subject</th>
                      <th>Specialization</th>
                      <th>Description</th>
                      <th>File Name</th>
                      <th>Upload Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {examPapers.map((paper) => (
                      <tr key={paper.id}>
                        <td>{paper.title}</td>
                        <td>{getCourseNameById(paper.course_id)}</td>
                        <td>{paper.subject || 'N/A'}</td>
                        <td>{paper.specialization || 'N/A'}</td>
                        <td>{paper.description || 'N/A'}</td>
                        <td>{paper.file_name}</td>
                        <td>{new Date(paper.created_at).toLocaleDateString()}</td>
                        <td>
                          <button 
                            onClick={() => handleDelete(paper.id)} 
                            className="delete-btn"
                          >
                            <i className="fa-solid fa-trash"></i> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default ExamPapers;