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
} from "react-bootstrap";
import Select from "react-select";
import { BASE_URL } from "../../config";

const NotificationPage = () => {
  const [universities, setUniversities] = useState([]);
  const [selectedUniversities, setSelectedUniversities] = useState([]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchUniversities();
    fetchNotifications();
  }, []);

  const fetchUniversities = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/notifications/universities`);
      if (!response.ok) throw new Error("Failed to fetch universities");
      const data = await response.json();
      setUniversities(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/notifications`);
      if (!response.ok) throw new Error("Failed to fetch notifications");
      const data = await response.json();
      setNotifications(data);
    } catch (err) {
      console.error("Fetch notifications error:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const notificationData = {
      universities: selectedUniversities.map((u) => u.value),
      subject,
      body,
    };

    try {
      const response = await fetch(`${BASE_URL}/api/notifications/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(notificationData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.msg || "Failed to send notification");
      }

      setSuccess(
        `${result.msg}. Total Recipients: ${result.totalRecipients}`
      );
      setSelectedUniversities([]);
      setSubject("");
      setBody("");
      fetchNotifications(); // Refresh list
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

  return (
    <Container fluid className="p-4">
      <Row>
        <Col xs={12} md={6}>
          <Card className="shadow p-4" style={{ borderRadius: "15px" }}>
            <h4 className="mb-4 text-center">Send New Notification</h4>
            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>
                  <strong>Select Universities</strong>
                </Form.Label>
                <Select
                  isMulti
                  options={universities}
                  value={selectedUniversities}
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
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="shadow p-4" style={{ borderRadius: "15px", height: "100%", overflowY: "auto" }}>
            <h4 className="mb-3 text-center">Sent Notifications</h4>
            {notifications.length === 0 ? (
              <p className="text-center">No notifications sent yet.</p>
            ) : (
              <ListGroup variant="flush">
                {notifications.map((n) => {
                  const universitiesList = parseJsonField(n.universities);
                  const recipients = parseJsonField(n.recipients);
                  const sentCount = recipients.filter(r => r.status === 'sent').length;
                  const failedCount = recipients.filter(r => r.status === 'failed').length;
                  const totalUniversities = universitiesList.length;

                  return (
                    <ListGroup.Item key={n.id} className="p-3 mb-3" style={{ borderRadius: "10px", border: "1px solid #e0e0e0" }}>
                      <div style={{ borderLeft: "4px solid #1a73e8", paddingLeft: "15px" }}>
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
                              Universities:
                            </span>
                            {universitiesList.slice(0, 3).map((u) => (
                              <Badge key={u} bg="secondary" className="me-1 mb-1" style={{ fontSize: "11px" }}>
                                {u}
                              </Badge>
                            ))}
                            {totalUniversities > 3 && (
                              <Badge bg="light" text="dark" className="me-1 mb-1" style={{ fontSize: "11px" }}>
                                +{totalUniversities - 3} more
                              </Badge>
                            )}
                          </div>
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
                })}
              </ListGroup>
            )}
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default NotificationPage;