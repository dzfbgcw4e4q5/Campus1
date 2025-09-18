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

  const handleLoginRedirect = () => {
    // Redirect to login page
    navigate("/partner-login");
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
          <span style={styles.unreadCount}>
            {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
          </span>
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
    width:"100%",
    marginleft:"15px",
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