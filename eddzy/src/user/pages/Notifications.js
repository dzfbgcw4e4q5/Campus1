import React, { useEffect, useMemo, useState } from "react";
import { BASE_URL } from "../../config";

export default function Notifications() {
  // State variables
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
  const [showMobileDetail, setShowMobileDetail] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(window.innerWidth);

  // Check if mobile view
  const isMobile = viewportWidth <= 768;

  // Update viewport width on resize
  useEffect(() => {
    const handleResize = () => {
      setViewportWidth(window.innerWidth);
      if (window.innerWidth > 768) {
        setShowMobileDetail(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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
        console.log("Fetched notifications:", data);

        // Transform data to match component expectations
        const transformedData = data.map(n => {
          // Log each notification to see its structure
          console.log("Processing notification:", n);
          
          return {
            id: n.recipient_id, // Use the recipient_id for the UI
            notificationId: n.id, // Use n.id (which is the notification id) for marking as read/unread
            senderName: n.sender,
            subject: n.subject,
            body: n.body,
            when: n.created_at,
            isComposed: false,
            status: n.status,
            sentAt: n.sent_at,
            read: n.read_status === 'read' // Use the backend read_status
          };
        });

        console.log("Transformed notifications:", transformedData);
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

  // Function to fetch sent notifications
  const fetchSentNotifications = async () => {
    setSentLoading(true);
    try {
      const email = getUserEmail();
      if (!email) {
        setSentItems([]);
        setSentLoading(false);
        return;
      }

      // Fetch sent notifications for this user
      const res = await fetch(`${BASE_URL}/api/sent-notifications?email=${encodeURIComponent(email)}`);

      if (!res.ok) {
        throw new Error('Failed to fetch sent notifications');
      }

      const data = await res.json();
      console.log("Fetched sent notifications:", data);

      // Transform data to match component expectations
      const transformedData = data.map(n => ({
        id: n.id,
        subject: n.subject,
        body: n.body,
        when: n.created_at,
        totalRecipients: n.total_recipients,
        sentCount: n.sent_count,
        failedCount: n.failed_count
      }));

      console.log("Transformed sent notifications:", transformedData);
      setSentItems(transformedData);
    } catch (e) {
      setSentItems([]);
      console.error("Error loading sent notifications:", e);
    } finally {
      setSentLoading(false);
    }
  };

  // Fetch sent notifications for this user
  useEffect(() => {
    fetchSentNotifications();
  }, [user]);

  // Function to mark notification as read
  const markAsRead = async (id) => {
    if (markingAsRead) return; // Prevent multiple clicks
    
    setMarkingAsRead(true);
    try {
      console.log(`Marking notification ${id} as read`);
      
      // Find the notification to get the notification_id
      const notification = items.find(item => item.id === id);
      if (!notification) {
        throw new Error('Notification not found');
      }
      
      // Check if notificationId is defined
      if (!notification.notificationId) {
        console.error('Notification ID is undefined:', notification);
        throw new Error('Notification ID is undefined. Please refresh the page and try again.');
      }
      
      console.log(`Using notificationId: ${notification.notificationId}`);
      
      const response = await fetch(`${BASE_URL}/api/admin-notifications/${notification.notificationId}/read`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Failed to mark as read:', errorData);
        throw new Error(errorData.message || 'Failed to mark as read');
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

  // Function to mark notification as unread
  const markAsUnread = async (id) => {
    if (markingAsUnread) return; // Prevent multiple clicks
    
    setMarkingAsUnread(true);
    try {
      console.log(`Marking notification ${id} as unread`);
      
      // Find the notification to get the notification_id
      const notification = items.find(item => item.id === id);
      if (!notification) {
        throw new Error('Notification not found');
      }
      
      // Check if notificationId is defined
      if (!notification.notificationId) {
        console.error('Notification ID is undefined:', notification);
        throw new Error('Notification ID is undefined. Please refresh the page and try again.');
      }
      
      console.log(`Using notificationId: ${notification.notificationId}`);
      
      const response = await fetch(`${BASE_URL}/api/admin-notifications/${notification.notificationId}/unread`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Failed to mark as unread:', errorData);
        throw new Error(errorData.message || 'Failed to mark as unread');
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
      
      // Clear form fields
      setSenderName("");
      setSubject("");
      setBody("");
      
      // Show success message
      setSendStatus({ error: false, message: "Message sent successfully!" });
      
      // Refresh sent notifications to show the new message
      await fetchSentNotifications();
      
      // Switch to sent tab after sending
      setActiveTab("sent");
      
      // Clear success message after 3 seconds
      setTimeout(() => setSendStatus(null), 3000);
      
    } catch (e) {
      setSendStatus({ error: true, message: e.message || "Failed to send notification" });
    }
  };

  // Handle mobile notification click
  const handleMobileNotificationClick = (id) => {
    setSelectedId(id);
    setShowMobileDetail(true);
  };

  // Handle mobile sent notification click
  const handleMobileSentClick = (id) => {
    setSelectedSentId(id);
    setShowMobileDetail(true);
  };

  // Close mobile detail view
  const closeMobileDetail = () => {
    setShowMobileDetail(false);
  };

  // Derived inbox list
  const inboxItems = useMemo(() => items, [items]);
  const list = inboxItems;
  const selected = useMemo(() => list.find((n) => n.id === selectedId) || null, [list, selectedId]);
  
  // Derived sent list
  const sentList = useMemo(() => sentItems, [sentItems]);
  const selectedSent = useMemo(() => sentList.find((n) => n.id === selectedSentId) || null, [sentList, selectedSentId]);

  // When switching tabs, reset selection
  useEffect(() => {
    if (activeTab === "inbox") {
      setSelectedId(list[0]?.id ?? null);
      setSelectedSentId(null);
    } else if (activeTab === "sent") {
      setSelectedSentId(sentList[0]?.id ?? null);
      setSelectedId(null);
    }
    setShowMobileDetail(false);
  }, [activeTab, list, sentList]);

  // Styles
  const styles = {
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: isMobile ? '10px' : '20px',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: isMobile ? '15px' : '20px',
      paddingBottom: '10px',
      borderBottom: '1px solid #eaeaea',
      flexDirection: isMobile ? 'column' : 'row',
      gap: isMobile ? '10px' : '0'
    },
    title: {
      fontSize: isMobile ? '24px' : '28px',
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
      fontWeight: '500',
      display: 'none' // Hide on both mobile and web
    },
    tabs: {
      display: 'flex',
      borderBottom: '1px solid #dee2e6',
      marginBottom: '20px',
      overflowX: isMobile ? 'auto' : 'visible'
    },
    tab: {
      padding: isMobile ? '10px 15px' : '12px 20px',
      cursor: 'pointer',
      border: 'none',
      background: 'none',
      fontSize: isMobile ? '14px' : '16px',
      fontWeight: '500',
      color: '#6c757d',
      borderBottom: '2px solid transparent',
      transition: 'all 0.3s ease',
      whiteSpace: 'nowrap'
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
      fontSize: isMobile ? '16px' : '18px',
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
      maxHeight: isMobile ? '60vh' : '500px',
      overflowY: 'auto'
    },
    listItem: {
      padding: isMobile ? '12px' : '15px',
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
      fontSize: isMobile ? '11px' : '12px',
      color: '#6c757d'
    },
    subject: {
      fontWeight: '600',
      marginTop: '5px',
      color: '#2c3e50'
    },
    snippet: {
      color: '#6c757d',
      fontSize: isMobile ? '13px' : '14px',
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
      padding: isMobile ? '15px' : '20px',
      minHeight: isMobile ? 'auto' : '500px'
    },
    detailTitle: {
      fontSize: isMobile ? '18px' : '22px',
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
      fontSize: isMobile ? '13px' : '14px',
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
      padding: isMobile ? '30px 15px' : '40px 20px',
      color: '#6c757d'
    },
    emptyStateIcon: {
      fontSize: isMobile ? '36px' : '48px',
      color: '#dee2e6',
      marginBottom: '15px'
    },
    loadingState: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: isMobile ? '30px 15px' : '40px 20px'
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
      marginTop: '20px',
      flexDirection: isMobile ? 'column' : 'row'
    },
    composeContainer: {
      backgroundColor: '#f8f9fa',
      borderRadius: '12px',
      padding: isMobile ? '20px' : '30px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
    },
    composeHeader: {
      textAlign: 'center',
      marginBottom: '30px'
    },
    composeTitle: {
      fontSize: isMobile ? '20px' : '24px',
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
    // Mobile specific styles
    mobileDetailOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '10px'
    },
    mobileDetailContent: {
      backgroundColor: '#fff',
      borderRadius: '12px',
      padding: '20px',
      maxWidth: '100%',
      maxHeight: '90vh',
      overflowY: 'auto',
      width: '100%',
      position: 'relative'
    },
    mobileDetailCloseButton: {
      position: 'absolute',
      top: '10px',
      right: '10px',
      background: 'none',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#6b7280',
      zIndex: 10
    },
    mobileDetailHeader: {
      paddingRight: '40px', // Add padding to prevent overlap with close button
      marginBottom: '15px'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Notifications</h2>
        {/* Hide user badge on both mobile and web */}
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
          
          {isMobile ? (
            // Mobile layout for Inbox
            <div>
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
                          ...(n.status === 'failed' ? styles.listItemFailed : {}),
                          ...(!n.read ? styles.listItemUnread : {})
                        }}
                        onMouseEnter={() => setHoveredId(n.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onClick={() => handleMobileNotificationClick(n.id)}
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
          ) : (
            // Desktop layout for Inbox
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
          )}
        </div>
      ) : activeTab === "sent" ? (
        // Two-pane layout for Sent
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h5 style={styles.cardTitle}>Sent Messages</h5>
            <span style={styles.badge}>{sentList.length} messages</span>
          </div>
          
          {isMobile ? (
            // Mobile layout for Sent
            <div>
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
                    <p>No sent messages.</p>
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
                        onClick={() => handleMobileSentClick(n.id)}
                      >
                        <div style={{display: 'flex', justifyContent: 'space-between'}}>
                          <div style={styles.senderName}>{n.subject}</div>
                          <div style={styles.date}>{when}</div>
                        </div>
                        <div style={styles.snippet}>{n.body}</div>
                        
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
          ) : (
            // Desktop layout for Sent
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
                      <p>No sent messages.</p>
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
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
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
      
      {/* Mobile Detail Modal */}
      {isMobile && showMobileDetail && (
        <div style={styles.mobileDetailOverlay} onClick={closeMobileDetail}>
          <div style={styles.mobileDetailContent} onClick={(e) => e.stopPropagation()}>
            <button style={styles.mobileDetailCloseButton} onClick={closeMobileDetail}>&times;</button>
            
            {activeTab === "inbox" && selected ? (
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
                
                <div style={styles.mobileDetailHeader}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px'}}>
                    <h4 style={styles.detailTitle}>
                      {!selected.read && <span style={styles.unreadIndicator}></span>}
                      {selected.subject}
                    </h4>
                    <div style={styles.date}>{new Date(selected.when).toLocaleString()}</div>
                  </div>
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
            ) : activeTab === "sent" && selectedSent ? (
              <div>
                <div style={styles.mobileDetailHeader}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px'}}>
                    <h4 style={styles.detailTitle}>{selectedSent.subject}</h4>
                    <div style={styles.date}>{new Date(selectedSent.when).toLocaleString()}</div>
                  </div>
                </div>
                
                <div style={styles.detailMeta}>
                  <div style={styles.metaLabel}>Message</div>
                </div>
                
                <div style={styles.messageBody}>
                  <p style={{margin: 0}}>{selectedSent.body}</p>
                </div>
                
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
              </div>
            ) : null}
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