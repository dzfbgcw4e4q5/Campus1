// src/user/pages/ExamPapersList.js
import React, { useState, useEffect } from "react";
import { BASE_URL } from "../../config";
import { MdDownload, MdPlayArrow } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import "./Exam.css";

function ExamPapersList() {
  const [examPapers, setExamPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userCourses, setUserCourses] = useState([]);
  const [collegeId, setCollegeId] = useState(null);
  const [examStatus, setExamStatus] = useState({}); // Track exam status
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Get user's courses from API
        const token = localStorage.getItem('token');
        if (!token) {
          setError("Authentication token not found");
          setLoading(false);
          return;
        }

        console.log("Fetching user courses...");
        const coursesResponse = await fetch(`${BASE_URL}/api/content/user/courses`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        if (!coursesResponse.ok) {
          const errorText = await coursesResponse.text();
          console.error("Courses response error:", errorText);
          throw new Error(`Failed to fetch user courses: ${coursesResponse.status}`);
        }
        
        const coursesData = await coursesResponse.json();
        console.log("User courses data:", coursesData);
        setUserCourses(coursesData);
        
        // Get college ID from the first course
        if (coursesData.length > 0) {
          const firstCourse = coursesData[0];
          const userCollegeId = firstCourse.colg_id;
          setCollegeId(userCollegeId);
          
          console.log("College ID:", userCollegeId);
          
          // Fetch exam papers for user's college
          const examResponse = await fetch(`${BASE_URL}/api/exam-papers/college/${userCollegeId}`);
          if (!examResponse.ok) {
            const errorText = await examResponse.text();
            console.error("Exam papers response error:", errorText);
            throw new Error(`Failed to fetch exam papers: ${examResponse.status}`);
          }
          
          const examData = await examResponse.json();
          console.log("Exam papers data:", examData);
          setExamPapers(examData);
          
          // Check exam status for each exam
          const user = JSON.parse(localStorage.getItem('user') || '{}');
          if (user.id) {
            const statusPromises = examData.map(async (exam) => {
              const statusResponse = await fetch(`${BASE_URL}/api/exam-papers/check-exam-status?exam_id=${exam.id}&user_id=${user.id}`);
              if (statusResponse.ok) {
                const statusData = await statusResponse.json();
                return { examId: exam.id, alreadyTaken: statusData.alreadyTaken };
              }
              return { examId: exam.id, alreadyTaken: false };
            });
            
            const statusResults = await Promise.all(statusPromises);
            const statusMap = {};
            statusResults.forEach(result => {
              statusMap[result.examId] = result.alreadyTaken;
            });
            setExamStatus(statusMap);
          }
        } else {
          console.log("No courses found for the user");
          setError("No courses found for the user");
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(`Failed to load data: ${err.message}`);
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleDownload = async (id, fileName) => {
    try {
      const response = await fetch(`${BASE_URL}/api/exam-papers/download/${id}`);
      if (!response.ok) {
        throw new Error('Failed to download exam paper');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Error downloading exam paper:', err);
      alert('Failed to download exam paper');
    }
  };

  const handleTakeExam = (examId) => {
    navigate(`/exam/take/${examId}`);
  };

  // Filter exam papers based on user's courses and completion status
  const filteredExamPapers = examPapers.filter(paper => {
    // Check if the course is completed
    const userCourse = userCourses.find(course => course.course_id === paper.course_id);
    const courseCompleted = userCourse && userCourse.course_completed === 1;
    
    // Only show exams for completed courses
    if (!courseCompleted) {
      return false;
    }
    
    // Check if the course_id matches
    return userCourses.some(course => course.course_id === paper.course_id);
  });

  // Debug logging
  console.log("User courses:", userCourses);
  console.log("Exam papers:", examPapers);
  console.log("Filtered exam papers:", filteredExamPapers);
  console.log("Exam status:", examStatus);

  if (loading) {
    return <div className="loading">Loading exam papers...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  if (filteredExamPapers.length === 0) {
    return <div className="no-exams">No exam papers available for your completed courses.</div>;
  }

  return (
    <div className="exam-papers-container">
      <h3>Available Exam Papers</h3>
      <div className="exam-papers-list">
        {filteredExamPapers.map((paper) => {
          // Check if user has completed this course
          const userCourse = userCourses.find(course => course.course_id === paper.course_id);
          const courseCompleted = userCourse && userCourse.course_completed === 1;
          
          return (
            <div key={paper.id} className="exam-paper-item">
              <div className="exam-paper-info">
                <h4>{paper.title}</h4>
                <p>{paper.description || 'No description available'}</p>
                <div className="exam-meta">
                  <span className="exam-type">{paper.content_type === 'json' ? 'MCQ Exam' : 'Document'}</span>
                  <span className="exam-date">
                    Uploaded: {new Date(paper.created_at).toLocaleDateString()}
                  </span>
                  {courseCompleted && (
                    <span className="course-completed">Course Completed</span>
                  )}
                </div>
              </div>
              <div className="exam-paper-actions">
                {paper.content_type === 'json' && !examStatus[paper.id] && (
                  <button 
                    className="take-exam-btn"
                    onClick={() => handleTakeExam(paper.id)}
                  >
                    <MdPlayArrow /> Take Exam
                  </button>
                )}
                {examStatus[paper.id] && (
                  <span className="exam-completed-badge">Exam Completed</span>
                )}
                <button 
                  className="download-btn"
                  onClick={() => handleDownload(paper.id, paper.file_name)}
                >
                  <MdDownload /> Download
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ExamPapersList;