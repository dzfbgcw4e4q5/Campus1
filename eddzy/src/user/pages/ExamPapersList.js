import React, { useState, useEffect } from "react";
import { BASE_URL } from "../../config";
import { MdDownload, MdPlayArrow, MdCheckCircle, MdLock } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import "./Exam.css";

function ExamPapersList() {
  const [examPapers, setExamPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userCourses, setUserCourses] = useState([]);
  const [collegeId, setCollegeId] = useState(null);
  const [coursesMap, setCoursesMap] = useState(new Map());
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [userSpecializations, setUserSpecializations] = useState(new Set());
  const navigate = useNavigate();

  // Fetch course details by ID
  const fetchCourseDetails = async (courseIds) => {
    if (!courseIds || courseIds.length === 0) return;
    
    setLoadingCourses(true);
    try {
      const response = await fetch(`${BASE_URL}/api/exam-papers/courses/batch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          courseIds: courseIds,
          colg_id: collegeId 
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch course details');
      }
      
      const coursesData = await response.json();
      console.log("Fetched course details:", coursesData);
      
      // Update the courses map
      const newCoursesMap = new Map(coursesMap);
      coursesData.forEach(course => {
        newCoursesMap.set(course.id, course);
      });
      setCoursesMap(newCoursesMap);
    } catch (err) {
      console.error('Error fetching course details:', err);
    } finally {
      setLoadingCourses(false);
    }
  };

  // Extract user's specializations from completed courses
  const extractUserSpecializations = (courses) => {
    const specializations = new Set();
    courses.forEach(course => {
      if (course.course_completed === 1 && course.specialization) {
        // Handle different formats of specialization data
        if (Array.isArray(course.specialization)) {
          course.specialization.forEach(spec => specializations.add(spec));
        } else if (typeof course.specialization === 'string') {
          try {
            const parsed = JSON.parse(course.specialization);
            if (Array.isArray(parsed)) {
              parsed.forEach(spec => specializations.add(spec));
            } else {
              specializations.add(course.specialization);
            }
          } catch {
            specializations.add(course.specialization);
          }
        } else {
          specializations.add(course.specialization);
        }
      }
    });
    return specializations;
  };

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
        
        // Extract user's specializations from completed courses
        const userSpecs = extractUserSpecializations(coursesData);
        console.log("User's specializations:", userSpecs);
        setUserSpecializations(userSpecs);
        
        // Create a map of course_id to course details for easy lookup
        const courseMap = new Map();
        coursesData.forEach(course => {
          courseMap.set(course.course_id, course);
        });
        setCoursesMap(courseMap);
        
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
          
          // Extract unique course IDs from exam papers
          const uniqueCourseIds = [...new Set(
            examData
              .filter(paper => paper.course_id)
              .map(paper => paper.course_id)
          )];
          
          // Fetch course details for these course IDs
          if (uniqueCourseIds.length > 0) {
            await fetchCourseDetails(uniqueCourseIds);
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

  // Get course name by ID with fallback
  const getCourseName = (courseId) => {
    // First try to get from coursesMap (fetched from backend)
    const course = coursesMap.get(courseId);
    if (course) {
      return course.name || 'Unknown Course';
    }
    
    // Fallback to userCourses
    const userCourse = userCourses.find(c => c.course_id === courseId);
    if (userCourse) {
      return userCourse.course_name || userCourse.name || 'Unknown Course';
    }
    
    return 'Unknown Course';
  };

  // Check if user has access to this specialization
  const hasSpecializationAccess = (specialization) => {
    if (!specialization) return true; // If no specialization, allow access
    return userSpecializations.has(specialization);
  };

  // Filter exam papers based on user's completed courses and specializations
  const filteredExamPapers = examPapers.filter(paper => {
    // Check if the course is completed
    const userCourse = userCourses.find(course => course.course_id === paper.course_id);
    const courseCompleted = userCourse && userCourse.course_completed === 1;
    
    // Only show exams for completed courses
    if (!courseCompleted) {
      return false;
    }
    
    // Check if user has access to this specialization
    if (!hasSpecializationAccess(paper.specialization)) {
      return false;
    }
    
    return true;
  });

  // Group exams by course for better organization
  const groupedExams = filteredExamPapers.reduce((groups, paper) => {
    const courseName = getCourseName(paper.course_id);
    if (!groups[courseName]) {
      groups[courseName] = [];
    }
    groups[courseName].push(paper);
    return groups;
  }, {});

  // Debug logging
  console.log("User courses:", userCourses);
  console.log("Exam papers:", examPapers);
  console.log("Courses map:", coursesMap);
  console.log("User specializations:", userSpecializations);
  console.log("Filtered exam papers:", filteredExamPapers);
  console.log("Grouped exams:", groupedExams);

  if (loading) {
    return <div className="loading">Loading exam papers...</div>;
  }
  if (error) {
    return <div className="error">{error}</div>;
  }
  if (filteredExamPapers.length === 0) {
    return (
      <div className="no-exams">
        <h4>No Exam Papers Available</h4>
        <p>You don't have access to any exam papers yet. Complete courses with specializations to unlock related exams.</p>
        {userSpecializations.size > 0 && (
          <div className="user-specializations">
            <h5>Your Specializations:</h5>
            <div className="specialization-tags">
              {Array.from(userSpecializations).map(spec => (
                <span key={spec} className="specialization-tag">{spec}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="exam-papers-container">
      <h3>Available Exam Papers</h3>
      <p className="exam-subtitle">
        Showing exams for your completed courses and specializations only.
      </p>
      
      {loadingCourses && (
        <div className="loading-courses">Loading course details...</div>
      )}
      
      <div className="exam-papers-list">
        {Object.entries(groupedExams).map(([courseName, papers]) => (
          <div key={courseName} className="course-group">
            <div className="course-header">
              <span className="exam-count">{papers.length} exam(s) available</span>
            </div>
            
            <div className="course-exams">
              {papers.map((paper) => {
                // Check if exam is taken from the paper object
                const examTaken = paper.is_taken;
                const hasAccess = hasSpecializationAccess(paper.specialization);
                
                return (
                  <div key={paper.id} className={`exam-paper-item ${examTaken ? 'completed' : ''} ${!hasAccess ? 'locked' : ''}`}>
                    <div className="exam-paper-info">
                      <h5>{paper.subject || paper.title}</h5>
                      <p>{paper.description || 'No description available'}</p>
                      
                      <div className="exam-details">
                        <div className="exam-meta">
                          <span className="exam-type">
                            {paper.content_type === 'json' ? 'MCQ Exam' : 'Document'}
                          </span>
                          <span className="exam-date">
                            Uploaded: {new Date(paper.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        
                        <div className="exam-identifiers">
                          {paper.specialization && (
                            <span className={`exam-specialization ${hasAccess ? 'accessible' : 'restricted'}`}>
                              <i className="fas fa-graduation-cap"></i>
                              Specialization: {paper.specialization}
                              {!hasAccess && <MdLock className="lock-icon" />}
                            </span>
                          )}
                          
                        </div>
                      </div>
                    </div>
                    
                    {examTaken ? (
                      <div className="exam-completed-container">
                        <div className="exam-completed-message">
                          <MdCheckCircle className="completed-icon" />
                          <div className="completed-text">
                            <span className="completed-title">Exam Completed</span>
                            <span className="completed-subtitle">Results saved</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="exam-paper-actions">
                        {paper.content_type === 'json' && (
                          hasAccess ? (
                            <button 
                              className="take-exam-btn"
                              onClick={() => handleTakeExam(paper.id)}
                            >
                              <MdPlayArrow /> Take Exam
                            </button>
                          ) : (
                            <div className="locked-exam">
                              <MdLock className="lock-icon" />
                              <span>Complete this specialization to unlock</span>
                            </div>
                          )
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ExamPapersList;