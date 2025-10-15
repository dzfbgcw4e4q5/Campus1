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
  const [superadminEmails, setSuperadminEmails] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [error, setError] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [sendStatus, setSendStatus] = useState(null);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [adminNotifications, setAdminNotifications] = useState([]);
  const [superadminNotifications, setSuperadminNotifications] = useState([]);
  const [userNotifications, setUserNotifications] = useState([]);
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

  // Fetch superadmin emails
  useEffect(() => {
    const fetchSuperadminEmails = async () => {
      try {
        const baseUrl = process.env.REACT_APP_API_BASE_URL || BASE_URL;
        const response = await fetch(`${baseUrl}/api/superadmin-emails`);
        if (response.ok) {
          const data = await response.json();
          setSuperadminEmails(data);
          console.log('Superadmin emails loaded:', data);
        } else {
          console.error('Failed to fetch superadmin emails');
        }
      } catch (error) {
        console.error('Error fetching superadmin emails:', error);
      }
    };

    fetchSuperadminEmails();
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
      
      console.log('Fetching notifications for admin:', adminEmail);
      
      // Fetch all notification types in parallel
      const [
        adminRes,          // Admin-sent notifications
        superadminRes,     // Superadmin notifications
        userRes,           // User-sent notifications to admin
      ] = await Promise.all([
        fetch(`${baseUrl}/api/admin-notifications?all=1`),
        fetch(`${baseUrl}/api/notifications`),
        fetch(`${baseUrl}/api/admin-notifications/user?email=${encodeURIComponent(adminEmail)}`),
      ]);
      
      const adminData = adminRes.ok ? await adminRes.json() : [];
      const superadminData = superadminRes.ok ? await superadminRes.json() : [];
      const userData = userRes.ok ? await userRes.json() : [];

      console.log('Admin notifications:', adminData);
      console.log('Superadmin notifications:', superadminData);
      console.log('User notifications:', userData);

      // Process admin notifications (sent by admin)
      setAdminNotifications(
        adminData
          .filter(n => n.status === 'sent')
          .map(n => {
            console.log('Admin notification read_status:', n.read_status);
            return {
              id: `admin-${n.id}`,
              type: "Admin",
              sender: n.sender,
              subject: n.subject,
              body: n.body || n.subject,
              date: new Date(n.created_at).toLocaleString(),
              totalRecipients: n.total_recipients,
              failedCount: n.failed_count,
              recipientType: n.recipient_type || 'student',
              readStatus: n.read_status || 'unread'
            };
          })
      );
      
      // Process superadmin notifications
      setSuperadminNotifications(
        superadminData.map(n => {
          console.log('Superadmin notification read_status:', n.read_status);
          return {
            id: `superadmin-${n.id}`,
            type: "Superadmin",
            sender: "Superadmin",
            subject: n.subject,
            body: n.body,
            date: new Date(n.created_at).toLocaleString(),
            readStatus: n.read_status || 'unread'
          };
        })
      );
      
      // Process user notifications (sent by users to admin)
setUserNotifications(
  userData.map(n => {
    console.log('User notification:', n);
    // Ensure ID is defined
    if (!n.id) {
      console.error('User notification missing ID:', n);
      return null;
    }
    return {
      id: `user-${n.id}`,
      type: "User",
      sender: n.sender || "User",
      subject: n.subject,
      body: n.body,
      date: new Date(n.created_at).toLocaleString(),
      readStatus: n.read_status || 'unread'
    };
  }).filter(Boolean) // Filter out any null entries
);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setAdminNotifications([]);
      setSuperadminNotifications([]);
      setUserNotifications([]);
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

  // Tab filtering (use notifSearch for filtering notifications)
  // For "All" tab, exclude admin notifications (sent by admin)
  const filteredAll = [
    ...superadminNotifications,
    ...userNotifications,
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
  // User tab now shows notifications sent by users to admin
  const filteredUser = userNotifications.filter(n =>
    n.subject?.toLowerCase().includes(notifSearch.toLowerCase()) ||
    n.body?.toLowerCase().includes(notifSearch.toLowerCase())
  );

  // Calculate unread counts for each tab
  const unreadCounts = {
    all: filteredAll.filter(n => n.readStatus !== 'read').length,
    superadmin: filteredSuperadmin.filter(n => n.readStatus !== 'read').length,
    admin: filteredAdmin.filter(n => n.readStatus !== 'read').length,
    user: filteredUser.filter(n => n.readStatus !== 'read').length
  };

  // Actions
  const toggleStar = id => setNotifications(notifications.map(n => n.id === id ? { ...n, starred: !n.starred } : n));
  const toggleFavorite = id => setNotifications(notifications.map(n => n.id === id ? { ...n, favorite: !n.favorite } : n));
  const archive = id => setNotifications(notifications.map(n => n.id === id ? { ...n, archived: !n.archived } : n));
  const remove = id => setNotifications(notifications.filter(n => n.id !== id));

// Toggle notification read status - CONNECTED TO BACKEND
const toggleReadStatus = async (id, currentStatus) => {
  const newStatus = currentStatus === 'read' ? 'unread' : 'read';
  
  try {
    const baseUrl = process.env.REACT_APP_API_BASE_URL || BASE_URL;
    let endpoint;
    
    // Determine the appropriate endpoint based on the notification type
    if (id.startsWith('admin-')) {
      endpoint = `${baseUrl}/api/admin-notifications/${id}/read-status`;
    } else if (id.startsWith('user-')) {
      // Use the dedicated user-notifications endpoint
      endpoint = `${baseUrl}/api/user-notifications/${id}/read-status`;
    } else if (id.startsWith('superadmin-')) {
      endpoint = `${baseUrl}/api/superadmin-notifications/${id}/read-status`;
    } else {
      console.error('Unknown notification type for ID:', id);
      alert('Unknown notification type');
      return;
    }
    
    console.log(`Updating read status for ${id} to ${newStatus} via ${endpoint}`);
    
    const response = await fetch(endpoint, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ readStatus: newStatus })
    });

    console.log(`Response status: ${response.status}`);
    
    if (response.ok) {
      const responseData = await response.json();
      console.log('Response data:', responseData);
      
      // Update the appropriate state array based on the id prefix
      if (id.startsWith('admin-')) {
        setAdminNotifications(prev => 
          prev.map(n => n.id === id ? { ...n, readStatus: newStatus } : n)
        );
      } else if (id.startsWith('user-')) {
        setUserNotifications(prev => 
          prev.map(n => n.id === id ? { ...n, readStatus: newStatus } : n)
        );
      } else if (id.startsWith('superadmin-')) {
        setSuperadminNotifications(prev => 
          prev.map(n => n.id === id ? { ...n, readStatus: newStatus } : n)
        );
      }
      console.log(`Successfully updated read status for ${id} in frontend state`);
      
      // Re-fetch all notifications to ensure consistency with database
      fetchAllNotifications();
    } else {
      const errorData = await response.json();
      console.error('Failed to update read status:', errorData);
      alert(`Failed to update read status: ${errorData.msg}`);
    }
  } catch (error) {
    console.error('Error updating read status:', error);
    alert(`Error updating read status: ${error.message}`);
  }
};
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

  // Updated handleSend function with better error handling
  const handleSend = async () => {
    if (!sendFrom || !sendMessage) {
      alert("Please fill in 'From' and 'Message' fields");
      return;
    }
    
    // Handle Superadmin selection
    if (sendTo === "Superadmin" && superadminEmails.length === 0) {
      alert("No superadmin emails available");
      return;
    }
    
    if (sendTo === "User" && selectedUsers.length === 0) {
      alert("Please select at least one user");
      return;
    }

    setIsSending(true);
    setSendStatus(null);
    
    try {
      let recipients = [];

      if (sendTo === "User") {
        // Get email addresses of selected users
        recipients = selectedUsers.map(userId => {
          const user = collegeUsers.find(u => u.id === userId);
          return {
            email: user.Email,
            name: `${user.Fname} ${user.Lname}`
          };
        });
      } else if (sendTo === "Superadmin") {
        // Send to ALL superadmins
        recipients = superadminEmails.map(superadmin => ({
          email: superadmin.email,
          name: superadmin.name || 'Superadmin'
        }));
      }

      // Filter out invalid emails
      const validRecipients = recipients.filter(user => {
        if (!user.email || user.email.trim() === '') {
          console.log(`Empty email for user ${user.name}`);
          return false;
        }
        
        const email = user.email.trim().toLowerCase();
        
        // Skip obviously invalid emails
        if (email === '-' || email === 'null' || email === 'undefined' || email === 'na' || email === 'n/a') {
          console.log(`Skipping invalid email: ${email}`);
          return false;
        }
        
        // Basic email validation
        if (!email.includes('@')) {
          console.log(`Skipping invalid email format: ${email}`);
          return false;
        }
        
        return true;
      });

      console.log('Valid recipients:', validRecipients);

      if (validRecipients.length === 0) {
        throw new Error(`No valid email addresses found for ${sendTo}. Please check user emails.`);
      }

      const baseUrl = process.env.REACT_APP_API_BASE_URL || BASE_URL;
      console.log('Sending to:', `${baseUrl}/api/send-user-notification`);
      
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
          toType: sendTo === "Superadmin" ? 'superadmin' : 'student'
        })
      });

      const responseData = await response.json();
      
      if (!response.ok) {
        console.error('Server response error:', responseData);
        throw new Error(responseData.msg || `Server error (${response.status})`);
      }

      setSendStatus({ 
        success: true, 
        message: `${responseData.msg} - Sent to ${validRecipients.length} recipients` 
      });

      // Reset form
      setShowSendForm(false);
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
        message: error.message || 'Failed to send notification. Please check console for details.'
      });
    } finally {
      setIsSending(false);
    }
  };

  // Handle the plus button click to show send form
  const handlePlusClick = () => {
    // Switch to the "admin" tab (which will be renamed to "Sent")
    setTab("admin");
    // Show the send form
    setShowSendForm(true);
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
              <div className="notif-header-actions">
                <span className="notif-count">
                  {unreadCounts[tab]} unread notification{(unreadCounts[tab] !== 1 ? "s" : "")}
                </span>
                <button
                  className="notif-send-btn"
                  title="Send Notification"
                  onClick={handlePlusClick}
                >
                  <i className="fa-solid fa-paper-plane"></i>
                  <span>Send Notification</span>
                </button>
              </div>
            </div>
            <div className="notif-tabs notif-heading-gap">
              <button className={tab === "all" ? "active" : ""} onClick={() => setTab("all")}>
                All
              </button>
              <button className={tab === "superadmin" ? "active" : ""} onClick={() => setTab("superadmin")}>
                Superadmin
              </button>
              <button className={tab === "admin" ? "active" : ""} onClick={() => setTab("admin")}>
                Sent
              </button>
              <button className={tab === "user" ? "active" : ""} onClick={() => setTab("user")}>
                User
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
              </div>
            </div>
            {/* Compose form only in Admin tab (now renamed to Sent) */}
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
                          className={sendTo === "Superadmin" ? "active" : ""}
                          onClick={() => setSendTo("Superadmin")}
                        >
                          Superadmin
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
                      {sendTo === "Superadmin" && (
                        <span className="notif-send-inline-to-selected">
                          Superadmin ({superadminEmails.length} superadmins)
                        </span>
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
                 filteredUser
                ).length === 0 ? (
                  <li className="notif-empty">No notifications found.</li>
                ) : (
                  // --- FIX: Use correct filtered array for each tab ---
                  (tab === "all" ? filteredAll :
                   tab === "superadmin" ? filteredSuperadmin :
                   tab === "admin" ? filteredAdmin :
                   filteredUser
                  ).map(n => (
                    <li className={`notif-item gmail-style-item ${n.readStatus === 'read' ? 'read' : 'unread'}`} key={n.id}>
                      <div className="notif-gmail-avatar">
                        {n.type === "Admin" && <i className="fa-solid fa-user-circle"></i>}
                        {n.type === "Superadmin" && <i className="fa-solid fa-user-shield"></i>}
                        {n.type === "User" && <i className="fa-solid fa-user-graduate"></i>}
                      </div>
                      <div className="notif-gmail-content">
                        <div className="notif-gmail-header">
                          <span className="notif-gmail-title">
                            <strong>{n.sender}</strong>
                            <span className="notif-recipient" style={{ marginLeft: 8 }}>
                              {n.type}
                              {n.totalRecipients && (
                                <>
                                  <i className="fa-solid fa-arrow-right"></i> 
                                  {n.recipientType === 'superadmin' ? 'Superadmin' : `${n.totalRecipients} recipients`}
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
                      {/* Only show mark as read button for non-admin notifications (sent tab) */}
                      {tab !== "admin" && (
                        <div className="notif-actions">
                          <button 
                            className={`notif-read-btn ${n.readStatus === 'read' ? 'read' : 'unread'}`}
                            onClick={() => toggleReadStatus(n.id, n.readStatus)}
                          >
                            {n.readStatus === 'read' ? (
                              <>
                                <i className="fa-solid fa-envelope-open"></i>
                                <span>Mark as unread</span>
                              </>
                            ) : (
                              <>
                                <i className="fa-solid fa-envelope"></i>
                                <span>Mark as read</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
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