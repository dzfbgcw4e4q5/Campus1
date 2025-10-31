// File: ./user/pages/Notifications.js
import React, { useEffect, useMemo, useState } from "react";
import { BASE_URL } from "../../config";

export default function Notifications() {
  // State variables (unchanged)
  const [items, setItems] = useState([]);
  const [sentItems, setSentItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sentLoading, setSentLoading] = useState(true);
  const [sendStatus, setSendStatus] = useState(null);
  const [activeTab, setActiveTab] = useState("inbox");
  const [selectedId, setSelectedId] = useState(null);
  const [selectedSentId, setSelectedSentId] = useState(null);
  const [senderName, setSenderName] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [hoveredId, setHoveredId] = useState(null);
  const [hoveredSentId, setHoveredSentId] = useState(null);
  const [user, setUser] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [selectedAdmin, setSelectedAdmin] = useState("");
  const [colgAdmin, setColgAdmin] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [markingAsRead, setMarkingAsRead] = useState(false);
  const [markingAsUnread, setMarkingAsUnread] = useState(false);
  const [programAdmins, setProgramAdmins] = useState([]);
  const [selectedAdminEmails, setSelectedAdminEmails] = useState([]);
  const [isSending, setIsSending] = useState(false);

  // Fetch user details and enrolled programs on mount (unchanged)
  useEffect(() => {
    const fetchUserAndPrograms = async () => {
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
          setProgramAdmins([]);
          return;
        }
        // Fetch user details
        const res = await fetch(`${BASE_URL}/api/auth/student-by-email?email=${encodeURIComponent(email)}`);
        if (!res.ok) {
          setUser(null);
          setProgramAdmins([]);
          return;
        }
        const data = await res.json();
        setUser(data);

        // Fetch enrollments (courses/programs)
        const enrollRes = await fetch(`${BASE_URL}/api/enroll?email=${encodeURIComponent(email)}`);
        let enrollData = [];
        if (enrollRes.ok) {
          enrollData = await enrollRes.json();
        }
        // Log all enrollments/courses for debugging
        console.log("User enrollments/courses:", enrollData);

        // For each enrollment, fetch admin email using colg_id
        const adminPromises = (enrollData || []).map(async (enroll) => {
          if (!enroll.colg_id) return null;
          // Log program details before fetching admin
          console.log(`Fetching admin for program:`, {
            programName: enroll.program_name || enroll.program || enroll.colg_id,
            colg_id: enroll.colg_id
          });
          // Fetch admin for this colg_id
          const adminRes = await fetch(`${BASE_URL}/api/admin-email?colg_id=${encodeURIComponent(enroll.colg_id)}`);
          if (!adminRes.ok) return null;
          const adminData = await adminRes.json();
          // Log mapping of program to admin
          console.log(`Program "${enroll.program_name || enroll.program || enroll.colg_id}" (colg_id: ${enroll.colg_id}) admin:`, adminData);
          return {
            programName: enroll.program_name || enroll.program || enroll.colg_id,
            adminEmail: adminData.email,
            adminName: adminData.name || "Admin"
          };
        });
        // Remove duplicate admin emails
        const adminsRawList = (await Promise.all(adminPromises)).filter(Boolean);
        const seenEmails = new Set();
        const adminsList = adminsRawList.filter(a => {
          if (seenEmails.has(a.adminEmail)) return false;
          seenEmails.add(a.adminEmail);
          return true;
        });
        setProgramAdmins(adminsList);

        // If only one admin, select it by default
        if (adminsList.length === 1) {
          setSelectedAdminEmails([adminsList[0].adminEmail]);
        } else {
          setSelectedAdminEmails([]);
        }
      } catch {
        setUser(null);
        setProgramAdmins([]);
      }
    };
    fetchUserAndPrograms();
  }, []);

  // If no colgAdmin, fallback to all admins (for non-college users) (unchanged)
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

  // Helper to get user email (unchanged)
  function getUserEmail() {
    let email = "";
    
    // Try to get from user state
    if (user && user.email) {
      email = user.email.toLowerCase().trim();
      console.log("Got email from user state:", email);
      return email;
    }
    
    // Try to get from localStorage
    try {
      const raw = localStorage.getItem("user");
      console.log("Raw user from localStorage:", raw);
      if (raw) {
        const u = JSON.parse(raw);
        email = (u?.email || u?.Email || u?.EmailId || "").toLowerCase().trim();
        console.log("Parsed email from localStorage:", email);
        return email;
      }
    } catch (e) {
      console.error("Error parsing user from localStorage:", e);
    }
    
    console.log("No email found");
    return "";
  }

  // Fetch admin notifications for this user with debugging - MODIFIED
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

        // Fetch inbox (received notifications from admin to user)
        const url = `${BASE_URL}/api/user-notifications?email=${encodeURIComponent(email)}&type=received`;
        const res = await fetch(url);
        if (!res.ok) {
          setItems([]);
          setLoading(false);
          return;
        }
        const data = await res.json();

        // Filter to only show notifications from admins to users
        const adminToUserNotifications = data.filter(n => 
          (n.sender_type === 'admin' || n.sender_type === 'superadmin') && 
          n.recipient_type === 'user'
        );

        // Map backend columns to frontend
        const transformedData = adminToUserNotifications.map(n => ({
          id: n.id,
          notificationId: n.id,
          senderName: n.sender_name || n.sender || n.sender_email || "Admin",
          senderEmail: n.sender_email,
          senderType: n.sender_type,
          subject: n.subject,
          body: n.body,
          when: n.created_at,
          isComposed: false,
          status: n.status,
          sentAt: n.sent_at,
          read: n.read_status === 'read',
          recipientEmail: n.recipient_email,
          recipientName: n.recipient_name,
          recipientType: n.recipient_type
        }));

        setItems(transformedData);

        // Calculate unread count
        const unread = transformedData.filter(item => !item.read).length;
        setUnreadCount(unread);
      } catch (e) {
        setItems([]);
        setUnreadCount(0);
        setSendStatus({ error: true, message: "Could not load notifications." });
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, [user]);

  // Function to fetch sent notifications - MODIFIED
  const fetchSentNotifications = async () => {
    setSentLoading(true);
    try {
      const email = getUserEmail();
      if (!email) {
        setSentItems([]);
        setSentLoading(false);
        return;
      }

      // Fetch sent notifications for this user (sender_email = user email)
      const res = await fetch(`${BASE_URL}/api/user-notifications?email=${encodeURIComponent(email)}&type=sent`);
      if (!res.ok) {
        setSentItems([]);
        setSentLoading(false);
        return;
      }
      const data = await res.json();

      // Filter to only show notifications from user to admin
      const userToAdminNotifications = data.filter(n => 
        n.sender_type === 'user' && 
        (n.recipient_type === 'admin' || n.recipient_type === 'superadmin')
      );

      // Map backend columns to frontend
      const transformedData = userToAdminNotifications.map(n => ({
        id: n.id,
        subject: n.subject,
        body: n.body,
        when: n.created_at,
        sentDate: n.sent_at || n.created_at,
        totalRecipients: 1, // For user sent, usually 1 recipient
        sentCount: n.status === 'sent' ? 1 : 0,
        failedCount: n.status === 'failed' ? 1 : 0,
        senderName: n.sender_name || n.sender,
        senderEmail: n.sender_email,
        senderType: n.sender_type,
        recipientType: n.recipient_type,
        recipientEmail: n.recipient_email,
        recipientName: n.recipient_name
      }));

      setSentItems(transformedData);
    } catch (e) {
      setSentItems([]);
    } finally {
      setSentLoading(false);
    }
  };

  // Fetch sent notifications for this user
  useEffect(() => {
    fetchSentNotifications();
  }, [user]);

// Function to mark notification as read - UPDATED ENDPOINT
const markAsRead = async (id) => {
  if (markingAsRead) return; // Prevent multiple clicks
  
  setMarkingAsRead(true);
  try {
    console.log(`Marking notification ${id} as read`);
    
    // Use the correct endpoint for user notifications
    const response = await fetch(`${BASE_URL}/api/user-notifications/${id}/read-status`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ readStatus: 'read' })
    });
    
    console.log('Response status:', response.status);
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('Failed to mark as read:', errorData);
      throw new Error(errorData.msg || 'Failed to mark as read');
    }
    
    const result = await response.json();
    console.log('Mark as read result:', result);
    
    // Update the items array to mark as read
    setItems(prevItems => {
      const updatedItems = prevItems.map(item => 
        item.id === id ? { ...item, read: true } : item
      );
      
      // Recalculate unread count
      const unread = updatedItems.filter(item => !item.read).length;
      setUnreadCount(unread);
      
      return updatedItems;
    });
    
    // Show success message
    setSendStatus({ error: false, message: "Marked as read successfully" });
    
    // Clear success message after 3 seconds
    setTimeout(() => setSendStatus(null), 3000);
    
  } catch (error) {
    console.error('Error marking notification as read:', error);
    setSendStatus({ error: true, message: error.message || "Failed to mark as read" });
    
    // Clear error message after 5 seconds
    setTimeout(() => setSendStatus(null), 5000);
  } finally {
    setMarkingAsRead(false);
  }
};

// Function to mark notification as unread - UPDATED ENDPOINT
const markAsUnread = async (id) => {
  if (markingAsUnread) return; // Prevent multiple clicks
  
  setMarkingAsUnread(true);
  try {
    console.log(`Marking notification ${id} as unread`);
    
    // Use the correct endpoint for user notifications
    const response = await fetch(`${BASE_URL}/api/user-notifications/${id}/read-status`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ readStatus: 'unread' })
    });
    
    console.log('Response status:', response.status);
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('Failed to mark as unread:', errorData);
      throw new Error(errorData.msg || 'Failed to mark as unread');
    }
    
    const result = await response.json();
    console.log('Mark as unread result:', result);
    
    // Update the items array to mark as unread
    setItems(prevItems => {
      const updatedItems = prevItems.map(item => 
        item.id === id ? { ...item, read: false } : item
      );
      
      // Recalculate unread count
      const unread = updatedItems.filter(item => !item.read).length;
      setUnreadCount(unread);
      
      return updatedItems;
    });
    
    // Show success message
    setSendStatus({ error: false, message: "Marked as unread successfully" });
    
    // Clear success message after 3 seconds
    setTimeout(() => setSendStatus(null), 3000);
    
  } catch (error) {
    console.error('Error marking notification as unread:', error);
    setSendStatus({ error: true, message: error.message || "Failed to mark as unread" });
    
    // Clear error message after 5 seconds
    setTimeout(() => setSendStatus(null), 5000);
  } finally {
    setMarkingAsUnread(false);
  }
};

  // Compose: send notification to selected admins - MODIFIED TO INCLUDE USER INFO
  const canSend =
    (user?.username || senderName.trim()) &&
    subject.trim() &&
    body.trim() &&
    (
      (programAdmins.length === 1 && selectedAdminEmails.length === 1) ||
      (programAdmins.length > 1 && selectedAdminEmails.length > 0)
    );

  const handleSend = async () => {
  if (!canSend) return;
  setSendStatus(null);
  setIsSending(true);
  
  try {
    const userEmail = getUserEmail();
    if (!userEmail) {
      setSendStatus({ error: true, message: "User email not found. Please login." });
      return;
    }
    
    // Prepare recipients array
    const recipients = programAdmins
      .filter(a => selectedAdminEmails.includes(a.adminEmail))
      .map(a => ({
        id: a.id, // Admin ID if available
        email: a.adminEmail,
        name: a.adminName,
        type: 'admin' // Explicitly set recipient type
      }));
      
    if (recipients.length === 0) {
      setSendStatus({ error: true, message: "Please select at least one admin." });
      return;
    }
    
    const payload = {
      recipients,
      subject: subject.trim(),
      message: body.trim(),
      sender: user?.username || senderName.trim() || userEmail,
      sender_id: user?.id || null,
      sender_email: userEmail,
      toType: 'admin' // Explicitly set recipient type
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
    
    setSenderName("");
    setSubject("");
    setBody("");
    setSendStatus({ error: false, message: "Message sent successfully!" });
    await fetchSentNotifications();
    setActiveTab("sent");
    setTimeout(() => setSendStatus(null), 3000);
  } catch (e) {
    setSendStatus({ error: true, message: e.message || "Failed to send notification" });
  } finally {
    setIsSending(false);
  }
  };

  // Derived inbox list (unchanged)
  const inboxItems = useMemo(() => items, [items]);
  const list = inboxItems;
  const selected = useMemo(() => list.find((n) => n.id === selectedId) || null, [list, selectedId]);
  
  // Derived sent list (unchanged)
  const sentList = useMemo(() => sentItems, [sentItems]);
  const selectedSent = useMemo(() => sentList.find((n) => n.id === selectedSentId) || null, [sentList, selectedSentId]);

  // When switching tabs, reset selection (unchanged)
  useEffect(() => {
    if (activeTab === "inbox") {
      setSelectedId(list[0]?.id ?? null);
      setSelectedSentId(null);
    } else if (activeTab === "sent") {
      setSelectedSentId(sentList[0]?.id ?? null);
      setSelectedId(null);
    }
  }, [activeTab, list, sentList]);

  // Styles (unchanged)
  const styles = {
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '20px',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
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
    listItemUnread: {
      backgroundColor: '#f8f9fa',
      borderLeft: '4px solid #3498db'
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
      marginBottom: '20px'
    },
    formLabel: {
      display: 'block',
      marginBottom: '8px',
      fontWeight: '500',
      color: '#495057',
      fontSize: '14px'
    },
    formControl: {
      width: '100%',
      padding: '12px 15px',
      border: '1px solid #ced4da',
      borderRadius: '6px',
      fontSize: '14px',
      transition: 'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    },
    formSelect: {
      width: '100%',
      padding: '12px 15px',
      border: '1px solid #ced4da',
      borderRadius: '6px',
      fontSize: '14px',
      backgroundColor: '#fff',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    },
    formTextarea: {
      width: '100%',
      padding: '12px 15px',
      border: '1px solid #ced4da',
      borderRadius: '6px',
      fontSize: '14px',
      minHeight: '120px',
      resize: 'vertical',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    },
    btn: {
      padding: '12px 24px',
      border: 'none',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.15s ease-in-out',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    btnPrimary: {
      backgroundColor: '#3498db',
      color: 'white',
      boxShadow: '0 2px 4px rgba(52, 152, 219, 0.3)'
    },
    btnPrimaryHover: {
      backgroundColor: '#2980b9',
      transform: 'translateY(-1px)',
      boxShadow: '0 4px 8px rgba(52, 152, 219, 0.3)'
    },
    btnPrimaryDisabled: {
      backgroundColor: '#a5c6ec',
      cursor: 'not-allowed',
      boxShadow: 'none'
    },
    btnSecondary: {
      backgroundColor: '#6c757d',
      color: 'white',
      marginLeft: '10px',
      boxShadow: '0 2px 4px rgba(108, 117, 125, 0.3)'
    },
    alert: {
      padding: '12px 15px',
      borderRadius: '6px',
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
    },
    unreadIndicator: {
      display: 'inline-block',
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      backgroundColor: '#e74c3c',
      marginRight: '8px'
    },
    markAsReadButton: {
      backgroundColor: '#28a745',
      color: 'white',
      padding: '10px 20px',
      borderRadius: '6px',
      border: 'none',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      boxShadow: '0 2px 4px rgba(40, 167, 69, 0.3)'
    },
    markAsReadButtonDisabled: {
      backgroundColor: '#a5c6ec',
      cursor: 'not-allowed',
      boxShadow: 'none'
    },
    markAsUnreadButton: {
      backgroundColor: '#6c757d',
      color: 'white',
      padding: '10px 20px',
      borderRadius: '6px',
      border: 'none',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      boxShadow: '0 2px 4px rgba(108, 117, 125, 0.3)'
    },
    markAsUnreadButtonDisabled: {
      backgroundColor: '#ced4da',
      cursor: 'not-allowed',
      boxShadow: 'none'
    },
    buttonContainer: {
      display: 'flex',
      gap: '10px',
      marginTop: '20px'
    },
    composeContainer: {
      backgroundColor: '#f8f9fa',
      borderRadius: '12px',
      padding: '30px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
    },
    composeHeader: {
      textAlign: 'center',
      marginBottom: '30px'
    },
    composeTitle: {
      fontSize: '24px',
      fontWeight: '600',
      color: '#2c3e50',
      margin: '0 0 8px 0'
    },
    composeSubtitle: {
      fontSize: '14px',
      color: '#6c757d',
      margin: 0
    },
    recipientStats: {
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: '10px',
      fontSize: '12px',
      color: '#6c757d'
    },
    statItem: {
      display: 'flex',
      alignItems: 'center'
    },
    statIcon: {
      width: '12px',
      height: '12px',
      borderRadius: '50%',
      marginRight: '5px'
    },
    successIcon: {
      backgroundColor: '#28a745'
    },
    failedIcon: {
      backgroundColor: '#dc3545'
    },
    dateGroup: {
      fontSize: '12px',
      color: '#6c757d',
      marginTop: '5px',
      fontStyle: 'italic'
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
          Inbox ({unreadCount})
        </button>
        <button 
          style={{...styles.tab, ...(activeTab === "sent" ? styles.activeTab : {})}}
          onClick={() => setActiveTab("sent")}
        >
          Sent
        </button>
        <button 
          style={{...styles.tab, ...(activeTab === "compose" ? styles.activeTab : {})}}
          onClick={() => setActiveTab("compose")}
        >
          Contact Admin
        </button>
      </div>
      
      {activeTab === "inbox" ? (
        // Two-pane layout for Inbox
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h5 style={styles.cardTitle}>Inbox</h5>
            <span style={styles.badge}>{unreadCount} unread</span>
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
                    <p>No messages from admins.</p>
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
                          ...(n.status === 'failed' ? styles.listItemFailed : {}),
                          ...(!n.read ? styles.listItemUnread : {})
                        }}
                        onMouseEnter={() => setHoveredId(n.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onClick={() => setSelectedId(n.id)}
                      >
                        <div style={{display: 'flex', justifyContent: 'space-between'}}>
                          <div style={{...styles.senderName, fontWeight: !n.read ? 'bold' : '600'}}>
                            {!n.read && <span style={styles.unreadIndicator}></span>}
                            {fromDisplay}
                          </div>
                          <div style={styles.date}>{when}</div>
                        </div>
                        <div style={{...styles.subject, fontWeight: !n.read ? 'bold' : '600'}}>{n.subject}</div>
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
                    {/* Status message for mark as read/unread */}
                    {sendStatus && (
                      <div style={{
                        ...styles.alert,
                        ...(sendStatus.error ? styles.alertDanger : styles.alertSuccess)
                      }}>
                        {sendStatus.message}
                      </div>
                    )}
                    
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px'}}>
                      <h4 style={styles.detailTitle}>
                        {!selected.read && <span style={styles.unreadIndicator}></span>}
                        {selected.subject}
                      </h4>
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
                    
                    {/* Buttons container */}
                    <div style={styles.buttonContainer}>
                      {/* Mark as Read/Unread button */}
                      {!selected.read ? (
                        <button
                          style={{
                            ...styles.markAsReadButton,
                            ...(markingAsRead ? styles.markAsReadButtonDisabled : {})
                          }}
                          onClick={() => markAsRead(selected.id)}
                          disabled={markingAsRead}
                        >
                          {markingAsRead ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                              Marking as read...
                            </>
                          ) : (
                            <>
                              <i className="fas fa-check-circle me-2"></i>
                              Mark as Read
                            </>
                          )}
                        </button>
                      ) : (
                        <button
                          style={{
                            ...styles.markAsUnreadButton,
                            ...(markingAsUnread ? styles.markAsUnreadButtonDisabled : {})
                          }}
                          onClick={() => markAsUnread(selected.id)}
                          disabled={markingAsUnread}
                        >
                          {markingAsUnread ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                              Marking as unread...
                            </>
                          ) : (
                            <>
                              <i className="fas fa-envelope me-2"></i>
                              Mark as Unread
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : activeTab === "sent" ? (
        // Two-pane layout for Sent - updated for grouped notifications
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h5 style={styles.cardTitle}>Sent Messages</h5>
            <span style={styles.badge}>{sentList.length} messages</span>
          </div>
          
          <div className="row g-0">
            {/* List */}
            <div className="col-md-5 border-end">
              <div style={styles.listContainer}>
                {sentLoading ? (
                  <div style={styles.loadingState}>
                    <div style={styles.spinner}></div>
                    <p>Loading sent messages...</p>
                  </div>
                ) : sentList.length === 0 ? (
                  <div style={styles.emptyState}>
                    <div style={styles.emptyStateIcon}>
                      <i className="fas fa-paper-plane"></i>
                    </div>
                    <p>No sent messages to admins.</p>
                  </div>
                ) : (
                  sentList.map((n) => {
                    const isActive = n.id === selectedSentId;
                    const isHover = n.id === hoveredSentId;
                    const when = new Date(n.when).toLocaleString();
                    
                    return (
                      <button
                        key={n.id}
                        style={{
                          ...styles.listItem,
                          ...(isActive ? styles.listItemActive : {}),
                          ...(isHover ? styles.listItemHover : {})
                        }}
                        onMouseEnter={() => setHoveredSentId(n.id)}
                        onMouseLeave={() => setHoveredSentId(null)}
                        onClick={() => setSelectedSentId(n.id)}
                      >
                        <div style={{display: 'flex', justifyContent: 'space-between'}}>
                          <div style={styles.senderName}>{n.subject}</div>
                          <div style={styles.date}>{when}</div>
                        </div>
                        <div style={styles.snippet}>{n.body}</div>
                        
                        {/* Show sent date if different from created date */}
                        {n.sentDate && (
                          <div style={styles.dateGroup}>
                            Sent on: {new Date(n.sentDate).toLocaleDateString()}
                          </div>
                        )}
                        
                        {/* Status indicator */}
                        <div style={styles.recipientStats}>
                          <div style={styles.statItem}>
                            <span style={{...styles.statIcon, ...styles.successIcon}}></span>
                            <span>{n.sentCount || 0} sent</span>
                          </div>
                          {n.failedCount > 0 && (
                            <div style={styles.statItem}>
                              <span style={{...styles.statIcon, ...styles.failedIcon}}></span>
                              <span>{n.failedCount} failed</span>
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
            
            {/* Detail */}
            <div className="col-md-7">
              <div style={styles.detailContainer}>
                {!selectedSent ? (
                  <div style={styles.emptyState}>
                    <div style={styles.emptyStateIcon}>
                      <i className="fas fa-envelope-open"></i>
                    </div>
                    <p>Select a message to view.</p>
                  </div>
                ) : (
                  <div>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px'}}>
                      <h4 style={styles.detailTitle}>{selectedSent.subject}</h4>
                      <div style={styles.date}>{new Date(selectedSent.when).toLocaleString()}</div>
                    </div>
                    
                    <div style={styles.detailMeta}>
                      <div style={styles.metaLabel}>Message</div>
                    </div>
                    
                    <div style={styles.messageBody}>
                      <p style={{margin: 0}}>{selectedSent.body}</p>
                    </div>
                    
                    {/* Show sent date if different from created date */}
                    {selectedSent.sentDate && (
                      <div style={styles.detailMeta}>
                        <div style={styles.metaLabel}>Sent Date</div>
                        <div style={styles.metaValue}>
                          {new Date(selectedSent.sentDate).toLocaleDateString()}
                        </div>
                      </div>
                    )}
                    
                    {/* Recipient stats */}
                    <div style={styles.recipientStats}>
                      <div style={styles.statItem}>
                        <span style={{...styles.statIcon, ...styles.successIcon}}></span>
                        <span>{selectedSent.sentCount || 0} sent</span>
                      </div>
                      {selectedSent.failedCount > 0 && (
                        <div style={styles.statItem}>
                          <span style={{...styles.statIcon, ...styles.failedIcon}}></span>
                          <span>{selectedSent.failedCount} failed</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Show recipient information */}
                    <div style={styles.detailMeta}>
                      <div style={styles.metaLabel}>Recipient</div>
                      <div style={styles.metaValue}>
                        {selectedSent.recipientName} ({selectedSent.recipientEmail})
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Compose Tab with improved styling
        <div style={styles.composeContainer}>
          <div style={styles.composeHeader}>
            <h3 style={styles.composeTitle}>Contact Admin</h3>
            <p style={styles.composeSubtitle}>Send a message to the administrator</p>
          </div>
          <form>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Your Name</label>
              <input
                type="text"
                style={styles.formControl}
                placeholder="Enter your name"
                value={user?.username || ""}
                disabled
                readOnly
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Your Email</label>
              <input
                type="text"
                style={styles.formControl}
                placeholder="Your email"
                value={getUserEmail() || ""}
                disabled
                readOnly
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>To Admin</label>
              {programAdmins.length === 1 ? (
                <input
                  type="text"
                  style={styles.formControl}
                  value={`${programAdmins[0].programName} (${programAdmins[0].adminEmail})`}
                  disabled
                  readOnly
                />
              ) : programAdmins.length > 1 ? (
                <div>
                  {programAdmins.map((admin, idx) => (
                    <label key={admin.adminEmail} style={{display: 'block', marginBottom: '8px'}}>
                      <input
                        type="checkbox"
                        checked={selectedAdminEmails.includes(admin.adminEmail)}
                        onChange={e => {
                          if (e.target.checked) {
                            setSelectedAdminEmails(prev => [...prev, admin.adminEmail]);
                          } else {
                            setSelectedAdminEmails(prev => prev.filter(email => email !== admin.adminEmail));
                          }
                        }}
                        style={{marginRight: '8px'}}
                      />
                      <span style={{fontWeight: '500'}}>{admin.programName}</span>
                      <span style={{marginLeft: '8px', color: '#495057'}}>{admin.adminEmail}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <input
                  type="text"
                  style={styles.formControl}
                  value="No admins found"
                  disabled
                  readOnly
                />
              )}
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
            <div style={{textAlign: 'center'}}>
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
                <i className="fas fa-paper-plane me-2"></i>
                Send Message
              </button>
            </div>
          </form>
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