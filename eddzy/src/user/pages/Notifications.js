
// File: ./user/pages/Notifications.js
import React, { useEffect, useMemo, useState } from "react";
import { BASE_URL } from "../../config";

export default function Notifications() {
  // State variables remain the same
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sendStatus, setSendStatus] = useState(null);
  const [activeTab, setActiveTab] = useState("inbox");
  const [selectedId, setSelectedId] = useState(null);
  const [senderName, setSenderName] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [hoveredId, setHoveredId] = useState(null);
  const [user, setUser] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [selectedAdmin, setSelectedAdmin] = useState("");
  const [colgAdmin, setColgAdmin] = useState(null);

  // Fetch user details on mount
  useEffect(() => {
    const fetchUser = async () => {
      try {
        // Try to get email from localStorage first
        let email = "";
        try {
          const raw = localStorage.getItem("user");
          if (raw) {
            const u = JSON.parse(raw);
            email = (u?.email || u?.Email || u?.EmailId || "").toLowerCase().trim();
          }
        } catch {}
        if (!email) {
          setUser(null);
          return;
        }
        // Fetch user details from backend
        const res = await fetch(`${BASE_URL}/api/auth/student-by-email?email=${encodeURIComponent(email)}`);
        if (!res.ok) {
          setUser(null);
          return;
        }
        const data = await res.json();
        setUser(data);
        // Log user details to console
        console.log("User details:", data);

        // Fetch colg_id from enroll table using email
        let colg_id = "";
        try {
          const enrollRes = await fetch(`${BASE_URL}/api/enroll?email=${encodeURIComponent(email)}`);
          if (enrollRes.ok) {
            const enrollData = await enrollRes.json();
            // If multiple enrollments, pick the first with a colg_id
            if (Array.isArray(enrollData) && enrollData.length > 0) {
              const found = enrollData.find(e => e.colg_id) || enrollData[0];
              colg_id = found.colg_id || "";
            }
          }
        } catch {}
        // Fetch admin for user's college if colg_id exists
        if (colg_id) {
          try {
            const adminRes = await fetch(`${BASE_URL}/api/admin-email?colg_id=${encodeURIComponent(colg_id)}`);
            if (adminRes.ok) {
              const adminData = await adminRes.json();
              setColgAdmin(adminData);
              setAdmins([adminData]); // Only show this admin in dropdown
              setSelectedAdmin(adminData.email);
            }
          } catch (e) {
            // Ignore admin fetch error
          }
        }
      } catch {
        setUser(null);
      }
    };
    fetchUser();
  }, []);

  // If no colgAdmin, fallback to all admins (for non-college users)
  useEffect(() => {
    if (!colgAdmin) {
      const fetchAdmins = async () => {
        try {
          const res = await fetch(`${BASE_URL}/api/auth/admins`);
          if (!res.ok) {
            setAdmins([]);
            return;
          }
          const data = await res.json();
          setAdmins(Array.isArray(data) ? data : []);
          if (data && data.length > 0) setSelectedAdmin(data[0].email);
        } catch {
          setAdmins([]);
        }
      };
      fetchAdmins();
    }
  }, [colgAdmin]);

  // Helper to get user email
  function getUserEmail() {
    if (user && user.email) return user.email.toLowerCase().trim();
    try {
      const raw = localStorage.getItem("user");
      if (raw) {
        const u = JSON.parse(raw);
        return (u?.email || u?.Email || u?.EmailId || "").toLowerCase().trim();
      }
    } catch {}
    return "";
  }

  // Fetch admin notifications for this user
  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      setSendStatus(null);
      try {
        const email = getUserEmail();
        if (!email) {
          setItems([]);
          setLoading(false);
          return;
        }

        // Fetch admin notifications for this user
        const res = await fetch(`${BASE_URL}/api/admin-notifications/user?email=${encodeURIComponent(email)}`);

        if (!res.ok) {
          throw new Error('Failed to fetch notifications');
        }

        const data = await res.json();

        // Transform data to match component expectations
        const transformedData = data.map(n => ({
          id: n.id,
          senderName: n.sender,
          subject: n.subject,
          body: n.body,
          when: n.created_at,
          isComposed: false,
          status: n.status,
          sentAt: n.sent_at
        }));

        setItems(transformedData);
      } catch (e) {
        setItems([]);
        setSendStatus({ error: true, message: "Could not load notifications." });
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, [user]);

  // Derived inbox list
  const inboxItems = useMemo(() => items, [items]);
  const list = inboxItems;
  const selected = useMemo(() => list.find((n) => n.id === selectedId) || null, [list, selectedId]);

  // When switching tabs, reset selection
  useEffect(() => {
    if (activeTab === "inbox") {
      setSelectedId(list[0]?.id ?? null);
    }
  }, [activeTab, list]);

  // Compose: send notification to selected admin (send to admin notification, not user notification)
  const canSend =
    (user?.username || senderName.trim()) && // Ensure user name is present (readonly field)
    subject.trim() &&
    body.trim() &&
    selectedAdmin;
  const handleSend = async () => {
    if (!canSend) return;
    setSendStatus(null);
    try {
      const userEmail = getUserEmail();
      if (!userEmail) {
        setSendStatus({ error: true, message: "User email not found. Please login." });
        return;
      }
      // Find selected admin object to get name/email
      const adminObj = admins.find(a => a.email === selectedAdmin);
      const recipientName = adminObj?.name || "Admin";
      const recipientEmail = adminObj?.email || selectedAdmin;
      // Use 'message' field for backend compatibility
      const payload = {
        recipients: [{ email: recipientEmail, name: recipientName }],
        subject: subject.trim(),
        message: body.trim(), // <-- use 'message' not 'body'
        sender: user?.username || senderName.trim() || userEmail,
      };
      const res = await fetch(`${BASE_URL}/api/send-user-notification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.msg || "Failed to send notification");
      }
      setSendStatus({ error: false, message: "Notification sent to admin." });
      setSenderName("");
      setSubject("");
      setBody("");
      setActiveTab("inbox");
    } catch (e) {
      setSendStatus({ error: true, message: e.message || "Failed to send notification" });
    }
  };

  // Styles
  const styles = {
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '20px',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif'"
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px',
      paddingBottom: '10px',
      borderBottom: '1px solid #eaeaea'
    },
    title: {
      fontSize: '28px',
      fontWeight: '600',
      color: '#2c3e50',
      margin: 0
    },
    userBadge: {
      backgroundColor: '#3498db',
      color: 'white',
      padding: '6px 12px',
      borderRadius: '20px',
      fontSize: '14px',
      fontWeight: '500'
    },
    tabs: {
      display: 'flex',
      borderBottom: '1px solid #dee2e6',
      marginBottom: '20px'
    },
    tab: {
      padding: '12px 20px',
      cursor: 'pointer',
      border: 'none',
      background: 'none',
      fontSize: '16px',
      fontWeight: '500',
      color: '#6c757d',
      borderBottom: '2px solid transparent',
      transition: 'all 0.3s ease'
    },
    activeTab: {
      color: '#3498db',
      borderBottom: '2px solid #3498db'
    },
    card: {
      backgroundColor: '#fff',
      borderRadius: '8px',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
      overflow: 'hidden'
    },
    cardHeader: {
      backgroundColor: '#3498db',
      color: 'white',
      padding: '15px 20px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    cardTitle: {
      margin: 0,
      fontSize: '18px',
      fontWeight: '600'
    },
    badge: {
      backgroundColor: 'rgba(255,255,255,0.3)',
      color: 'white',
      padding: '4px 10px',
      borderRadius: '12px',
      fontSize: '12px'
    },
    listContainer: {
      maxHeight: '500px',
      overflowY: 'auto'
    },
    listItem: {
      padding: '15px',
      borderBottom: '1px solid #f1f1f1',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
      textAlign: 'left',
      border: 'none',
      background: 'none',
      width: '100%'
    },
    listItemHover: {
      backgroundColor: '#f8f9fa'
    },
    listItemActive: {
      backgroundColor: '#e3f2fd',
      borderLeft: '4px solid #3498db'
    },
    listItemFailed: {
      borderLeft: '4px solid #e74c3c'
    },
    senderName: {
      fontWeight: '600',
      color: '#2c3e50'
    },
    date: {
      fontSize: '12px',
      color: '#6c757d'
    },
    subject: {
      fontWeight: '600',
      marginTop: '5px',
      color: '#2c3e50'
    },
    snippet: {
      color: '#6c757d',
      fontSize: '14px',
      marginTop: '5px',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    },
    statusIndicator: {
      display: 'flex',
      alignItems: 'center',
      marginTop: '8px',
      color: '#e74c3c',
      fontSize: '12px'
    },
    detailContainer: {
      padding: '20px',
      minHeight: '500px'
    },
    detailTitle: {
      fontSize: '22px',
      fontWeight: '600',
      color: '#2c3e50',
      marginBottom: '10px'
    },
    detailMeta: {
      marginBottom: '15px'
    },
    metaLabel: {
      fontSize: '12px',
      color: '#6c757d',
      marginBottom: '4px'
    },
    metaValue: {
      fontSize: '14px',
      color: '#2c3e50'
    },
    statusSuccess: {
      color: '#28a745',
      fontWeight: '600'
    },
    statusFailed: {
      color: '#dc3545',
      fontWeight: '600'
    },
    statusPending: {
      color: '#ffc107',
      fontWeight: '600'
    },
    messageBody: {
      backgroundColor: '#f8f9fa',
      padding: '15px',
      borderRadius: '8px',
      marginTop: '15px',
      lineHeight: '1.5'
    },
    formGroup: {
      marginBottom: '15px'
    },
    formLabel: {
      display: 'block',
      marginBottom: '5px',
      fontWeight: '500',
      color: '#495057'
    },
    formControl: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #ced4da',
      borderRadius: '4px',
      fontSize: '14px',
      transition: 'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out'
    },
    formSelect: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #ced4da',
      borderRadius: '4px',
      fontSize: '14px',
      backgroundColor: '#fff'
    },
    formTextarea: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #ced4da',
      borderRadius: '4px',
      fontSize: '14px',
      minHeight: '120px',
      resize: 'vertical'
    },
    btn: {
      padding: '10px 20px',
      border: 'none',
      borderRadius: '4px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.15s ease-in-out'
    },
    btnPrimary: {
      backgroundColor: '#3498db',
      color: 'white'
    },
    btnPrimaryHover: {
      backgroundColor: '#2980b9'
    },
    btnPrimaryDisabled: {
      backgroundColor: '#a5c6ec',
      cursor: 'not-allowed'
    },
    alert: {
      padding: '12px 15px',
      borderRadius: '4px',
      marginBottom: '15px'
    },
    alertSuccess: {
      backgroundColor: '#d4edda',
      color: '#155724',
      border: '1px solid #c3e6cb'
    },
    alertDanger: {
      backgroundColor: '#f8d7da',
      color: '#721c24',
      border: '1px solid #f5c6cb'
    },
    emptyState: {
      textAlign: 'center',
      padding: '40px 20px',
      color: '#6c757d'
    },
    emptyStateIcon: {
      fontSize: '48px',
      color: '#dee2e6',
      marginBottom: '15px'
    },
    loadingState: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px'
    },
    spinner: {
      width: '40px',
      height: '40px',
      border: '4px solid rgba(0,0,0,0.1)',
      borderRadius: '50%',
      borderTopColor: '#3498db',
      animation: 'spin 1s ease-in-out infinite'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Notifications</h2>
        <span style={styles.userBadge}>
          {user?.username
            ? `Welcome, ${user.username} (${user.email})`
            : `Your Email: ${getUserEmail() || "Not logged in"}`}
        </span>
      </div>
      
      {/* Tabs */}
      <div style={styles.tabs}>
        <button 
          style={{...styles.tab, ...(activeTab === "inbox" ? styles.activeTab : {})}}
          onClick={() => setActiveTab("inbox")}
        >
          Inbox ({inboxItems.length})
        </button>
        <button 
          style={{...styles.tab, ...(activeTab === "compose" ? styles.activeTab : {})}}
          onClick={() => setActiveTab("compose")}
        >
          Contact Admin
        </button>
      </div>
      
      {activeTab === "inbox" ? (
        // Two-pane layout
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h5 style={styles.cardTitle}>Inbox</h5>
            <span style={styles.badge}>{inboxItems.length} messages</span>
          </div>
          
          <div className="row g-0">
            {/* List */}
            <div className="col-md-5 border-end">
              <div style={styles.listContainer}>
                {loading ? (
                  <div style={styles.loadingState}>
                    <div style={styles.spinner}></div>
                    <p>Loading notifications...</p>
                  </div>
                ) : list.length === 0 ? (
                  <div style={styles.emptyState}>
                    <div style={styles.emptyStateIcon}>
                      <i className="fas fa-inbox"></i>
                    </div>
                    <p>No messages.</p>
                  </div>
                ) : (
                  list.map((n) => {
                    const isActive = n.id === selectedId;
                    const isHover = n.id === hoveredId;
                    const fromDisplay = n.senderName;
                    const when = new Date(n.when).toLocaleString();
                    
                    return (
                      <button
                        key={n.id}
                        style={{
                          ...styles.listItem,
                          ...(isActive ? styles.listItemActive : {}),
                          ...(isHover ? styles.listItemHover : {}),
                          ...(n.status === 'failed' ? styles.listItemFailed : {})
                        }}
                        onMouseEnter={() => setHoveredId(n.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onClick={() => setSelectedId(n.id)}
                      >
                        <div style={{display: 'flex', justifyContent: 'space-between'}}>
                          <div style={styles.senderName}>{fromDisplay}</div>
                          <div style={styles.date}>{when}</div>
                        </div>
                        <div style={styles.subject}>{n.subject}</div>
                        <div style={styles.snippet}>{n.body}</div>
                        
                        {/* Status indicator */}
                        {n.status === 'failed' && (
                          <div style={styles.statusIndicator}>
                            <i className="fas fa-exclamation-circle me-1"></i>
                            <span>Failed to deliver</span>
                          </div>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
            
            {/* Detail */}
            <div className="col-md-7">
              <div style={styles.detailContainer}>
                {!selected ? (
                  <div style={styles.emptyState}>
                    <div style={styles.emptyStateIcon}>
                      <i className="fas fa-envelope-open"></i>
                    </div>
                    <p>Select a message to view.</p>
                  </div>
                ) : (
                  <div>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px'}}>
                      <h4 style={styles.detailTitle}>{selected.subject}</h4>
                      <div style={styles.date}>{new Date(selected.when).toLocaleString()}</div>
                    </div>
                    
                    <div style={styles.detailMeta}>
                      <div style={styles.metaLabel}>Sender</div>
                      <div style={styles.metaValue}>{selected.senderName}</div>
                    </div>
                    
                    {/* Status information */}
                    <div style={styles.detailMeta}>
                      <div style={styles.metaLabel}>Status</div>
                      <div style={{
                        ...styles.metaValue,
                        ...(selected.status === 'sent' ? styles.statusSuccess : 
                           selected.status === 'failed' ? styles.statusFailed : 
                           styles.statusPending)
                      }}>
                        {selected.status === 'sent' ? 'Delivered' : 
                         selected.status === 'failed' ? 'Failed to deliver' : 
                         'Pending delivery'}
                      </div>
                      {selected.sentAt && (
                        <div style={{fontSize: '12px', color: '#6c757d'}}>
                          Sent at: {new Date(selected.sentAt).toLocaleString()}
                        </div>
                      )}
                    </div>
                    
                    <div style={styles.messageBody}>
                      <p style={{margin: 0}}>{selected.body}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Compose Tab
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h5 style={styles.cardTitle}>Contact Admin</h5>
          </div>
          <div style={{padding: '20px'}}>
            <form>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Your Name</label>
                <input
                  type="text"
                  style={styles.formControl}
                  placeholder="Enter your name"
                  value={user?.username || ""}
                  disabled // User cannot change their name
                  readOnly
                />
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>To Admin</label>
                <select
                  style={styles.formSelect}
                  value={selectedAdmin}
                  onChange={(e) => setSelectedAdmin(e.target.value)}
                  disabled={admins.length === 1} // If only one admin, disable dropdown
                >
                  {admins.length === 0 && <option value="">No admins found</option>}
                  {admins.map((admin) => (
                    <option key={admin.email} value={admin.email}>
                      {admin.name
                        ? `${admin.name} (${admin.email})`
                        : admin.email}
                    </option>
                  ))}
                </select>
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Subject</label>
                <input
                  type="text"
                  style={styles.formControl}
                  placeholder="Enter subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Message</label>
                <textarea
                  style={styles.formTextarea}
                  placeholder="Enter your message"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                ></textarea>
              </div>
              
              {sendStatus && (
                <div style={{
                  ...styles.alert,
                  ...(sendStatus.error ? styles.alertDanger : styles.alertSuccess)
                }}>
                  {sendStatus.message}
                </div>
              )}
              
              <button
                type="button"
                style={{
                  ...styles.btn,
                  ...styles.btnPrimary,
                  ...(!canSend ? styles.btnPrimaryDisabled : {})
                }}
                disabled={!canSend}
                onClick={handleSend}
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      )}
      
      {/* Add CSS animation for spinner */}
      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
