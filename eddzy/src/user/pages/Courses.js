import React, { useEffect, useState } from "react";
import { MdSchool, MdAccessTime, MdDoneAll, MdPending, MdExpandMore } from "react-icons/md";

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
        { subject: "Financial Accounting I", duration: "4 months", status: "Completed" },
        { subject: "Business Economics I", duration: "4 months", status: "Completed" },
        { subject: "Business Mathematics", duration: "4 months", status: "Active" },
        { subject: "Principles of Management", duration: "4 months", status: "Active" },
        { subject: "Business Communication", duration: "4 months", status: "Pending" },
      ],
    },
    {
      name: "Semester 2",
      subjects: [
        { subject: "Financial Accounting II", duration: "4 months", status: "Active" },
        { subject: "Business Economics II", duration: "4 months", status: "Active" },
        { subject: "Cost Accounting Basics", duration: "4 months", status: "Pending" },
        { subject: "Marketing Fundamentals", duration: "4 months", status: "Pending" },
        { subject: "Environmental Studies", duration: "4 months", status: "Pending" },
      ],
    },
  ];

  // Animations + UI state
  const [mounted, setMounted] = useState(false);
  const [openSemesters, setOpenSemesters] = useState(() => new Set(semesters.map(s => s.name))); // default open all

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
          return (
            <section key={sem.name} style={{ ...styles.semCard, ...(mounted ? styles.fadeInUp : styles.preFade), transitionDelay: `${idx * 40}ms` }}>
              <button onClick={() => toggleSemester(sem.name)} style={styles.semHeader}>
                <h3 style={styles.semTitle}>{sem.name}</h3>
                <MdExpandMore style={{ transform: `rotate(${isOpen ? 0 : -90}deg)`, transition: "transform .25s ease" }} />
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
                      <div style={{ ...styles.td, ...styles.colDuration }}>{row.duration}</div>
                      <div style={{ ...styles.td, ...styles.colStatus }}>
                        <span style={statusPill(row.status)}>
                          {row.status === "Completed" ? <MdDoneAll /> : row.status === "Pending" ? <MdPending /> : <MdDoneAll />}
                          {row.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    padding: 20,
    background: "linear-gradient(180deg, #eef5ff 0%, #eef2f7 100%)",
    borderRadius: 12,
  },
  // header
  headerRow: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  titleWrap: { display: "flex", alignItems: "center", gap: 10 },
  titleBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    background: "#2563eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontSize: 22,
    boxShadow: "0 6px 24px rgba(37,99,235,0.35)",
  },
  title: { margin: 0 },
  metaBadge: { display: "inline-flex", alignItems: "center", fontSize: 12, color: "#6b7280" },

  // course card
  courseCard: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    padding: 16,
    boxShadow: "0 6px 20px rgba(17,24,39,0.06)",
    marginBottom: 20,
    transition: "transform .25s ease, box-shadow .25s ease",
  },
  courseGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 16,
    alignItems: "center",
  },
  label: { fontSize: 12, color: "#6b7280", fontWeight: 700 },
  value: { fontSize: 18, fontWeight: 800, color: "#0f172a" },

  // semesters
  semesters: { display: "grid", gap: 16 },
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