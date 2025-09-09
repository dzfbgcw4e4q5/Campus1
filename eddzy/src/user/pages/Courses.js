import React, { useEffect, useState } from "react";
import { MdSchool, MdAccessTime, MdDoneAll, MdPending, MdExpandMore, MdPlayArrow, MdClose } from "react-icons/md";

export default function Courses() {
  // Single course info
  const course = {
    name: "B.Com Accounting and Finance",
    duration: "2 Years",
    status: "Active",
  };
  
  // Semester-wise subjects
  const semesters = [
    {
      name: "Semester 1",
      subjects: [
        { subject: "Financial Accounting I", duration: "4 months", status: "Completed", video: "/videos/financial-accounting-1.mp4" },
        { subject: "Business Economics I", duration: "4 months", status: "Completed", video: "/videos/business-economics-1.mp4" },
        { subject: "Business Mathematics", duration: "4 months", status: "Active", video: "/videos/business-mathematics.mp4" },
        { subject: "Principles of Management", duration: "4 months", status: "Active", video: "/videos/principles-of-management.mp4" },
        { subject: "Business Communication", duration: "4 months", status: "Pending", video: "/videos/business-communication.mp4" },
      ],
    },
    {
      name: "Semester 2",
      subjects: [
        { subject: "Financial Accounting II", duration: "4 months", status: "Active", video: "/videos/financial-accounting-2.mp4" },
        { subject: "Business Economics II", duration: "4 months", status: "Active", video: "/videos/business-economics-2.mp4" },
        { subject: "Cost Accounting Basics", duration: "4 months", status: "Pending", video: "/videos/cost-accounting-basics.mp4" },
        { subject: "Marketing Fundamentals", duration: "4 months", status: "Pending", video: "/videos/marketing-fundamentals.mp4" },
        { subject: "Environmental Studies", duration: "4 months", status: "Pending", video: "/videos/environmental-studies.mp4" },
      ],
    },
  ];
  
  // Animations + UI state
  const [mounted, setMounted] = useState(false);
  const [openSemesters, setOpenSemesters] = useState(() => {
    // Initially open only the first semester
    if (semesters.length > 0) {
      return new Set([semesters[0].name]);
    }
    return new Set();
  });
  
  // Video player state
  const [videoPlayer, setVideoPlayer] = useState({
    isOpen: false,
    currentVideo: null,
    currentSubject: "",
    autoPlay: false
  });
  
  // Current video index for auto-play
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, []);
  
  const toggleSemester = (name) => {
    setOpenSemesters((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name); else next.add(name);
      return next;
    });
  };
  
  const statusPill = (status) => {
    const base = { display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 10px", borderRadius: 999, fontSize: 12, fontWeight: 800 };
    if (status === "Active") return { ...base, background: "#065f46", color: "#d1fae5" };
    if (status === "Pending") return { ...base, background: "#7c2d12", color: "#fed7aa" };
    if (status === "Completed") return { ...base, background: "#111827", color: "#d1d5db" };
    return { ...base, background: "#6b7280", color: "#f3f4f6" };
  };
  
  // Open video player
  const openVideoPlayer = (subject, semesterName, videoIndex) => {
    setVideoPlayer({
      isOpen: true,
      currentVideo: subject.video,
      currentSubject: subject.subject,
      autoPlay: true
    });
    setCurrentVideoIndex(videoIndex);
  };
  
  // Close video player
  const closeVideoPlayer = () => {
    setVideoPlayer({
      isOpen: false,
      currentVideo: null,
      currentSubject: "",
      autoPlay: false
    });
  };
  
  // Play next video
  const playNextVideo = () => {
    // Find current semester and subject
    const currentSemester = semesters.find(sem => 
      sem.subjects.some(subj => subj.subject === videoPlayer.currentSubject)
    );
    
    if (currentSemester) {
      const currentSubjectIndex = currentSemester.subjects.findIndex(
        subj => subj.subject === videoPlayer.currentSubject
      );
      
      // Play next video in the same semester
      if (currentSubjectIndex < currentSemester.subjects.length - 1) {
        const nextSubject = currentSemester.subjects[currentSubjectIndex + 1];
        setVideoPlayer({
          ...videoPlayer,
          currentVideo: nextSubject.video,
          currentSubject: nextSubject.subject,
          autoPlay: true
        });
        setCurrentVideoIndex(currentVideoIndex + 1);
      } 
      // If last video in semester, play first video of next semester
      else {
        const currentSemesterIndex = semesters.findIndex(sem => sem.name === currentSemester.name);
        if (currentSemesterIndex < semesters.length - 1) {
          const nextSemester = semesters[currentSemesterIndex + 1];
          if (nextSemester.subjects.length > 0) {
            const nextSubject = nextSemester.subjects[0];
            setVideoPlayer({
              ...videoPlayer,
              currentVideo: nextSubject.video,
              currentSubject: nextSubject.subject,
              autoPlay: true
            });
            setCurrentVideoIndex(0);
          }
        }
      }
    }
  };
  
  return (
    <div style={styles.wrapper}>
      {/* Course header */}
      <div style={{ ...styles.headerRow, ...(mounted ? styles.fadeInUp : styles.preFade) }}>
        <div style={styles.titleWrap}>
          <div style={styles.titleBadge}><MdSchool /></div>
          <h2 style={styles.title}>Course Details</h2>
        </div>
        <div style={styles.metaBadge}><MdAccessTime style={{ marginRight: 6 }} /> Updated just now</div>
      </div>
      
      {/* Course card */}
      <section style={{ ...styles.courseCard, ...(mounted ? styles.popIn : styles.prePop) }}>
        <div style={styles.courseGrid}>
          <div>
            <div style={styles.label}>Course Name</div>
            <div style={styles.value}>{course.name}</div>
          </div>
          <div>
            <div style={styles.label}>Duration</div>
            <div style={styles.value}>{course.duration}</div>
          </div>
          <div>
            <div style={styles.label}>Status</div>
            <span style={statusPill(course.status)}>
              {course.status === "Active" ? <MdDoneAll /> : <MdPending />}
              {course.status}
            </span>
          </div>
        </div>
      </section>
      
      {/* Semester tables */}
      <div style={styles.semesters}>
        {semesters.map((sem, idx) => {
          const isOpen = openSemesters.has(sem.name);
          const isFirstSemester = idx === 0;
          
          return (
            <section key={sem.name} style={{ 
              ...styles.semCard, 
              ...(mounted ? styles.fadeInUp : styles.preFade), 
              transitionDelay: `${idx * 40}ms`,
              opacity: isFirstSemester ? 1 : 0.7,
              pointerEvents: isFirstSemester ? 'auto' : 'none'
            }}>
              <button 
                onClick={() => toggleSemester(sem.name)} 
                style={{
                  ...styles.semHeader,
                  cursor: isFirstSemester ? 'pointer' : 'default'
                }}
                disabled={!isFirstSemester}
              >
                <h3 style={styles.semTitle}>{sem.name}</h3>
                {isFirstSemester && (
                  <MdExpandMore style={{ transform: `rotate(${isOpen ? 0 : -90}deg)`, transition: "transform .25s ease" }} />
                )}
              </button>
              
              {/* Collapsible content */}
              <div style={{
                maxHeight: isOpen ? 800 : 0,
                overflow: "hidden",
                transition: "max-height .35s ease",
              }}>
                <div style={styles.table}>
                  <div style={styles.thead}>
                    <div style={{ ...styles.th, ...styles.colSubject }}>Subject Name</div>
                    <div style={{ ...styles.th, ...styles.colDuration }}>Duration</div>
                    <div style={{ ...styles.th, ...styles.colStatus }}>Status</div>
                    <div style={{ ...styles.th, ...styles.colAction }}>Action</div>
                  </div>
                  {sem.subjects.map((row, i) => (
                    <div
                      key={sem.name + i}
                      style={{
                        ...styles.tr,
                        ...(mounted ? styles.rowIn : styles.rowPre),
                        transitionDelay: `${i * 40}ms`,
                      }}
                    >
                      <div style={{ ...styles.td, ...styles.colSubject }}>{row.subject}</div>
                      <div style={{ ...styles.td, ...styles.colDuration }}>
                        {row.duration}
                      </div>
                      <div style={{ ...styles.td, ...styles.colStatus }}>
                        <span style={statusPill(row.status)}>
                          {row.status === "Completed" ? <MdDoneAll /> : row.status === "Pending" ? <MdPending /> : <MdDoneAll />}
                          {row.status}
                        </span>
                      </div>
                      <div style={{ ...styles.td, ...styles.colAction }}>
                        <button 
                          style={styles.playButton}
                          onClick={() => openVideoPlayer(row, sem.name, i)}
                          title="Play video"
                        >
                          <MdPlayArrow />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>
      
      {/* Video Player Modal */}
      {videoPlayer.isOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>{videoPlayer.currentSubject}</h3>
              <button style={styles.closeButton} onClick={closeVideoPlayer}>
                <MdClose />
              </button>
            </div>
            <div style={styles.modalBody}>
              <iframe
                src={`${videoPlayer.currentVideo}?autoplay=${videoPlayer.autoPlay ? 1 : 0}`}
                style={styles.iframe}
                frameBorder="0"
                allow="autoplay; encrypted-media"
                allowFullScreen
                title={videoPlayer.currentSubject}
              />
            </div>
            <div style={styles.modalFooter}>
              <button style={styles.nextButton} onClick={playNextVideo}>
                Play Next Video
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  // ... existing styles ...
  
  // New styles for video player
  playButton: {
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "50%",
    width: "36px",
    height: "36px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "background 0.2s",
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  modalContent: {
    background: "white",
    borderRadius: "12px",
    width: "90%",
    maxWidth: "800px",
    overflow: "hidden",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px",
    borderBottom: "1px solid #e5e7eb",
  },
  modalTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "600",
  },
  closeButton: {
    background: "none",
    border: "none",
    fontSize: "24px",
    cursor: "pointer",
    color: "#6b7280",
  },
  modalBody: {
    padding: "0",
  },
  iframe: {
    width: "100%",
    height: "450px",
    border: "none",
  },
  modalFooter: {
    padding: "16px",
    borderTop: "1px solid #e5e7eb",
    display: "flex",
    justifyContent: "flex-end",
  },
  nextButton: {
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "6px",
    padding: "8px 16px",
    cursor: "pointer",
    fontWeight: "500",
  },
  
  // Updated styles for semester cards
  semCard: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    overflow: "hidden",
    boxShadow: "0 6px 20px rgba(17,24,39,0.06)",
  },
  semHeader: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    background: "#eef2f7",
    borderBottom: "1px solid #e5e7eb",
    cursor: "pointer",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  
  // New column for action buttons
  colAction: { width: 80, minWidth: 80 },

  semTitle: { margin: 0, fontSize: 16, textAlign: "left" },

  table: { padding: 12 },
  thead: {
    display: "flex",
    fontWeight: 700,
    color: "#111827",
    padding: "8px 10px",
    background: "#f8fafc",
    borderRadius: 10,
    columnGap: 12,
  },
  tr: {
    display: "flex",
    alignItems: "center",
    padding: "12px 10px",
    marginTop: 10,
    background: "#ffffff",
    borderRadius: 10,
    border: "1px solid #eef2f7",
    columnGap: 12,
    transition: "transform .35s ease, opacity .35s ease, box-shadow .2s ease",
  },
  th: { fontSize: 14, display: "flex", alignItems: "center" },
  td: { fontSize: 14, color: "#374151", display: "flex", alignItems: "center" },

  colSubject: { flex: 1, minWidth: 220 },
  colDuration: { width: 140, minWidth: 140 },
  colStatus: { width: 160, minWidth: 160 },

  // animations & interactions
  preFade: { opacity: 0, transform: "translateY(8px)" },
  fadeInUp: { opacity: 1, transform: "translateY(0)", transition: "transform .4s ease, opacity .4s ease" },
  prePop: { opacity: 0, transform: "scale(0.98)" },
  popIn: { opacity: 1, transform: "scale(1)", transition: "transform .3s ease, opacity .3s ease" },
  rowPre: { opacity: 0, transform: "translateY(6px)" },
  rowIn: { opacity: 1, transform: "translateY(0)" },
};