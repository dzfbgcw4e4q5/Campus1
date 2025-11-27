import React, { useState, useEffect, useRef } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Spinner,
  Alert,
  ListGroup,
  Badge,
  Tabs,
  Tab,
} from "react-bootstrap";
import Select from "react-select";
import { BASE_URL } from "../../config";

const NotificationPage = () => {
  const [universities, setUniversities] = useState([]);
  const [partners, setPartners] = useState([]);
  const [selectedUniversities, setSelectedUniversities] = useState([]);
  const [selectedPartners, setSelectedPartners] = useState([]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('universities');
  const [partnersLoading, setPartnersLoading] = useState(true);
  const [notificationType, setNotificationType] = useState('all');
  const [receivedNotifications, setReceivedNotifications] = useState([]);
  const [partnerNotifications, setPartnerNotifications] = useState([]);
  const [loadingReceived, setLoadingReceived] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [togglingReadStatus, setTogglingReadStatus] = useState(null);

  // Prevent duplicate form submissions (rapid double-clicks)
  const submittingRef = useRef(false);

  useEffect(() => {
    fetchUniversities();
    fetchPartners();
    fetchAllNotifications();
    fetchCurrentUser();
  }, [notificationType]);

  // Add this useEffect to monitor state changes
  useEffect(() => {
    console.log('Received notifications updated:', receivedNotifications);
  }, [receivedNotifications]);

  // Add this useEffect to monitor partner notifications state changes
  useEffect(() => {
    console.log('Partner notifications updated:', partnerNotifications);
  }, [partnerNotifications]);

  // Fetch current user (superadmin) details
  const fetchCurrentUser = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/current-user`);
      if (response.ok) {
        const userData = await response.json();
        setCurrentUser(userData);
        console.log('Current user:', userData);
      } else {
        console.error('Failed to fetch current user');
      }
    } catch (err) {
      console.error('Error fetching current user:', err);
    }
  };

  // Toggle admin notification read status
  const toggleAdminReadStatus = async (id, currentStatus) => {
  if (togglingReadStatus) return; // Prevent multiple clicks
  
  const newStatus = currentStatus === 'read' ? 'unread' : 'read';
  console.log(`Toggling admin notification ${id} from ${currentStatus} to ${newStatus}`);
  
  setTogglingReadStatus(id);
  
  try {
    // extract numeric id if needed
    const numericIdMatch = String(id).match(/(\d+)$/);
    const numericId = numericIdMatch ? numericIdMatch[1] : id;

    // Use the correct endpoint for admin notifications received by superadmin
    const response = await fetch(`${BASE_URL}/api/admin-received-superadmin-notifications/${numericId}/read-status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ readStatus: newStatus })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.msg || 'Failed to update read status');
    }

    const data = await response.json();
    console.log('Server response:', data);
    
    // Update the notification in the state (match by original id string)
    setReceivedNotifications(prev => 
      prev.map(n => {
        if (n.id === id) {
          console.log(`Updating notification ${id} from ${n.read_status} to ${data.readStatus}`);
          return { ...n, read_status: data.readStatus };
        }
        return n;
      })
    );
  } catch (err) {
    console.error('Error updating admin notification read status:', err);
    setError(err.message);
  } finally {
    setTogglingReadStatus(null);
  }
  };

  // Toggle partner notification read status
  const togglePartnerReadStatus = async (id, currentStatus) => {
  if (togglingReadStatus) return; // Prevent multiple clicks
  
  const newStatus = currentStatus === 'read' ? 'unread' : 'read';
  console.log(`Toggling partner notification ${id} from ${currentStatus} to ${newStatus}`);
  
  setTogglingReadStatus(id);
  
  try {
    // extract numeric id if needed
    const numericIdMatch = String(id).match(/(\d+)$/);
    const numericId = numericIdMatch ? numericIdMatch[1] : id;

    // Use the correct endpoint for partner notifications received by superadmin
    const response = await fetch(`${BASE_URL}/api/partner-received-superadmin-notifications/${numericId}/read-status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ readStatus: newStatus })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.msg || 'Failed to update read status');
    }

    const data = await response.json();
    console.log('Server response for partner notification:', data);
    
    // Update the notification in the state (match by original id string)
    setPartnerNotifications(prev => 
      prev.map(n => {
        if (n.id === id) {
          console.log(`Updating partner notification ${id} from ${n.read_status} to ${data.readStatus}`);
          return { ...n, read_status: data.readStatus };
        }
        return n;
      })
    );
  } catch (err) {
    console.error('Error updating partner notification read status:', err);
    setError(err.message);
  } finally {
    setTogglingReadStatus(null);
  }
  };

  // helper: resolve universities input (ids/objects/string) to display names using fetched universities list
  const resolveUniversityNames = (universitiesRaw) => {
    try {
      if (!universitiesRaw) return [];
      // array case
      if (Array.isArray(universitiesRaw)) {
        return universitiesRaw.map(u => {
          if (!u) return null;
          if (typeof u === 'object') return u.label || u.name || u.value || String(u);
          // try lookup by id/value in fetched universities
          const match = (Array.isArray(universities) ? universities : []).find(item =>
            String(item.value || item.id || item._id) === String(u) ||
            String(item.id || item._id) === String(u)
          );
          return match ? (match.label || match.name || match.university_name || String(u)) : String(u);
        }).filter(Boolean);
      }
      // string case: try JSON parse then fallback to CSV-style
      if (typeof universitiesRaw === 'string') {
        try {
          const parsed = JSON.parse(universitiesRaw);
          if (Array.isArray(parsed)) return parsed.map(x => String(x));
          return [String(parsed)];
        } catch (e) {
          const cleaned = universitiesRaw.replace(/[\[\]"]/g, '').split(',').map(s => s.trim()).filter(Boolean);
          return cleaned;
        }
      }
      // fallback
      return [String(universitiesRaw)];
    } catch (err) {
      console.error('Error resolving university names:', err);
      return [];
    }
  };

  // Fetch all notifications (sent + received + partner-to-superadmin)
  const fetchAllNotifications = async () => {
    setLoadingNotifications(true);
    setLoadingReceived(true);
    try {
      console.log("Fetching all notifications...");
      
      // Fetch sent notifications (universities and partners)
      const sentResponse = await fetch(`${BASE_URL}/api/all-notifications`);
      if (!sentResponse.ok) {
        throw new Error(`Failed to fetch sent notifications: ${sentResponse.status}`);
      }
      const sentData = await sentResponse.json();
      console.log("Sent notifications:", sentData);

      // Fetch received notifications (from admins to superadmin)
      const receivedResponse = await fetch(`${BASE_URL}/api/admin-notifications/superadmin`);
      let receivedData = [];
      if (receivedResponse.ok) {
        receivedData = await receivedResponse.json();
        console.log("Received notifications:", receivedData);
      } else {
        console.log("No received notifications found or endpoint not available");
      }

      // Fetch partner notifications (from partners to superadmin)
      console.log("Fetching partner notifications from:", `${BASE_URL}/api/partner-notifications/superadmin`);
      const partnerResponse = await fetch(`${BASE_URL}/api/partner-notifications/superadmin`);
      let partnerData = [];
      if (partnerResponse.ok) {
      partnerData = await partnerResponse.json();
      console.log("Partner notifications received:", partnerData);
      } else {
      console.error("Failed to fetch partner notifications. Status:", partnerResponse.status);
      const errorText = await partnerResponse.text();
      console.error("Error response:", errorText);
      }

      // Transform sent notifications to consistent format
      const formattedSentNotifications = Array.isArray(sentData) ? sentData.map(notification => {
        // compute display names for universities when applicable
        const uniNames = resolveUniversityNames(notification.universities);
        return {
          id: notification.id,
          type: notification.type || (notification.universities ? 'university' : 'partner'),
          subject: notification.subject,
          body: notification.body,
          status: notification.status,
          created_at: notification.created_at,
          universities: notification.universities,
          universities_names: uniNames, // <-- added for display/logging
          recipients: notification.recipients,
          email: notification.email,
          sender_name: notification.sender_name,
          sender_type: notification.sender_type
        };
      }) : [];

      // Transform received notifications to consistent format
      const formattedReceivedNotifications = Array.isArray(receivedData) ? receivedData.map(notification => ({
        id: notification.id,
        type: 'received',
        sender: notification.sender,
        subject: notification.subject,
        body: notification.body,
        status: 'received',
        read_status: notification.read_status || 'unread',
        created_at: notification.created_at,
        date: notification.created_at ? new Date(notification.created_at).toLocaleString() : new Date().toLocaleString(),
        total_recipients: notification.total_recipients,
        sent_count: notification.sent_count,
        failed_count: notification.failed_count,
        sender_id: notification.sender_id,
        sender_email: notification.sender_email,
        sender_type: notification.sender_type
      })) : [];

      // Transform partner notifications to consistent format
    const formattedPartnerNotifications = Array.isArray(partnerData) ? partnerData.map(notification => {
    console.log("Transforming partner notification:", notification);
      return {
       id: notification.id,
       type: 'partner-received',
       sender: notification.sender_name,
       sender_email: notification.sender_email,
       subject: notification.subject,
       body: notification.body,
       status: 'received',
       read_status: notification.read_status || 'unread',
       created_at: notification.created_at,
       date: notification.created_at ? new Date(notification.created_at).toLocaleString() : new Date().toLocaleString(),
       sender_id: notification.sender_id,
       sender_type: notification.sender_type
      };
    }) : [];

      console.log("Formatted sent notifications:", formattedSentNotifications);
      console.log("Formatted received notifications:", formattedReceivedNotifications);
      console.log("Formatted partner notifications:", formattedPartnerNotifications);

      setNotifications(formattedSentNotifications);
      setReceivedNotifications(formattedReceivedNotifications);
      setPartnerNotifications(formattedPartnerNotifications);

    } catch (err) {
      console.error("Error fetching all notifications:", err);
      setNotifications([]);
      setReceivedNotifications([]);
      setPartnerNotifications([]);
    } finally {
      setLoadingNotifications(false);
      setLoadingReceived(false);
    }
  };

  // Fetch universities for dropdown
  const fetchUniversities = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/notifications/universities`);
      if (!response.ok) throw new Error("Failed to fetch universities");
      const data = await response.json();
      
      if (Array.isArray(data)) {
        setUniversities(data);
      } else {
        console.error("Universities data is not an array:", data);
        setUniversities([]);
        setError("Received invalid data format for universities");
      }
    } catch (err) {
      console.error("Error fetching universities:", err);
      setError(err.message);
      setUniversities([]);
    }
  };

  // Fetch partners for dropdown
  const fetchPartners = async () => {
    try {
      setPartnersLoading(true);
      console.log("Fetching partners from:", `${BASE_URL}/api/partnersnotifications`);
      
      const response = await fetch(`${BASE_URL}/api/partnersnotifications`);
      console.log("Response status:", response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error response:", errorText);
        throw new Error(`Failed to fetch partners: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("Partners data received:", data);
      
      if (Array.isArray(data)) {
        setPartners(data);
      } else {
        console.error("Partners data is not an array:", data);
        setPartners([]);
        setError("Received invalid data format for partners");
      }
    } catch (err) {
      console.error("Error fetching partners:", err);
      setError(err.message);
      setPartners([]);
    } finally {
      setPartnersLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // prevent duplicate submission
    if (submittingRef.current) {
      console.warn('Submission prevented: request already in progress');
      return;
    }
    submittingRef.current = true;
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      let response;
      let result;

      if (activeTab === 'universities') {
        if (selectedUniversities.length === 0) {
          throw new Error("Please select at least one university");
        }

        const notificationData = {
          universities: selectedUniversities.map((u) => u.value),
          subject,
          body,
          sender_name: currentUser?.username || 'Superadmin',
          sender_id: currentUser?.id,
          sender_email: currentUser?.email,
          sender_type: 'superadmin'
        };

        console.log("Sending university notification:", notificationData);

        response = await fetch(`${BASE_URL}/api/notifications/send`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(notificationData),
        });
      } else {
        if (selectedPartners.length === 0) {
          throw new Error("Please select at least one partner");
        }

        // normalize partner selection to array of ids/values
        const partnerIds = selectedPartners.map(p => {
          if (!p) return null;
          if (typeof p === 'object') return p.value ?? p.id ?? p._id ?? null;
          return p;
        }).filter(Boolean);

        const notificationData = {
          partners: partnerIds,
          subject,
          body,
          sender_name: currentUser?.username || 'Superadmin',
          sender_id: currentUser?.id,
          sender_email: currentUser?.email,
          sender_type: 'superadmin'
        };

        console.log("Sending partner notification:", notificationData);

        response = await fetch(`${BASE_URL}/api/partner-notifications/send`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(notificationData),
        });
      }

      result = await response.json();

      if (!response.ok) {
        throw new Error(result.msg || "Failed to send notification");
      }

      setSuccess(
        `${result.msg}. Total Recipients: ${result.totalRecipients}`
      );
      
      // Reset form
      setSelectedUniversities([]);
      setSelectedPartners([]);
      setSubject("");
      setBody("");
      
      // Refresh notifications
      fetchAllNotifications();
    } catch (err) {
      setError(err.message);
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  // Render received notifications (from admins to superadmin)
  const renderReceivedNotification = (n) => {
    return (
      <ListGroup.Item 
        key={`${n.id}-${n.read_status}`} 
        className="p-3 mb-3" 
        style={{ 
          borderRadius: "10px", 
          border: "1px solid #e0e0e0",
          backgroundColor: n.read_status === 'unread' ? '#f8f9fa' : 'transparent'
        }}
      >
        <div style={{ borderLeft: "4px solid #ff6b00", paddingLeft: "15px" }}>
          {/* Type Badge */}
          <div className="mb-2">
            <Badge bg="warning" text="dark" style={{ fontSize: "11px" }}>
              Received from Admin
            </Badge>
            {n.read_status === 'unread' && (
              <Badge bg="danger" className="ms-2" style={{ fontSize: "11px" }}>
                Unread
              </Badge>
            )}
          </div>
          
          {/* Sender Information */}
          <div className="mb-2">
            <div className="d-flex align-items-center">
              <i className="fas fa-user-shield me-2" style={{ color: "#6c757d" }}></i>
              <small style={{ color: "#6c757d", fontWeight: "500" }}>
                From: {n.sender_name || n.sender || "Admin"}
              </small>
              {n.sender_email && (
                <small style={{ color: "#6c757d", marginLeft: "8px" }}>
                  ({n.sender_email})
                </small>
              )}
            </div>
          </div>
          
          {/* Subject */}
          <div className="mb-2">
            <h6 style={{ color: "#202124", margin: "0", fontWeight: "600" }}>
              {n.subject}
            </h6>
          </div>
          
          {/* Message */}
          <div className="mb-3">
            <p style={{ color: "#5f6368", margin: "0", fontSize: "14px", lineHeight: "1.4" }}>
              {n.body}
            </p>
          </div>
          
          {/* Stats */}
          {n.total_recipients && (
            <div className="mb-2">
              <div className="d-flex flex-wrap gap-2">
                <Badge bg="secondary" style={{ fontSize: "11px" }}>
                  Total: {n.total_recipients} recipients
                </Badge>
                <Badge bg="success" style={{ fontSize: "11px" }}>
                  Sent: {n.sent_count || 0}
                </Badge>
                {n.failed_count > 0 && (
                  <Badge bg="danger" style={{ fontSize: "11px" }}>
                    Failed: {n.failed_count}
                  </Badge>
                )}
              </div>
            </div>
          )}
          
          {/* Date and Actions */}
          <div className="d-flex justify-content-between align-items-center">
            <Button 
              variant={n.read_status === 'read' ? 'outline-secondary' : 'primary'}
              size="sm"
              onClick={() => {
                console.log('Button clicked for:', n.id, 'current status:', n.read_status);
                toggleAdminReadStatus(n.id, n.read_status);
              }}
              disabled={togglingReadStatus === n.id}
            >
              {togglingReadStatus === n.id ? (
                <Spinner animation="border" size="sm" />
              ) : n.read_status === 'read' ? 'Mark as Unread' : 'Mark as Read'}
            </Button>
            <small style={{ color: "#5f6368", fontSize: "12px" }}>
              {n.date || (n.created_at ? new Date(n.created_at).toLocaleString() : 'Unknown date')}
            </small>
          </div>
        </div>
      </ListGroup.Item>
    );
  };

  // Render partner-to-superadmin notifications
  const renderPartnerReceivedNotification = (n) => {
  try {
    console.log('Rendering partner notification:', n);
    return (
      <ListGroup.Item 
        key={`${n.id}-${n.read_status}`} 
        className="p-3 mb-3" 
        style={{ 
          borderRadius: "10px", 
          border: "1px solid #e0e0e0",
          backgroundColor: n.read_status === 'unread' ? '#f8f9fa' : 'transparent'
        }}
      >
        <div style={{ borderLeft: "4px solid #17a2b8", paddingLeft: "15px" }}>
          {/* Type Badge */}
          <div className="mb-2">
            <Badge bg="info" style={{ fontSize: "11px" }}>
              Received from Partner
            </Badge>
            {n.read_status === 'unread' && (
              <Badge bg="danger" className="ms-2" style={{ fontSize: "11px" }}>
                Unread
              </Badge>
            )}
          </div>
          
          {/* Sender Information */}
          <div className="mb-2">
            <div className="d-flex align-items-center">
              <i className="fas fa-user-circle me-2" style={{ color: "#6c757d" }}></i>
              <small style={{ color: "#6c757d", fontWeight: "500" }}>
                From: {n.sender || n.sender_name || "Partner"}
              </small>
              {n.sender_email && (
                <small style={{ color: "#6c757d", marginLeft: "8px" }}>
                  ({n.sender_email})
                </small>
              )}
            </div>
          </div>
          
          {/* Subject */}
          <div className="mb-2">
            <h6 style={{ color: "#202124", margin: "0", fontWeight: "600" }}>
              {n.subject}
            </h6>
          </div>
          
          {/* Message */}
          <div className="mb-3">
            <p style={{ color: "#5f6368", margin: "0", fontSize: "14px", lineHeight: "1.4" }}>
              {n.body}
            </p>
          </div>
          
          {/* Date and Actions */}
          <div className="d-flex justify-content-between align-items-center">
            <Button 
              variant={n.read_status === 'read' ? 'outline-secondary' : 'primary'}
              size="sm"
              onClick={() => {
                console.log('Partner button clicked for:', n.id, 'current status:', n.read_status);
                togglePartnerReadStatus(n.id, n.read_status);
              }}
              disabled={togglingReadStatus === n.id}
            >
              {togglingReadStatus === n.id ? (
                <Spinner animation="border" size="sm" />
              ) : n.read_status === 'read' ? 'Mark as Unread' : 'Mark as Read'}
            </Button>
            <small style={{ color: "#5f6368", fontSize: "12px" }}>
              {n.date || (n.created_at ? new Date(n.created_at).toLocaleString() : 'Unknown date')}
            </small>
          </div>
        </div>
      </ListGroup.Item>
    );
  } catch (error) {
    console.error('Error rendering partner notification:', error);
    return (
      <ListGroup.Item key={n.id} className="p-3 mb-3" style={{ borderRadius: "10px", border: "1px solid #e0e0e0" }}>
        <div>Error rendering notification: {error.message}</div>
      </ListGroup.Item>
    );
  }
  };

  const renderNotificationItem = (n) => {
    const isUniversityType = n.type === 'university' || n.universities;
    const isPartnerType = n.type === 'partner';
    const isReceivedType = n.type === 'received';
    const isPartnerReceivedType = n.type === 'partner-received';
    
    // Handle partner-to-superadmin notifications first
    if (isPartnerReceivedType) {
      return renderPartnerReceivedNotification(n);
    }
    
    // Handle received notifications from admins
    if (isReceivedType) {
      return renderReceivedNotification(n);
    }
    
    // For university notifications
    if (isUniversityType) {
      // Resolve universities for display: prefer precomputed names, then resolve from raw field
      let universitiesList = [];
      if (Array.isArray(n.universities_names) && n.universities_names.length) {
        universitiesList = n.universities_names;
      } else if (n.universities) {
        // resolveUniversityNames handles arrays, objects and string encodings
        universitiesList = resolveUniversityNames(n.universities);
      }
      if (!Array.isArray(universitiesList)) universitiesList = [];

      // Parse recipients if provided (detailed status per recipient)
      let recipients = [];
      if (n.recipients) {
        if (Array.isArray(n.recipients)) {
          recipients = n.recipients;
        } else if (typeof n.recipients === 'string') {
          try {
            recipients = JSON.parse(n.recipients);
          } catch (e) {
            console.error("Error parsing recipients JSON:", e);
            recipients = [];
          }
        }
      }

      // Compute sent/failed counts:
      // - If recipients array present use its statuses
      // - Else fall back to aggregated total_recipients (assume sent) or universitiesList length
      let sentCount = 0;
      let failedCount = 0;
      if (Array.isArray(recipients) && recipients.length > 0) {
        sentCount = recipients.filter(r => r && r.status === 'sent').length;
        failedCount = recipients.filter(r => r && r.status === 'failed').length;
      } else if (typeof n.total_recipients === 'number') {
        sentCount = n.total_recipients;
        failedCount = 0;
      } else {
        sentCount = universitiesList.length || 0;
        failedCount = 0;
      }

      const totalUniversities = universitiesList.length || (n.total_recipients || 0);
 
      return (
        <ListGroup.Item key={n.id} className="p-3 mb-3" style={{ borderRadius: "10px", border: "1px solid #e0e0e0" }}>
          <div style={{ borderLeft: "4px solid #1a73e8", paddingLeft: "15px" }}>
            {/* Type Badge */}
            <div className="mb-2">
              <Badge bg="primary" style={{ fontSize: "11px" }}>
                University Notification
              </Badge>
              {n.sender_name && (
                <Badge bg="info" className="ms-2" style={{ fontSize: "11px" }}>
                  Sent by: {n.sender_name}
                </Badge>
              )}
            </div>
            
            {/* Subject */}
            <div className="mb-2">
              <h6 style={{ color: "#202124", margin: "0", fontWeight: "600" }}>
                {n.subject}
              </h6>
            </div>
            
            {/* Message */}
            <div className="mb-3">
              <p style={{ color: "#5f6368", margin: "0", fontSize: "14px", lineHeight: "1.4" }}>
                {n.body && n.body.length > 100 ? `${n.body.substring(0, 100)}...` : n.body}
              </p>
            </div>
            
            {/* Universities */}
            <div className="mb-3">
              <div className="d-flex flex-wrap align-items-center">
                <span style={{ color: "#202124", fontSize: "13px", fontWeight: "500", marginRight: "8px" }}>
                  Sent to Universities:
                </span>
                {totalUniversities > 0 ? (
                  universitiesList.slice(0, 5).map((university, index) => (
                    <Badge 
                      key={index} 
                      bg="secondary" 
                      className="me-1 mb-1" 
                      style={{ fontSize: "11px" }}
                    >
                      {typeof university === 'string' ? university : 
                       university.value || university.label || university.name || 'Unknown University'}
                    </Badge>
                  ))
                ) : (
                  <Badge bg="warning" text="dark" style={{ fontSize: "11px" }}>
                    No universities specified
                  </Badge>
                )}
                {totalUniversities > 5 && (
                  <Badge bg="info" style={{ fontSize: "11px" }}>
                    +{totalUniversities - 5} more
                  </Badge>
                )}
              </div>
              {totalUniversities > 0 && (
                <div className="mt-1">
                  <small style={{ color: "#5f6368", fontSize: "12px" }}>
                    Total: {totalUniversities} universities
                  </small>
                </div>
              )}
            </div>
            
            {/* Status and Count */}
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center">
                <Badge bg="success" className="me-2" style={{ fontSize: "11px" }}>
                  Sent to {sentCount} {sentCount === 1 ? 'university' : 'universities'}
                </Badge>
                {failedCount > 0 && (
                  <Badge bg="danger" className="me-2" style={{ fontSize: "11px" }}>
                    {failedCount} failed
                  </Badge>
                )}
              </div>
              <small style={{ color: "#5f6368", fontSize: "12px" }}>
                {n.created_at ? new Date(n.created_at).toLocaleDateString() + ' at ' + new Date(n.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Unknown date'}
              </small>
            </div>
          </div>
        </ListGroup.Item>
      );
    }
    
    // For partner notifications
    if (isPartnerType) {
      return (
        <ListGroup.Item key={n.id} className="p-3 mb-3" style={{ borderRadius: "10px", border: "1px solid #e0e0e0" }}>
          <div style={{ borderLeft: "4px solid #28a745", paddingLeft: "15px" }}>
            {/* Type Badge */}
            <div className="mb-2">
              <Badge bg="success" style={{ fontSize: "11px" }}>
                Partner Notification
              </Badge>
              {n.sender_name && (
                <Badge bg="info" className="ms-2" style={{ fontSize: "11px" }}>
                  Sent by: {n.sender_name}
                </Badge>
              )}
            </div>
            
            {/* Subject */}
            <div className="mb-2">
              <h6 style={{ color: "#202124", margin: "0", fontWeight: "600" }}>
                {n.subject}
              </h6>
            </div>
            
            {/* Message */}
            <div className="mb-3">
              <p style={{ color: "#5f6368", margin: "0", fontSize: "14px", lineHeight: "1.4" }}>
                {n.body && n.body.length > 100 ? `${n.body.substring(0, 100)}...` : n.body}
              </p>
            </div>
            
            {/* Partner Email */}
            <div className="mb-3">
              <div className="d-flex flex-wrap align-items-center">
                <span style={{ color: "#202124", fontSize: "13px", fontWeight: "500", marginRight: "8px" }}>
                  Sent to Partner:
                </span>
                <Badge bg="info" className="me-1 mb-1" style={{ fontSize: "11px" }}>
                  {n.email || 'Unknown email'}
                </Badge>
              </div>
            </div>
            
            {/* Status and Date */}
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center">
                <Badge bg={n.status === 'sent' ? 'success' : 'danger'} className="me-2" style={{ fontSize: "11px" }}>
                  {n.status === 'sent' ? 'Delivered' : 'Failed'}
                </Badge>
              </div>
              <small style={{ color: "#5f6368", fontSize: "12px" }}>
                {n.created_at ? new Date(n.created_at).toLocaleDateString() + ' at ' + new Date(n.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Unknown date'}
              </small>
            </div>
          </div>
        </ListGroup.Item>
      );
    }
    
    return null;
  };

  // Combine and filter notifications
  const allNotifications = [
    ...notifications,
    ...receivedNotifications,
    ...partnerNotifications
  ].sort((a, b) => {
    const dateA = a.created_at ? new Date(a.created_at) : new Date(a.date);
    const dateB = b.created_at ? new Date(b.created_at) : new Date(b.date);
    return dateB - dateA;
  });

  // Filter notifications based on selected type
  const filteredNotifications = notificationType === 'all' 
    ? allNotifications
    : notificationType === 'received'
    ? receivedNotifications
    : notificationType === 'partner-received'
    ? partnerNotifications
    : allNotifications.filter(n => n.type === notificationType);

  const isLoading = loadingNotifications || loadingReceived;

  return (
    <Container fluid className="p-4">
      <Row>
        <Col xs={12} md={6}>
          <Card className="shadow p-4" style={{ borderRadius: "15px" }}>
            <h4 className="mb-4 text-center">Send New Notification</h4>
            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}
            
            <Tabs
              activeKey={activeTab}
              onSelect={(k) => setActiveTab(k)}
              className="mb-4"
            >
              <Tab eventKey="universities" title="Universities">
                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label>
                      <strong>Select Universities</strong>
                    </Form.Label>
                    <Select
                      isMulti
                      options={Array.isArray(universities) ? universities : []}
                      value={Array.isArray(selectedUniversities) ? selectedUniversities : []}
                      onChange={setSelectedUniversities}
                      placeholder="Select universities to notify..."
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>
                      <strong>Subject</strong>
                    </Form.Label>
                    <Form.Control
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      required
                      placeholder="Enter notification subject"
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>
                      <strong>Message Body</strong>
                    </Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={5}
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      required
                      placeholder="Enter your notification message"
                    />
                  </Form.Group>
                  <Button type="submit" disabled={loading} className="w-100">
                    {loading ? <Spinner animation="border" size="sm" /> : "Send Notification"}
                  </Button>
                </Form>
              </Tab>
              
              <Tab eventKey="partners" title="Partners">
                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label>
                      <strong>Select Partners</strong>
                    </Form.Label>
                    {partnersLoading ? (
                      <div className="text-center p-3">
                        <Spinner animation="border" size="sm" /> Loading partners...
                      </div>
                    ) : (
                      <Select
                        isMulti
                        options={Array.isArray(partners) ? partners : []}
                        value={Array.isArray(selectedPartners) ? selectedPartners : []}
                        onChange={setSelectedPartners}
                        placeholder="Select partners to notify..."
                      />
                    )}
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>
                      <strong>Subject</strong>
                    </Form.Label>
                    <Form.Control
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      required
                      placeholder="Enter notification subject"
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>
                      <strong>Message Body</strong>
                    </Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={5}
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      required
                      placeholder="Enter your notification message"
                    />
                  </Form.Group>
                  <Button type="submit" disabled={loading} className="w-100">
                    {loading ? <Spinner animation="border" size="sm" /> : "Send Notification"}
                  </Button>
                </Form>
              </Tab>
            </Tabs>
          </Card>
        </Col>
        
        <Col xs={12} md={6}>
          <Card className="shadow p-4" style={{ borderRadius: "15px", height: "75vh", overflowY: "auto" }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="mb-0">Notifications</h4>
              <Form.Select 
                style={{ width: 'auto' }}
                value={notificationType}
                onChange={(e) => setNotificationType(e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="received">Received from Admins</option>
                <option value="partner-received">Received from Partners</option>
                <option value="university">Sent to Admins</option>
                <option value="partner">Sent to Partners</option>
              </Form.Select>
            </div>
            
            <Button 
              variant="outline-primary" 
              size="sm" 
              onClick={fetchAllNotifications}
              className="mb-3"
            >
              Refresh Notifications
            </Button>
            
            {isLoading ? (
              <div className="text-center p-4">
                <Spinner animation="border" variant="primary" />
                <p className="mt-2">Loading notifications...</p>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="text-center p-4">
                <i className="fas fa-bell-slash fa-2x text-muted mb-3"></i>
                <p className="text-muted">No notifications found.</p>
                <small className="text-muted">
                  {notificationType === 'all' 
                    ? "Send a notification to see it here." 
                    : `No ${notificationType === 'partner-received' ? 'partner' : notificationType} notifications found.`}
                </small>
              </div>
            ) : (
              <ListGroup variant="flush">
                {filteredNotifications.map(renderNotificationItem)}
              </ListGroup>
            )}
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default NotificationPage;