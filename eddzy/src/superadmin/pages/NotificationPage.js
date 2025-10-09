import React, { useState, useEffect } from "react";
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
  const [notificationType, setNotificationType] = useState('all'); // 'all', 'university', 'partner'

  useEffect(() => {
    fetchUniversities();
    fetchPartners();
    fetchNotifications();
  }, [notificationType]);

  // Debug logs
  useEffect(() => {
    console.log("Partners state:", partners);
    console.log("Is partners an array?", Array.isArray(partners));
  }, [partners]);

  const fetchUniversities = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/notifications/universities`);
      if (!response.ok) throw new Error("Failed to fetch universities");
      const data = await response.json();
      
      // Ensure data is an array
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
      setUniversities([]); // Ensure universities is always an array
    }
  };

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
      
      // Ensure data is an array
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
      setPartners([]); // Ensure partners is always an array
    } finally {
      setPartnersLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const url = notificationType === 'all' 
        ? `${BASE_URL}/api/all-notifications`
        : `${BASE_URL}/api/all-notifications?type=${notificationType}`;
      
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch notifications");
      const data = await response.json();
      setNotifications(data);
    } catch (err) {
      console.error("Fetch notifications error:", err);
      // Don't set error for notifications to avoid blocking the UI
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      let response;
      let result;

      if (activeTab === 'universities') {
        const notificationData = {
          universities: selectedUniversities.map((u) => u.value),
          subject,
          body,
        };

        response = await fetch(`${BASE_URL}/api/notifications/send`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(notificationData),
        });
      } else {
        const notificationData = {
          partners: selectedPartners,
          subject,
          body,
        };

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
      
      if (activeTab === 'universities') {
        setSelectedUniversities([]);
      } else {
        setSelectedPartners([]);
      }
      
      setSubject("");
      setBody("");
      fetchNotifications();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const parseJsonField = (jsonString) => {
    try {
      return JSON.parse(jsonString) || [];
    } catch {
      return [];
    }
  };

  // Debug: Check the actual data structure
useEffect(() => {
  if (notifications.length > 0) {
    console.log("All notifications data:", notifications);
    notifications.forEach((notif, index) => {
      if (notif.universities) {
        console.log(`Notification ${index} universities field:`, notif.universities);
        console.log(`Type:`, typeof notif.universities);
      }
    });
  }
}, [notifications]);


const renderNotificationItem = (n) => {
  const isUniversityType = n.type === 'university' || n.universities;
  const isPartnerType = n.type === 'partner';
  
  // For university notifications
  if (isUniversityType && n.universities) {
    console.log("University notification data:", n);
    
    // Parse universities - handle different formats
    let universitiesList = [];
    if (Array.isArray(n.universities)) {
      universitiesList = n.universities;
    } else if (typeof n.universities === 'string') {
      try {
        universitiesList = JSON.parse(n.universities);
      } catch (e) {
        console.error("Error parsing universities JSON:", e);
        // Try to extract from string format
        if (n.universities.includes('[')) {
          // Try to clean and parse
          const cleaned = n.universities.replace(/[\[\]"]/g, '').split(',');
          universitiesList = cleaned.filter(item => item.trim() !== '');
        }
      }
    }
    
    // Ensure it's an array
    if (!Array.isArray(universitiesList)) {
      universitiesList = [];
    }
    
    // Parse recipients for status counts
    let recipients = [];
    if (n.recipients) {
      if (Array.isArray(n.recipients)) {
        recipients = n.recipients;
      } else if (typeof n.recipients === 'string') {
        try {
          recipients = JSON.parse(n.recipients);
        } catch (e) {
          console.error("Error parsing recipients JSON:", e);
        }
      }
    }
    
    const sentCount = recipients.filter(r => r.status === 'sent').length;
    const failedCount = recipients.filter(r => r.status === 'failed').length;
    const totalUniversities = universitiesList.length;

    return (
      <ListGroup.Item key={n.id} className="p-3 mb-3" style={{ borderRadius: "10px", border: "1px solid #e0e0e0" }}>
        <div style={{ borderLeft: "4px solid #1a73e8", paddingLeft: "15px" }}>
          {/* Type Badge */}
          <div className="mb-2">
            <Badge bg="primary" style={{ fontSize: "11px" }}>
              University Notification
            </Badge>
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
              {n.body.length > 100 ? `${n.body.substring(0, 100)}...` : n.body}
            </p>
          </div>
          
          {/* Universities */}
          <div className="mb-3">
            <div className="d-flex flex-wrap align-items-center">
              <span style={{ color: "#202124", fontSize: "13px", fontWeight: "500", marginRight: "8px" }}>
                Sent to Universities:
              </span>
              {totalUniversities > 0 ? (
                universitiesList.map((university, index) => (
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
                  No universities found in data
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
              {new Date(n.created_at).toLocaleDateString()} at {new Date(n.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </small>
          </div>
        </div>
      </ListGroup.Item>
    );
  }
  
  // For partner notifications (keep existing code)
  if (isPartnerType) {
    return (
      <ListGroup.Item key={n.id} className="p-3 mb-3" style={{ borderRadius: "10px", border: "1px solid #e0e0e0" }}>
        <div style={{ borderLeft: "4px solid #28a745", paddingLeft: "15px" }}>
          {/* Type Badge */}
          <div className="mb-2">
            <Badge bg="success" style={{ fontSize: "11px" }}>
              Partner Notification
            </Badge>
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
              {n.body.length > 100 ? `${n.body.substring(0, 100)}...` : n.body}
            </p>
          </div>
          
          {/* Partner Email */}
          <div className="mb-3">
            <div className="d-flex flex-wrap align-items-center">
              <span style={{ color: "#202124", fontSize: "13px", fontWeight: "500", marginRight: "8px" }}>
                Sent to Partner:
              </span>
              <Badge bg="info" className="me-1 mb-1" style={{ fontSize: "11px" }}>
                {n.email}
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
              {new Date(n.created_at).toLocaleDateString()} at {new Date(n.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </small>
          </div>
        </div>
      </ListGroup.Item>
    );
  }
  
  return null;
};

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
              <h4 className="mb-0">Sent Notifications</h4>
              <Form.Select 
                style={{ width: 'auto' }}
                value={notificationType}
                onChange={(e) => setNotificationType(e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="university">University</option>
                <option value="partner">Partner</option>
              </Form.Select>
            </div>
            
            {notifications.length === 0 ? (
              <p className="text-center">No notifications sent yet.</p>
            ) : (
              <ListGroup variant="flush">
                {notifications.map(renderNotificationItem)}
              </ListGroup>
            )}
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default NotificationPage;