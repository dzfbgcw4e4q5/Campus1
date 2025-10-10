
import React, { useState, useRef, useEffect } from "react";
import "./Certifications.css";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import {
  MdMenuBook,
  MdLayers,
  MdCode,
  MdEvent,
  MdEmojiEvents,
  MdCheckCircle,
  MdPercent,
  MdRemoveRedEye,
  MdDownload,
  MdArrowBack,
  MdSchool,
  MdCalendarToday,
  MdVerified,
} from "react-icons/md";
import { BASE_URL } from "../../config";

export default function Certification() {
  const [activeTab, setActiveTab] = useState("certifications");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const certificateRef = useRef();
  const [completedCourses, setCompletedCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [examResults, setExamResults] = useState([]);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [userProfile, setUserProfile] = useState({});
  const [profileLoading, setProfileLoading] = useState(true);
  
  // Fetch user profile data
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setProfileLoading(false);
          return;
        }

        const response = await fetch(`${BASE_URL}/api/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setUserProfile(data);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      } finally {
        setProfileLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  // Fetch completed courses for the logged-in user
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user?.email) {
      setLoading(false);
      return;
    }
    
    // Fetch completed courses from exam_results
    fetch(`${BASE_URL}/api/exam-papers/results?email=${encodeURIComponent(user.email)}`)
      .then(res => res.ok ? res.json() : { results: [] })
      .then(data => {
        // Process courses where at least one exam is completed
        const courses = [];
        if (data && data.results && Array.isArray(data.results)) {
          data.results.forEach(courseGroup => {
            // Check if any exam in this course is completed
            const hasCompletedExam = courseGroup.exams && 
              courseGroup.exams.some(exam => exam.status === 'completed');
            
            if (hasCompletedExam) {
              courses.push({
                course_id: courseGroup.course_id,
                course_name: courseGroup.course_name || "Unknown Course",
                completed_at: courseGroup.exams
                  .filter(exam => exam.status === 'completed')
                  .sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at))[0]?.completed_at
              });
            }
          });
        }
        
        setCompletedCourses(courses);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        setCompletedCourses([]);
      });
  }, []);

  // Existing exam results fetch logic remains unchanged
  useEffect(() => {
    if (activeTab === "result") {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const email = user.email;
      
      if (!email) {
        console.error("No email found in localStorage");
        setResultsLoading(false);
        return;
      }
      
      setResultsLoading(true);
      const url = `${BASE_URL}/api/exam-papers/results?email=${encodeURIComponent(email)}`;
      
      fetch(url)
        .then(async (res) => {
          if (!res.ok) {
            try {
              const errorData = await res.json();
              throw new Error(errorData.error || errorData.message || 'Unknown error');
            } catch (e) {
              throw new Error(`HTTP error! status: ${res.status}`);
            }
          }
          
          return res.json();
        })
        .then((data) => {
          let processedResults = [];
          
          if (data && data.results && Array.isArray(data.results)) {
            data.results.forEach(courseGroup => {
              if (courseGroup.exams && Array.isArray(courseGroup.exams)) {
                courseGroup.exams.forEach(exam => {
                  const percentage = exam.total_questions > 0 
                    ? Math.round((exam.correct_answers / exam.total_questions) * 100) 
                    : 0;
                  
                  processedResults.push({
                    ...exam,
                    course_id: courseGroup.course_id,
                    course_name: courseGroup.course_name || "Unknown Course",
                    percentage: percentage
                  });
                });
              }
            });
          }
          
          setExamResults(processedResults);
          setResultsLoading(false);
        })
        .catch((error) => {
          console.error("Error fetching exam results:", error);
          setExamResults([]);
          setResultsLoading(false);
        });
    }
  }, [activeTab]);

  // PDF Download function
  const downloadPDF = async () => {
    const input = certificateRef.current;
    const canvas = await html2canvas(input, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("landscape", "pt", "a4");
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, "PNG", 0, 40, pdfWidth, pdfHeight);
    pdf.save(`${selectedCourse.course_name.replace(/\s+/g, '_')}_Certificate.pdf`);
  };

  // Reset selected course when switching tabs
  useEffect(() => {
    if (activeTab !== "certifications") {
      setSelectedCourse(null);
    }
  }, [activeTab]);

  return (
    <div className="certification-page">
      <h1 className="page-title">Certifications</h1>
      <div className="tabs">
        <button
          type="button"
          className={`tab ${activeTab === "certifications" ? "active" : ""}`}
          onClick={() => setActiveTab("certifications")}
        >
          Certifications
        </button>
        <button
          type="button"
          className={`tab ${activeTab === "result" ? "active" : ""}`}
          onClick={() => setActiveTab("result")}
        >
          Result
        </button>
      </div>
      <div className="tab-content">
        {activeTab === "certifications" && (
          <div>
            {selectedCourse ? (
              <div className="certificate-view">
                <div className="certificate-header">
                  <button 
                    className="back-button"
                    onClick={() => setSelectedCourse(null)}
                  >
                    <MdArrowBack size={20} /> Back to Courses
                  </button>
                  <button className="download-button" onClick={downloadPDF}>
                    <MdDownload size={20} /> Download Certificate
                  </button>
                </div>
                
                <div className="certificate-container" ref={certificateRef}>
                  <div className="certificate-border">
                    <div className="certificate-content">
                      <div className="certificate-header-text">
                        <h1>Certificate of Completion</h1>
                        <div className="certificate-separator"></div>
                      </div>
                      
                      <div className="certificate-body">
                        <p className="certify-text">This is to certify that</p>
                        <h2 className="student-name">
                          {profileLoading
                            ? "Loading..."
                            : (userProfile.fname ||
                               JSON.parse(localStorage.getItem("user") || "{}").fname ||
                               "Student") + " " +
                              (userProfile.lname ||
                               JSON.parse(localStorage.getItem("user") || "{}").lname ||
                               "")}
                        </h2>
                        <p className="completion-text">has successfully completed the course</p>
                        <h3 className="course-title">{selectedCourse.course_name}</h3>
                        
                        <div className="certificate-details">
                          <div className="detail-item">
                            <MdCalendarToday className="detail-icon" />
                            <div>
                              <p className="detail-label">Completion Date</p>
                              <p className="detail-value">
                                {selectedCourse.completed_at
                                  ? new Date(selectedCourse.completed_at).toLocaleDateString('en-US', {
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric'
                                    })
                                  : ""}
                              </p>
                            </div>
                          </div>
                          
                          <div className="detail-item">
                            <MdVerified className="detail-icon" />
                            <div>
                              <p className="detail-label">Status</p>
                              <p className="detail-value">Completed</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="certificate-footer">
                        <div className="issuer-info">
                          <p>Issued by</p>
                          <p className="issuer-name">EduPlatform Academy</p>
                        </div>
                        
                        <div className="certificate-id">
                          <p>Certificate ID: {selectedCourse.course_id}-{Date.now().toString().slice(-6)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="completed-courses-container">
                <h2 className="section-title">Your Completed Courses</h2>
                
                {loading ? (
                  <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Loading your completed courses...</p>
                  </div>
                ) : completedCourses.length > 0 ? (
                  <div className="courses-grid">
                    {completedCourses.map((course) => (
                      <div 
                        key={course.course_id} 
                        className="course-card"
                        onClick={() => setSelectedCourse(course)}
                      >
                        <div className="course-icon">
                          <MdSchool size={32} />
                        </div>
                        <div className="course-info">
                          <h3 className="course-name">{course.course_name}</h3>
                          <p className="course-date">
                            Completed: {course.completed_at
                              ? new Date(course.completed_at).toLocaleDateString()
                              : ""}
                          </p>
                        </div>
                        <div className="course-action">
                          <button className="view-button">
                            View Certificate
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon">
                      <MdEmojiEvents size={64} />
                    </div>
                    <h3>No completed courses yet</h3>
                    <p>Complete your courses to earn certificates</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        
        {activeTab === "result" && (
          <div className="result-tab">
            {resultsLoading ? (
              <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading exam results...</p>
              </div>
            ) : examResults.length > 0 ? (
              <div className="results-container">
                <h2 className="section-title">Your Exam Results</h2>
                <div className="results-grid">
                  {examResults.map((result) => (
                    <ExamResultCard 
                      key={result.id} 
                      result={result} 
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">
                  <MdPercent size={64} />
                </div>
                <h3>No exam results available</h3>
                <p>Take exams to see your results here</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Exam Result Card Component
function ExamResultCard({ result }) {
  const getStatusStyle = (status) => {
    switch (status) {
      case "completed":
        return { color: "#28a745", background: "#d4edda" };
      case "failed":
        return { color: "#dc3545", background: "#f8d7da" };
      default:
        return { color: "#6c757d", background: "#e2e3e5" };
    }
  };

  return (
    <div className="exam-result-card">
      <div className="exam-result-header">
        <h3 className="exam-result-title">{result.title}</h3>
        <span className={`exam-result-status ${result.status}`}>
          {result.status}
        </span>
      </div>
      <div className="exam-result-details">
        <div className="exam-result-item">
          <span className="item-label">Course</span>
          <span className="item-value">{result.course_name || "N/A"}</span>
        </div>
        <div className="exam-result-item">
          <span className="item-label">Score</span>
          <span className="item-value">{result.correct_answers} / {result.total_questions}</span>
        </div>
        <div className="exam-result-item">
          <span className="item-label">Percentage</span>
          <span className="item-value">{result.percentage}%</span>
        </div>
        <div className="exam-result-item">
          <span className="item-label">Date</span>
          <span className="item-value">
            {result.completed_at
              ? new Date(result.completed_at).toLocaleDateString()
              : "N/A"}
          </span>
        </div>
      </div>
    </div>
  );
}
