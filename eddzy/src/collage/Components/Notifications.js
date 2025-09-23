
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Notifications.css";
import Sidebar from "./Sidebar";
import { BASE_URL } from "../../config";

// Helper function to get phone number from user data
const pickPhone = (row) => {
  // Direct common keys first
  const direct = row.phone ?? row.Phone ?? row.mobile ?? row.Mobile ??
    row.phoneNumber ?? row.PhoneNumber ?? row.mobileNumber ?? row.MobileNumber ??
    row.contact ?? row.Contact ?? row.contact_no ?? row.ContactNo ?? row.ContactNumber ??
    row.phone_no ?? row.mobile_no ?? row.PhoneNo ?? row.MobileNo ??
    row.contactnumber ?? row.Contact_Number;
  if (direct) return String(direct);
  // Scan object keys to catch variants like 'Mobile No', 'Phone No'
  for (const [key, val] of Object.entries(row)) {
    if (val == null || val === '') continue;
    const nk = key.toLowerCase().replace(/[^a-z0-9]/g, '');
    // Exclude guardian/parent numbers
    if (nk.includes('father') || nk.includes('mother') || nk.includes('guardian') || nk.includes('parent')) continue;
    if (nk.includes('mobile')) return String(val);
  }
  for (const [key, val] of Object.entries(row)) {
    if (val == null || val === '') continue;
    const nk = key.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (nk.includes('father') || nk.includes('mother') || nk.includes('guardian') || nk.includes('parent')) continue;
    if (nk.includes('phone') || nk.includes('contact')) return String(val);
  }
  return '';
};

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [tab, setTab] = useState("all");
  const [showSendForm, setShowSendForm] = useState(false);
  const [sendFrom, setSendFrom] = useState("");
  const [sendTo, setSendTo] = useState("");
  const [sendSubject, setSendSubject] = useState("");
  const [sendMessage, setSendMessage] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [collegeUsers, setCollegeUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [error, setError] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [sendStatus, setSendStatus] = useState(null);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [adminNotifications, setAdminNotifications] = useState([]);
  const [superadminNotifications, setSuperadminNotifications] = useState([]);
  const [studentNotifications, setStudentNotifications] = useState([]);
  const [notifSearch, setNotifSearch] = useState("");
  const fileInputRef = React.useRef();
  const navigate = useNavigate();

  // Font Awesome
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css";
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  // Add this useEffect to fetch admin profile and set sendFrom
useEffect(() => {
  const loadAdminProfile = () => {
    try {
      const adminProfile = JSON.parse(localStorage.getItem('adminProfile'));
      if (adminProfile) {
        // Try multiple possible fields for the admin name
        const adminName = adminProfile.name || 
                         adminProfile.Name || 
                         adminProfile.admin_name || 
                         adminProfile.AdminName || 
                         adminProfile.username || 
                         adminProfile.Username || 
                         'Admin';
        setSendFrom(adminName);
      }
    } catch (error) {
      console.error('Error loading admin profile:', error);
    }
  };
  
  loadAdminProfile();
}, []);

  // Fetch all notification types and store separately
  const fetchAllNotifications = async () => {
    setLoadingNotifications(true);
    try {
      const baseUrl = process.env.REACT_APP_API_BASE_URL || BASE_URL;
      // Get admin email from localStorage for student→admin notifications
      let adminEmail = "";
      try {
        const raw = localStorage.getItem("adminProfile");
        if (raw) {
          const ap = JSON.parse(raw);
          adminEmail = ap?.email || "";
        }
      } catch {}
      // Fetch all in parallel
      const [
        adminRes,
        superadminRes,
        studentRes,
      ] = await Promise.all([
        fetch(`${baseUrl}/api/admin-notifications?all=1`), // fetch all, not just sent
        fetch(`${baseUrl}/api/notifications`),
        adminEmail ? fetch(`${baseUrl}/api/user-notifications?email=${encodeURIComponent(adminEmail)}`) : Promise.resolve({ ok: false }),
      ]);
      const adminData = adminRes.ok ? await adminRes.json() : [];
      const superadminData = superadminRes.ok ? await superadminRes.json() : [];
      const studentData = studentRes.ok ? await studentRes.json() : [];

      setAdminNotifications(
        adminData
          .filter(n => n.status === 'sent')
          .map(n => ({
            id: `admin-${n.id}`,
            type: "Admin",
            sender: n.sender,
            subject: n.subject,
            body: n.subject, // or n.body if you want
            date: new Date(n.created_at).toLocaleString(),
            totalRecipients: n.total_recipients,
            failedCount: n.failed_count,
          }))
      );
      setSuperadminNotifications(
        superadminData.map(n => ({
          id: `superadmin-${n.id}`,
          type: "Superadmin",
          sender: "Superadmin",
          subject: n.subject,
          body: n.body,
          date: new Date(n.created_at).toLocaleString(),
        }))
      );
      // Student tab: show admin_notifications with status 'received'
      setStudentNotifications(
        adminData
          .filter(n => n.status === 'received')
          .map(n => ({
            id: `student-${n.id}`,
            type: "Student",
            sender: n.sender,
            subject: n.subject,
            body: n.body,
            date: new Date(n.created_at).toLocaleString(),
          }))
      );
    } catch (error) {
      setAdminNotifications([]);
      setSuperadminNotifications([]);
      setStudentNotifications([]);
    } finally {
      setLoadingNotifications(false);
    }
  };

  // Fetch notifications on mount
  useEffect(() => {
    fetchAllNotifications();
  }, []);

  // Get current user's college and fetch users
useEffect(() => {
  const loadUsers = async () => {
    setLoadingUsers(true);
    setError(null);
    try {
      const baseUrl = process.env.REACT_APP_API_BASE_URL || BASE_URL;
      console.log("Loading users from:", `${baseUrl}/api/enroll`);
      
      // Read admin profile from localStorage to get registered colg_id and name
      let adminColgId = null;
      let adminName = null;
      try {
        const raw = localStorage.getItem('adminProfile');
        if (raw) {
          const ap = JSON.parse(raw);
          adminColgId = ap?.colg_id || ap?.ColgId || ap?.colgId || null;
          adminName = ap?.name || ap?.Name || ap?.admin_name || ap?.AdminName || null;
        }
      } catch (e) {
        console.error("Error reading admin profile from localStorage:", e);
      }
      
      // Set sendFrom if we have the admin name and it's not already set
      if (adminName && !sendFrom) {
        setSendFrom(adminName);
      }
      
      // Rest of the loadUsers function remains the same...
      const res = await fetch(`${baseUrl}/api/enroll`);
      if (!res.ok) {
        throw new Error(`Failed to fetch users: ${res.status} ${res.statusText}`);
      }
      const rows = await res.json();
      console.log("Users loaded:", rows.length);
      
      // Filter by admin's colg_id if available
      const filtered = Array.isArray(rows) && adminColgId != null
        ? rows.filter((r) => {
          const val = r.colg_id ?? r.ColgId ?? r.colgID ?? r.college_id ?? r.collegeId;
          if (val == null) return false;
          return String(val).trim() === String(adminColgId).trim();
        })
        : rows;
      console.log("Filtered users:", filtered.length);
      
      // Format users to match component expectations
      const formattedUsers = filtered.map((user) => {
        // Try multiple possible schema keys for email with better validation
        let email = user.email || user.Email || user.EmailId || user.email_id ||
          user.contact_email || user.ContactEmail || user.user_email ||
          user.UserEmail || user.emailAddress || user.EmailAddress || '-';
        // Clean up the email if it exists
        if (email !== '-') {
          email = email.trim().toLowerCase();
        }
        const contact = pickPhone(user);
        // Name handling: prefer separate fields, otherwise split a combined name
        const Fname = user.Fname || user.fname || user.first_name || user.firstname ||
          user.firstName || user.FirstName || user.first || user.First || '';
        const Lname = user.Lname || user.lname || user.last_name || user.lastname ||
          user.lastName || user.LastName || user.last || user.Last || '';
        return {
          id: user.id,
          Fname: Fname,
          Lname: Lname,
          Email: email,
          Phone: contact || '-',
          college: user.colg_id || user.ColgId || null
        };
      });
      setCollegeUsers(formattedUsers);
      if (formattedUsers.length === 0) {
        setError("No users found for your college");
      }
    } catch (error) {
      console.error('Error loading users:', error);
      setError('Failed to load users. Please try again.');
      setCollegeUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  };
  
  loadUsers();
}, [sendFrom]);

  // Separate state for main search and notification container search
  const [mainSearch, setMainSearch] = useState("");

  // Tab filtering (use notifSearch for filtering notifications)
  const filteredAll = [
    ...adminNotifications,
    ...superadminNotifications,
    ...studentNotifications,
  ].filter(n =>
    (n.subject?.toLowerCase().includes(notifSearch.toLowerCase()) ||
     n.body?.toLowerCase().includes(notifSearch.toLowerCase()) ||
     n.sender?.toLowerCase().includes(notifSearch.toLowerCase()) ||
     n.type?.toLowerCase().includes(notifSearch.toLowerCase()))
  ).sort((a, b) => new Date(b.date) - new Date(a.date));

  const filteredSuperadmin = superadminNotifications.filter(n =>
    n.subject?.toLowerCase().includes(notifSearch.toLowerCase()) ||
    n.body?.toLowerCase().includes(notifSearch.toLowerCase())
  );
  const filteredAdmin = adminNotifications.filter(n =>
    n.subject?.toLowerCase().includes(notifSearch.toLowerCase()) ||
    n.body?.toLowerCase().includes(notifSearch.toLowerCase())
  );
  // Student tab now shows only admin_notifications with status 'received'
  const filteredStudent = studentNotifications.filter(n =>
    n.subject?.toLowerCase().includes(notifSearch.toLowerCase()) ||
    n.body?.toLowerCase().includes(notifSearch.toLowerCase())
  );

  // Actions
  const toggleStar = id => setNotifications(notifications.map(n => n.id === id ? { ...n, starred: !n.starred } : n));
  const toggleFavorite = id => setNotifications(notifications.map(n => n.id === id ? { ...n, favorite: !n.favorite } : n));
  const archive = id => setNotifications(notifications.map(n => n.id === id ? { ...n, archived: !n.archived } : n));
  const remove = id => setNotifications(notifications.filter(n => n.id !== id));

  // Mark notification as read/unread
  const toggleRead = id => setNotifications(
    notifications.map(n => n.id === id ? { ...n, read: !n.read } : n)
  );

  // Handle user selection
  const handleUserSelect = (userId) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  // Select all users
  const selectAllUsers = () => {
    if (selectedUsers.length === collegeUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(collegeUsers.map(user => user.id));
    }
  };

  // Icon actions
  const handleIcon = async (type) => {
    if (type === "emoji") {
      let emoji = "😀";
      if (window.showPicker) {
        window.showPicker();
      } else {
        emoji = window.prompt("Enter emoji to insert:", "😀") || "";
      }
      setSendMessage(msg => msg + " " + emoji);
    }
    if (type === "attach") {
      fileInputRef.current && fileInputRef.current.click();
    }
    if (type === "link") {
      const url = window.prompt("Enter link URL:");
      if (url) setSendMessage(msg => msg + ` [Link: ${url}]`);
    }
    if (type === "image") {
      const url = window.prompt("Enter image URL:");
      if (url) setSendMessage(msg => msg + ` [Image: ${url}]`);
    }
    if (type === "lock") {
      setIsPrivate(flag => {
        if (!flag) setSendMessage(msg => msg + " [Private]");
        else setSendMessage(msg => msg.replace(/\s*\[Private\]/g, ""));
        return !flag;
      });
    }
    if (type === "clear") {
      setSendFrom("");
      setSendTo("Super Admin");
      setSendSubject("");
      setSendMessage("");
      setIsPrivate(false);
      setSelectedUsers([]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setSendMessage(msg => msg + ` [Attachment: ${e.target.files[0].name}]`);
    }
  };

  // Test email configuration
  const testEmailConfig = async () => {
    setIsSending(true);
    setSendStatus(null);
    try {
      const baseUrl = process.env.REACT_APP_API_BASE_URL || BASE_URL;
      console.log("Testing email configuration at:", `${baseUrl}/api/test-email`);
      const response = await fetch(`${baseUrl}/api/test-email`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.msg || 'Failed to test email configuration');
      }
      const data = await response.json();
      console.log("Email configuration test result:", data);
      setSendStatus({
        success: true,
        message: data.msg
      });
    } catch (error) {
      console.error('Error testing email configuration:', error);
      setSendStatus({
        success: false,
        message: error.message || 'Failed to test email configuration'
      });
    } finally {
      setIsSending(false);
    }
  };

  // Test route
  const testRoute = async () => {
    try {
      const baseUrl = process.env.REACT_APP_API_BASE_URL || BASE_URL;
      console.log("Testing route at:", `${baseUrl}/api/test`);
      const response = await fetch(`${baseUrl}/api/test`);
      if (!response.ok) {
        throw new Error(`Route test failed (${response.status})`);
      }
      const data = await response.json();
      console.log('Route test result:', data);
      setSendStatus({ success: true, message: data.msg });
    } catch (error) {
      console.error('Route test error:', error);
      setSendStatus({
        success: false,
        message: `Route test failed: ${error.message}`
      });
    }
  };

  // Send notification
  const handleSend = async () => {
    if (!sendFrom || !sendMessage) return;
    if (sendTo === "User" && selectedUsers.length === 0) {
      alert("Please select at least one user");
      return;
    }
    setIsSending(true);
    setSendStatus(null);
    try {
      // Get email addresses of selected users
      const recipients = selectedUsers.map(userId => {
        const user = collegeUsers.find(u => u.id === userId);
        return {
          email: user.Email,
          name: `${user.Fname} ${user.Lname}`
        };
      });

      // Filter out invalid emails
      const validRecipients = recipients.filter(user => {
        if (!user.email || user.email.trim() === '' || user.email === '-') {
          console.log(`Invalid email for user ${user.name}:`, user.email);
          return false;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(user.email)) {
          console.log(`Invalid email format for user ${user.name}:`, user.email);
          return false;
        }
        return true;
      });

      if (validRecipients.length === 0) {
        throw new Error("No valid email addresses found for selected users");
      }

      const baseUrl = process.env.REACT_APP_API_BASE_URL || BASE_URL;
      // --- Pass toType: 'student' when admin sends to student ---
      const response = await fetch(`${baseUrl}/api/send-user-notification`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipients: validRecipients,
          subject: sendSubject,
          message: sendMessage,
          sender: sendFrom,
          toType: 'student'
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.msg || `Failed to send notification (${response.status})`);
      }

      const data = await response.json();
      setSendStatus({ success: true, message: data.msg });

      // Reset form
      setShowSendForm(false);
      setSendFrom("");
      setSendTo("Super Admin");
      setSendSubject("");
      setSendMessage("");
      setIsPrivate(false);
      setSelectedUsers([]);

      // Refetch notifications to get the latest
      fetchAllNotifications();
    } catch (error) {
      console.error('Error sending notification:', error);
      setSendStatus({
        success: false,
        message: error.message || 'Failed to send notification. Please try again.'
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="dashboard-root">
      <Sidebar />
      <main className="main-content">
        <header className="main-header">
          <h1 className="notif-heading">Notifications</h1>
          <div className="main-actions">
            <button onClick={fetchAllNotifications} title="Refresh Notifications" disabled={loadingNotifications}>
              {loadingNotifications ? (
                <i className="fa-solid fa-spinner fa-spin"></i>
              ) : (
                <i className="fa-solid fa-sync"></i>
              )}
            </button>
            <button>
              <i className="fa-solid fa-bell"></i>
            </button>
            <button onClick={() => navigate("/college/profile")}>
              <i className="fa-solid fa-user"></i>
            </button>
          </div>
        </header>
        <section className="main-section">
          <div className="notif-card">
            <div className="notif-header-row notif-heading-gap">
              <div className="notif-title">
                <i className="fa-solid fa-bell"></i>
                <span>Notifications</span>
              </div>
              <span className="notif-count">
                {tab === "all"
                  ? filteredAll.length
                  : tab === "superadmin"
                  ? filteredSuperadmin.length
                  : tab === "admin"
                  ? filteredAdmin.length
                  : filteredStudent.length
                } Notification{(tab === "all"
                  ? filteredAll.length
                  : tab === "superadmin"
                  ? filteredSuperadmin.length
                  : tab === "admin"
                  ? filteredAdmin.length
                  : filteredStudent.length) !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="notif-tabs notif-heading-gap">
              <button className={tab === "all" ? "active" : ""} onClick={() => setTab("all")}>
                All
              </button>
              <button className={tab === "superadmin" ? "active" : ""} onClick={() => setTab("superadmin")}>
                Superadmin
              </button>
              <button className={tab === "admin" ? "active" : ""} onClick={() => setTab("admin")}>
                Admin
              </button>
              <button className={tab === "student" ? "active" : ""} onClick={() => setTab("student")}>
                Student
              </button>
            </div>
            <div className="notif-list-header notif-heading-gap">
              <div className="notif-list-search-plus">
                <input
                  className="notif-search"
                  type="text"
                  placeholder="Search notifications..."
                  value={notifSearch}
                  onChange={e => setNotifSearch(e.target.value)}
                />
                {tab === "admin" && (
                  <button
                    className="notif-send-btn"
                    title="Send Notification"
                    onClick={() => setShowSendForm(!showSendForm)}
                  >
                    <i className="fa-solid fa-plus"></i>
                  </button>
                )}
              </div>
            </div>
            {/* Compose form only in Admin tab */}
            {tab === "admin" && showSendForm && (
              <div className="notif-send-inline-container notif-send-form-better">
                <div className="notif-send-inline-header">
                  <span>New Message</span>
                  <div className="notif-send-inline-header-icons">
                    <button className="notif-send-inline-close" onClick={() => setShowSendForm(false)}>
                      <i className="fa-solid fa-xmark"></i>
                    </button>
                  </div>
                </div>
                <form
                  className="notif-send-form-fields"
                  onSubmit={e => { e.preventDefault(); handleSend(); }}
                  autoComplete="off"
                >
                  <div className="notif-send-form-row notif-form-gap-col">
                    <label className="notif-send-inline-label notif-form-label-gap">From</label>
                    <input
                      className="notif-send-inline-from"
                      type="text"
                      value={sendFrom}
                      onChange={e => setSendFrom(e.target.value)}
                      placeholder="Your Name"
                      required
                    />
                  </div>
                  <div className="notif-send-form-row notif-form-gap-col">
                    <label className="notif-send-inline-label notif-form-label-gap">To</label>
                    <div className="notif-send-to-row">
                      <div className="notif-send-to-buttons">
                        <button
                          type="button"
                          className={sendTo === "User" ? "active" : ""}
                          onClick={() => setSendTo("User")}
                        >
                          User
                        </button>
                        <button
                          type="button"
                          className={sendTo === "Campus1" ? "active" : ""}
                          onClick={() => setSendTo("Campus1")}
                        >
                          Campus1
                        </button>
                      </div>
                      {sendTo === "User" && (
                        <div className="notif-send-users-container">
                          <div className="notif-send-users-list-container">
                            {loadingUsers ? (
                              <div className="notif-send-loading">
                                <i className="fa-solid fa-spinner fa-spin"></i>
                                <p>Loading users...</p>
                              </div>
                            ) : error ? (
                              <div className="notif-send-error">
                                <i className="fa-solid fa-exclamation-circle"></i>
                                <p>{error}</p>
                                <div className="notif-send-error-actions">
                                  <button
                                    type="button"
                                    className="notif-send-retry-btn"
                                    onClick={() => {
                                      setLoadingUsers(true);
                                      setError(null);
                                      // Reload users
                                      const loadUsers = async () => {
                                        try {
                                          const baseUrl = process.env.REACT_APP_API_BASE_URL || BASE_URL;
                                          const res = await fetch(`${baseUrl}/api/enroll`);
                                          if (!res.ok) throw new Error(`Failed to fetch users: ${res.status} ${res.statusText}`);
                                          const rows = await res.json();
                                          // Read admin profile from localStorage
                                          let adminColgId = null;
                                          try {
                                            const raw = localStorage.getItem('adminProfile');
                                            if (raw) {
                                              const ap = JSON.parse(raw);
                                              adminColgId = ap?.colg_id || ap?.ColgId || ap?.colgId || null;
                                            }
                                          } catch (e) {
                                            console.error("Error reading admin profile:", e);
                                          }
                                          // Filter by admin's colg_id if available
                                          const filtered = Array.isArray(rows) && adminColgId != null
                                            ? rows.filter((r) => {
                                              const val = r.colg_id ?? r.ColgId ?? r.colgID ?? r.college_id ?? r.collegeId;
                                              if (val == null) return false;
                                              return String(val).trim() === String(adminColgId).trim();
                                            })
                                            : rows;
                                          // Format users
                                          const formattedUsers = filtered.map((user) => {
                                            const email = user.email || user.Email || user.EmailId || user.email_id || '-';
                                            const contact = pickPhone(user);
                                            const Fname = user.Fname || user.fname || user.first_name || user.firstname || user.firstName || user.FirstName || '';
                                            const Lname = user.Lname || user.lname || user.last_name || user.lastname || user.lastName || user.LastName || '';
                                            return {
                                              id: user.id,
                                              Fname: Fname,
                                              Lname: Lname,
                                              Email: email,
                                              Phone: contact || '-',
                                              college: user.colg_id || user.ColgId || null
                                            };
                                          });
                                          setCollegeUsers(formattedUsers);
                                          if (formattedUsers.length === 0) {
                                            setError("No users found for your college");
                                          }
                                        } catch (error) {
                                          console.error('Error loading users:', error);
                                          setError('Failed to load users. Please try again.');
                                          setCollegeUsers([]);
                                        } finally {
                                          setLoadingUsers(false);
                                        }
                                      };
                                      loadUsers();
                                    }}
                                  >
                                    Retry
                                  </button>
                                </div>
                              </div>
                            ) : collegeUsers.length === 0 ? (
                              <div className="notif-send-no-users">
                                <i className="fa-solid fa-exclamation-circle"></i>
                                <p>No users found.</p>
                              </div>
                            ) : (
                              <>
                                <div className="notif-send-select-all">
                                  <input
                                    type="checkbox"
                                    id="select-all-users"
                                    checked={selectedUsers.length === collegeUsers.length}
                                    onChange={selectAllUsers}
                                  />
                                  <label htmlFor="select-all-users">Select All ({collegeUsers.length} users)</label>
                                </div>
                                <div className="notif-send-users-list">
                                  {collegeUsers.map(user => (
                                    <div key={user.id} className="notif-send-user-item">
                                      <input
                                        type="checkbox"
                                        id={`user-${user.id}`}
                                        checked={selectedUsers.includes(user.id)}
                                        onChange={() => handleUserSelect(user.id)}
                                      />
                                      <label htmlFor={`user-${user.id}`}>
                                        <div className="user-info">
                                          <div className="user-name">{user.Fname} {user.Lname}</div>
                                          <div className="user-email">{user.Email !== '-' ? user.Email : 'No email'}</div>
                                        </div>
                                      </label>
                                    </div>
                                  ))}
                                </div>
                                <div className="notif-send-users-selected">
                                  {selectedUsers.length} user(s) selected
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                      {sendTo === "Campus1" && (
                        <span className="notif-send-inline-to-selected">Campus1</span>
                      )}
                    </div>
                  </div>
                  <div className="notif-send-form-row notif-form-gap-col">
                    <label className="notif-send-inline-label notif-form-label-gap">Subject</label>
                    <input
                      className="notif-send-inline-subject"
                      type="text"
                      value={sendSubject}
                      onChange={e => setSendSubject(e.target.value)}
                      placeholder="Subject"
                    />
                  </div>
                  <div className="notif-send-form-row notif-form-gap-col">
                    <label className="notif-send-inline-label notif-form-label-gap">Message</label>
                    <textarea
                      className="notif-send-inline-message"
                      value={sendMessage}
                      onChange={e => setSendMessage(e.target.value)}
                      placeholder="Type your message..."
                      rows={6}
                      required
                    />
                  </div>
                  {sendStatus && (
                    <div className={`notif-send-status ${sendStatus.success ? 'success' : 'error'}`}>
                      <i className={`fa-solid ${sendStatus.success ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
                      {sendStatus.message}
                    </div>
                  )}
                  <div className="notif-send-inline-footer notif-form-footer-gap">
                    <button
                      className="notif-send-inline-send"
                      type="submit"
                      disabled={isSending}
                    >
                      {isSending ? (
                        <>
                          <i className="fa-solid fa-spinner fa-spin"></i> Sending...
                        </>
                      ) : 'Send'}
                    </button>
                    <button
                      type="button"
                      className="notif-test-email-btn"
                      onClick={testEmailConfig}
                      disabled={isSending}
                    >
                      Test Email
                    </button>
                    <button
                      type="button"
                      className="notif-test-route-btn"
                      onClick={testRoute}
                      disabled={isSending}
                    >
                      Test Route
                    </button>
                    <div className="notif-send-inline-footer-icons">
                      <i className="fa-regular fa-face-smile" title="Add Emoji" onClick={() => handleIcon("emoji")}></i>
                      <i className="fa-solid fa-paperclip" title="Attach File" onClick={() => handleIcon("attach")}></i>
                      <input
                        type="file"
                        ref={fileInputRef}
                        style={{ display: "none" }}
                        onChange={handleFileChange}
                      />
                      <i className="fa-solid fa-link" title="Insert Link" onClick={() => handleIcon("link")}></i>
                      <i className="fa-regular fa-image" title="Insert Image" onClick={() => handleIcon("image")}></i>
                      <i
                        className={`fa-solid fa-lock${isPrivate ? " active" : ""}`}
                        title="Mark as Private"
                        onClick={() => handleIcon("lock")}
                        style={{ color: isPrivate ? "#1976d2" : undefined }}
                      ></i>
                      <i className="fa-solid fa-trash" title="Clear" onClick={() => handleIcon("clear")}></i>
                    </div>
                  </div>
                </form>
              </div>
            )}
            <ul className="notif-list gmail-style-list">
              {loadingNotifications ? (
                <li className="notif-empty">
                  <div className="notif-send-loading">
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    <p>Loading notifications...</p>
                  </div>
                </li>
              ) : (
                // --- FIX: Use correct filtered array for each tab ---
                (tab === "all" ? filteredAll :
                 tab === "superadmin" ? filteredSuperadmin :
                 tab === "admin" ? filteredAdmin :
                 filteredStudent
                ).length === 0 ? (
                  <li className="notif-empty">No notifications found.</li>
                ) : (
                  // --- FIX: Use correct filtered array for each tab ---
                  (tab === "all" ? filteredAll :
                   tab === "superadmin" ? filteredSuperadmin :
                   tab === "admin" ? filteredAdmin :
                   filteredStudent
                  ).map(n => (
                    <li className="notif-item gmail-style-item" key={n.id}>
                      <div className="notif-gmail-avatar">
                        {n.type === "Admin" && <i className="fa-solid fa-user-circle"></i>}
                        {n.type === "Superadmin" && <i className="fa-solid fa-user-shield"></i>}
                        {n.type === "Student" && <i className="fa-solid fa-user-graduate"></i>}
                      </div>
                      <div className="notif-gmail-content">
                        <div className="notif-gmail-header">
                          <span className="notif-gmail-title">
                            <strong>{n.sender}</strong>
                            <span className="notif-recipient" style={{ marginLeft: 8 }}>
                              {n.type}
                              {n.totalRecipients && (
                                <>
                                  <i className="fa-solid fa-arrow-right"></i> {n.totalRecipients} recipients
                                </>
                              )}
                            </span>
                          </span>
                          <span className="notif-date">{n.date}</span>
                        </div>
                        <div className="notif-message">
                          <div><strong>{n.subject}</strong></div>
                          <div>{n.body}</div>
                          {n.failedCount > 0 && (
                            <div className="notif-failed-count">
                              <i className="fa-solid fa-exclamation-circle"></i> Failed to send to {n.failedCount} recipients
                            </div>
                          )}
                        </div>
                      </div>
                    </li>
                  ))
                )
              )}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Notifications;
