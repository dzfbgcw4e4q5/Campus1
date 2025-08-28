// src/pages/NotificationPage.js
import React, { useState, useEffect } from "react";
import Select from "react-select";
import { Form, Button, Container, Card, ListGroup, Badge, Row, Col } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

const universityOptions = [
  { value: "all", label: "All Universities" },
  { value: "Osmania University", label: "Osmania University" },
  { value: "JNTU Hyderabad", label: "JNTU Hyderabad" },
  { value: "Delhi University", label: "Delhi University" },
  { value: "Mumbai University", label: "Mumbai University" },
  { value: "Anna University", label: "Anna University" },
];

const NotificationPage = () => {
  const [selectedUniversities, setSelectedUniversities] = useState([]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [notifications, setNotifications] = useState([]);

  // Load existing notifications from localStorage
  useEffect(() => {
    const data = localStorage.getItem("notifications");
    if (data) setNotifications(JSON.parse(data));
  }, []);

  const handleSend = () => {
    let universitiesToSend = [];

    if (selectedUniversities.some((uni) => uni.value === "all")) {
      universitiesToSend = universityOptions
        .filter((u) => u.value !== "all")
        .map((u) => u.label);
    } else {
      universitiesToSend = selectedUniversities.map((u) => u.label);
    }

    const newNotification = {
      universities: universitiesToSend,
      subject,
      body,
      id: Date.now(),
    };

    // Check for duplicate
    const isDuplicate = notifications.some(
      (n) =>
        n.subject === newNotification.subject &&
        n.body === newNotification.body &&
        JSON.stringify(n.universities) === JSON.stringify(newNotification.universities)
    );

    if (isDuplicate) {
      alert("This notification already exists!");
      return;
    }

    const updatedNotifications = [...notifications, newNotification];
    localStorage.setItem("notifications", JSON.stringify(updatedNotifications));
    setNotifications(updatedNotifications);

    alert("Notification Sent and Saved!");

    // Clear form
    setSelectedUniversities([]);
    setSubject("");
    setBody("");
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
              <Button variant="primary" className="px-4 py-2" onClick={handleSend}>
                Send Notification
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
                {notifications.map((n) => (
                  <ListGroup.Item key={n.id}>
                    <strong>Universities:</strong>{" "}
                    {n.universities.map((u) => (
                      <Badge key={u} bg="info" className="me-1">{u}</Badge>
                    ))}<br />
                    <strong>Subject:</strong> {n.subject}<br />
                    <strong>Body:</strong> {n.body}
                  </ListGroup.Item>
                ))}
              </ListGroup>
            )}
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default NotificationPage;
