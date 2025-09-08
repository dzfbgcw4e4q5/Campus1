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
            {/* Email Preview Section */}
            {subject && body && (
              <Card className="mt-4 p-3" style={{ borderRadius: "10px", backgroundColor: "#f8f9fa" }}>
                <h5 className="mb-3" style={{ color: "#1a73e8" }}>Email Preview</h5>
                <div style={{ padding: "15px", border: "1px solid #ddd", borderRadius: "5px", backgroundColor: "#fff" }}>
                  <h2 style={{ color: "#202124" }}>{subject}</h2>
                  <p style={{ color: "#5f6368", lineHeight: "1.5" }}>{body}</p>
                  <p style={{ fontSize: "12px", color: "#5f6368" }}>
                    Sent from: praveencyetechnology@gmail.com
                  </p>
                  <p style={{ fontSize: "12px", color: "#5f6368" }}>
                    To: Selected Universities
                  </p>
                </div>
              </Card>
            )}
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

                  return (
                    <ListGroup.Item key={n.id} className="p-3">
                      <div style={{ borderLeft: "4px solid #1a73e8", paddingLeft: "10px" }}>
                        <strong style={{ color: "#202124" }}>Subject:</strong> {n.subject}<br />
                        <p style={{ color: "#5f6368", margin: "5px 0" }}>
                          <strong>Message:</strong> {n.body}
                        </p>
                        <div>
                          <strong style={{ color: "#202124" }}>Universities:</strong>{" "}
                          {universitiesList.map((u) => (
                            <Badge key={u} bg="info" className="me-1 mb-1" style={{ fontSize: "12px" }}>
                              {u}
                            </Badge>
                          ))}
                        </div>
                        <small className="text-muted">
                          Sent to {sentCount} institutes, {failedCount} failed
                        </small>
                        <br />
                        <small className="text-muted">
                          {new Date(n.created_at).toLocaleString()}
                        </small>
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