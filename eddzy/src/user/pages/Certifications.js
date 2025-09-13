// src/user/pages/Certification.js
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
} from "react-icons/md";
import { BASE_URL } from "../../config";

export default function Certification() {
  const [activeTab, setActiveTab] = useState("certifications");
  const [showCertificate, setShowCertificate] = useState(false);
  const certificateRef = useRef();
  const [completedEnroll, setCompletedEnroll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [examResults, setExamResults] = useState([]);
  const [resultsLoading, setResultsLoading] = useState(false);

  // Fetch completed enrollments for the logged-in user
  useEffect(() => {
    const student = JSON.parse(localStorage.getItem("student") || "{}");
    if (!student?.email) {
      setLoading(false);
      return;
    }
    fetch(
      `${BASE_URL}/api/certifications?email=${encodeURIComponent(
        student.email
      )}`
    )
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setCompletedEnroll(
          Array.isArray(data) && data.length > 0 ? data[0] : null
        );
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Fetch exam results when results tab is active
  useEffect(() => {
    if (activeTab === "result") {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      if (user?.email) {
        setResultsLoading(true);
        fetch(`${BASE_URL}/api/exam-papers/exam-results-by-email?email=${encodeURIComponent(user.email)}`)
          .then((res) => res.json())
          .then((data) => {
            setExamResults(data);
            setResultsLoading(false);
          })
          .catch((err) => {
            console.error("Error fetching exam results:", err);
            setResultsLoading(false);
          });
      } else {
        setExamResults([]);
        setResultsLoading(false);
      }
    }
  }, [activeTab]);

  // PDF Download
  const downloadPDF = async () => {
    const input = certificateRef.current;
    const canvas = await html2canvas(input);
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("landscape", "pt", "a4");
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, "PNG", 0, 40, pdfWidth, pdfHeight);
    pdf.save("Course_Completion_Certificate.pdf");
  };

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
            {loading ? (
              <div>Loading...</div>
            ) : completedEnroll ? (
              <>
                <div style={styles.headerRow}>
                  <h2 style={{ margin: 0, fontWeight: "600" }}>
                    Course Completion Certificate
                  </h2>
                  <button
                    style={styles.actionBtn}
                    onClick={() => setShowCertificate(!showCertificate)}
                  >
                    <MdRemoveRedEye size={18} style={{ marginRight: 4 }} />
                    {showCertificate ? "Hide" : "View"}
                  </button>
                  <button style={styles.actionBtn} onClick={downloadPDF}>
                    <MdDownload size={18} style={{ marginRight: 4 }} />
                    Download
                  </button>
                </div>
                {showCertificate && (
                  <div style={styles.certificate} ref={certificateRef}>
                    <h2 style={{ color: "#2c3e50", marginBottom: 10 }}>
                      Course Completion Certificate
                    </h2>
                    <p>This is to certify that</p>
                    <h3 style={{ fontSize: 24, margin: "10px 0" }}>
                      {completedEnroll.fname} {completedEnroll.lname}
                    </h3>
                    <p>has successfully completed the course</p>
                    <h3
                      style={{
                        fontSize: 22,
                        margin: "10px 0",
                        color: "#34495e",
                      }}
                    >
                      {completedEnroll.degree_courses}
                    </h3>
                    <p style={{ marginTop: 10 }}>
                      on{" "}
                      {completedEnroll.updated_at
                        ? new Date(completedEnroll.updated_at).toLocaleDateString()
                        : ""}
                    </p>
                    <p style={{ marginTop: 5 }}>
                      Issued by {completedEnroll.university_id}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div style={{ color: "#888", margin: "24px 0" }}>
                No completed certifications available yet.
              </div>
            )}
          </div>
        )}
        {activeTab === "result" && (
          <div className="result-tab">
            {resultsLoading ? (
              <div>Loading exam results...</div>
            ) : examResults.length > 0 ? (
              <div style={styles.pageWrap}>
                <div style={styles.cardsWrap}>
                  <InfoCard
                    icon={<MdMenuBook />}
                    label="Exam Type"
                    value={examResults[0].exam_title}
                    color="#ad2911ff"
                  />
                  <InfoCard
                    icon={<MdLayers />}
                    label="Category"
                    value={examResults[0].course_name}
                    color="#ce2711ff"
                  />
                  <InfoCard
                    icon={<MdCode />}
                    label="Domain"
                    value={examResults[0].exam_description}
                    color="#d03411ff"
                  />
                  <InfoCard
                    icon={<MdEvent />}
                    label="Date"
                    value={examResults[0].completed_at ? new Date(examResults[0].completed_at).toLocaleDateString() : ''}
                    color="#be0e0eff"
                  />
                  <InfoCard
                    icon={<MdEmojiEvents />}
                    label="Score"
                    value={`${examResults[0].correct_answers}/${examResults[0].total_questions}`}
                    color="#a61d0eff"
                  />
                  <InfoCard
                    icon={<MdCheckCircle />}
                    label="Status"
                    value={examResults[0].status}
                    color="#c21111ff"
                  />
                  <InfoCard
                    icon={<MdPercent />}
                    label="Percentage"
                    value={`${examResults[0].percentage}%`}
                    color="#b11010ff"
                  />
                </div>
                
                {/* Show all results in a table */}
                <div style={styles.resultsTableContainer}>
                  <h3>All Exam Results</h3>
                  <table style={styles.resultsTable}>
                    <thead>
                      <tr>
                        <th>Exam</th>
                        <th>Course</th>
                        <th>Date</th>
                        <th>Score</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {examResults.map((result, index) => (
                        <tr key={index}>
                          <td>{result.exam_title}</td>
                          <td>{result.course_name}</td>
                          <td>{result.completed_at ? new Date(result.completed_at).toLocaleDateString() : ''}</td>
                          <td>{result.percentage}%</td>
                          <td>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              backgroundColor: result.status === 'completed' ? '#d4edda' : 
                                             result.status === 'failed' ? '#f8d7da' : '#fff3cd',
                              color: result.status === 'completed' ? '#155724' : 
                                    result.status === 'failed' ? '#721c24' : '#856404'
                            }}>
                              {result.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div style={{ color: "#888", margin: "24px 0" }}>
                No exam results available yet.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// InfoCard Component with value prop
function InfoCard({ icon, label, value, color }) {
  return (
    <div style={styles.card}>
      <div style={{ ...styles.cardIcon, color }}>{icon}</div>
      <div>
        <div style={styles.cardLabel}>{label}</div>
        <div style={styles.cardValue}>{value || 'N/A'}</div>
      </div>
    </div>
  );
}

// Styles
const styles = {
  headerRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    margin: "12px 0",
  },
  actionBtn: {
    display: "flex",
    alignItems: "center",
    padding: "6px 12px",
    fontSize: 14,
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    background: "#1b74e8",
    color: "#fff",
  },
  certificate: {
    maxWidth: 600,
    margin: "20px auto",
    padding: 30,
    border: "8px solid #2c3e50",
    borderRadius: 12,
    background: "#fff",
    textAlign: "center",
    boxShadow: "0 6px 20px rgba(44, 62, 80, 0.3)",
  },
  pageWrap: {
    background: "#f5f7fb",
    borderRadius: 14,
    boxShadow: "0 2px 16px  #1b74e8",
    padding: '20px',
  },
  cardsWrap: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: 20,
    marginBottom: '30px',
  },
  card: {
    background: "#ffffff",
    borderRadius: 16,
    padding: 22,
    display: "flex",
    gap: 14,
    alignItems: "center",
    boxShadow: "0 6px 18px  #1b74e8",
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    background: "#eef4ff",
    display: "grid",
    placeItems: "center",
    fontSize: 28,
  },
  cardLabel: {
    fontSize: 18,
    color: "#374151",
    fontWeight: 600,
  },
  cardValue: {
    fontSize: 16,
    color: "#6b7280",
    marginTop: 4,
  },
  resultsTableContainer: {
    marginTop: '30px',
  },
  resultsTable: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: '#fff',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
};