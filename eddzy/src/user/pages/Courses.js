import React, { useState, useEffect, useCallback } from "react";
import {
  MdSchool, MdPlayCircle, MdDescription, MdLibraryBooks,
  MdTimer, MdStar, MdLock, MdClose, MdDownload,
  MdVideoLibrary, MdFolder, MdPerson, MdCalendarToday,
  MdRefresh, MdErrorOutline, MdBook, MdChevronRight,
  MdOpenInFull, MdFilterList, MdVideoCameraFront, MdPictureAsPdf, MdMenuBook
} from "react-icons/md";
import { BASE_URL } from "../../config";
import "./Courses.css";

const Courses = () => {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [semesters, setSemesters] = useState([]);
  const [activeSemester, setActiveSemester] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [videoModal, setVideoModal] = useState({ 
    open: false, 
    url: "", 
    isEmbed: false, 
    isS3: false, 
    isLocal: false 
  });
  const [documentModal, setDocumentModal] = useState({ open: false, content: null });
  const [expandedSubjects, setExpandedSubjects] = useState({});
  const [previewContent, setPreviewContent] = useState(null);
  const [activeContentType, setActiveContentType] = useState('all'); // 'all', 'video', 'document', 'material'
  const [unlockedSemesters, setUnlockedSemesters] = useState([0]); // Initially only first semester is unlocked

  // Fixed buildFileUrl function to handle local paths correctly
  const buildFileUrl = (file_path_or_obj) => {
    if (!file_path_or_obj) return null;
    
    // If user passed an object (raw), try common keys
    if (typeof file_path_or_obj === "object") {
      const obj = file_path_or_obj;
      const candidates = [obj.file_path, obj.fileUrl, obj.url, obj.path, obj.link];
      const found = candidates.find((c) => !!c);
      file_path_or_obj = found || null;
    }
    
    const file_path = String(file_path_or_obj);
    if (!file_path) return null;
    
    // If it's already a full URL, return it as is
    if (file_path.startsWith("http://") || file_path.startsWith("https://")) return file_path;
    
    // Handle Windows absolute paths (like C:/Users/...)
    if (file_path.includes(":\\") || (file_path.includes("/") && file_path.charAt(1) === ":")) {
      // Extract just the filename from the absolute path
      const parts = file_path.split("\\");
      const filename = parts[parts.length - 1];
      // Use the uploads endpoint without /api prefix
      return `${BASE_URL}/uploads/${filename}`;
    }
    
    // Handle Unix absolute paths (like /home/user/...)
    if (file_path.startsWith("/") && !file_path.startsWith("/uploads/")) {
      // Extract just the filename from the absolute path
      const parts = file_path.split("/");
      const filename = parts[parts.length - 1];
      // Use the uploads endpoint without /api prefix
      return `${BASE_URL}/uploads/${filename}`;
    }
    
    // If it's a relative path starting with /uploads/, use it as is
    if (file_path.startsWith("/uploads/")) {
      return `${BASE_URL}${file_path}`;
    }
    
    // Avoid duplicate slashes for other relative paths
    return `${BASE_URL}${file_path.startsWith("/") ? file_path : "/" + file_path}`;
  };

  const getEmbedType = (url) => {
    if (!url) return { embedUrl: "", isEmbed: false, isS3: false, isLocal: false };
    
    try {
      // Check if it's a YouTube URL
      if (url.includes("youtube.com/watch")) {
        const videoId = url.split("v=")[1]?.split("&")[0];
        return { 
          embedUrl: `https://www.youtube.com/embed/${videoId}`, 
          isEmbed: true, 
          isS3: false, 
          isLocal: false 
        };
      } else if (url.includes("youtu.be/")) {
        const videoId = url.split("youtu.be/")[1]?.split("?")[0];
        return { 
          embedUrl: `https://www.youtube.com/embed/${videoId}`, 
          isEmbed: true, 
          isS3: false, 
          isLocal: false 
        };
      } 
      // Check if it's a Vimeo URL
      else if (url.includes("vimeo.com/")) {
        const videoId = url.split("vimeo.com/")[1]?.split("?")[0];
        return { 
          embedUrl: `https://player.vimeo.com/video/${videoId}`, 
          isEmbed: true, 
          isS3: false, 
          isLocal: false 
        };
      }
      // Check if it's an S3 URL
      else if (url.includes("amazonaws.com") || url.includes("s3.")) {
        return { 
          embedUrl: url, 
          isEmbed: false, 
          isS3: true, 
          isLocal: false 
        };
      }
      // Check if it's a local URL
      else if (url.startsWith("/") || url.startsWith(BASE_URL) || 
               url.startsWith("http://localhost") || url.startsWith("blob:")) {
        return { 
          embedUrl: url, 
          isEmbed: false, 
          isS3: false, 
          isLocal: true 
        };
      }
      // Default case - treat as direct video URL
      else {
        return { 
          embedUrl: url, 
          isEmbed: false, 
          isS3: false, 
          isLocal: false 
        };
      }
    } catch (e) {
      return { 
        embedUrl: url, 
        isEmbed: false, 
        isS3: false, 
        isLocal: false 
      };
    }
  };

  // robust downloader: tries fetch->blob (works when CORS/same-origin allows), otherwise fallback to window.open
  const downloadFile = async (url, suggestedName = "download") => {
    if (!url) return;
    try {
      // Try to fetch file as blob (this will fail for cross-origin without CORS)
      const resp = await fetch(url, { method: "GET" });
      if (!resp.ok) throw new Error("Network response not ok");
      const blob = await resp.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = suggestedName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (e) {
      // Fallback: open in new tab (user can manually save)
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const fetchEnrolledCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Please login to view your courses.");
        setLoading(false);
        return;
      }
      const response = await fetch(`${BASE_URL}/api/content/user/courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.msg || "Failed to fetch courses");
      }
      const data = await response.json();
      setEnrolledCourses(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load courses.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEnrolledCourses();
  }, [fetchEnrolledCourses]);

  useEffect(() => {
    if (!selectedCourse) {
      setSemesters([]);
      setExpandedSubjects({});
      setPreviewContent(null);
      return;
    }
    
    const fetchCourseContent = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Authentication required.");
        
        let response = await fetch(
          `${BASE_URL}/api/content/user/courses/${selectedCourse.course_id}/content`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        if (!response.ok) {
          response = await fetch(
            `${BASE_URL}/api/content/user/courses/byname/${encodeURIComponent(selectedCourse.degree_courses)}/content`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
        }
        
        if (!response.ok) {
          const err = await response.json().catch(() => ({}));
          throw new Error(err.msg || "Failed to fetch course content");
        }
        
        const contentData = await response.json();
        processContentData(contentData);
      } catch (err) {
        setError(err.message || "Failed to load course content");
      }
    };
    
    const processContentData = (contentData) => {
      const content = contentData?.content ?? contentData ?? {};
      
      const semestersArray = Object.keys(content).map((semesterName) => {
        const sem = content[semesterName];
        if (!sem) return null;
        
        const videos = (sem.videos || []).map((v) => ({
          id: `video-${v.id || v._id || Math.random()}`,
          title: v.title || v.name || "Untitled Video",
          duration: v.duration || v.length || "Video",
          type: "video",
          url: v.url || v.video_url || v.file_path || v.link,
          raw: v,
        }));
        
        const documents = (sem.documents || []).map((d) => ({
          id: `doc-${d.id || d._id || Math.random()}`,
          title: d.title || d.name || "Document",
          duration: d.file_size || d.size || "Document",
          type: "document",
          file_path: d.file_path || d.url || d.fileUrl || d.path || d.link,
          raw: d,
        }));
        
        const materials = (sem.materials || []).map((m) => ({
          id: `mat-${m.id || m._id || Math.random()}`,
          title: m.title || m.name || "Material",
          duration: m.file_size || m.size || "Material",
          type: "material",
          file_path: m.file_path || m.url || m.fileUrl || m.path || m.link,
          raw: m,
        }));
        
        const all = [...videos, ...documents, ...materials];
        return { name: semesterName, subjects: all };
      }).filter(Boolean);
      
      setSemesters(semestersArray);
      setActiveSemester(0);
      setExpandedSubjects({});
      setUnlockedSemesters([0]); // Reset to only first semester unlocked
      
      if (semestersArray.length && semestersArray[0].subjects.length > 0) {
        setPreviewContent(semestersArray[0].subjects[0]);
        setExpandedSubjects({ [`0-0`]: true });
      } else {
        setPreviewContent(null);
      }
    };
    
    fetchCourseContent();
  }, [selectedCourse]);

  const toggleSubject = (semesterIndex, subjectIndex, subject) => {
    const key = `${semesterIndex}-${subjectIndex}`;
    setExpandedSubjects((prev) => ({ ...prev, [key]: !prev[key] }));
    setPreviewContent(subject);
  };

  const openVideoModal = (url) => {
    const { embedUrl, isEmbed, isS3, isLocal } = getEmbedType(url);
    setVideoModal({ open: true, url: embedUrl, isEmbed, isS3, isLocal });
  };

  const openDocumentModal = (subject) => {
    setDocumentModal({ open: true, content: subject });
    setPreviewContent(subject);
  };

  const handleSemesterChange = (index) => {
    // Only allow changing to unlocked semesters
    if (unlockedSemesters.includes(index)) {
      setActiveSemester(index);
      // Set preview to first subject of the selected semester
      if (semesters[index]?.subjects?.length > 0) {
        setPreviewContent(semesters[index].subjects[0]);
        setExpandedSubjects({ [`${index}-0`]: true });
      } else {
        setPreviewContent(null);
      }
    }
  };

  const renderPreview = (content) => {
    if (!content) {
      return (
        <div className="preview-empty">
          <MdBook size={48} />
          <p>Select a lesson to preview here</p>
        </div>
      );
    }
    
    if (content.type === "video") {
      const rawUrl = content.url || content.raw?.url || content.raw?.video_url || content.file_path;
      const { embedUrl, isEmbed, isS3, isLocal } = getEmbedType(rawUrl);
      
      return (
        <div className="preview-video">
          {isEmbed ? (
            <iframe 
              src={embedUrl} 
              title={content.title} 
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen 
            />
          ) : (
            <video 
              src={embedUrl} 
              controls 
              onError={(e) => {
                // Fallback for S3 videos that might have CORS issues
                if (isS3) {
                  window.open(embedUrl, "_blank");
                }
              }}
            />
          )}
          <div className="preview-actions">
            <button className="btn btn-outline" onClick={() => openVideoModal(rawUrl)}>
              <MdOpenInFull /> Open Fullscreen
            </button>
            {isS3 && (
              <button 
                className="btn btn-outline" 
                onClick={() => window.open(embedUrl, "_blank")}
              >
                <MdDownload /> Download Video
              </button>
            )}
          </div>
        </div>
      );
    }
    
    const fp = content.file_path || content.raw?.file_path || content.raw?.url || content.raw;
    const url = buildFileUrl(fp);
    
    if (!url) return <p>No preview available for this item.</p>;
    
    const isPdf = url.toLowerCase().endsWith(".pdf");
    const isImage = /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(url);
    
    return (
      <div className="preview-doc">
        {isPdf ? (
          <div className="pdf-viewer">
            <iframe 
              src={url} 
              title={content.title} 
              frameBorder="0"
              onError={(e) => {
                // Fallback if iframe fails to load
                e.target.style.display = "none";
                document.getElementById(`pdf-fallback-${content.id}`).style.display = "block";
              }}
            />
            <div id={`pdf-fallback-${content.id}`} className="pdf-fallback" style={{display: "none"}}>
              <p>Unable to display PDF in browser. Please download to view.</p>
              <button 
                className="btn" 
                onClick={() => downloadFile(url, (content.title || "file").replace(/\s+/g, "_"))}
              >
                <MdDownload /> Download PDF
              </button>
            </div>
          </div>
        ) : isImage ? (
          <img 
            src={url} 
            alt={content.title} 
            onError={(e) => {
              e.target.src = "/images/placeholder-document.png"; // Fallback image
            }}
          />
        ) : (
          <div className="document-preview">
            <div className="document-icon">
              <MdDescription size={48} />
            </div>
            <p>{content.title}</p>
            <p className="document-type">Document</p>
          </div>
        )}
        
        <div className="preview-actions">
          <button
            className="btn"
            onClick={() => downloadFile(url, (content.title || "file").replace(/\s+/g, "_"))}
          >
            <MdDownload /> Download
          </button>
          <a 
            className="btn btn-outline" 
            href={url} 
            target="_blank" 
            rel="noopener noreferrer"
          >
            Open in new tab
          </a>
        </div>
      </div>
    );
  };

  // Filter subjects based on active content type
  const filteredSubjects = semesters[activeSemester]?.subjects?.filter(subject => {
    if (activeContentType === 'all') return true;
    return subject.type === activeContentType;
  }) || [];

  if (loading) {
    return <div className="loading-container"><div className="spinner" /><p>Loading your courses…</p></div>;
  }
  
  if (error) {
    return <div className="error-container"><MdErrorOutline size={36} /><h3>Unable to load courses</h3><p>{error}</p><button className="btn" onClick={fetchEnrolledCourses}><MdRefresh /> Try again</button></div>;
  }

  return (
    <div className="courses-page-root">
      <header className="hero">
        <div className="hero-inner">
          <h1>My Learning Dashboard</h1>
          <p className="hero-sub">Access your enrolled courses and learning materials</p>
        </div>
      </header>
      
      <section className="courses-section">
        <div className="section-inner">
          <h2 className="section-title">Your Courses</h2>
          <p className="section-sub">Tap a course card to view its lessons, videos and materials.</p>
          
          {enrolledCourses.length === 0 ? (
            <div className="no-courses-cta">
              <MdBook size={48} />
              <h3>No enrolled courses</h3>
              <p>Browse the catalog to enroll.</p>
              <button className="btn">Browse Courses</button>
            </div>
          ) : (
            <div className="course-row">
              {enrolledCourses.map((course, idx) => (
                <div
                  key={course.id || course.course_id || `${course.degree_courses || "course"}-${idx}`}
                  className="course-card"
                  onClick={() => setSelectedCourse(course)}
                >
                  <div className="card-top">
                    <div className="course-icon"><MdSchool /></div>
                    <div className="course-meta">
                      <h3 className="course-title">{course.degree_courses}</h3>
                      <div className="course-info">
                        <span><MdPerson /> {course.university_name || course.colg_id || "—"}</span>
                        <span><MdTimer /> {course.duration_value || 2} {course.duration_unit || "Years"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="card-bottom">
                    <div className="rating">{[...Array(5)].map((_, i) => <MdStar key={i} className={i < 4 ? "filled" : ""} />)}</div>
                    <div className="cta">View course</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      
      {selectedCourse && (
        <div className="modal-overlay">
          <div className="modal-content course-modal">
            <button className="close-btn" onClick={() => setSelectedCourse(null)}><MdClose /></button>
            
            <div className="modal-top">
              <div>
                <h3 className="modal-title">{selectedCourse.degree_courses}</h3>
                <p className="modal-sub">
                  <MdPerson /> {selectedCourse.university_name || selectedCourse.colg_id} &nbsp; | &nbsp;
                  <MdCalendarToday /> Enrolled: {new Date().toLocaleDateString()}
                </p>
              </div>
            </div>
            
            <div className="course-modal-body">
              <div className="left-col">
                <div className="semester-tabs">
                  {semesters.map((s, idx) => {
                    const isUnlocked = unlockedSemesters.includes(idx);
                    return (
                      <button
                        key={s.name}
                        className={`semester-tab ${activeSemester === idx ? "active" : ""} ${!isUnlocked ? "disabled" : ""}`}
                        onClick={() => handleSemesterChange(idx)}
                        disabled={!isUnlocked}
                      >
                        <span>{s.name}</span>
                        {!isUnlocked && <MdLock className="lock-icon" />}
                      </button>
                    );
                  })}
                </div>
                
                {/* Content Type Filter */}
                <div className="content-filter">
                  <div className="filter-header">
                    <MdFilterList className="filter-icon" />
                    <span>Filter by content type:</span>
                  </div>
                  <div className="filter-options">
                    <button 
                      className={`filter-btn ${activeContentType === 'all' ? 'active' : ''}`}
                      onClick={() => setActiveContentType('all')}
                    >
                      <MdLibraryBooks /> All Content
                    </button>
                    <button 
                      className={`filter-btn ${activeContentType === 'video' ? 'active' : ''}`}
                      onClick={() => setActiveContentType('video')}
                    >
                      <MdVideoCameraFront /> Videos
                    </button>
                    <button 
                      className={`filter-btn ${activeContentType === 'document' ? 'active' : ''}`}
                      onClick={() => setActiveContentType('document')}
                    >
                      <MdPictureAsPdf /> Documents
                    </button>
                    <button 
                      className={`filter-btn ${activeContentType === 'material' ? 'active' : ''}`}
                      onClick={() => setActiveContentType('material')}
                    >
                      <MdMenuBook /> Study Materials
                    </button>
                  </div>
                </div>
                
                <div className="subjects-list">
                  {filteredSubjects.length > 0 ? (
                    filteredSubjects.map((subject, index) => {
                      // Find the original index in the unfiltered list
                      const originalIndex = semesters[activeSemester].subjects.findIndex(s => s.id === subject.id);
                      const key = `${activeSemester}-${originalIndex}`;
                      const isExpanded = !!expandedSubjects[key];
                      
                      return (
                        <div className="subject-item" key={subject.id || `${subject.title}-${index}`}>
                          <div className="subject-row" onClick={() => toggleSubject(activeSemester, originalIndex, subject)}>
                            <div className="subject-left">
                              <div className="sub-icon">
                                {subject.type === "video" ? <MdVideoLibrary /> : 
                                 subject.type === "document" ? <MdDescription /> : <MdFolder />}
                              </div>
                              <div className="sub-info">
                                <div className="sub-title">{subject.title}</div>
                                <div className="sub-meta">{subject.duration}</div>
                              </div>
                            </div>
                            <div className={`chev ${isExpanded ? "open" : ""}`}><MdChevronRight /></div>
                          </div>
                          
                          {isExpanded && (
                            <div className="subject-actions">
                              {subject.type === "video" ? (
                                <>
                                  <button className="btn" onClick={() => setPreviewContent(subject)}>
                                    <MdPlayCircle /> Preview
                                  </button>
                                  <button className="btn btn-outline" onClick={() => openVideoModal(subject.url || subject.raw?.url || subject.file_path)}>
                                    <MdOpenInFull /> Fullscreen
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button className="btn" onClick={() => openDocumentModal(subject)}>
                                    <MdDescription /> Preview
                                  </button>
                                  <button
                                    className="btn btn-outline"
                                    onClick={() => {
                                      const url = buildFileUrl(subject.file_path || subject.raw?.file_path || subject.raw?.url || subject.raw);
                                      downloadFile(url, (subject.title || "file").replace(/\s+/g, "_"));
                                    }}
                                  >
                                    Download
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="no-content-message">
                      <MdLibraryBooks size={36} />
                      <p>No {activeContentType !== 'all' ? activeContentType : ''} content available in this semester</p>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="right-col">
                <div className="preview-card">
                  <h4 className="preview-title">{previewContent?.title ?? "Lesson preview"}</h4>
                  <div className="preview-body">{renderPreview(previewContent)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {videoModal.open && (
        <div className="modal-overlay">
          <div className="modal-content video-modal">
            <button className="close-btn" onClick={() => setVideoModal({ open: false, url: "", isEmbed: false, isS3: false, isLocal: false })}>
              <MdClose />
            </button>
            {videoModal.isEmbed ? (
              <iframe 
                src={videoModal.url} 
                title="Course Video" 
                frameBorder="0" 
                allowFullScreen 
              />
            ) : (
              <video 
                src={videoModal.url} 
                controls 
                autoPlay 
                onError={(e) => {
                  // Fallback for S3 videos that might have CORS issues
                  if (videoModal.isS3) {
                    window.open(videoModal.url, "_blank");
                  }
                }}
              />
            )}
            {videoModal.isS3 && (
              <div className="s3-fallback-notice">
                <p>If the video doesn't play, try downloading it:</p>
                <button 
                  className="btn" 
                  onClick={() => window.open(videoModal.url, "_blank")}
                >
                  <MdDownload /> Download Video
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      
      {documentModal.open && documentModal.content && (
        <div className="modal-overlay">
          <div className="modal-content document-modal">
            <button className="close-btn" onClick={() => setDocumentModal({ open: false, content: null })}>
              <MdClose />
            </button>
            
            <h3 className="modal-title">{documentModal.content.title}</h3>
            
            <div className="doc-preview">
              {(() => {
                const fp = documentModal.content.file_path || 
                          documentModal.content.raw?.file_path || 
                          documentModal.content.raw?.url || 
                          documentModal.content.raw;
                          
                const url = buildFileUrl(fp);
                
                if (!url) return <p>No preview available</p>;
                
                const isPdf = url.toLowerCase().endsWith(".pdf");
                const isImage = /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(url);
                
                if (isPdf) {
                  return (
                    <div className="pdf-viewer">
                      <iframe 
                        src={url} 
                        title={documentModal.content.title} 
                        frameBorder="0"
                        onError={(e) => {
                          // Fallback if iframe fails to load
                          e.target.style.display = "none";
                          document.getElementById("pdf-modal-fallback").style.display = "block";
                        }}
                      />
                      <div id="pdf-modal-fallback" className="pdf-fallback" style={{display: "none"}}>
                        <p>Unable to display PDF in browser. Please download to view.</p>
                        <button 
                          className="btn" 
                          onClick={() => downloadFile(url, (documentModal.content.title || "file").replace(/\s+/g, "_"))}
                        >
                          <MdDownload /> Download PDF
                        </button>
                      </div>
                    </div>
                  );
                } else if (isImage) {
                  return (
                    <img 
                      src={url} 
                      alt={documentModal.content.title} 
                      onError={(e) => {
                        e.target.src = "/images/placeholder-document.png"; // Fallback image
                      }}
                    />
                  );
                } else {
                  return (
                    <div className="document-preview">
                      <div className="document-icon">
                        <MdDescription size={64} />
                      </div>
                      <h4>{documentModal.content.title}</h4>
                      <p>Document preview not available</p>
                    </div>
                  );
                }
              })()}
            </div>
            
            <div className="document-actions">
              <button
                className="btn"
                onClick={() => {
                  const fp = documentModal.content.file_path || 
                            documentModal.content.raw?.file_path || 
                            documentModal.content.raw?.url || 
                            documentModal.content.raw;
                  const url = buildFileUrl(fp);
                  downloadFile(url, (documentModal.content.title || "file").replace(/\s+/g, "_"));
                }}
              >
                <MdDownload /> Download
              </button>
              
              <a
                className="btn btn-outline"
                href={buildFileUrl(
                  documentModal.content.file_path || 
                  documentModal.content.raw?.file_path || 
                  documentModal.content.raw?.url || 
                  documentModal.content.raw
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in new tab
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;