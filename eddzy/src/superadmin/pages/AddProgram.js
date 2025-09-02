import React, { useEffect, useMemo, useState } from "react";
import {
  Container,
  Row,
  Col,
  Form,
  Button,
  Alert,
  Card,
  Table,
  Modal,
  Spinner,
  InputGroup,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "../css/AddProgram.css";

// Institutes Manager inside existing AddProgram page (no new page)
// - List institutes
// - Create, Edit, Delete
// - Upload image as base64 -> backend stores as BLOB

const API_BASE = process.env.REACT_APP_API_BASE || "http://13.202.103.156:5000/api";
const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || "http://13.202.103.156:5000";
const toAbsolute = (u) => (!u ? "" : u.startsWith("http") ? u : `${API_ORIGIN}${u}`);

const emptyForm = {
  title: "",
  description: "",
  duration_hours: "",
  schedule: "Weekend",
  mode: "Online",
  price_amount: "",
  currency: "INR",
  order_index: "",
  image_base64: "",
  image_mime: "image/jpeg",
};

const AddProgram = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState("");

  const schedules = ["Weekend", "Weekday", "Evening"]; // simple suggestions
  const modes = ["Online", "Offline", "Hybrid"];

  const fetchInstitutes = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/institutes`);
      if (!res.ok) throw new Error("Failed to fetch institutes");
      const data = await res.json();
      setItems(data || []);
      setError("");
    } catch (e) {
      setError(e.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstitutes();
  }, []);

  const resetForm = () => {
    setForm({ ...emptyForm });
    setFormErrors({});
    setImagePreview("");
  };

  const openCreate = () => {
    resetForm();
    setIsEditing(false);
    setEditingId(null);
    setShowModal(true);
  };

  const openEdit = (row) => {
    setForm({
      title: row.title || "",
      description: row.description || "",
      duration_hours: row.duration_hours ?? "",
      schedule: row.schedule || "Weekend",
      mode: row.mode || "Online",
      price_amount: row.price_amount ?? "",
      currency: row.currency || "INR",
      order_index: row.order_index ?? "",
      image_base64: "", // keep empty unless user uploads a new one
      image_mime: "image/jpeg",
    });
    // Show previously uploaded image (absolute URL)
    setImagePreview(toAbsolute(row.image_url || ""));
    setIsEditing(true);
    setEditingId(row.id);
    setFormErrors({});
    setShowModal(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setShowModal(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Convert selected file to base64 and preview
  const handleImageChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result; // data:*/*;base64,xxxx
      setForm((prev) => ({ ...prev, image_base64: result, image_mime: file.type || "image/jpeg" }));
      setImagePreview(result);
    };
    reader.onerror = () => {
      setFormErrors((prev) => ({ ...prev, image_base64: "Failed to read image" }));
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const errs = {};
    if (!form.title?.trim()) errs.title = "Title is required";
    if (form.price_amount !== "" && isNaN(Number(form.price_amount))) errs.price_amount = "Price must be a number";
    if (form.duration_hours !== "" && !/^\d+$/.test(String(form.duration_hours))) errs.duration_hours = "Duration must be an integer";
    if (form.order_index !== "" && !/^\d+$/.test(String(form.order_index))) errs.order_index = "Order index must be an integer";
    return errs;
  };

  const normalizePayload = () => {
    // Convert strings to expected types or nulls
    const toIntOrNull = (v) => (v === "" || v === null || v === undefined ? null : parseInt(v, 10));
    const toFloatOrZero = (v) => (v === "" || v === null || v === undefined ? 0 : parseFloat(v));

    return {
      title: form.title.trim(),
      description: form.description || "",
      duration_hours: toIntOrNull(form.duration_hours),
      schedule: form.schedule || "Weekend",
      mode: form.mode || "Online",
      price_amount: toFloatOrZero(form.price_amount),
      currency: (form.currency || "INR").slice(0, 3).toUpperCase(),
      order_index: toIntOrNull(form.order_index),
      image_base64: form.image_base64 || "",
      image_mime: form.image_mime || "image/jpeg",
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setFormErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const payload = normalizePayload();
      const url = isEditing ? `${API_BASE}/institutes/${editingId}` : `${API_BASE}/institutes`;
      const method = isEditing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await res.text());
      setShowModal(false);
      await fetchInstitutes();
    } catch (e) {
      setFormErrors((prev) => ({ ...prev, submit: e.message || "Failed to save" }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (row) => {
    const ok = window.confirm(`Delete institute: ${row.title}?`);
    if (!ok) return;
    try {
      const res = await fetch(`${API_BASE}/institutes/${row.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      await fetchInstitutes();
    } catch (e) {
      alert(e.message || "Delete failed");
    }
  };

  const tableEmpty = useMemo(() => !loading && (!items || items.length === 0), [loading, items]);

  return (
    <Container className="course-form-container">
      <Row className="justify-content-center">
        <Col lg={12}>
          <Card className="course-form-card shadow-lg">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="mb-0">🏫 Manage Institutes</h2>
                <Button variant="primary" className="btn-submit" onClick={openCreate}>
                  + Add Institute
                </Button>
              </div>

              {error && (
                <Alert variant="danger" className="mb-3">
                  {error}
                </Alert>
              )}

              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" />
                </div>
              ) : tableEmpty ? (
                <div className="text-center text-muted py-5">No institutes found. Click "Add Institute" to create one.</div>
              ) : (
                <div className="table-responsive">
                  <Table hover bordered className="institutes-table align-middle">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Image</th>
                        <th>Title</th>
                        <th>Duration (hrs)</th>
                        <th>Schedule</th>
                        <th>Mode</th>
                        <th>Price</th>
                        <th>Currency</th>
                        <th>Order</th>
                        <th style={{ width: 140 }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((row, idx) => (
                        <tr key={row.id}>
                          <td>{idx + 1}</td>
                          <td>
                            {row.image_url ? (
                              <img
                                src={(row.image_url || "").startsWith("http") ? row.image_url : `http://13.202.103.156:5000${row.image_url}`}
                                alt={row.title}
                                className="thumb"
                              />
                            ) : (
                              <div className="thumb placeholder">No Image</div>
                            )}
                          </td>
                          <td>{row.title}</td>
                          <td>{row.duration_hours ?? "-"}</td>
                          <td>{row.schedule}</td>
                          <td>{row.mode}</td>
                          <td>{Number(row.price_amount || 0).toFixed(2)}</td>
                          <td>{row.currency}</td>
                          <td>{row.order_index ?? "-"}</td>
                          <td>
                            <div className="d-flex gap-2">
                              <Button size="sm" variant="outline-secondary" onClick={() => openEdit(row)}>
                                Edit
                              </Button>
                              <Button size="sm" variant="outline-danger" onClick={() => handleDelete(row)}>
                                Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Create/Edit Modal */}
      <Modal show={showModal} onHide={closeModal} centered size="lg">
        <Form onSubmit={handleSubmit} noValidate>
          <Modal.Header closeButton>
            <Modal.Title>{isEditing ? "Edit Institute" : "Add Institute"}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {formErrors.submit && (
              <Alert variant="danger" className="mb-3">
                {formErrors.submit}
              </Alert>
            )}
            <Row>
              <Col md={8}>
                <Form.Group className="mb-3">
                  <Form.Label>Title</Form.Label>
                  <Form.Control
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    isInvalid={!!formErrors.title}
                    placeholder="Institute title"
                  />
                  <Form.Control.Feedback type="invalid">{formErrors.title}</Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Description"
                  />
                </Form.Group>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Duration (hours)</Form.Label>
                      <Form.Control
                        name="duration_hours"
                        value={form.duration_hours}
                        onChange={handleChange}
                        isInvalid={!!formErrors.duration_hours}
                        placeholder="e.g. 40"
                      />
                      <Form.Control.Feedback type="invalid">{formErrors.duration_hours}</Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Order Index</Form.Label>
                      <Form.Control
                        name="order_index"
                        value={form.order_index}
                        onChange={handleChange}
                        isInvalid={!!formErrors.order_index}
                        placeholder="Sort order"
                      />
                      <Form.Control.Feedback type="invalid">{formErrors.order_index}</Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Schedule</Form.Label>
                      <Form.Select name="schedule" value={form.schedule} onChange={handleChange}>
                        {schedules.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Mode</Form.Label>
                      <Form.Select name="mode" value={form.mode} onChange={handleChange}>
                        {modes.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Price Amount</Form.Label>
                      <InputGroup>
                        <InputGroup.Text>
                          {form.currency === "USD" ? "$" : form.currency === "EUR" ? "€" : form.currency === "GBP" ? "£" : form.currency === "JPY" ? "¥" : "₹"}
                        </InputGroup.Text>
                        <Form.Control
                          name="price_amount"
                          value={form.price_amount}
                          onChange={handleChange}
                          isInvalid={!!formErrors.price_amount}
                          placeholder="e.g. 1999.00"
                        />
                        <Form.Control.Feedback type="invalid">{formErrors.price_amount}</Form.Control.Feedback>
                      </InputGroup>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Currency</Form.Label>
                      <Form.Select name="currency" value={form.currency} onChange={handleChange}>
                        <option value="INR">INR - Indian Rupee</option>
                        <option value="USD">USD - US Dollar</option>
                        <option value="EUR">EUR - Euro</option>
                        <option value="GBP">GBP - British Pound</option>
                        <option value="JPY">JPY - Japanese Yen</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>
              </Col>

              <Col md={4}>
                <Form.Group className="mb-2">
                  <Form.Label>Image (optional)</Form.Label>
                  <Form.Control type="file" accept="image/*" onChange={handleImageChange} />
                </Form.Group>
                <div className="image-preview-wrapper">
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" className="image-preview" />
                  ) : (
                    <div className="image-preview placeholder">No Image Selected</div>
                  )}
                </div>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={closeModal} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" className="btn-submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Spinner size="sm" className="me-2" animation="border" /> Saving...
                </>
              ) : isEditing ? (
                "Update"
              ) : (
                "Create"
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default AddProgram;