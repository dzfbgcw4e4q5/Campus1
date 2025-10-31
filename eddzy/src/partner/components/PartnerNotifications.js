import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../../config";

const PartnerNotifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [partnerId, setPartnerId] = useState(null);
  const [showSendModal, setShowSendModal] = useState(false);
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const [activeTab, setActiveTab] = useState('received'); // 'received' or 'sent'
  const [unreadCount, setUnreadCount] = useState(0); // Added for unread count
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if we're on mobile
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    // Initial check
    checkMobile();
    
    // Add event listener for window resize
    window.addEventListener('resize', checkMobile);
    
    // Clean up
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    try {
      const partnerDataString = localStorage.getItem("partnerData");
      if (partnerDataString) {
        const partnerData = JSON.parse(partnerDataString);
        if (partnerData && partnerData.id) {
          setPartnerId(partnerData.id);
        } else {
          setError("Partner information is incomplete. Please login again.");
          setLoading(false);
        }
      } else {
        setError("Partner information not found. Please login again.");
        setLoading(false);
      }
    } catch (err) {
      console.error("Error parsing partner data:", err);
      setError("Error loading partner information. Please login again.");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (partnerId) {
      fetchNotifications();
      // Fetch unread count separately
      fetchUnreadCount();
    }
  }, [partnerId, activeTab]);

  const fetchUnreadCount = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/partner-notifications?partnerId=${partnerId}`);
      if (!response.ok) throw new Error("Failed to fetch notifications");
      const data = await response.json();
      
      // Count unread notifications
      const unreadNotifications = data.filter(notification => 
        notification.status === 'unread' || notification.read_status === 'unread'
      );
      setUnreadCount(unreadNotifications.length);
    } catch (err) {
      console.error("Error fetching unread count:", err);
    }
  };

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const endpoint = activeTab === 'received' 
        ? `${BASE_URL}/api/partner-notifications?partnerId=${partnerId}`
        : `${BASE_URL}/api/partner-notifications/sent?partnerId=${partnerId}`;
        
      const response = await fetch(endpoint);
      if (!response.ok) throw new Error("Failed to fetch notifications");
      const data = await response.json();
      setNotifications(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching notifications:", err);
      setError("Failed to load notifications");
      setLoading(false);
    }
  };

  const handleLoginRedirect = () => {
    navigate("/partner-login");
  };

const handleSend = async () => {
  if (!subject.trim() || !content.trim()) {
    alert('Please fill all fields');
    return;
  }

  setSending(true);
  try {
    // Get partner data from localStorage
    const partnerDataString = localStorage.getItem("partnerData");
    if (!partnerDataString) {
      throw new Error("Partner data not found. Please login again.");
    }
    const partnerData = JSON.parse(partnerDataString);
    if (!partnerData || !partnerData.id || !partnerData.email || !partnerData.name) {
      throw new Error("Partner data incomplete. Please login again.");
    }

    // Fetch superadmin details
    const superadminResponse = await fetch(`${BASE_URL}/api/superadmin-emails`);
    if (!superadminResponse.ok) {
      throw new Error("Failed to fetch superadmin details");
    }
    const superadminData = await superadminResponse.json();
    if (!superadminData || superadminData.length === 0) {
      throw new Error("No superadmin found");
    }
    const superadmin = superadminData[0]; // Use the first superadmin

    // Prepare the request body
    const requestBody = {
      recipients: [{
        id: superadmin.id,
        email: superadmin.email,
        name: superadmin.name,
        type: 'superadmin'
      }],
      subject: subject.trim(),
      message: content.trim(),
      sender_id: partnerData.id,
      sender_email: partnerData.email,
      sender_name: partnerData.name,
      sender_type: 'partner',
      toType: 'superadmin'
    };

    // Send the notification using the correct endpoint
    const response = await fetch(`${BASE_URL}/api/send-user-notification`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (response.ok) {
      alert('Notification sent successfully');
      setShowSendModal(false);
      setSubject('');
      setContent('');
      // Refresh notifications if on sent tab
      if (activeTab === 'sent') {
        fetchNotifications();
      }
    } else {
      const errorData = await response.json();
      throw new Error(errorData.msg || 'Failed to send notification');
    }
  } catch (err) {
    console.error('Error sending notification:', err);
    alert(`Error sending notification: ${err.message}`);
  } finally {
    setSending(false);
  }
};

  const toggleReadStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'read' ? 'unread' : 'read';
    try {
      const response = await fetch(`${BASE_URL}/api/partner-received-notifications/${id}/read-status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ readStatus: newStatus }),
      });

      if (response.ok) {
        setNotifications(notifications.map(notif => 
          notif.id === id ? { ...notif, read_status: newStatus } : notif
        ));
        
        // Update unread count
        if (newStatus === 'read') {
          setUnreadCount(prev => Math.max(0, prev - 1));
        } else {
          setUnreadCount(prev => prev + 1);
        }
      } else {
        alert('Failed to update notification status');
      }
    } catch (error) {
      console.error('Error updating notification status:', error);
      alert('Error updating notification status');
    }
  };

  // Base styles
  const styles = {
    container: {
      width: "100%",
      marginLeft: "15px",
      padding: "20px",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "20px",
      paddingBottom: "10px",
      borderBottom: "1px solid #eee",
    },
    headerActions: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
    },
    unreadCount: {
      fontSize: "14px",
      color: "#666",
      marginRight: "10px",
    },
    notificationList: {
      display: "flex",
      flexDirection: "column",
      gap: "10px",
    },
    notificationItem: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      padding: "15px",
      borderRadius: "8px",
      border: "1px solid #d9d9d9",
      backgroundColor: "#fff",
    },
    notificationContent: {
      flex: 1,
    },
    notificationMessage: {
      fontSize: "16px",
      marginBottom: "8px",
      fontWeight: "500",
    },
    notificationBody: {
      fontSize: "14px",
      marginBottom: "8px",
      color: "#5f6368",
      lineHeight: "1.4",
    },
    notificationTime: {
      fontSize: "12px",
      color: "#666",
      marginBottom: "8px",
    },
    failedStatus: {
      fontSize: "12px",
      color: "#ff4d4f",
      fontWeight: "500",
    },
    noNotifications: {
      textAlign: "center",
      padding: "40px 20px",
      color: "#666",
    },
    noNotificationsIcon: {
      fontSize: "48px",
      marginBottom: "20px",
    },
    noNotificationsText: {
      fontSize: "14px",
      marginTop: "10px",
    },
    loading: {
      textAlign: "center",
      padding: "40px",
      color: "#666",
    },
    error: {
      textAlign: "center",
      padding: "40px",
      color: "#ff4d4f",
      backgroundColor: "#fff2f0",
      borderRadius: "8px",
    },
    retryButton: {
      marginTop: "10px",
      padding: "8px 16px",
      background: "#1890ff",
      color: "white",
      border: "none",
      borderRadius: "4px",
      fontSize: "14px",
      cursor: "pointer",
    },
    sendButton: {
      padding: '10px 20px',
      background: 'linear-gradient(135deg, #1890ff, #36cfc9)',
      color: 'white',
      border: 'none',
      borderRadius: '25px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    sendButtonHover: {
      transform: 'translateY(-2px)',
      boxShadow: '0 6px 12px rgba(0,0,0,0.15)',
    },
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.6)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(4px)',
    },
    modal: {
      background: 'white',
      padding: '30px',
      borderRadius: '16px',
      width: '550px',
      maxWidth: '90%',
      boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
      animation: 'modalFadeIn 0.3s ease-out',
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px',
      paddingBottom: '15px',
      borderBottom: '1px solid #f0f0f0',
    },
    modalTitle: {
      fontSize: '22px',
      fontWeight: '600',
      color: '#333',
      margin: 0,
    },
    modalCloseButton: {
      background: 'none',
      border: 'none',
      fontSize: '24px',
      color: '#999',
      cursor: 'pointer',
      transition: 'color 0.2s',
    },
    modalCloseButtonHover: {
      color: '#333',
    },
    formGroup: {
      marginBottom: '20px',
    },
    label: {
      display: 'block',
      marginBottom: '8px',
      fontWeight: '600',
      color: '#333',
      fontSize: '14px',
    },
    input: {
      width: '100%',
      padding: '12px 16px',
      border: '1px solid #d9d9d9',
      borderRadius: '8px',
      fontSize: '14px',
      transition: 'border-color 0.3s, box-shadow 0.3s',
      boxSizing: 'border-box',
    },
    inputFocus: {
      borderColor: '#1890ff',
      boxShadow: '0 0 0 2px rgba(24, 144, 255, 0.2)',
    },
    textarea: {
      width: '100%',
      padding: '12px 16px',
      border: '1px solid #d9d9d9',
      borderRadius: '8px',
      height: '120px',
      resize: 'vertical',
      fontSize: '14px',
      transition: 'border-color 0.3s, box-shadow 0.3s',
      boxSizing: 'border-box',
      fontFamily: 'inherit',
    },
    textareaFocus: {
      borderColor: '#1890ff',
      boxShadow: '0 0 0 2px rgba(24, 144, 255, 0.2)',
    },
    modalActions: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '12px',
      marginTop: '25px',
    },
    cancelButton: {
      padding: '10px 20px',
      background: '#f5f5f5',
      border: '1px solid #d9d9d9',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      color: '#333',
      transition: 'all 0.3s',
    },
    cancelButtonHover: {
      background: '#e8e8e8',
      borderColor: '#bfbfbf',
    },
    sendModalButton: {
      padding: '10px 24px',
      background: 'linear-gradient(135deg, #1890ff, #36cfc9)',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
      transition: 'all 0.3s',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    sendModalButtonHover: {
      transform: 'translateY(-2px)',
      boxShadow: '0 6px 12px rgba(0,0,0,0.15)',
    },
    readStatusButton: {
      padding: '6px 12px',
      fontSize: '12px',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      marginTop: '0',
      alignSelf: 'flex-start',
      background: 'transparent',
      color: '#1890ff',
      textDecoration: 'none',
      boxShadow: 'none',
    },
    unreadIndicator: {
      display: 'inline-block',
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      backgroundColor: '#ff4d4f',
      marginRight: '8px',
    },
    // Tabs styles
    tabsContainer: {
      display: 'flex',
      borderBottom: '2px solid #f0f0f0',
      marginBottom: '20px',
    },
    tab: {
      padding: '12px 24px',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: '500',
      color: '#666',
      borderBottom: '2px solid transparent',
      transition: 'all 0.3s',
      position: 'relative',
    },
    tabActive: {
      color: '#1890ff',
      borderBottom: '2px solid #1890ff',
    },
    tabHover: {
      color: '#1890ff',
      background: 'rgba(24, 144, 255, 0.05)',
    },
    tabCount: {
      display: 'inline-block',
      marginLeft: '8px',
      backgroundColor: '#f0f0f0',
      color: '#666',
      fontSize: '12px',
      padding: '2px 8px',
      borderRadius: '12px',
    },
    tabActiveCount: {
      backgroundColor: '#1890ff',
      color: 'white',
    },
  };

  // Mobile styles
  const mobileStyles = {
    ...styles, // Inherit all styles from base
    container: {
      ...styles.container,
      marginLeft: 0,
      padding: "15px",
      width: "100%",
    },
    header: {
      ...styles.header,
      flexDirection: "column",
      alignItems: "stretch",
      gap: "15px",
    },
    headerActions: {
      ...styles.headerActions,
      flexDirection: "column",
      width: "100%",
      gap: "10px",
    },
    sendButton: {
      ...styles.sendButton,
      width: "100%",
      justifyContent: "center",
      padding: "12px 16px",
      fontSize: "14px",
    },
    unreadCount: {
      ...styles.unreadCount,
      width: "100%",
      textAlign: "center",
      fontSize: "14px",
      padding: "10px",
      backgroundColor: "#f0f7ff",
      borderRadius: "6px",
      color: "#1890ff",
      fontWeight: "500",
      boxSizing: "border-box",
      whiteSpace: "normal",
    },
    notificationItem: {
      ...styles.notificationItem,
      flexDirection: "column",
      padding: "12px",
    },
    notificationMessage: {
      ...styles.notificationMessage,
      fontSize: "14px",
      marginBottom: "8px",
    },
    notificationBody: {
      ...styles.notificationBody,
      fontSize: "13px",
    },
    notificationTime: {
      ...styles.notificationTime,
      fontSize: "11px",
    },
    modal: {
      ...styles.modal,
      width: '95%',
      padding: '20px',
    },
    tabsContainer: {
      ...styles.tabsContainer,
      overflowX: 'auto',
      whiteSpace: 'nowrap',
    },
    tab: {
      ...styles.tab,
      padding: '10px 16px',
      fontSize: '14px',
    },
    // Ensure all hover styles are available
    tabHover: styles.tabHover,
    tabActive: styles.tabActive,
    tabCount: styles.tabCount,
    tabActiveCount: styles.tabActiveCount,
    sendButtonHover: styles.sendButtonHover,
    cancelButtonHover: styles.cancelButtonHover,
    sendModalButtonHover: styles.sendModalButtonHover,
    modalCloseButtonHover: styles.modalCloseButtonHover,
    inputFocus: styles.inputFocus,
    textareaFocus: styles.textareaFocus,
  };

  // Apply mobile styles if on mobile
  const appliedStyles = isMobile ? mobileStyles : styles;

  if (loading) {
    return (
      <div style={appliedStyles.container}>
        <div style={appliedStyles.header}>
          <h2>Partner Notifications</h2>
        </div>
        <div style={appliedStyles.loading}>Loading notifications...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={appliedStyles.container}>
        <div style={appliedStyles.header}>
          <h2>Partner Notifications</h2>
        </div>
        <div style={appliedStyles.error}>
          <p>{error}</p>
          <button onClick={handleLoginRedirect} style={appliedStyles.retryButton}>
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={appliedStyles.container}>
      <div style={appliedStyles.header}>
        <h2>Partner Notifications</h2>
        <div style={appliedStyles.headerActions}>
          <button 
            onClick={() => setShowSendModal(true)} 
            style={appliedStyles.sendButton}
            onMouseOver={(e) => e.target.style.transform = appliedStyles.sendButtonHover.transform}
            onMouseOut={(e) => e.target.style.transform = 'none'}
          >
            <span>✉️</span> Send Notification
          </button>
          <span style={appliedStyles.unreadCount}>
            {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Tabs for Received/Sent Notifications */}
      <div style={appliedStyles.tabsContainer}>
        <div 
          style={{...appliedStyles.tab, ...(activeTab === 'received' ? appliedStyles.tabActive : {})}}
          onClick={() => setActiveTab('received')}
          onMouseOver={(e) => {
            if (activeTab !== 'received') e.target.style.background = appliedStyles.tabHover.background;
          }}
          onMouseOut={(e) => {
            if (activeTab !== 'received') e.target.style.background = 'transparent';
          }}
        >
          Received
          {unreadCount > 0 && (
            <span style={{...appliedStyles.tabCount, ...(activeTab === 'received' ? appliedStyles.tabActiveCount : {})}}>
              {unreadCount}
            </span>
          )}
        </div>
        <div 
          style={{...appliedStyles.tab, ...(activeTab === 'sent' ? appliedStyles.tabActive : {})}}
          onClick={() => setActiveTab('sent')}
          onMouseOver={(e) => {
            if (activeTab !== 'sent') e.target.style.background = appliedStyles.tabHover.background;
          }}
          onMouseOut={(e) => {
            if (activeTab !== 'sent') e.target.style.background = 'transparent';
          }}
        >
          Sent
        </div>
      </div>

      {notifications.length > 0 ? (
        <div style={appliedStyles.notificationList}>
          {notifications.map(notification => (
            <div 
              key={notification.id} 
              style={{
                ...appliedStyles.notificationItem,
                backgroundColor: notification.read_status === 'unread' ? '#f9f9f9' : '#fff'
              }}
            >
              <div style={appliedStyles.notificationContent}>
                <div style={appliedStyles.notificationMessage}>
                  {notification.read_status === 'unread' && (
                    <span style={appliedStyles.unreadIndicator}></span>
                  )}
                  <strong>{notification.subject}</strong>
                </div>
                <div style={appliedStyles.notificationBody}>
                  {notification.body.length > 100 
                    ? `${notification.body.substring(0, 100)}...` 
                    : notification.body}
                </div>
                <div style={appliedStyles.notificationTime}>
                  {new Date(notification.created_at).toLocaleString()}
                </div>
                {notification.status === 'failed' && (
                  <div style={appliedStyles.failedStatus}>
                    Failed to deliver
                  </div>
                )}
                {activeTab === 'received' && (
                  <button
                    onClick={() => toggleReadStatus(notification.id, notification.read_status || 'unread')}
                    style={appliedStyles.readStatusButton}
                  >
                    {notification.read_status === 'read' ? 'Mark as Unread' : 'Mark as Read'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={appliedStyles.noNotifications}>
          <div style={appliedStyles.noNotificationsIcon}>📭</div>
          <p>No notifications</p>
          <p style={appliedStyles.noNotificationsText}>
            You're all caught up! When you have notifications, they'll appear here.
          </p>
        </div>
      )}

      {showSendModal && (
        <div style={appliedStyles.modalOverlay}>
          <div style={appliedStyles.modal}>
            <div style={appliedStyles.modalHeader}>
              <h3 style={appliedStyles.modalTitle}>Send Notification</h3>
              <button 
                style={appliedStyles.modalCloseButton}
                onClick={() => setShowSendModal(false)}
                onMouseOver={(e) => e.target.style.color = appliedStyles.modalCloseButtonHover.color}
                onMouseOut={(e) => e.target.style.color = appliedStyles.modalCloseButton.color}
              >
                ×
              </button>
            </div>
            <div style={appliedStyles.formGroup}>
              <label style={appliedStyles.label}>Subject:</label>
              <input 
                type="text" 
                value={subject} 
                onChange={(e) => setSubject(e.target.value)} 
                style={appliedStyles.input}
                placeholder="Enter notification subject"
                onFocus={(e) => {
                  e.target.style.borderColor = appliedStyles.inputFocus.borderColor;
                  e.target.style.boxShadow = appliedStyles.inputFocus.boxShadow;
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = appliedStyles.input.borderColor;
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            <div style={appliedStyles.formGroup}>
              <label style={appliedStyles.label}>Content:</label>
              <textarea 
                value={content} 
                onChange={(e) => setContent(e.target.value)} 
                style={appliedStyles.textarea}
                placeholder="Enter notification content"
                onFocus={(e) => {
                  e.target.style.borderColor = appliedStyles.textareaFocus.borderColor;
                  e.target.style.boxShadow = appliedStyles.textareaFocus.boxShadow;
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = appliedStyles.textarea.borderColor;
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            <div style={appliedStyles.modalActions}>
              <button 
                onClick={() => setShowSendModal(false)} 
                style={appliedStyles.cancelButton}
                onMouseOver={(e) => {
                  e.target.style.background = appliedStyles.cancelButtonHover.background;
                  e.target.style.borderColor = appliedStyles.cancelButtonHover.borderColor;
                }}
                onMouseOut={(e) => {
                  e.target.style.background = appliedStyles.cancelButton.background;
                  e.target.style.borderColor = appliedStyles.cancelButton.borderColor;
                }}
              >
                Cancel
              </button>
              <button 
                onClick={handleSend} 
                disabled={sending} 
                style={appliedStyles.sendModalButton}
                onMouseOver={(e) => {
                  if (!sending) {
                    e.target.style.transform = appliedStyles.sendModalButtonHover.transform;
                    e.target.style.boxShadow = appliedStyles.sendModalButtonHover.boxShadow;
                  }
                }}
                onMouseOut={(e) => {
                  if (!sending) {
                    e.target.style.transform = 'none';
                    e.target.style.boxShadow = appliedStyles.sendModalButton.boxShadow;
                  }
                }}
              >
                {sending ? 'Sending...' : (
                  <>
                    <span>✉️</span> Send
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartnerNotifications;