import React, { useState, useEffect } from "react";
import Select from "react-select";
import { Form, Button, Container, Card, ListGroup, Badge, Row, Col, Spinner } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import axios from "axios";

const NotificationPage = () => {
  const [selectedUniversities, setSelectedUniversities] = useState([]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [universityOptions, setUniversityOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  // Load universities from backend
  useEffect(() => {
    fetchUniversities();
    fetchNotifications();
  }, []);

  const fetchUniversities = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://13.202.103.156:5000/api/notifications/universities');
      setUniversityOptions(response.data);
    } catch (error) {
      console.error('Error fetching universities:', error);
      alert('Failed to load universities. Please check if the server is running.');
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await axios.get('http://13.202.103.156:5000/api/notifications');
      setNotifications(response.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleSend = async () => {
    if (!selectedUniversities.length || !subject || !body) {
      alert('Please fill all fields');
      return;
    }

    setSending(true);
    try {
      const universitiesToSend = selectedUniversities.map(u => u.value);
      
      const response = await axios.post('http://13.202.103.156:5000/api/notifications/send', {
        universities: universitiesToSend,
        subject,
        body
      });

      alert(`Notification sent to ${response.data.totalRecipients} institutes!`);
      
      // Refresh notifications
      fetchNotifications();
      
      // Clear form
      setSelectedUniversities([]);
      setSubject("");
      setBody("");

    } catch (error) {
      console.error('Error sending notification:', error);
      alert('Failed to send notification');
    } finally {
      setSending(false);
    }
  };

  // Helper function to safely parse universities data
  const parseUniversities = (universitiesData) => {
    try {
      // If it's already a string (single university), return as array
      if (typeof universitiesData === 'string') {
        return [universitiesData];
      }
      // If it's JSON string, parse it
      if (typeof universitiesData === 'string' && universitiesData.startsWith('[')) {
        return JSON.parse(universitiesData);
      }
      // If it's already an array, return it
      if (Array.isArray(universitiesData)) {
        return universitiesData;
      }
      return [];
    } catch (error) {
      console.error('Error parsing universities:', error, universitiesData);
      return [];
    }
  };

  return (
    <Container className="mt-5">
      <Row className="g-4">
        {/* Send Notification Form */}
        <Col xs={12} md={6}>
          <Card className="shadow p-4" style={{ borderRadius: "15px", height: "100%" }}>
            <h3 className="text-center mb-4">Send Notification</h3>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Select Universities</Form.Label>
              <Select
                isMulti
                options={universityOptions}
                value={selectedUniversities}
                onChange={setSelectedUniversities}
                placeholder="Select universities..."
                className="basic-multi-select"
                classNamePrefix="select"
                isLoading={loading}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Subject</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Body</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                placeholder="Enter message body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </Form.Group>

            <div className="text-center">
              <Button 
                variant="primary" 
                className="px-4 py-2" 
                onClick={handleSend}
                disabled={sending || loading}
              >
                {sending ? <Spinner animation="border" size="sm" /> : 'Send Notification'}
              </Button>
            </div>
          </Card>
        </Col>

        {/* Sent Notifications */}
        <Col xs={12} md={6}>
          <Card className="shadow p-4" style={{ borderRadius: "15px", height: "100%", overflowY: "auto" }}>
            <h4 className="mb-3 text-center">Sent Notifications</h4>
            {notifications.length === 0 ? (
              <p className="text-center">No notifications sent yet.</p>
            ) : (
              <ListGroup variant="flush">
                {notifications.map((n) => {
                  const universitiesList = parseUniversities(n.universities);
                  return (
                    <ListGroup.Item key={n.id}>
                      <strong>Subject:</strong> {n.subject}<br />
                      <strong>Body:</strong> {n.body}<br />
                      <strong>Universities:</strong>{" "}
                      {universitiesList.map((u) => (
                        <Badge key={u} bg="info" className="me-1 mb-1">{u}</Badge>
                      ))}<br />
                      <small className="text-muted">
                        Sent to {n.sent_count || 0} institutes, {n.failed_count || 0} failed
                      </small>
                      <br />
                      <small className="text-muted">
                        {new Date(n.created_at).toLocaleString()}
                      </small>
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