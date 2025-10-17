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
      const response = await fetch(`${BASE_URL}/api/partner-notifications/send-partner`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender_id: partnerId,
          subject: subject.trim(),
          body: content.trim(),
        }),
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
        alert('Failed to send notification');
      }
    } catch (err) {
      console.error('Error sending notification:', err);
      alert('Error sending notification');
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
    /* Mobile styles */
    "@media (max-width: 768px)": {
      container: {
        marginLeft: 0,
        padding: "15px",
        width: "100%",
      },
      header: {
        flexDirection: "column",
        alignItems: "flex-start",
        gap: "10px",
      },
      notificationItem: {
        flexDirection: "column",
        padding: "12px",
      },
      notificationMessage: {
        fontSize: "14px",
        marginBottom: "8px",
      },
      notificationBody: {
        fontSize: "13px",
      },
      notificationTime: {
        fontSize: "11px",
      },
      modal: {
        width: '95%',
        padding: '20px',
      },
      tabsContainer: {
        overflowX: 'auto',
        whiteSpace: 'nowrap',
      },
      tab: {
        padding: '10px 16px',
        fontSize: '14px',
      },
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h2>Partner Notifications</h2>
        </div>
        <div style={styles.loading}>Loading notifications...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h2>Partner Notifications</h2>
        </div>
        <div style={styles.error}>
          <p>{error}</p>
          <button onClick={handleLoginRedirect} style={styles.retryButton}>
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>Partner Notifications</h2>
        <div style={styles.headerActions}>
          <button 
            onClick={() => setShowSendModal(true)} 
            style={styles.sendButton}
            onMouseOver={(e) => e.target.style.transform = styles.sendButtonHover.transform}
            onMouseOut={(e) => e.target.style.transform = 'none'}
          >
            <span>✉️</span> Send Notification
          </button>
          <span style={styles.unreadCount}>
            {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Tabs for Received/Sent Notifications */}
      <div style={styles.tabsContainer}>
        <div 
          style={{...styles.tab, ...(activeTab === 'received' ? styles.tabActive : {})}}
          onClick={() => setActiveTab('received')}
          onMouseOver={(e) => {
            if (activeTab !== 'received') e.target.style.background = styles.tabHover.background;
          }}
          onMouseOut={(e) => {
            if (activeTab !== 'received') e.target.style.background = 'transparent';
          }}
        >
          Received
          {unreadCount > 0 && (
            <span style={{...styles.tabCount, ...(activeTab === 'received' ? styles.tabActiveCount : {})}}>
              {unreadCount}
            </span>
          )}
        </div>
        <div 
          style={{...styles.tab, ...(activeTab === 'sent' ? styles.tabActive : {})}}
          onClick={() => setActiveTab('sent')}
          onMouseOver={(e) => {
            if (activeTab !== 'sent') e.target.style.background = styles.tabHover.background;
          }}
          onMouseOut={(e) => {
            if (activeTab !== 'sent') e.target.style.background = 'transparent';
          }}
        >
          Sent
        </div>
      </div>

      {notifications.length > 0 ? (
        <div style={styles.notificationList}>
          {notifications.map(notification => (
            <div 
              key={notification.id} 
              style={{
                ...styles.notificationItem,
                backgroundColor: notification.read_status === 'unread' ? '#f9f9f9' : '#fff'
              }}
            >
              <div style={styles.notificationContent}>
                <div style={styles.notificationMessage}>
                  {notification.read_status === 'unread' && (
                    <span style={styles.unreadIndicator}></span>
                  )}
                  <strong>{notification.subject}</strong>
                </div>
                <div style={styles.notificationBody}>
                  {notification.body.length > 100 
                    ? `${notification.body.substring(0, 100)}...` 
                    : notification.body}
                </div>
                <div style={styles.notificationTime}>
                  {new Date(notification.created_at).toLocaleString()}
                </div>
                {notification.status === 'failed' && (
                  <div style={styles.failedStatus}>
                    Failed to deliver
                  </div>
                )}
                {activeTab === 'received' && (
                  <button
                    onClick={() => toggleReadStatus(notification.id, notification.read_status || 'unread')}
                    style={styles.readStatusButton}
                  >
                    {notification.read_status === 'read' ? 'Mark as Unread' : 'Mark as Read'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={styles.noNotifications}>
          <div style={styles.noNotificationsIcon}>📭</div>
          <p>No notifications</p>
          <p style={styles.noNotificationsText}>
            You're all caught up! When you have notifications, they'll appear here.
          </p>
        </div>
      )}

      {showSendModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Send Notification</h3>
              <button 
                style={styles.modalCloseButton}
                onClick={() => setShowSendModal(false)}
                onMouseOver={(e) => e.target.style.color = styles.modalCloseButtonHover.color}
                onMouseOut={(e) => e.target.style.color = styles.modalCloseButton.color}
              >
                ×
              </button>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Subject:</label>
              <input 
                type="text" 
                value={subject} 
                onChange={(e) => setSubject(e.target.value)} 
                style={styles.input}
                placeholder="Enter notification subject"
                onFocus={(e) => {
                  e.target.style.borderColor = styles.inputFocus.borderColor;
                  e.target.style.boxShadow = styles.inputFocus.boxShadow;
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = styles.input.borderColor;
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Content:</label>
              <textarea 
                value={content} 
                onChange={(e) => setContent(e.target.value)} 
                style={styles.textarea}
                placeholder="Enter notification content"
                onFocus={(e) => {
                  e.target.style.borderColor = styles.textareaFocus.borderColor;
                  e.target.style.boxShadow = styles.textareaFocus.boxShadow;
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = styles.textarea.borderColor;
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            <div style={styles.modalActions}>
              <button 
                onClick={() => setShowSendModal(false)} 
                style={styles.cancelButton}
                onMouseOver={(e) => {
                  e.target.style.background = styles.cancelButtonHover.background;
                  e.target.style.borderColor = styles.cancelButtonHover.borderColor;
                }}
                onMouseOut={(e) => {
                  e.target.style.background = styles.cancelButton.background;
                  e.target.style.borderColor = styles.cancelButton.borderColor;
                }}
              >
                Cancel
              </button>
              <button 
                onClick={handleSend} 
                disabled={sending} 
                style={styles.sendModalButton}
                onMouseOver={(e) => {
                  if (!sending) {
                    e.target.style.transform = styles.sendModalButtonHover.transform;
                    e.target.style.boxShadow = styles.sendModalButtonHover.boxShadow;
                  }
                }}
                onMouseOut={(e) => {
                  if (!sending) {
                    e.target.style.transform = 'none';
                    e.target.style.boxShadow = styles.sendModalButton.boxShadow;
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