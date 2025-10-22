import React, { useState, useEffect } from "react";
import { BASE_URL } from "../../config";
import { MdDownload, MdPlayArrow, MdCheckCircle } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import "./Exam.css";

function ExamPapersList() {
  const [examPapers, setExamPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userCourses, setUserCourses] = useState([]);
  const [collegeId, setCollegeId] = useState(null);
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
          
          // Get user ID for the API call
          const user = JSON.parse(localStorage.getItem('user') || '{}');
          const userId = user.id;
          
          // Fetch exam papers for user's college with user status
          const examResponse = await fetch(`${BASE_URL}/api/exam-papers/college/${userCollegeId}?user_id=${userId}`);
          if (!examResponse.ok) {
            const errorText = await examResponse.text();
            console.error("Exam papers response error:", errorText);
            throw new Error(`Failed to fetch exam papers: ${examResponse.status}`);
          }
          
          const examData = await examResponse.json();
          console.log("Exam papers data:", examData);
          setExamPapers(examData);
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
    console.log(`Checking if exam is taken for exam ID: ${examId}`);
    
    // Find the exam in the examPapers array to get its status
    const exam = examPapers.find(paper => paper.id === examId);
    if (exam) {
      const isTaken = exam.is_taken;
      console.log(`Exam ${examId} is taken: ${isTaken}`);
      
      if (isTaken) {
        alert('You have already taken this exam. You cannot retake it.');
        return;
      }
      
      console.log(`Exam ${examId} is not taken, allowing take`);
    } else {
      console.log(`Exam ${examId} not found in exam papers, allowing take`);
    }
    
    // Navigate to take exam
    console.log(`Navigating to take exam ${examId}`);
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
          
          // Check if exam is taken from the paper object (now included in the response)
          const examTaken = paper.is_taken;
          
          console.log(`Paper ${paper.id} is taken: ${examTaken}`);
          
          return (
            <div key={paper.id} className={`exam-paper-item ${examTaken ? 'completed' : ''}`}>
              <div className="exam-paper-info">
                {/* Display subject name instead of title */}
                <h4>{paper.subject || paper.title}</h4>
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
              
              {examTaken ? (
                <div className="exam-completed-container">
                  <div className="exam-completed-message">
                    <MdCheckCircle className="completed-icon" />
                    <div className="completed-text">
                      <span className="completed-title">Exam Successfully Completed</span>
                      <span className="completed-subtitle">Your results have been saved</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="exam-paper-actions">
                  {paper.content_type === 'json' && (
                    <button 
                      className="take-exam-btn"
                      onClick={() => handleTakeExam(paper.id)}
                    >
                      <MdPlayArrow /> Take Exam
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ExamPapersList;