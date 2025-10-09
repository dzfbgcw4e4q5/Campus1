import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  MdSchool, MdPlayCircle, MdDescription, MdLibraryBooks,
  MdTimer, MdStar, MdLock, MdClose, MdDownload,
  MdVideoLibrary, MdFolder, MdPerson, MdCalendarToday,
  MdRefresh, MdErrorOutline, MdBook, MdChevronRight,
  MdOpenInFull, MdFilterList, MdVideoCameraFront, MdPictureAsPdf, MdMenuBook
} from "react-icons/md";
import { BASE_URL } from "../../config";
import "./Courses.css";

// Custom Hook for YouTube player setup
const useYouTubePlayer = (subject, iframeRef, courseId, semester, handleVideoComplete) => {
  useEffect(() => {
    if (!subject || subject.is_completed || !window.YT || !iframeRef.current) return;

    try {
      const player = new window.YT.Player(iframeRef.current, {
        events: {
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.ENDED) {
              console.log('YouTube video ended:', subject.id);
              handleVideoComplete(subject.id, courseId, semester, true);
            }
          },
          onError: (error) => {
            console.error('YouTube player error:', error);
          }
        }
      });

      return () => {
        player.destroy();
      };
    } catch (err) {
      console.error('Error setting up YouTube player:', err);
    }
  }, [subject, iframeRef, courseId, semester, handleVideoComplete]);
};

const Courses = () => {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [semesters, setSemesters] = useState([]);
  const [activeSemester, setActiveSemester] = useState(0);
  const [currentSemesterName, setCurrentSemesterName] = useState(''); // Track current semester name
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [videoModal, setVideoModal] = useState({ 
    open: false, 
    url: "", 
    isEmbed: false, 
    isS3: false, 
    isLocal: false,
    subject: null,
    hasEnded: false
  });
  const [documentModal, setDocumentModal] = useState({ open: false, content: null });
  const [expandedSubjects, setExpandedSubjects] = useState({});
  const [previewContent, setPreviewContent] = useState(null);
  const [activeContentType, setActiveContentType] = useState('all');
  const [unlockedSemesters, setUnlockedSemesters] = useState(['Semester 1']);
  const [courseVideoStats, setCourseVideoStats] = useState({ totalVideos: 0, completedVideos: 0 });
  const [courseCompleted, setCourseCompleted] = useState(false);
  const previewIframeRef = useRef(null);
  const modalIframeRef = useRef(null);

  const buildFileUrl = (file_path_or_obj) => {
    if (!file_path_or_obj) return null;
    
    if (typeof file_path_or_obj === "object") {
      const obj = file_path_or_obj;
      const candidates = [obj.file_path, obj.fileUrl, obj.url, obj.path, obj.link];
      const found = candidates.find((c) => !!c);
      file_path_or_obj = found || null;
    }
    
    const file_path = String(file_path_or_obj);
    if (!file_path) return null;
    
    // If it's already a full URL, return as is
    if (file_path.startsWith("http://") || file_path.startsWith("https://")) return file_path;
    
    // Extract filename from path
    let filename = file_path;
    if (file_path.includes(":\\") || (file_path.includes("/") && file_path.charAt(1) === ":")) {
      const parts = file_path.split("\\");
      filename = parts[parts.length - 1];
    } else if (file_path.includes("/")) {
      const parts = file_path.split("/");
      filename = parts[parts.length - 1];
    }
    
    // Try different possible paths for the file
    const possiblePaths = [
      `${BASE_URL}/Uploads/${filename}`,
      `${BASE_URL}/uploads/${filename}`,
      `${BASE_URL}/files/${filename}`,
      `${BASE_URL}/public/${filename}`,
      `${BASE_URL}/${filename}`
    ];
    
    // Return the first possible path
    return possiblePaths[0];
  };

  const getEmbedType = (url) => {
    if (!url) return { embedUrl: "", isEmbed: false, isS3: false, isLocal: false };
    
    try {
      if (url.includes("youtube.com/watch")) {
        const videoId = url.split("v=")[1]?.split("&")[0];
        return { 
          embedUrl: `https://www.youtube.com/embed/${videoId}?enablejsapi=1`, 
          isEmbed: true, 
          isS3: false, 
          isLocal: false 
        };
      } else if (url.includes("youtu.be/")) {
        const videoId = url.split("youtu.be/")[1]?.split("?")[0];
        return { 
          embedUrl: `https://www.youtube.com/embed/${videoId}?enablejsapi=1`, 
          isEmbed: true, 
          isS3: false, 
          isLocal: false 
        };
      } else if (url.includes("vimeo.com/")) {
        const videoId = url.split("vimeo.com/")[1]?.split("?")[0];
        return { 
          embedUrl: `https://player.vimeo.com/video/${videoId}`, 
          isEmbed: true, 
          isS3: false, 
          isLocal: false 
        };
      } else if (url.includes("amazonaws.com") || url.includes("s3.") || url.includes("commondatastorage.googleapis.com")) {
        return { 
          embedUrl: url, 
          isEmbed: false, 
          isS3: true, 
          isLocal: false 
        };
      } else if (url.startsWith("/") || url.startsWith(BASE_URL) || 
               url.startsWith("http://localhost") || url.startsWith("blob:")) {
        return { 
          embedUrl: url, 
          isEmbed: false, 
          isS3: false, 
          isLocal: true 
        };
      } else {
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

  const downloadFile = async (url, suggestedName = "download") => {
    if (!url) return;
    try {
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

  const fetchCourseContent = useCallback(async () => {
    if (!selectedCourse) {
      setSemesters([]);
      setExpandedSubjects({});
      setPreviewContent(null);
      setUnlockedSemesters(['Semester 1']);
      setCourseVideoStats({ totalVideos: 0, completedVideos: 0 });
      setCourseCompleted(false);
      setCurrentSemesterName('');
      return;
    }
    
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
      console.log('Fetched course content:', contentData);
      processContentData(contentData);
      setCourseCompleted(contentData.course_completed === 1);
    } catch (err) {
      console.error('Error fetching course content:', err);
      setError(err.message || "Failed to load course content");
    }
  }, [selectedCourse]);

  useEffect(() => {
    fetchCourseContent();
  }, [selectedCourse, fetchCourseContent]);

  // Periodic polling to refresh course content
  // useEffect(() => {
  //   if (!selectedCourse) return;

  //   const intervalId = setInterval(() => {
  //     fetchCourseContent();
  //   }, 60000); // Refresh every 60 seconds

  //   return () => clearInterval(intervalId);
  // }, [selectedCourse, fetchCourseContent]);

  const processContentData = (contentData) => {
    const content = contentData?.content ?? contentData ?? {};
    const unlockedSemesters = contentData.unlockedSemesters ?? ['Semester 1'];
    const courseVideoStats = contentData.courseVideoStats ?? { totalVideos: 0, completedVideos: 0 };
    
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
        is_completed: v.is_completed || false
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
    setUnlockedSemesters(unlockedSemesters);
    setCourseVideoStats(courseVideoStats);
    
    // Preserve the current semester if it exists and is unlocked
    let newActiveSemester = activeSemester;
    if (currentSemesterName && semestersArray.length > 0) {
      // Find the current semester by name (case-insensitive)
      const semesterIndex = semestersArray.findIndex(sem => 
        sem.name.toLowerCase() === currentSemesterName.toLowerCase()
      );
      
      if (semesterIndex !== -1 && unlockedSemesters.includes(semestersArray[semesterIndex].name)) {
        newActiveSemester = semesterIndex;
      } else {
        // If current semester is now locked, fall back to first unlocked
        newActiveSemester = semestersArray.findIndex(sem => unlockedSemesters.includes(sem.name));
        if (newActiveSemester === -1) newActiveSemester = 0;
      }
    } else if (semestersArray.length > 0) {
      // Default to first unlocked semester if no current semester is set
      newActiveSemester = semestersArray.findIndex(sem => unlockedSemesters.includes(sem.name));
      if (newActiveSemester === -1) newActiveSemester = 0;
    }
    
    setActiveSemester(newActiveSemester);
    
    if (semestersArray.length && semestersArray[newActiveSemester]?.subjects?.length > 0) {
      setPreviewContent(semestersArray[newActiveSemester].subjects[0]);
      setExpandedSubjects({ [`${newActiveSemester}-0`]: true });
    } else {
      setPreviewContent(null);
    }
    console.log('Processed semesters:', semestersArray);
    console.log('Course video stats:', courseVideoStats);
  };

  const toggleSubject = (semesterIndex, subjectIndex, subject) => {
    const key = `${semesterIndex}-${subjectIndex}`;
    setExpandedSubjects((prev) => ({ ...prev, [key]: !prev[key] }));
    setPreviewContent(subject);
  };

  const openVideoModal = (subject) => {
    const rawUrl = subject.url || subject.raw?.url || subject.raw?.video_url || subject.file_path;
    const { embedUrl, isEmbed, isS3, isLocal } = getEmbedType(rawUrl);
    setVideoModal({ open: true, url: embedUrl, isEmbed, isS3, isLocal, subject, hasEnded: false });
  };

  const openDocumentModal = (subject) => {
    setDocumentModal({ open: true, content: subject });
    setPreviewContent(subject);
  };

  const handleSemesterChange = (index) => {
    if (unlockedSemesters.includes(semesters[index].name)) {
      setActiveSemester(index);
      // Track the current semester name
      setCurrentSemesterName(semesters[index].name);
      
      if (semesters[index]?.subjects?.length > 0) {
        setPreviewContent(semesters[index].subjects[0]);
        setExpandedSubjects({ [`${index}-0`]: true });
      } else {
        setPreviewContent(null);
      }
    }
  };

  const handleVideoComplete = useCallback(async (videoId, courseId, semester, fromPlayer = false) => {
    if (!videoId || !courseId || !semester) {
      console.error('Missing parameters for handleVideoComplete:', { videoId, courseId, semester });
      return;
    }
    
    // Check if the video is already completed
    const video = semesters[activeSemester]?.subjects.find(s => s.id === videoId);
    if (video?.is_completed) {
      console.log('Video already completed:', videoId);
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication required.");

      const videoIdNum = videoId.replace('video-', '');
      const url = `${BASE_URL}/api/content/user/videos/${videoIdNum}/complete`;
      console.log('Marking video as completed:', { videoId: videoIdNum, courseId, semester, fromPlayer });
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ courseId, semester })
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.msg || "Failed to mark video as completed");
      }

      console.log('Video marked as completed successfully:', videoId);
      // Update local state to reflect completion immediately
      setSemesters(prev => {
        const newSemesters = [...prev];
        const semesterIdx = newSemesters.findIndex(s => s.name === semester);
        if (semesterIdx !== -1) {
          const subjectIdx = newSemesters[semesterIdx].subjects.findIndex(s => s.id === videoId);
          if (subjectIdx !== -1) {
            newSemesters[semesterIdx].subjects[subjectIdx] = {
              ...newSemesters[semesterIdx].subjects[subjectIdx],
              is_completed: true
            };
          }
        }
        console.log('Updated local semesters:', newSemesters);
        return newSemesters;
      });
      // Update course video stats immediately
      setCourseVideoStats(prev => {
        const newStats = {
          ...prev,
          completedVideos: prev.completedVideos + 1
        };
        console.log('Updated course video stats:', newStats);
        // Update course completion status
        setCourseCompleted(newStats.completedVideos >= newStats.totalVideos);
        return newStats;
      });
      // Do NOT refresh course content here to avoid semester switching
    } catch (err) {
      console.error('Error marking video as completed:', err);
      setError(err.message || "Failed to mark video as completed");
    }
  }, [semesters, activeSemester]);

  // Load YouTube IFrame API
  useEffect(() => {
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
  }, []);

  // Setup YouTube player for preview
  useYouTubePlayer(
    previewContent?.type === 'video' ? previewContent : null,
    previewIframeRef,
    selectedCourse?.course_id,
    semesters[activeSemester]?.name,
    handleVideoComplete
  );

  // Setup YouTube player for modal
  useYouTubePlayer(
    videoModal.subject,
    modalIframeRef,
    selectedCourse?.course_id,
    semesters[activeSemester]?.name,
    handleVideoComplete
  );

  const renderVideoProgressBar = () => {
    const videoSubjects = semesters[activeSemester]?.subjects?.filter(s => s.type === "video") || [];
    const semesterCompletedCount = videoSubjects.filter(v => v.is_completed).length;
    const semesterTotal = videoSubjects.length;
    const semesterPercent = semesterTotal > 0 ? Math.round((semesterCompletedCount / semesterTotal) * 100) : 0;
    
    const courseCompletedCount = courseVideoStats.completedVideos;
    const courseTotal = courseVideoStats.totalVideos;
    const coursePercent = courseTotal > 0 ? Math.round((courseCompletedCount / courseTotal) * 100) : 0;

    return (
      <div className="video-progress-container">
        <div className="video-progress-bar">
          <div className="progress-label">
            Semester Progress: {semesterCompletedCount} / {semesterTotal} ({semesterPercent}%)
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${semesterPercent}%` }} />
          </div>
        </div>
        <div className="video-progress-bar course-progress">
          <div className="progress-label">
            Course Progress: {courseCompletedCount} / {courseTotal} ({coursePercent}%)
            {courseCompleted && <span className="completed-label"> - Course Completed</span>}
            {!courseCompleted && courseTotal > courseCompletedCount && (
              <span className="incomplete-label"> - {courseTotal - courseCompletedCount} videos remaining</span>
            )}
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${coursePercent}%` }} />
          </div>
        </div>
      </div>
    );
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
              ref={previewIframeRef}
              id={`preview-youtube-${content.id}`}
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
              autoPlay={false}
              onEnded={() => {
                if (!content.is_completed) {
                  console.log('HTML5 preview video ended:', content.id);
                  handleVideoComplete(content.id, selectedCourse.course_id, semesters[activeSemester].name, true);
                }
              }}
              onError={(e) => {
                console.error('Video playback error:', e);
                if (isS3) {
                  window.open(embedUrl, "_blank");
                }
              }}
            />
          )}
          <div className="preview-actions">
            <button className="btn btn-outline" onClick={() => openVideoModal(content)}>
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
            {content.is_completed && (
              <span className="completed-label">Completed</span>
            )}
          </div>
        </div>
      );
    }
    
    // Handle both documents and materials here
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
              e.target.src = "/images/placeholder-document.png";
            }}
          />
        ) : (
          <div className="document-preview">
            <div className="document-icon">
              <MdDescription size={48} />
            </div>
            <p>{content.title}</p>
            <p className="document-type">{content.type === "material" ? "Study Material" : "Document"}</p>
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

  const filteredSubjects = semesters[activeSemester]?.subjects?.filter(subject => {
    if (activeContentType === 'all') return true;
    return subject.type === activeContentType;
  }) || [];

  const videoSubjects = semesters[activeSemester]?.subjects?.filter(s => s.type === "video") || [];
  const firstUncompletedIdx = videoSubjects.findIndex(v => !v.is_completed);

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
                  <MdCalendarToday /> Enrolled: {new Date().toLocaleDateString()} &nbsp; | &nbsp;
                  {courseCompleted ? (
                    <span className="completed-label">Course Completed</span>
                  ) : (
                    <span className="incomplete-label">In Progress</span>
                  )}
                </p>
              </div>
            </div>
            
            <div className="course-modal-body">
              <div className="left-col">
                <div className="semester-tabs">
                  {semesters.map((s, idx) => {
                    const isUnlocked = unlockedSemesters.includes(s.name);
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
                
                {renderVideoProgressBar()}
                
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
                
                <div className="subjects-list scrollable-list">
                  {filteredSubjects.length > 0 ? (
                    filteredSubjects.map((subject, index) => {
                      const originalIndex = semesters[activeSemester].subjects.findIndex(s => s.id === subject.id);
                      const key = `${activeSemester}-${originalIndex}`;
                      const isExpanded = !!expandedSubjects[key];

                      let isLocked = false;
                      if (subject.type === "video") {
                        const videoIdx = videoSubjects.findIndex(v => v.id === subject.id);
                        if (videoIdx > 0 && !videoSubjects[videoIdx - 1].is_completed) {
                          isLocked = true;
                        }
                      }

                      return (
                        <div className={`subject-item${isLocked ? " locked" : ""}`} key={subject.id || `${subject.title}-${index}`}>
                          <div
                            className="subject-row"
                            onClick={() => !isLocked && toggleSubject(activeSemester, originalIndex, subject)}
                            style={isLocked ? { opacity: 0.5, pointerEvents: "none" } : {}}
                          >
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
                                  <button className="btn btn-outline" onClick={() => openVideoModal(subject)}>
                                    <MdOpenInFull /> Fullscreen
                                  </button>
                                  {subject.is_completed && (
                                    <span className="completed-label">Completed</span>
                                  )}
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
            <button 
              className="close-btn" 
              onClick={() => {
                console.log('Closing video modal:', { 
                  videoId: videoModal.subject?.id, 
                  hasEnded: videoModal.hasEnded, 
                  isCompleted: videoModal.subject?.is_completed,
                  isEmbed: videoModal.isEmbed
                });
                setVideoModal({ open: false, url: "", isEmbed: false, isS3: false, isLocal: false, subject: null, hasEnded: false });
              }}
            >
              <MdClose />
            </button>
            {videoModal.isEmbed ? (
              <iframe 
                ref={modalIframeRef}
                id="modal-youtube-player"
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
                onEnded={() => {
                  if (videoModal.subject && !videoModal.subject.is_completed) {
                    console.log('Modal HTML5 video ended:', videoModal.subject.id);
                    setVideoModal(prev => ({ ...prev, hasEnded: true }));
                    handleVideoComplete(
                      videoModal.subject.id,
                      selectedCourse.course_id,
                      semesters[activeSemester].name,
                      true
                    );
                  }
                }}
                onError={(e) => {
                  console.error('Modal video playback error:', e);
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
            {videoModal.subject?.is_completed && (
              <div className="s3-fallback-notice">
                <span className="completed-label">Completed</span>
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
                        e.target.src = "/images/placeholder-document.png";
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
                      <p>{documentModal.content.type === "material" ? "Study Material" : "Document"} preview not available</p>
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