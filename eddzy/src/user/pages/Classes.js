import React, { useEffect, useState } from "react";
import { MdSchedule, MdRadioButtonChecked, MdCheckCircle, MdCancel } from "react-icons/md";

export default function Classes() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, []);

  // Sample data: date, time, class name, status
  const sessions = [
    { date: "2025-09-01", time: "10:00 AM", name: "Financial Accounting I - Introduction", status: "Completed" },
    { date: "2025-09-03", time: "11:30 AM", name: "Business Economics I - Demand & Supply", status: "Scheduled" },
    { date: "2025-09-05", time: "09:00 AM", name: "Business Mathematics - Algebra Refresher", status: "Live" },
    { date: "2025-09-08", time: "01:15 PM", name: "Principles of Management - Planning", status: "Scheduled" },
    { date: "2025-09-10", time: "02:45 PM", name: "Business Communication - Writing Skills", status: "Cancelled" },
  ];

  const statusPillStyle = (status) => {
    const base = { display: "inline-block", padding: "6px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700 };
    switch (status) {
      case "Live":
        return { ...base, background: "#065f46", color: "#d1fae5" };
      case "Scheduled":
        return { ...base, background: "#1e40af", color: "#dbeafe" };
      case "Completed":
        return { ...base, background: "#111827", color: "#d1d5db" };
      case "Cancelled":
        return { ...base, background: "#7f1d1d", color: "#fecaca" };
      default:
        return { ...base, background: "#6b7280", color: "#f3f4f6" };
    }
  };
  

  return (
    <div style={styles.wrapper}>
      <div style={styles.headerRow}>
        <h2 style={styles.title}>Classes</h2>
      </div>

      {/* Schedule list */}
      <section style={{ ...styles.card, ...(mounted ? styles.fadeInUp : styles.preFade) }}>
        <div style={styles.cardHeader}>
          <div style={styles.cardTitleWrap}>
            <MdSchedule />
            <div style={styles.cardTitle}>Upcoming & Recent Classes</div>
          </div>
        </div>

        <div style={styles.table}>
          <div style={styles.thead}>
            <div style={{ ...styles.th, ...styles.colDate }}>Date</div>
            <div style={{ ...styles.th, ...styles.colTime }}>Time</div>
            <div style={{ ...styles.th, ...styles.colName }}>Class</div>
            <div style={{ ...styles.th, ...styles.colStatus }}>Status</div>
          </div>
          {sessions.map((s, i) => (
            <div
              key={s.date + s.time + i}
              style={{
                ...styles.tr,
                ...(mounted ? styles.rowIn : styles.rowPre),
                transitionDelay: `${i * 40}ms`,
              }}
            >
              <div style={{ ...styles.td, ...styles.colDate }}>{s.date}</div>
              <div style={{ ...styles.td, ...styles.colTime }}>{s.time}</div>
              <div style={{ ...styles.td, ...styles.colName }}>{s.name}</div>
              <div style={{ ...styles.td, ...styles.colStatus }}>
                {s.status === "Live" ? (
                  <span style={statusPillStyle(s.status)}>
                    <MdRadioButtonChecked style={{ marginRight: 6 }} /> {s.status}
                  </span>
                ) : s.status === "Completed" ? (
                  <span style={statusPillStyle(s.status)}>
                    <MdCheckCircle style={{ marginRight: 6 }} /> {s.status}
                  </span>
                ) : s.status === "Cancelled" ? (
                  <span style={statusPillStyle(s.status)}>
                    <MdCancel style={{ marginRight: 6 }} /> {s.status}
                  </span>
                ) : (
                  <span style={statusPillStyle(s.status)}>
                    <MdSchedule style={{ marginRight: 6 }} /> {s.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const styles = {
  wrapper: { padding: 20 },
  headerRow: { marginBottom: 12 },
  title: { margin: 0 },

  card: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    padding: 16,
    boxShadow: "0 6px 20px rgba(17,24,39,0.06)",
  },
  cardHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  cardTitleWrap: { display: "flex", alignItems: "center", gap: 8, color: "#2563eb", fontWeight: 700 },
  cardTitle: { fontWeight: 800, color: "#0f172a" },

  table: { paddingTop: 6 },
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
    transition: "transform .4s ease, opacity .4s ease",
  },
  th: { fontSize: 14, display: "flex", alignItems: "center" },
  td: { fontSize: 14, color: "#374151", display: "flex", alignItems: "center" },

  colDate: { width: 120, minWidth: 120 },
  colTime: { width: 110, minWidth: 110 },
  colName: { flex: 1, minWidth: 220 },
  colStatus: { width: 160, minWidth: 160 },

  // animations
  preFade: { opacity: 0, transform: "translateY(8px)" },
  fadeInUp: { opacity: 1, transform: "translateY(0)", transition: "transform .4s ease, opacity .4s ease" },
  rowPre: { opacity: 0, transform: "translateY(6px)" },
  rowIn: { opacity: 1, transform: "translateY(0)" },
};