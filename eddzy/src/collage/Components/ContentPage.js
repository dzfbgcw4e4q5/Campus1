import React, { useState, useEffect, useCallback } from 'react';
import { 
  FaVideo, FaPlus, FaTrash, FaEdit, FaSave, FaTimes, 
  FaFileAlt, FaBook, FaGraduationCap, FaUpload, FaSearch, 
  FaSpinner
} from 'react-icons/fa';
import '../Styles/ContentPage.css';
import Sidebar from './Sidebar';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:5000';

const ContentPage = () => {
  const navigate = useNavigate();
  
  // Get college ID from admin data in localStorage
  const adminProfile = JSON.parse(localStorage.getItem('adminProfile') || '{}');
  const adminData = JSON.parse(localStorage.getItem('adminData') || '{}');
  const collegeId = adminProfile.colg_id || adminData.colg_id;
  
  // Tab and selection states
  const [activeTab, setActiveTab] = useState('videos');
  const [courses, setCourses] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  
  // Loading states
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [specializationsLoading, setSpecializationsLoading] = useState(false);
  const [contentLoading, setContentLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // Error states
  const [coursesError, setCoursesError] = useState('');
  const [specializationsError, setSpecializationsError] = useState('');
  const [contentError, setContentError] = useState('');
  const [uploadError, setUploadError] = useState('');
  
  // Success message
  const [successMessage, setSuccessMessage] = useState('');
  
  // Video states
  const [videos, setVideos] = useState([]);
  const [newVideo, setNewVideo] = useState({ title: '', url: '', description: '', semester: '' });
  const [showVideoForm, setShowVideoForm] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [videoSearchTerm, setVideoSearchTerm] = useState('');
  const [videoSort, setVideoSort] = useState('newest');
  
  // Document states
  const [documents, setDocuments] = useState([]);
  const [newDocument, setNewDocument] = useState({ title: '', description: '', semester: '' });
  const [documentFile, setDocumentFile] = useState(null);
  const [showDocumentForm, setShowDocumentForm] = useState(false);
  const [editingDocument, setEditingDocument] = useState(null);
  const [documentSearchTerm, setDocumentSearchTerm] = useState('');
  const [documentSort, setDocumentSort] = useState('newest');
  
  // Material states
  const [materials, setMaterials] = useState([]);
  const [newMaterial, setNewMaterial] = useState({ title: '', description: '', semester: '' });
  const [materialFile, setMaterialFile] = useState(null);
  const [showMaterialForm, setShowMaterialForm] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [materialSearchTerm, setMaterialSearchTerm] = useState('');
  const [materialSort, setMaterialSort] = useState('newest');
  
  // Debug: Log collegeId
  useEffect(() => {
    console.log('College ID:', collegeId);
    console.log('Admin Profile:', adminProfile);
    console.log('Admin Data:', adminData);
  }, [collegeId, adminProfile, adminData]);
  
  // Memoize fetch functions to prevent unnecessary re-renders
  const fetchCourses = useCallback(async () => {
    if (!collegeId) return;
    
    setCoursesLoading(true);
    setCoursesError('');
    
    try {
      console.log(`Fetching courses for college ID: ${collegeId}`);
      const response = await fetch(`${API_BASE_URL}/api/admin/courses?colg_id=${collegeId}`);
      
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Courses data:', data);
      setCourses(data);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setCoursesError(error.message || 'Failed to fetch courses');
      setCourses([]);
    } finally {
      setCoursesLoading(false);
    }
  }, [collegeId]);
  
  const fetchSpecializations = useCallback(async () => {
    if (!selectedCourse || !collegeId) return;
    
    setSpecializationsLoading(true);
    setSpecializationsError('');
    
    try {
      console.log(`Fetching specializations for college ID: ${collegeId}, course: ${selectedCourse}`);
      const response = await fetch(`${API_BASE_URL}/api/admin/specializations?colg_id=${collegeId}&course=${encodeURIComponent(selectedCourse)}`);
      
      console.log('Specializations response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Specializations data:', data);
      setSpecializations(data);
    } catch (error) {
      console.error('Error fetching specializations:', error);
      setSpecializationsError(error.message || 'Failed to fetch specializations');
      setSpecializations([]);
    } finally {
      setSpecializationsLoading(false);
    }
  }, [collegeId, selectedCourse]);
  
  const fetchContent = useCallback(async () => {
    if (!selectedCourse || !selectedSpecialization || !collegeId) return;
    
    setContentLoading(true);
    setContentError('');
    
    const commonParams = new URLSearchParams({
      colg_id: collegeId,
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
  }, [collegeId, selectedCourse, selectedSpecialization, videoSearchTerm, videoSort, documentSearchTerm, documentSort, materialSearchTerm, materialSort]);
  
  // Load courses when component mounts
  useEffect(() => {
    if (collegeId) {
      fetchCourses();
    } else {
      setCoursesError('College ID not found. Please log in again.');
    }
  }, [collegeId, fetchCourses]);
  
  // Load specializations when course changes
  useEffect(() => {
    if (selectedCourse && collegeId) {
      fetchSpecializations();
    } else {
      setSpecializations([]);
      setSelectedSpecialization('');
    }
  }, [selectedCourse, collegeId, fetchSpecializations]);
  
  // Load content when specialization changes or search/sort changes
  useEffect(() => {
    if (selectedCourse && selectedSpecialization && collegeId) {
      fetchContent();
    } else {
      setVideos([]);
      setDocuments([]);
      setMaterials([]);
    }
  }, [selectedCourse, selectedSpecialization, collegeId, fetchContent]);
  
  // Course and specialization handlers
  const handleCourseChange = (e) => {
    const course = e.target.value;
    setSelectedCourse(course);
    setSelectedSpecialization('');
  };
  
  const handleSpecializationChange = (e) => {
    const specialization = e.target.value;
    setSelectedSpecialization(specialization);
  };
  
  const handleAddVideo = async () => {
    if (!newVideo.title || !newVideo.url || !newVideo.semester) {
      setUploadError('Title, URL, and Semester are required');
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
        college_id: collegeId,
        course: selectedCourse,
        specialization: selectedSpecialization,
        semester: newVideo.semester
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
      
      setNewVideo({ title: '', url: '', description: '', semester: '' });
      setShowVideoForm(false);
      fetchContent();
    } catch (error) {
      console.error('Error saving video:', error);
      setUploadError(`Error saving video: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };
  
  const handleEditVideo = (video) => {
    setNewVideo({
      title: video.title,
      url: video.url,
      description: video.description,
      semester: video.semester || ''
    });
    setEditingVideo(video);
    setShowVideoForm(true);
  };
  
  const handleDeleteVideo = async (id) => {
    if (!window.confirm('Are you sure you want to delete this video?')) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/content/videos/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setSuccessMessage('Video deleted successfully');
        fetchContent();
      } else {
        console.error('Error deleting video');
        setUploadError('Error deleting video');
      }
    } catch (error) {
      console.error('Error deleting video:', error);
      setUploadError(`Error deleting video: ${error.message}`);
    }
  };
  
  const handleCancelVideoForm = () => {
    setNewVideo({ title: '', url: '', description: '', semester: '' });
    setShowVideoForm(false);
    setEditingVideo(null);
    setUploadError('');
  };
  
  // Document handlers
  const handleDocumentFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setDocumentFile(file);
    }
  };
  
  const handleAddDocument = async () => {
    if (!newDocument.title || !newDocument.semester) {
      setUploadError('Title and semester are required');
      return;
    }
    
    // If adding a new document, file is required
    if (!editingDocument && !documentFile) {
      setUploadError('Please select a file to upload');
      return;
    }
    
    setUploading(true);
    setUploadError('');
    setSuccessMessage('');
    
    try {
      const formData = new FormData();
      formData.append('title', newDocument.title);
      formData.append('description', newDocument.description || '');
      formData.append('college_id', collegeId);
      formData.append('course', selectedCourse);
      formData.append('specialization', selectedSpecialization);
      formData.append('semester', newDocument.semester);
      
      // If we have a file, append it
      if (documentFile) {
        formData.append('file', documentFile);
      }
      
      // Log FormData contents for debugging
      console.log('FormData contents:');
      for (let pair of formData.entries()) {
        console.log(pair[0] + ': ', pair[1]);
      }
      
      const url = editingDocument 
        ? `${API_BASE_URL}/api/content/documents/${editingDocument.id}`
        : `${API_BASE_URL}/api/content/documents`;
        
      const method = editingDocument ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method: method,
        body: formData,
      });
      
      const responseText = await response.text();
      console.log('Document response status:', response.status);
      console.log('Document response text:', responseText);
      
      if (response.ok) {
        if (editingDocument) {
          setEditingDocument(null);
          setSuccessMessage('Document updated successfully');
        } else {
          setSuccessMessage('Document added successfully');
        }
      } else {
        try {
          const errorData = JSON.parse(responseText);
          setUploadError(errorData.msg || 'Error saving document');
        } catch (e) {
          setUploadError(`Error saving document: ${responseText}`);
        }
      }
      
      setNewDocument({ title: '', description: '', semester: '' });
      setDocumentFile(null);
      setShowDocumentForm(false);
      fetchContent();
    } catch (error) {
      console.error('Error saving document:', error);
      setUploadError(`Error saving document: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };
  
  const handleEditDocument = (document) => {
    setNewDocument({
      title: document.title,
      description: document.description,
      semester: document.semester || ''
    });
    setEditingDocument(document);
    setShowDocumentForm(true);
    setDocumentFile(null); // Reset file when editing
  };
  
  const handleDeleteDocument = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/content/documents/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setSuccessMessage('Document deleted successfully');
        fetchContent();
      } else {
        console.error('Error deleting document');
        setUploadError('Error deleting document');
      }
    } catch (error) {
      console.error('Error deleting document:', error);
      setUploadError(`Error deleting document: ${error.message}`);
    }
  };
  
  const handleCancelDocumentForm = () => {
    setNewDocument({ title: '', description: '', semester: '' });
    setDocumentFile(null);
    setShowDocumentForm(false);
    setEditingDocument(null);
    setUploadError('');
  };
  
  // Material handlers
  const handleMaterialFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMaterialFile(file);
    }
  };
  
  const handleAddMaterial = async () => {
    if (!newMaterial.title || !newMaterial.semester) {
      setUploadError('Title and semester are required');
      return;
    }
    
    // If adding a new material, file is required
    if (!editingMaterial && !materialFile) {
      setUploadError('Please select a file to upload');
      return;
    }
    
    setUploading(true);
    setUploadError('');
    setSuccessMessage('');
    
    try {
      const formData = new FormData();
      formData.append('title', newMaterial.title);
      formData.append('description', newMaterial.description || '');
      formData.append('college_id', collegeId);
      formData.append('course', selectedCourse);
      formData.append('specialization', selectedSpecialization);
      formData.append('semester', newMaterial.semester);
      
      // If we have a file, append it
      if (materialFile) {
        formData.append('file', materialFile);
      }
      
      // Log FormData contents for debugging
      console.log('FormData contents:');
      for (let pair of formData.entries()) {
        console.log(pair[0] + ': ', pair[1]);
      }
      
      const url = editingMaterial 
        ? `${API_BASE_URL}/api/content/materials/${editingMaterial.id}`
        : `${API_BASE_URL}/api/content/materials`;
        
      const method = editingMaterial ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method: method,
        body: formData,
      });
      
      const responseText = await response.text();
      console.log('Material response status:', response.status);
      console.log('Material response text:', responseText);
      
      if (response.ok) {
        if (editingMaterial) {
          setEditingMaterial(null);
          setSuccessMessage('Material updated successfully');
        } else {
          setSuccessMessage('Material added successfully');
        }
      } else {
        try {
          const errorData = JSON.parse(responseText);
          setUploadError(errorData.msg || 'Error saving material');
        } catch (e) {
          setUploadError(`Error saving material: ${responseText}`);
        }
      }
      
      setNewMaterial({ title: '', description: '', semester: '' });
      setMaterialFile(null);
      setShowMaterialForm(false);
      fetchContent();
    } catch (error) {
      console.error('Error saving material:', error);
      setUploadError(`Error saving material: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };
  
  const handleEditMaterial = (material) => {
    setNewMaterial({
      title: material.title,
      description: material.description,
      semester: material.semester || ''
    });
    setEditingMaterial(material);
    setShowMaterialForm(true);
    setMaterialFile(null); // Reset file when editing
  };
  
  const handleDeleteMaterial = async (id) => {
    if (!window.confirm('Are you sure you want to delete this material?')) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/content/materials/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setSuccessMessage('Material deleted successfully');
        fetchContent();
      } else {
        console.error('Error deleting material');
        setUploadError('Error deleting material');
      }
    } catch (error) {
      console.error('Error deleting material:', error);
      setUploadError(`Error deleting material: ${error.message}`);
    }
  };
  
  const handleCancelMaterialForm = () => {
    setNewMaterial({ title: '', description: '', semester: '' });
    setMaterialFile(null);
    setShowMaterialForm(false);
    setEditingMaterial(null);
    setUploadError('');
  };
  
  // Render tab content based on active tab
  const renderTabContent = () => {
    if (contentLoading) {
      return (
        <div className="loading-container">
          <FaSpinner className="spinner" />
          <p>Loading content...</p>
        </div>
      );
    }
    
    if (contentError) {
      return (
        <div className="error-container">
          <p>Error loading content: {contentError}</p>
          <button className="btn btn-primary" onClick={fetchContent}>Retry</button>
        </div>
      );
    }
    
    switch (activeTab) {
      case 'videos':
        return (
          <div className="videos-section">
            <div className="section-header">
              <h3><FaVideo /> Videos</h3>
              <button 
                className="btn btn-primary" 
                onClick={() => setShowVideoForm(true)}
                disabled={!selectedCourse || !selectedSpecialization}
              >
                <FaPlus /> Add Video
              </button>
            </div>
            
            {showVideoForm && (
              <div className="video-form card">
                <div className="card-header">
                  <h4>{editingVideo ? 'Edit Video' : 'Add New Video'}</h4>
                  <button className="close-btn" onClick={handleCancelVideoForm}>
                    <FaTimes />
                  </button>
                </div>
                <div className="card-body">
                  {uploadError && <div className="alert alert-danger">{uploadError}</div>}
                  {successMessage && <div className="alert alert-success">{successMessage}</div>}
                  
                  <div className="form-group">
                    <label htmlFor="video-title">Video Title *</label>
                    <input 
                      type="text" 
                      id="video-title"
                      className="form-control" 
                      placeholder="Enter video title"
                      value={newVideo.title}
                      onChange={(e) => setNewVideo({...newVideo, title: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="video-url">Video URL *</label>
                    <input 
                      type="text" 
                      id="video-url"
                      className="form-control" 
                      placeholder="Enter video URL (YouTube, Vimeo, etc.)"
                      value={newVideo.url}
                      onChange={(e) => setNewVideo({...newVideo, url: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="video-semester">Semester *</label>
                    <input 
                      type="text" 
                      id="video-semester"
                      className="form-control" 
                      placeholder="e.g., Semester 1"
                      value={newVideo.semester}
                      onChange={(e) => setNewVideo({...newVideo, semester: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="video-description">Description</label>
                    <textarea 
                      id="video-description"
                      className="form-control" 
                      rows="3"
                      placeholder="Enter video description"
                      value={newVideo.description}
                      onChange={(e) => setNewVideo({...newVideo, description: e.target.value})}
                    ></textarea>
                  </div>
                  <div className="form-actions">
                    <button 
                      className="btn btn-success" 
                      onClick={handleAddVideo}
                      disabled={!newVideo.title || !newVideo.url || !newVideo.semester || uploading}
                    >
                      {uploading ? <FaSpinner className="spinner" /> : <FaSave />} 
                      {editingVideo ? 'Update Video' : 'Add Video'}
                    </button>
                    <button 
                      className="btn btn-secondary" 
                      onClick={handleCancelVideoForm}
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
                  <div className="input-group-append">
                    <span className="input-group-text">
                      <FaSearch />
                    </span>
                  </div>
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
            
            {videos.length === 0 ? (
              <div className="no-content">
                <p>No videos found. Try changing your search criteria or add a new video.</p>
              </div>
            ) : (
              <div className="video-grid">
                {videos.map(video => (
                  <div key={video.id} className="video-card card">
                    <div className="card-body">
                      <div className="video-preview">
                        <FaVideo className="video-icon" />
                      </div>
                      <h5 className="video-title">{video.title}</h5>
                      <p className="video-description">{video.description}</p>
                      <div className="video-meta">
                        <span className="badge badge-info">
                          {video.course}
                        </span>
                        <span className="badge badge-secondary">
                          {video.specialization}
                        </span>
                        <span className="badge badge-primary">
                          {video.semester || 'Semester 1'}
                        </span>
                      </div>
                      <div className="video-actions">
                        <button 
                          className="btn btn-sm btn-outline-primary" 
                          onClick={() => handleEditVideo(video)}
                        >
                          <FaEdit /> Edit
                        </button>
                        <button 
                          className="btn btn-sm btn-outline-danger" 
                          onClick={() => handleDeleteVideo(video.id)}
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
        
      case 'documents':
        return (
          <div className="documents-section">
            <div className="section-header">
              <h3><FaFileAlt /> Documents</h3>
              <button 
                className="btn btn-primary" 
                onClick={() => setShowDocumentForm(true)}
                disabled={!selectedCourse || !selectedSpecialization}
              >
                <FaPlus /> Add Document
              </button>
            </div>
            
            {showDocumentForm && (
              <div className="document-form card">
                <div className="card-header">
                  <h4>{editingDocument ? 'Edit Document' : 'Add New Document'}</h4>
                  <button className="close-btn" onClick={handleCancelDocumentForm}>
                    <FaTimes />
                  </button>
                </div>
                <div className="card-body">
                  {uploadError && <div className="alert alert-danger">{uploadError}</div>}
                  {successMessage && <div className="alert alert-success">{successMessage}</div>}
                  
                  <div className="form-group">
                    <label htmlFor="document-title">Document Title *</label>
                    <input 
                      type="text" 
                      id="document-title"
                      className="form-control" 
                      placeholder="Enter document title"
                      value={newDocument.title}
                      onChange={(e) => setNewDocument({...newDocument, title: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="document-semester">Semester *</label>
                    <input 
                      type="text" 
                      id="document-semester"
                      className="form-control" 
                      placeholder="e.g., Semester 1"
                      value={newDocument.semester}
                      onChange={(e) => setNewDocument({...newDocument, semester: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="document-description">Description</label>
                    <textarea 
                      id="document-description"
                      className="form-control" 
                      rows="3"
                      placeholder="Enter document description"
                      value={newDocument.description}
                      onChange={(e) => setNewDocument({...newDocument, description: e.target.value})}
                    ></textarea>
                  </div>
                  <div className="form-group">
                    <label htmlFor="document-file">
                      {editingDocument ? 'Upload New Document (optional)' : 'Upload Document *'}
                    </label>
                    <div className="custom-file-upload">
                      <label htmlFor="document-file" className="custom-file-label">
                        <FaUpload /> {documentFile ? documentFile.name : 'Choose file...'}
                      </label>
                      <input 
                        type="file" 
                        id="document-file"
                        className="custom-file-input"
                        onChange={handleDocumentFileChange}
                      />
                    </div>
                    {documentFile && (
                      <div className="file-info">
                        <span>File size: {(documentFile.size / (1024 * 1024)).toFixed(1)} MB</span>
                      </div>
                    )}
                    {editingDocument && !documentFile && (
                      <div className="file-info">
                        <span>Current file: {editingDocument.file_name}</span>
                      </div>
                    )}
                  </div>
                  <div className="form-actions">
                    <button 
                      className="btn btn-success" 
                      onClick={handleAddDocument}
                      disabled={!newDocument.title || !newDocument.semester || (!editingDocument && !documentFile) || uploading}
                    >
                      {uploading ? <FaSpinner className="spinner" /> : <FaSave />} 
                      {editingDocument ? 'Update Document' : 'Add Document'}
                    </button>
                    <button 
                      className="btn btn-secondary" 
                      onClick={handleCancelDocumentForm}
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
                  <div className="input-group-append">
                    <span className="input-group-text">
                      <FaSearch />
                    </span>
                  </div>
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
            
            {documents.length === 0 ? (
              <div className="no-content">
                <p>No documents found. Try changing your search criteria or add a new document.</p>
              </div>
            ) : (
              <div className="documents-table">
                <table className="table table-striped">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Description</th>
                      <th>Semester</th>
                      <th>File Name</th>
                      <th>File Size</th>
                      <th>Course</th>
                      <th>Specialization</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.map(doc => (
                      <tr key={doc.id}>
                        <td>{doc.title}</td>
                        <td>{doc.description}</td>
                        <td>{doc.semester || 'Semester 1'}</td>
                        <td>{doc.file_name}</td>
                        <td>{doc.file_size}</td>
                        <td>{doc.course}</td>
                        <td>{doc.specialization}</td>
                        <td>
                          <div className="action-buttons">
                            <button 
                              className="btn btn-sm btn-outline-primary" 
                              onClick={() => handleEditDocument(doc)}
                            >
                              <FaEdit />
                            </button>
                            <button 
                              className="btn btn-sm btn-outline-danger" 
                              onClick={() => handleDeleteDocument(doc.id)}
                            >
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
          <div className="materials-section">
            <div className="section-header">
              <h3><FaBook /> Study Materials</h3>
              <button 
                className="btn btn-primary" 
                onClick={() => setShowMaterialForm(true)}
                disabled={!selectedCourse || !selectedSpecialization}
              >
                <FaPlus /> Add Material
              </button>
            </div>
            
            {showMaterialForm && (
              <div className="material-form card">
                <div className="card-header">
                  <h4>{editingMaterial ? 'Edit Material' : 'Add New Material'}</h4>
                  <button className="close-btn" onClick={handleCancelMaterialForm}>
                    <FaTimes />
                  </button>
                </div>
                <div className="card-body">
                  {uploadError && <div className="alert alert-danger">{uploadError}</div>}
                  {successMessage && <div className="alert alert-success">{successMessage}</div>}
                  
                  <div className="form-group">
                    <label htmlFor="material-title">Material Title *</label>
                    <input 
                      type="text" 
                      id="material-title"
                      className="form-control" 
                      placeholder="Enter material title"
                      value={newMaterial.title}
                      onChange={(e) => setNewMaterial({...newMaterial, title: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="material-semester">Semester *</label>
                    <input 
                      type="text" 
                      id="material-semester"
                      className="form-control" 
                      placeholder="e.g., Semester 1"
                      value={newMaterial.semester}
                      onChange={(e) => setNewMaterial({...newMaterial, semester: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="material-description">Description</label>
                    <textarea 
                      id="material-description"
                      className="form-control" 
                      rows="3"
                      placeholder="Enter material description"
                      value={newMaterial.description}
                      onChange={(e) => setNewMaterial({...newMaterial, description: e.target.value})}
                    ></textarea>
                  </div>
                  <div className="form-group">
                    <label htmlFor="material-file">
                      {editingMaterial ? 'Upload New Material (optional)' : 'Upload Material *'}
                    </label>
                    <div className="custom-file-upload">
                      <label htmlFor="material-file" className="custom-file-label">
                        <FaUpload /> {materialFile ? materialFile.name : 'Choose file...'}
                      </label>
                      <input 
                        type="file" 
                        id="material-file"
                        className="custom-file-input"
                        onChange={handleMaterialFileChange}
                      />
                    </div>
                    {materialFile && (
                      <div className="file-info">
                        <span>File size: {(materialFile.size / (1024 * 1024)).toFixed(1)} MB</span>
                      </div>
                    )}
                    {editingMaterial && !materialFile && (
                      <div className="file-info">
                        <span>Current file: {editingMaterial.file_name}</span>
                      </div>
                    )}
                  </div>
                  <div className="form-actions">
                    <button 
                      className="btn btn-success" 
                      onClick={handleAddMaterial}
                      disabled={!newMaterial.title || !newMaterial.semester || (!editingMaterial && !materialFile) || uploading}
                    >
                      {uploading ? <FaSpinner className="spinner" /> : <FaSave />} 
                      {editingMaterial ? 'Update Material' : 'Add Material'}
                    </button>
                    <button 
                      className="btn btn-secondary" 
                      onClick={handleCancelMaterialForm}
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
                  <div className="input-group-append">
                    <span className="input-group-text">
                      <FaSearch />
                    </span>
                  </div>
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
            
            {materials.length === 0 ? (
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
                        <span className="badge badge-info">
                          {material.course}
                        </span>
                        <span className="badge badge-secondary">
                          {material.specialization}
                        </span>
                        <span className="badge badge-primary">
                          {material.semester || 'Semester 1'}
                        </span>
                        <span className="file-size">{material.file_size}</span>
                      </div>
                      <div className="material-actions">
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
  
  return (
    <div className="content-page-root">
      <Sidebar />
      <div className="frame-root">
        <header className="main-header">
          <h1>Content Management</h1>
          <div className="main-actions">
            <button>
              <i className="fa-solid fa-bell"></i>
            </button>
            <button onClick={() => navigate("/collage/profile")}>
              <i className="fa-solid fa-user"></i>
            </button>
          </div>
        </header>
        <main className="main-content">
          <div className="content-page">
            <div className="content-header">
              <h2><FaGraduationCap /> Content Management</h2>
              <p>Manage course content, videos, documents, and study materials</p>
            </div>
            
            {!collegeId ? (
              <div className="alert alert-warning">
                College information not found. Please make sure you're logged in as a college admin.
              </div>
            ) : (
              <>
                <div className="selection-container">
                  <div className="form-group">
                    <label htmlFor="course-select">Select Course</label>
                    {coursesLoading ? (
                      <div className="spinner-container">
                        <FaSpinner className="spinner" />
                      </div>
                    ) : coursesError ? (
                      <div className="alert alert-danger">{coursesError}</div>
                    ) : (
                      <select 
                        id="course-select" 
                        className="form-control" 
                        value={selectedCourse} 
                        onChange={handleCourseChange}
                      >
                        <option value="">-- Select a Course --</option>
                        {courses.map((course, index) => (
                          <option key={index} value={course}>{course}</option>
                        ))}
                      </select>
                    )}
                  </div>
                  
                  {selectedCourse && (
                    <div className="form-group">
                      <label htmlFor="specialization-select">Select Specialization</label>
                      {specializationsLoading ? (
                        <div className="spinner-container">
                          <FaSpinner className="spinner" />
                        </div>
                      ) : specializationsError ? (
                        <div className="alert alert-danger">{specializationsError}</div>
                      ) : (
                        <select 
                          id="specialization-select" 
                          className="form-control" 
                          value={selectedSpecialization} 
                          onChange={handleSpecializationChange}
                        >
                          <option value="">-- Select a Specialization --</option>
                          {specializations.map((spec, index) => (
                            <option key={index} value={spec}>{spec}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  )}
                </div>
                
                {selectedCourse && selectedSpecialization && (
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
                    <div className="tabs-content">
                      {renderTabContent()}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ContentPage;