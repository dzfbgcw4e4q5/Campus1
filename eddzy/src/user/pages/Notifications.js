import React, { useEffect, useMemo, useState } from "react";

// --- Mock Data (replace with API/auth later) ---
const COLLEGES = [
  { id: "clg1", name: "Alpha University" },
  { id: "clg2", name: "Beta Institute of Tech" },
  { id: "clg3", name: "Gamma College" },
  { id: "clg4", name: "Delta School of Business" },
];

// Assume the logged-in user's college (from auth). Replace with real context.
const CURRENT_COLLEGE_ID = "clg1";

function useCollegeName() {
  return (id) => COLLEGES.find((c) => c.id === id)?.name || "Unknown";
}

export default function Notifications() {
  const nameOf = useCollegeName();

  // Notification objects
  const [items, setItems] = useState(() => {
    // Seed with a couple of samples so Inbox shows something initially
    const seed = [
      {
        id: "n1",
        fromCollegeId: "clg2",
        senderName: "Dean Office",
        toCollegeIds: ["clg1", "clg3"],
        subject: "Orientation Week",
        body: "Welcome to the new semester. Orientation starts Monday at 10 AM.",
        when: new Date(Date.now() - 3600_000).toISOString(),
      },
      {
        id: "n2",
        fromCollegeId: "clg1",
        senderName: "Sports Coordinator",
        toCollegeIds: ["clg1"],
        subject: "Inter-College Sports Meet",
        body: "We invite teams to participate in the annual sports meet.",
        when: new Date(Date.now() - 2 * 3600_000).toISOString(),
      },
    ];
    return seed;
  });

  // Tabs and selection
  const [activeTab, setActiveTab] = useState("inbox"); // inbox | sent | compose
  const [selectedId, setSelectedId] = useState(null);

  // Compose fields (tab 2)
  const [senderName, setSenderName] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  // UI state for hover effect in list items
  const [hoveredId, setHoveredId] = useState(null);

  // Derived inbox list
  const inboxItems = useMemo(
    () => items.filter((n) => n.toCollegeIds.includes(CURRENT_COLLEGE_ID) && !n.isComposed),
    [items]
  );
  const sentItems = useMemo(
    () => items.filter((n) => n.isComposed && n.fromCollegeId === CURRENT_COLLEGE_ID),
    [items]
  );

  const list = activeTab === "sent" ? sentItems : inboxItems;
  const selected = useMemo(() => list.find((n) => n.id === selectedId) || null, [list, selectedId]);

  // When switching tabs, reset selection or fields
  useEffect(() => {
    if (activeTab === "inbox" || activeTab === "sent") {
      setSelectedId(list[0]?.id ?? null);
    }
  }, [activeTab, list]);

  const canSend = senderName.trim() && subject.trim() && body.trim();

  const handleSend = () => {
    if (!canSend) return;
    const payload = {
      id: `n_${Date.now()}`,
      fromCollegeId: CURRENT_COLLEGE_ID,
      senderName: senderName.trim(),
      toCollegeIds: [CURRENT_COLLEGE_ID],
      subject: subject.trim(),
      body: body.trim(),
      when: new Date().toISOString(),
      isComposed: true, // mark as user-composed so it's only shown in Sent
    };
    // TODO: Replace with API call
    setItems((prev) => [payload, ...prev]);

    // Reset compose and switch to Inbox showing the new item
    setSenderName("");
    setSubject("");
    setBody("");
    setActiveTab("sent"); // after send, go to Sent
    setSelectedId(payload.id);
  };

  return (
    <div style={styles.wrapper}>
      {/* Header */}
      <div style={styles.headerRow}>
        <h2 style={styles.title}>Notifications</h2>
        <span style={styles.fromPill}>Your College: {nameOf(CURRENT_COLLEGE_ID)}</span>
      </div>

      {/* Tabs */}
      <div style={styles.tabsRow}>
        <button
          onClick={() => setActiveTab("inbox")}
          style={{ ...styles.tab, ...(activeTab === "inbox" ? styles.tabActive : {}) }}
        >
          Inbox ({inboxItems.length})
        </button>
        <button
          onClick={() => setActiveTab("sent")}
          style={{ ...styles.tab, ...(activeTab === "sent" ? styles.tabActive : {}) }}
        >
          Sent ({sentItems.length})
        </button>
        <button
          onClick={() => setActiveTab("compose")}
          style={{ ...styles.tab, ...(activeTab === "compose" ? styles.tabActive : {}) }}
        >
          Compose
        </button>
      </div>

      {(activeTab === "inbox" || activeTab === "sent") ? (
        // Two-pane layout wrapped in a card
        <section style={styles.card}>
          <div style={styles.inboxHeader}>
            <div style={styles.inboxHeaderTitle}>{activeTab === "sent" ? "Sent" : "Inbox"}</div>
            <span style={styles.inboxBadge}>{(activeTab === "sent" ? sentItems.length : inboxItems.length)} messages</span>
          </div>

          <div style={styles.panes}>
            {/* List */}
            <div style={styles.listPane}>
              {list.length === 0 ? (
                <div style={styles.empty}>No messages.</div>
              ) : (
                <div style={{ display: "grid", gap: 10 }}>
                  {list.map((n) => {
                    const isActive = n.id === selectedId;
                    const isHover = n.id === hoveredId;
                    const fromDisplay = n.senderName || nameOf(n.fromCollegeId);
                    const when = new Date(n.when).toLocaleString();
                    return (
                      <button
                        key={n.id}
                        style={{
                          ...styles.listItem,
                          ...(isHover ? styles.listItemHover : {}),
                          ...(isActive ? styles.listItemActive : {}),
                        }}
                        onMouseEnter={() => setHoveredId(n.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onClick={() => setSelectedId(n.id)}
                      >
                        <div style={styles.rowBetween}>
                          <div style={styles.fromName}>{fromDisplay}</div>
                          <div style={styles.when}>{when}</div>
                        </div>
                        <div style={styles.subject}>{n.subject}</div>
                        <div style={styles.snippet}>{n.body}</div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Detail */}
            <div style={styles.detailPane}>
              {!selected ? (
                <div style={styles.empty}>Select a message to view.</div>
              ) : (
                <div style={styles.detailCard}>
                  <div style={styles.rowBetween}>
                    <div style={{ fontSize: 18, fontWeight: 800 }}>{selected.subject}</div>
                    <div style={styles.when}>{new Date(selected.when).toLocaleString()}</div>
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <div style={{ color: "#374151", fontWeight: 700 }}>Sender</div>
                    <div>{selected.senderName || nameOf(selected.fromCollegeId)}</div>
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <div style={{ color: "#374151", fontWeight: 700 }}>College</div>
                    <div>{nameOf(selected.fromCollegeId)}</div>
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <div style={{ color: "#374151", fontWeight: 700 }}>To</div>
                    <div>{selected.toCollegeIds.map(nameOf).join(", ")}</div>
                  </div>
                  <div style={{ marginTop: 12, whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{selected.body}</div>
                </div>
              )}
            </div>
          </div>
        </section>
      ) : (
        // Compose TAB
        <div style={styles.composeWrap}>
          <section style={styles.card}> 
            <h3 style={{ margin: 0, marginBottom: 12 }}>New Notification</h3>

            <div style={styles.formRow}>
              <label style={styles.label}>Sender Name</label>
              <input
                style={styles.input}
                placeholder="Enter your name"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
              />
            </div>

            <div style={styles.formRow}>
              <label style={styles.label}>Subject</label>
              <input
                style={styles.input}
                placeholder="Enter subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <div style={styles.formRow}>
              <label style={styles.label}>Body</label>
              <textarea
                style={{ ...styles.input, minHeight: 160, resize: "vertical" }}
                placeholder="Enter message body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </div>
         <div>
              <button style={{ ...styles.primaryBtn, opacity: canSend ? 1 : 0.7 }} disabled={!canSend} onClick={handleSend}>
                Send
              </button>
            </div>
          </section>
        </div>
      )}

      <div style={styles.footer}>© 2024 University Admin Panel</div>
    </div>
  );
}

// --- Styles ---
const styles = {
  wrapper: { padding: 20, color: "#111827" },
  headerRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  title: { margin: 0, fontSize: 22 },
  fromPill: {
    background: "#eef2f7",
    color: "#0b1f4a",
    padding: "8px 12px",
    borderRadius: 999,
    fontWeight: 700,
    fontSize: 13,
  },

  tabsRow: { display: "flex", gap: 8, marginBottom: 12 },
  tab: {
    background: "#f3f4f6",
    color: "#374151",
    border: "1px solid #e5e7eb",
    padding: "8px 14px",
    borderRadius: 999,
    cursor: "pointer",
    fontWeight: 700,
  },
  tabActive: { background: "#0b1f4a", color: "#fff", borderColor: "#0b1f4a" },

  card: { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 16, position: "relative", overflow: "hidden" },

  // Inbox header inside card
  inboxHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "linear-gradient(90deg, #0b1f4a, #1e90ff)",
    color: "#fff",
    padding: "10px 12px",
    borderRadius: 10,
    marginBottom: 12,
    boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
  },
  inboxHeaderTitle: { fontSize: 16, fontWeight: 800, letterSpacing: 0.2 },
  inboxBadge: { background: "rgba(255,255,255,0.2)", padding: "4px 10px", borderRadius: 999, fontWeight: 700, fontSize: 12 },

  panes: {
    display: "grid",
    gridTemplateColumns: "minmax(360px, 420px) 1fr",
    columnGap: 36,
    rowGap: 0,
    alignItems: "start",
    position: "relative",
    overflow: "hidden",
  },
  listPane: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: 12,
    minHeight: 420,
    position: "relative",
    zIndex: 1,
    overflow: "auto",
    minWidth: 0,
    boxShadow: "inset -1px 0 0 rgba(229,231,235,0.8)",
  },
  detailPane: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: 14,
    minHeight: 380,
    position: "relative",
    zIndex: 0,
    overflow: "auto",
    minWidth: 0,
    boxShadow: "inset 1px 0 0 rgba(229,231,235,0.8)",
  },
  empty: { color: "#6b7280", textAlign: "center", padding: 20 },

  listItem: {
    textAlign: "left",
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: 12,
    cursor: "pointer",
    transition: "all .15s ease",
  },
  listItemHover: { boxShadow: "0 4px 14px rgba(0,0,0,0.06)", transform: "translateY(-1px)" },
  listItemActive: {
    background: "#eef6ff",
    borderColor: "#1e90ff",
    boxShadow: "0 0 0 3px rgba(30,144,255,0.15) inset",
  },
  rowBetween: { display: "flex", justifyContent: "space-between", alignItems: "baseline" },
  fromName: { fontWeight: 800, color: "#0b1f4a" },
  when: { color: "#6b7280", fontSize: 12, marginLeft: 8 },
  subject: { fontSize: 16, fontWeight: 800, marginTop: 6, color: "#0b1f4a" },
  snippet: {
    fontSize: 13,
    color: "#374151",
    marginTop: 4,
    overflow: "hidden",
    textOverflow: "ellipsis",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    whiteSpace: "normal",
  },

  detailCard: { display: "grid", gap: 6 },

  composeWrap: { display: "grid", gridTemplateColumns: "1fr", gap: 16 },

  formRow: { display: "grid", gap: 6 },
  label: { fontSize: 13, color: "#6b7280" },
  input: {
    border: "1px solid #9ca3af",
    borderRadius: 10,
    padding: "12px 14px",
    outline: "none",
    fontSize: 14,
    background: "#fff",
    color: "#111827",
  },

  primaryBtn: {
    background: "#1e90ff",
    color: "#fff",
    border: "none",
    borderRadius: 10,
    padding: "10px 16px",
    fontWeight: 800,
  },

  footer: { textAlign: "center", color: "#6b7280", marginTop: 18, fontSize: 12 },
};