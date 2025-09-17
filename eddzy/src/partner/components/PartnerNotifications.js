import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../../config"; // Adjust the import path as needed

const PartnerNotifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [partnerId, setPartnerId] = useState(null);

  // Get partner ID from localStorage (assuming it's stored there after login)
  useEffect(() => {
    const partnerData = JSON.parse(localStorage.getItem("partnerData"));
    if (partnerData && partnerData.id) {
      setPartnerId(partnerData.id);
    } else {
      setError("Partner information not found. Please login again.");
      setLoading(false);
    }
  }, []);

  // Fetch notifications when partnerId is available
  useEffect(() => {
    if (partnerId) {
      fetchNotifications();
    }
  }, [partnerId]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/api/partner-notifications?partnerId=${partnerId}`);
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

  const markAsRead = (id) => {
    // This functionality would require updating the notification status in the database
    // For now, we'll just remove it from the UI
    const updatedNotifications = notifications.filter(notification => notification.id !== id);
    setNotifications(updatedNotifications);
  };

  const deleteNotification = (id) => {
    // This functionality would require a delete endpoint
    // For now, we'll just remove it from the UI
    const updatedNotifications = notifications.filter(notification => notification.id !== id);
    setNotifications(updatedNotifications);
  };

  const markAllAsRead = () => {
    // This would require updating all notifications for this partner
    // For now, we'll just clear the notifications from UI
    setNotifications([]);
  };

  const clearAllNotifications = () => {
    // This would require deleting all notifications for this partner
    // For now, we'll just clear the notifications from UI
    setNotifications([]);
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
          <button onClick={() => window.location.reload()} style={styles.retryButton}>
            Retry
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
          <span style={styles.unreadCount}>
            {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
          </span>
          <button 
            style={{...styles.actionButton, ...(notifications.length === 0 ? styles.disabledButton : {})}}
            onClick={markAllAsRead}
            disabled={notifications.length === 0}
          >
            Mark All as Read
          </button>
          <button 
            style={{...styles.actionButton, ...(notifications.length === 0 ? styles.disabledButton : {})}}
            onClick={clearAllNotifications}
            disabled={notifications.length === 0}
          >
            Clear All
          </button>
        </div>
      </div>

      {notifications.length > 0 ? (
        <div style={styles.notificationList}>
          {notifications.map(notification => (
            <div 
              key={notification.id} 
              style={{
                ...styles.notificationItem,
                backgroundColor: "#f9f9f9"
              }}
            >
              <div style={styles.notificationContent}>
                <div style={styles.notificationMessage}>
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
              </div>
              <div style={styles.notificationButtons}>
                <button 
                  style={styles.readButton}
                  onClick={() => markAsRead(notification.id)}
                >
                  Mark as Read
                </button>
                <button 
                  style={styles.deleteButton}
                  onClick={() => deleteNotification(notification.id)}
                >
                  Delete
                </button>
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
    </div>
  );
};

const styles = {
  container: {
    maxWidth: "800px",
    margin: "0 auto",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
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
  actionButton: {
    padding: "6px 12px",
    background: "#1890ff",
    color: "white",
    border: "none",
    borderRadius: "4px",
    fontSize: "14px",
    cursor: "pointer",
    transition: "background 0.3s",
  },
  disabledButton: {
    background: "#d9d9d9",
    cursor: "not-allowed",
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
    boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
  },
  notificationContent: {
    flex: 1,
  },
  notificationMessage: {
    fontSize: "16px",
    marginBottom: "5px",
    fontWeight: "500",
  },
  notificationBody: {
    fontSize: "14px",
    marginBottom: "5px",
    color: "#5f6368",
    lineHeight: "1.4",
  },
  notificationTime: {
    fontSize: "12px",
    color: "#666",
    marginBottom: "5px",
  },
  failedStatus: {
    fontSize: "12px",
    color: "#ff4d4f",
    fontWeight: "500",
  },
  notificationButtons: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },
  readButton: {
    padding: "6px 12px",
    background: "#52c41a",
    color: "white",
    border: "none",
    borderRadius: "4px",
    fontSize: "12px",
    cursor: "pointer",
  },
  deleteButton: {
    padding: "6px 12px",
    background: "#ff4d4f",
    color: "white",
    border: "none",
    borderRadius: "4px",
    fontSize: "12px",
    cursor: "pointer",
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
    padding: "6px 12px",
    background: "#1890ff",
    color: "white",
    border: "none",
    borderRadius: "4px",
    fontSize: "14px",
    cursor: "pointer",
  },
};

export default PartnerNotifications;