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
  Tabs,
  Tab,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "../css/AddProgram.css";
import { BASE_URL } from "../../config";



const API_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}/api`;
const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || BASE_URL;
const toAbsolute = (u) => {
  if (!u) return "";
  // If it's already a full URL, return as is
  if (u.startsWith("http")) return u;
  // If it's already an absolute path starting with /, prepend the origin
  if (u.startsWith("/")) return `${API_ORIGIN}${u}`;
  // Otherwise, prepend the origin and a slash
  return `${API_ORIGIN}/${u}`;
};
const emptyForm = {
  title: "",
  description: "",
  duration_hours: "",
  schedule: "Weekend",
  mode: "Online",
  price_amount: "",
  currency: "INR",
  order_index: "",
  image_base64: null, // Changed from empty string to null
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

  const [activeTab, setActiveTab] = useState("institutes");
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({});
  const [userFormErrors, setUserFormErrors] = useState({});
  const [userSubmitting, setUserSubmitting] = useState(false);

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

  // Fetch users (applications)
  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const res = await fetch(`${API_BASE}/institue-details`);
      if (!res.ok) throw new Error("Failed to fetch users");
      const data = await res.json();
      setUsers(data || []);
      setUsersError("");
    } catch (e) {
      setUsersError(e.message || "Failed to load users");
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    fetchInstitutes();
  }, []);

  // Fetch users when tab is switched
  useEffect(() => {
    if (activeTab === "users") fetchUsers();
  }, [activeTab]);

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
      image_base64: null, // Keep as null when editing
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

  // Duration validation (2 digits only, positive)
  if (name === "duration_hours") {
    let v = value.replace(/\D/g, ""); // remove non-digits
    v = v.slice(0, 2); // restrict to 2 digits
    setForm((prev) => ({ ...prev, duration_hours: v }));
    return;
  }

  // Price validation (positive numbers + decimal only)
  if (name === "price_amount") {
    let v = value.replace(/[^0-9.]/g, ""); // allow only digits and dot

    // prevent multiple decimals
    const parts = v.split(".");
    if (parts.length > 2) {
      v = parts[0] + "." + parts[1];
    }

    // prevent typing negative values
    if (v.startsWith("-")) return;

    setForm((prev) => ({ ...prev, price_amount: v }));
    return;
  }

  // Default handler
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

    const payload = {
      title: form.title.trim(),
      description: form.description || "",
      duration_hours: toIntOrNull(form.duration_hours),
      schedule: form.schedule || "Weekend",
      mode: form.mode || "Online",
      price_amount: toFloatOrZero(form.price_amount),
      currency: (form.currency || "INR").slice(0, 3).toUpperCase(),
      order_index: toIntOrNull(form.order_index),
    };

    // Only include image data if we have a non-empty base64 string
    if (form.image_base64 && typeof form.image_base64 === 'string' && form.image_base64.trim() !== '') {
      payload.image_base64 = form.image_base64;
      payload.image_mime = form.image_mime || "image/jpeg";
    }

    return payload;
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

  // User Edit Modal logic
  const openUserEdit = (user) => {
    setEditingUser(user);
    setUserForm({ ...user });
    setUserFormErrors({});
    setShowUserModal(true);
  };
  const closeUserModal = () => {
    if (userSubmitting) return;
    setShowUserModal(false);
    setEditingUser(null);
    setUserForm({});
    setUserFormErrors({});
  };
  const handleUserChange = (e) => {
    const { name, value } = e.target;
    setUserForm((prev) => ({ ...prev, [name]: value }));
  };
  const validateUserForm = () => {
    const errs = {};
    if (!userForm.name?.trim()) errs.name = "Name required";
    if (!userForm.email?.trim()) errs.email = "Email required";
    if (!userForm.phone?.trim()) errs.phone = "Phone required";
    return errs;
  };
  const handleUserSubmit = async (e) => {
    e.preventDefault();
    const errs = validateUserForm();
    if (Object.keys(errs).length) {
      setUserFormErrors(errs);
      return;
    }
    setUserSubmitting(true);
    try {
      const url = `${API_BASE}/institue-details/${editingUser.id}`;
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userForm),
      });
      if (!res.ok) throw new Error(await res.text());
      setShowUserModal(false);
      await fetchUsers();
    } catch (e) {
      setUserFormErrors((prev) => ({ ...prev, submit: e.message || "Failed to update" }));
    } finally {
      setUserSubmitting(false);
    }
  };
  const handleUserDelete = async (user) => {
    const ok = window.confirm(`Delete user: ${user.name}?`);
    if (!ok) return;
    try {
      const url = `${API_BASE}/institue-details/${user.id}`;
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      await fetchUsers();
    } catch (e) {
      alert(e.message || "Delete failed");
    }
  };

  const tableEmpty = useMemo(() => !loading && (!items || items.length === 0), [loading, items]);

  return (
    <Container fluid className="px-4 py-3 course-form-container">
      <Row className="justify-content-center">
        <Col lg={12}>
          <Card className="course-form-card shadow-lg border-0">
            <Card.Body className="p-4">
              <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-4">
                <Tab eventKey="institutes" title="Institutes">
                  <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
                    <h2 className="mb-0 fw-bold text-dark">🏫 Manage Institutes</h2>
                    <Button variant="primary" className="btn-submit px-4" onClick={openCreate}>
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
                      <Spinner animation="border" className="me-2" />
                      <span>Loading...</span>
                    </div>
                  ) : tableEmpty ? (
                    <div className="text-center text-muted py-5">
                      No institutes found. Click "Add Institute" to create one.
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <Table hover bordered responsive className="institutes-table align-middle mb-0">
                        <thead className="table-light">
                          <tr>
                            <th className="text-center" style={{ width: "5%" }}>#</th>
                            <th className="text-center" style={{ width: "10%" }}>Image</th>
                            <th style={{ width: "20%" }}>Title</th>
                            <th className="text-center" style={{ width: "8%" }}>Duration (hrs)</th>
                            <th style={{ width: "10%" }}>Schedule</th>
                            <th style={{ width: "8%" }}>Mode</th>
                            <th className="text-end" style={{ width: "10%" }}>Price</th>
                            <th className="text-center" style={{ width: "8%" }}>Currency</th>
                            <th className="text-center" style={{ width: "8%" }}>Order</th>
                            <th className="text-center" style={{ width: "13%" }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((row, idx) => (
                            <tr key={row.id}>
                              <td className="text-center fw-medium">{idx + 1}</td>
                              <td className="text-center">
                                {row.image_url ? (
                                  <img
                                    src={toAbsolute(row.image_url)}
                                    alt="" // Removed title from alt attribute
                                    className="thumb rounded"
                                    style={{ width: "50px", height: "50px", objectFit: "cover" }}
                                  />
                                ) : (
                                  <div className="thumb placeholder bg-light d-flex align-items-center justify-content-center rounded" style={{ width: "50px", height: "50px" }}>
                                    No Image
                                  </div>
                                )}
                              </td>
                              <td className="align-middle" style={{ wordWrap: "break-word", whiteSpace: "normal", maxWidth: "200px" }}>
                                {row.title}
                              </td>
                              <td className="text-center align-middle fw-medium">{row.duration_hours ?? "-"}</td>
                              <td className="align-middle">{row.schedule}</td>
                              <td className="text-center align-middle">{row.mode}</td>
                              <td className="text-end align-middle fw-bold">₹{Number(row.price_amount || 0).toFixed(2)}</td>
                              <td className="text-center align-middle">{row.currency}</td>
                              <td className="text-center align-middle">{row.order_index ?? "-"}</td>
                              <td className="text-center align-middle">
                                <div className="d-flex gap-2 justify-content-center">
                                  <Button size="sm" variant="outline-primary" className="px-3" onClick={() => openEdit(row)}>
                                    Edit
                                  </Button>
                                  <Button size="sm" variant="outline-danger" className="px-3" onClick={() => handleDelete(row)}>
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
                </Tab>
                <Tab eventKey="users" title="Users">
                  <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
                    <h2 className="mb-0 fw-bold text-dark">👥 Institute Users</h2>
                  </div>
                  {usersError && (
                    <Alert variant="danger" className="mb-3">
                      {usersError}
                    </Alert>
                  )}
                  {usersLoading ? (
                    <div className="text-center py-5">
                      <Spinner animation="border" className="me-2" />
                      <span>Loading...</span>
                    </div>
                  ) : users.length === 0 ? (
                    <div className="text-center text-muted py-5">
                      No users found.
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <Table hover bordered responsive className="institutes-table align-middle mb-0">
                        <thead className="table-light">
                          <tr>
                            <th className="text-center" style={{ width: "5%" }}>#</th>
                            <th style={{ width: "15%" }}>Name</th>
                            <th style={{ width: "15%" }}>Email</th>
                            <th style={{ width: "10%" }}>Phone</th>
                            <th style={{ width: "15%" }}>Institute</th>
                            <th style={{ width: "10%" }}>Current Company</th>
                            <th style={{ width: "10%" }}>Skills</th>
                            <th style={{ width: "10%" }}>Notice Period</th>
                            <th className="text-center" style={{ width: "10%" }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((user, idx) => (
                            <tr key={user.id}>
                              <td className="text-center fw-medium">{idx + 1}</td>
                              <td style={{ wordWrap: "break-word", whiteSpace: "normal", maxWidth: "150px" }}>{user.name}</td>
                              <td style={{ wordWrap: "break-word", whiteSpace: "normal", maxWidth: "150px" }}>{user.email}</td>
                              <td>{user.phone}</td>
                              <td style={{ wordWrap: "break-word", whiteSpace: "normal", maxWidth: "150px" }}>{user.institute_title || "-"}</td>
                              <td style={{ wordWrap: "break-word", whiteSpace: "normal", maxWidth: "150px" }}>{user.current_company || "-"}</td>
                              <td style={{ wordWrap: "break-word", whiteSpace: "normal", maxWidth: "150px" }}>{user.skills || "-"}</td>
                              <td>{user.notice_period || "-"}</td>
                              <td className="text-center align-middle">
                                <div className="d-flex gap-2 justify-content-center">
                                  <Button size="sm" variant="outline-primary" className="px-3" onClick={() => openUserEdit(user)}>
                                    View
                                  </Button>
                                  <Button size="sm" variant="outline-danger" className="px-3" onClick={() => handleUserDelete(user)}>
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
                </Tab>
              </Tabs>
            </Card.Body>
          </Card>
        </Col>
      </Row>

        {/* Create/Edit Institute Modal */}
        <Modal 
          show={showModal} 
          onHide={closeModal} 
          centered 
          size="lg" 
          className="add-program-modal"
          dialogClassName="modal-dialog-scrollable"
        >
          <Form onSubmit={handleSubmit} noValidate>
            <Modal.Header 
              closeButton 
              className="border-bottom-0 pb-0 sticky-header"
              style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: '#fff' }}
            >
              <Modal.Title className="fw-bold">{isEditing ? "Edit Institute" : "Add Institute"}</Modal.Title>
            </Modal.Header>
            
            <Modal.Body className="p-4 modal-body-scrollable" style={{ maxHeight: 'calc(100vh - 200px)', overflowY: 'auto' }}>
              {formErrors.submit && (
                <Alert variant="danger" className="mb-3">
                  {formErrors.submit}
                </Alert>
              )}
              <Row className="g-4">
                <Col md={8}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-medium">Title <span className="text-danger">*</span></Form.Label>
                    <Form.Control
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      isInvalid={!!formErrors.title}
                      placeholder="Institute title"
                      className="rounded-3"
                    />
                    <Form.Control.Feedback type="invalid" className="d-block">{formErrors.title}</Form.Control.Feedback>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-medium">Description</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      placeholder="Description"
                      className="rounded-3"
                    />
                  </Form.Group>

                  <Row className="g-3">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="fw-medium">Duration (hours)</Form.Label>
                        <Form.Control
                          name="duration_hours"
                          value={form.duration_hours}
                          onChange={handleChange}
                          placeholder="e.g. 45"
                          maxLength={2}
                        />
                        <Form.Control.Feedback type="invalid" className="d-block">{formErrors.duration_hours}</Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="fw-medium">Order Index</Form.Label>
                        <Form.Control
                          name="order_index"
                          type="number"
                          value={form.order_index}
                          onChange={handleChange}
                          isInvalid={!!formErrors.order_index}
                          placeholder="Sort order"
                          className="rounded-3"
                        />
                        <Form.Control.Feedback type="invalid" className="d-block">{formErrors.order_index}</Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="g-3 mt-2">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="fw-medium">Schedule</Form.Label>
                        <Form.Select name="schedule" value={form.schedule} onChange={handleChange} className="rounded-3">
                          {schedules.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="fw-medium">Mode</Form.Label>
                        <Form.Select name="mode" value={form.mode} onChange={handleChange} className="rounded-3">
                          {modes.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="g-3 mt-2">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="fw-medium">Price Amount</Form.Label>
                        <InputGroup className="rounded-3 overflow-hidden">
                          <InputGroup.Text className="bg-light border-end-0">
                            {form.currency === "USD" ? "$" : form.currency === "EUR" ? "€" : form.currency === "GBP" ? "£" : form.currency === "JPY" ? "¥" : "₹"}
                          </InputGroup.Text>
                            <Form.Control
                              name="price_amount"
                              value={form.price_amount}
                              onChange={handleChange}
                              placeholder="e.g. 1999.00"
                            />
                          <Form.Control.Feedback type="invalid" className="d-block">{formErrors.price_amount}</Form.Control.Feedback>
                        </InputGroup>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="fw-medium">Currency</Form.Label>
                        <Form.Select name="currency" value={form.currency} onChange={handleChange} className="rounded-3">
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

                <Col md={4} className="d-flex flex-column">
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-medium">Image (optional)</Form.Label>
                    <Form.Control type="file" accept="image/*" onChange={handleImageChange} className="rounded-3" />
                    {formErrors.image_base64 && (
                      <div className="text-danger small mt-1">{formErrors.image_base64}</div>
                    )}
                    {isEditing && (
                      <Form.Text className="text-muted">
                        Only select a new image if you want to change the existing one.
                      </Form.Text>
                    )}
                  </Form.Group>
                  <div className="image-preview-wrapper flex-grow-1 d-flex align-items-start justify-content-center mt-3">
                    {imagePreview ? (
                      <img src={imagePreview} alt="preview" className="image-preview rounded shadow" style={{ maxWidth: "100%", maxHeight: "300px", objectFit: "contain" }} />
                    ) : (
                      <div className="image-preview placeholder bg-light d-flex align-items-center justify-content-center rounded shadow" style={{ width: "200px", height: "200px" }}>
                        <span className="text-muted">No Image Selected</span>
                      </div>
                    )}
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer 
              className="border-top pt-3 sticky-footer"
              style={{ position: 'sticky', bottom: 0, zIndex: 10, backgroundColor: '#fff' }}
            >
              <Button variant="secondary" onClick={closeModal} disabled={submitting} className="px-4 rounded-3">
                Cancel
              </Button>
              <Button type="submit" variant="primary" className="btn-submit px-4 rounded-3" disabled={submitting}>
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

        {/* User Edit Modal */}
        <Modal 
          show={showUserModal} 
          onHide={closeUserModal} 
          centered 
          size="md" 
          className="add-program-modal"
          dialogClassName="modal-dialog-scrollable"
        >
          <Form onSubmit={handleUserSubmit} noValidate>
            <Modal.Header 
              closeButton 
              className="border-bottom-0 pb-0 sticky-header"
              style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: '#fff' }}
            >
              <Modal.Title className="fw-bold">Edit User</Modal.Title>
            </Modal.Header>
            
            <Modal.Body className="p-4 modal-body-scrollable" style={{ maxHeight: 'calc(100vh - 200px)', overflowY: 'auto' }}>
              {userFormErrors.submit && (
                <Alert variant="danger" className="mb-3">
                  {userFormErrors.submit}
                </Alert>
              )}
              <Form.Group className="mb-3">
                <Form.Label>Name <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  name="name"
                  value={userForm.name || ""}
                  onChange={handleUserChange}
                  isInvalid={!!userFormErrors.name}
                  placeholder="Name"
                  className="rounded-3"
                  readOnly
                />
                <Form.Control.Feedback type="invalid" className="d-block">{userFormErrors.name}</Form.Control.Feedback>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Email <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  name="email"
                  value={userForm.email || ""}
                  onChange={handleUserChange}
                  isInvalid={!!userFormErrors.email}
                  placeholder="Email"
                  className="rounded-3"
                  readOnly
                />
                <Form.Control.Feedback type="invalid" className="d-block">{userFormErrors.email}</Form.Control.Feedback>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Phone <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  name="phone"
                  value={userForm.phone || ""}
                  onChange={handleUserChange}
                  isInvalid={!!userFormErrors.phone}
                  placeholder="Phone"
                  className="rounded-3"
                  readOnly
                />
                <Form.Control.Feedback type="invalid" className="d-block">{userFormErrors.phone}</Form.Control.Feedback>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Current Company</Form.Label>
                <Form.Control
                  name="current_company"
                  value={userForm.current_company || ""}
                  onChange={handleUserChange}
                  placeholder="Current Company"
                  className="rounded-3"
                  readOnly
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Previous Company</Form.Label>
                <Form.Control
                  name="previous_company"
                  value={userForm.previous_company || ""}
                  onChange={handleUserChange}
                  placeholder="Previous Company"
                  className="rounded-3"
                  readOnly
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Skills</Form.Label>
                <Form.Control
                  name="skills"
                  value={userForm.skills || ""}
                  onChange={handleUserChange}
                  placeholder="Skills"
                  className="rounded-3"
                  readOnly
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Notice Period</Form.Label>
                <Form.Control
                  name="notice_period"
                  value={userForm.notice_period || ""}
                  onChange={handleUserChange}
                  placeholder="Notice Period"
                  className="rounded-3"
                  readOnly
                />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer 
              className="border-top pt-3 sticky-footer"
              style={{ position: 'sticky', bottom: 0, zIndex: 10, backgroundColor: '#fff' }}
            >
              <Button variant="secondary" onClick={closeUserModal} disabled={userSubmitting} className="px-4 rounded-3">
                Cancel
              </Button>
              <Button type="submit" variant="primary" className="btn-submit px-4 rounded-3" disabled={userSubmitting}>
                {userSubmitting ? (
                  <>
                    <Spinner size="sm" className="me-2" animation="border" /> Saving...
                  </>
                ) : (
                  "Update"
                )}
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>
    </Container>
  );
};

export default AddProgram;