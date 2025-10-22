import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { BASE_URL } from "../../config";
import "./TakeExam.css";

function TakeExam() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [examStarted, setExamStarted] = useState(false);
  const [examCompleted, setExamCompleted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [examAlreadyTaken, setExamAlreadyTaken] = useState(false);
  const [startingExam, setStartingExam] = useState(false);
  const [score, setScore] = useState(null);

  useEffect(() => {
    const fetchExam = async () => {
      try {
        console.log("Fetching exam with ID:", examId);
        const response = await fetch(`${BASE_URL}/api/exam-papers/${examId}`);
        if (!response.ok) {
          const errorText = await response.text();
          console.error("Failed to fetch exam:", errorText);
          throw new Error(`Failed to fetch exam: ${response.status}`);
        }
        
        const data = await response.json();
        console.log("Exam data received:", data);
        setExam(data);
        
        // Check if user has already taken this exam
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (user.id) {
          const checkResponse = await fetch(`${BASE_URL}/api/exam-papers/check-exam-status?exam_id=${examId}&user_id=${user.id}`);
          if (checkResponse.ok) {
            const statusData = await checkResponse.json();
            if (statusData.taken) {
              setExamAlreadyTaken(true);
              setLoading(false);
              return;
            }
          }
        }
        
        // Set time limit based on exam duration
        if (data.json_content && data.json_content.duration) {
          const duration = data.json_content.duration;
          const minutes = parseInt(duration.match(/\d+/)[0]);
          setTimeLeft(minutes * 60); // Convert to seconds
          console.log("Time limit set to:", minutes, "minutes");
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching exam:', err);
        setError(`Failed to load exam: ${err.message}`);
        setLoading(false);
      }
    };
    fetchExam();
  }, [examId]);

  useEffect(() => {
    let timer;
    
    if (examStarted && timeLeft > 0 && !examCompleted) {
      timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && examStarted && !examCompleted) {
      // Time's up, submit exam automatically
      console.log("Time's up! Auto-submitting exam");
      handleSubmitExam();
    }
    
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [timeLeft, examStarted, examCompleted]);

  const handleAnswerChange = (questionId, answer) => {
    if (examCompleted) return; // Prevent changes after exam completion
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const startExam = async () => {
    setStartingExam(true);
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      console.log("User data from localStorage:", user);
      
      if (!user.id) {
        throw new Error("User ID not found. Please log in again.");
      }
      
      if (!user.email) {
        throw new Error("User email not found. Please log in again.");
      }
      
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error("Authentication token not found. Please log in again.");
      }
      
      // Create an in-progress exam record
      const startResponse = await fetch(`${BASE_URL}/api/exam-papers/start-exam`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          exam_id: exam.id,
          user_id: user.id,
          course_id: exam.course_id,
          email: user.email // Added the missing email field
        })
      });
      
      if (!startResponse.ok) {
        const errorData = await startResponse.json();
        console.error("Failed to start exam:", errorData);
        throw new Error(errorData.error || 'Failed to start exam');
      }
      
      const startData = await startResponse.json();
      console.log("Exam started successfully:", startData);
      
      setExamStarted(true);
    } catch (err) {
      console.error('Error starting exam:', err);
      alert(`Failed to start exam: ${err.message}`);
    } finally {
      setStartingExam(false);
    }
  };

  const handleSubmitExam = async () => {
    if (!exam || !exam.json_content || !exam.json_content.questions) {
      console.error("Invalid exam data");
      alert("Invalid exam data");
      return;
    }
    
    setSubmitting(true);
    console.log("Submitting exam...");
    
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      console.log("User data from localStorage:", user);
      
      if (!user.id) {
        throw new Error("User ID not found. Please log in again.");
      }
      
      // Get user email
      const userEmail = user.email || '';
      
      const questions = exam.json_content.questions;
      let correctCount = 0;
      
      // Calculate score
      questions.forEach(question => {
        if (answers[question.questionId] === question.correctAnswer) {
          correctCount++;
        }
      });
      
      const calculatedScore = (correctCount / questions.length) * 100;
      setScore(calculatedScore.toFixed(2));
      
      const examData = {
        exam_id: exam.id,
        user_id: user.id,
        course_id: exam.course_id,
        email: userEmail,
        score: calculatedScore.toFixed(2),
        total_questions: questions.length,
        correct_answers: correctCount,
        answers: answers
      };
      
      console.log("Submitting exam data:", examData);
      
      const response = await fetch(`${BASE_URL}/api/exam-papers/results`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(examData)
      });
      
      console.log("Response status:", response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server response error:", errorText);
        throw new Error(`Server error: ${response.status} - ${errorText}`);
      }
      
      const result = await response.json();
      console.log("Exam submission result:", result);
      
      setExamCompleted(true);
      
      // Show success message and redirect after delay
      setTimeout(() => {
        navigate('/user/dashboard');
      }, 2000);
    } catch (err) {
      console.error('Error submitting exam:', err);
      alert(`Failed to submit exam: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (loading) {
    return <div className="loading">Loading exam...</div>;
  }
  
  if (error) {
    return <div className="error">{error}</div>;
  }
  
  if (!exam) {
    return <div className="error">Exam not found</div>;
  }
  
  if (examAlreadyTaken) {
    return (
      <div className="exam-completed">
        <div className="info-message">
          <div className="info-icon">!</div>
          <h2>Exam Already Completed</h2>
          <p>You have already taken this exam and cannot retake it.</p>
          <button className="btn" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="take-exam">
      <div className="exam-header">
        {/* Changed from exam.title to exam.subject */}
        <h1>{exam.subject}</h1>
        {examStarted && (
          <div className="timer">
            Time Left: {formatTime(timeLeft)}
          </div>
        )}
      </div>
      
      {!examStarted ? (
        <div className="exam-instructions">
          <h2>Exam Instructions</h2>
          <ul>
            {exam.json_content?.instructions?.map((instruction, index) => (
              <li key={index}>{instruction}</li>
            ))}
          </ul>
          <button 
            className="btn start-btn" 
            onClick={startExam}
            disabled={startingExam}
          >
            {startingExam ? 'Starting Exam...' : 'Start Exam'}
          </button>
        </div>
      ) : (
        <div className={`exam-content ${examCompleted ? 'disabled' : ''}`}>
          <div className="questions">
            {exam.json_content?.questions?.map((question) => (
              <div key={question.questionId} className="question">
                <h3>{question.question}</h3>
                <div className="options">
                  {question.options.map((option, index) => (
                    <div key={index} className="option">
                      <input
                        type="radio"
                        id={`q${question.questionId}_opt${index}`}
                        name={`question_${question.questionId}`}
                        value={option}
                        checked={answers[question.questionId] === option}
                        onChange={() => handleAnswerChange(question.questionId, option)}
                        disabled={examCompleted}
                      />
                      <label htmlFor={`q${question.questionId}_opt${index}`}>
                        {option}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          
          <button 
            className="btn submit-btn" 
            onClick={handleSubmitExam}
            disabled={submitting || examCompleted}
          >
            {submitting ? 'Submitting...' : 'Submit Exam'}
          </button>
        </div>
      )}
      
      {examCompleted && (
        <div className="exam-completion-overlay">
          <div className="completion-message">
            <div className="checkmark">✓</div>
            <h2>Exam Successfully Completed!</h2>
            {/* <p>Your score: {score}%</p> */}
            {/* <p>Your results have been saved and course marked as completed.</p> */}
            <p>Redirecting to dashboard in 2 seconds...</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default TakeExam;