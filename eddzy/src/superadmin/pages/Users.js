import React, { useState, useEffect } from "react";
import { Container, Row, Col, Table, Button, Modal, Form, Pagination } from "react-bootstrap";
import { Eye, PencilSquare, PauseCircle, PlayCircle, Trash } from "react-bootstrap-icons";
import { useLocation } from "react-router-dom";
import "../css/UsersPage.css";
import { BASE_URL } from "../../config";

const Users = () => {
  const visibleColumns = ["id", "Fname", "Lname", "Phone", "Status"];
  const allColumns = [
    "id", "CustomerId", "ColgId", "Fname", "Mname", "Lname", "Phone", "Phone2",
    "EmailId", "CountryId", "StateId", "CityId", "Address", "Pincode", "Status",
    "CreatedDate", "ModifiedDate", "CourseId", "CourseFees", "Period",
    "Dob", "Gender", "StudChoice", "UniversityName", "FatherName", "FatherPhone"
  ];

  const nonEditableFields = [
    "EmailId", "Phone", "Dob", "CourseId", "CourseFees", 
    "Period", "ColgId",
  ];

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const selectedCollege = queryParams.get("college");
  const selectedSpec = queryParams.get("spec");

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [previewData, setPreviewData] = useState(null);
  const [show, setShow] = useState(false);
  const [editData, setEditData] = useState(null);
  const [showEdit, setShowEdit] = useState(false);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    fetch(`${BASE_URL}/api/enroll`)
      .then((response) => response.json())
      .then((data) => {
        const mappedData = data.map((item) => ({
          id: item.id,
          CustomerId: item.customer_id,
          ColgId: item.colg_id,
          Fname: item.fname,
          Mname: item.mname,
          Lname: item.lname,
          Phone: item.phone,
          Phone2: item.phone2,
          EmailId: item.email,
          CountryId: item.country_id,
          StateId: item.state_id,
          CityId: item.city_id,
          Address: item.address,
          Pincode: item.pincode,
          Status: item.status,
          CreatedDate: item.created_time,
          ModifiedDate: item.updated_at,
          CourseId: item.course_id,
          CourseFees: item.course_fees,
          Period: item.period,
          Dob: item.dob,
          Gender: item.gender,
          StudChoice: item.degree_courses,
          UniversityName: item.university_id,
          FatherName: item.father_name,
          FatherPhone: item.father_phone,
        }));
        setUsers(mappedData.sort((a, b) => a.id - b.id));
        setCurrentPage(1); // Reset to first page when data changes
      })
      .catch((error) => console.error('Error fetching students:', error));
  }, []);

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/api/enroll/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (response.ok) {
        setUsers(users.filter((s) => s.id !== id));
        // Adjust current page if necessary after deletion
        const totalPages = Math.ceil((users.length - 1) / itemsPerPage);
        if (currentPage > totalPages && totalPages > 0) {
          setCurrentPage(totalPages);
        }
      } else {
        console.error('Delete error:', result.msg);
        alert(`Failed to delete student: ${result.msg}`);
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete student due to a server error.');
    }
  };

  const handleHold = async (id) => {
    const user = users.find((s) => s.id === id);
    const newStatus = user.Status === "Active" ? "On Hold" : "Active";
    try {
      const response = await fetch(`${BASE_URL}/api/enroll/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const result = await response.json();
      if (response.ok) {
        setUsers(users.map((s) => (s.id === id ? { ...s, Status: newStatus } : s)));
      } else {
        console.error('Update error:', result.msg);
        alert(`Failed to update status: ${result.msg}`);
      }
    } catch (error) {
      console.error('Update error:', error);
      alert('Failed to update status due to a server error.');
    }
  };

  const handleEdit = (student) => {
    const s = student || {};
    const dobStr = s.Dob ? String(s.Dob) : '';
    const normDob = dobStr.includes('T') ? dobStr.split('T')[0] : dobStr.slice(0, 10);
    setEditData({ ...s, Dob: normDob });
    setShowEdit(true);
  };

  const handleEditClose = () => {
    setShowEdit(false);
    setEditData(null);
  };

  const handleEditSave = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/enroll/${editData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fname: editData.Fname,
          lname: editData.Lname,
          phone: editData.Phone,
          phone2: editData.Phone2,
          email: editData.EmailId,
          address: editData.Address,
          pincode: editData.Pincode,
          dob: editData.Dob,
          gender: editData.Gender,
          father_name: editData.FatherName,
          father_phone: editData.FatherPhone,
          degree_courses: editData.StudChoice,
          university_id: editData.UniversityName,
          course_id: editData.CourseId,
          course_fees: parseFloat(editData.CourseFees),
          period: editData.Period,
          customer_id: editData.CustomerId,
          colg_id: editData.ColgId,
          country_id: editData.CountryId,
          state_id: editData.StateId,
          city_id: editData.CityId,
          mname: editData.Mname,
        }),
      });
      const result = await response.json();
      if (response.ok) {
        setUsers(users.map((s) => (s.id === editData.id ? { ...s, ...editData } : s)));
        handleEditClose();
      } else {
        console.error('Edit error:', result.msg);
        alert(`Failed to update student: ${result.msg}`);
      }
    } catch (error) {
      console.error('Edit error:', error);
      alert('Failed to update student due to a server error.');
    }
  };

  const handlePreview = (student) => {
    setPreviewData(student);
    setShow(true);
  };

  const handleClose = () => {
    setShow(false);
    setPreviewData(null);
  };

  // Pagination logic
  const filteredData = users
    .filter((u) => {
      if (selectedCollege && selectedSpec) {
        return u.UniversityName === selectedCollege && u.StudChoice.toLowerCase().startsWith(selectedSpec.toLowerCase());
      }
      return true;
    })
    .filter((s) =>
      Object.values(s).some((val) =>
        val?.toString().toLowerCase().includes(search.toLowerCase())
      )
    );

  // Get current items
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);

  // Calculate total pages
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  // Handle page change
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Create pagination items
  const paginationItems = [];
  for (let number = 1; number <= totalPages; number++) {
    paginationItems.push(
      <Pagination.Item key={number} active={number === currentPage} onClick={() => paginate(number)}>
        {number}
      </Pagination.Item>
    );
  }

  return (
    <Container fluid className="px-3 py-2">
      <Row className="justify-content-center">
        <Col lg={12}>
          <h3 className="text-center mb-3 text-primary fw-bold">
            {selectedCollege && selectedSpec
              ? `🎓 Students in ${selectedSpec} (${selectedCollege})`
              : "🎓 All Students"}
          </h3>

          {!selectedCollege && !selectedSpec && (
            <Row className="mb-3">
              <Col md={4} className="text-start">
                <Form.Control
                  type="text"
                  placeholder="🔍 Search by any field..."
                  className="shadow-sm rounded-3"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1); // Reset to first page on search
                  }}
                />
              </Col>
            </Row>
          )}

          <Table striped bordered hover responsive className="shadow-sm rounded-3 compact-table">
            <thead className="table-dark">
              <tr>
                {visibleColumns.map((col) => (
                  <th key={col} className="text-center" style={{ width: col === "id" ? "4%" : col === "Phone" ? "12%" : col === "Status" ? "10%" : "18%" }}>
                    {col}
                  </th>
                ))}
                <th className="text-center" style={{ width: "18%" }}>University</th>
                <th className="text-center" style={{ width: "20%" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length > 0 ? (
                currentItems.map((student) => (
                  <tr key={student.id}>
                    {visibleColumns.map((col) => (
                      <td key={col} className="align-middle text-center">
                        {student[col]}
                      </td>
                    ))}
                    <td className="align-middle text-center">{student.UniversityName}</td>
                    <td className="align-middle text-center">
                      <Button
                        variant="info"
                        size="sm"
                        className="me-1 rounded-3"
                        onClick={() => handlePreview(student)}
                      >
                        <Eye />
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        className="me-1 rounded-3"
                        onClick={() => handleEdit(student)}
                      >
                        <PencilSquare />
                      </Button>
                      <Button
                        variant={student.Status === "Active" ? "warning" : "success"}
                        size="sm"
                        className="me-1 rounded-3"
                        onClick={() => handleHold(student.id)}
                      >
                        {student.Status === "Active" ? <PauseCircle /> : <PlayCircle />}
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        className="rounded-3"
                        onClick={() => handleDelete(student.id)}
                      >
                        <Trash />
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-center text-danger py-2">
                    No students found for "{selectedSpec}" in "{selectedCollege}"
                  </td>
                </tr>
              )}
            </tbody>
          </Table>

          {/* Pagination */}
          {filteredData.length > itemsPerPage && (
            <Row className="mt-3">
              <Col className="d-flex justify-content-center">
                <Pagination className="shadow-sm rounded-3">
                  <Pagination.Prev 
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} 
                    disabled={currentPage === 1}
                  />
                  {paginationItems}
                  <Pagination.Next 
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} 
                    disabled={currentPage === totalPages}
                  />
                </Pagination>
              </Col>
            </Row>
          )}

          {/* Items per page info */}
          <Row className="mt-2">
            <Col className="text-center text-muted">
              Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredData.length)} of {filteredData.length} entries
            </Col>
          </Row>
        </Col>
      </Row>

      {/* Preview Modal */}
      <Modal show={show} onHide={handleClose} size="lg" centered className="rounded-3">
        <Modal.Header closeButton className="border-bottom-0 pb-0">
          <Modal.Title className="fw-bold">👁️ Student Preview</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-3">
          {previewData && (
            <Table bordered responsive className="shadow-sm compact-table">
              <tbody>
                {allColumns.map((col) => (
                  <tr key={col}>
                    <th className="fw-medium" style={{ width: "25%" }}>{col}</th>
                    <td className="align-middle">{previewData[col]}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Modal.Body>
        <Modal.Footer className="border-top pt-2">
          <Button variant="secondary" onClick={handleClose} className="px-3 rounded-3">
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Modal */}
      <Modal show={showEdit} onHide={handleEditClose} size="md" centered className="rounded-3">
        <Modal.Header closeButton className="border-bottom-0 pb-0">
          <Modal.Title className="fw-bold">✏️ Edit Student</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-3">
          {editData && (
            <Form>
              <Row className="g-2">
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">First Name</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.Fname}
                      onChange={(e) => setEditData({ ...editData, Fname: e.target.value })}
                      className="rounded-3 compact-input"
                      readOnly
                      style={{ backgroundColor: '#f8f9fa' }}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Last Name</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.Lname}
                      onChange={(e) => setEditData({ ...editData, Lname: e.target.value })}
                      className="rounded-3 compact-input"
                      readOnly
                      style={{ backgroundColor: '#f8f9fa' }}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Middle Name</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.Mname || ''}
                      onChange={(e) => setEditData({ ...editData, Mname: e.target.value })}
                      className="rounded-3 compact-input"
                      readOnly
                      style={{ backgroundColor: '#f8f9fa' }}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Phone</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.Phone}
                      onChange={(e) => setEditData({ ...editData, Phone: e.target.value })}
                      className="rounded-3 compact-input"
                      readOnly
                      style={{ backgroundColor: '#f8f9fa' }}
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Alternate Phone</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.Phone2 || ''}
                      onChange={(e) => setEditData({ ...editData, Phone2: e.target.value })}
                      className="rounded-3 compact-input"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Email</Form.Label>
                    <Form.Control
                      type="email"
                      value={editData.EmailId}
                      onChange={(e) => setEditData({ ...editData, EmailId: e.target.value })}
                      className="rounded-3 compact-input"
                      readOnly
                      style={{ backgroundColor: '#f8f9fa' }}
                    />
                  </Form.Group>
                </Col>

                <Col md={12}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Address</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.Address}
                      onChange={(e) => setEditData({ ...editData, Address: e.target.value })}
                      className="rounded-3 compact-input"
                      readOnly
                      style={{ backgroundColor: '#f8f9fa' }}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Pincode</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.Pincode}
                      onChange={(e) => setEditData({ ...editData, Pincode: e.target.value })}
                      className="rounded-3 compact-input"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Date of Birth</Form.Label>
                    <Form.Control
                      type="date"
                      value={editData.Dob}
                      onChange={(e) => setEditData({ ...editData, Dob: e.target.value })}
                      className="rounded-3 compact-input"
                      readOnly
                      style={{ backgroundColor: '#f8f9fa' }}
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Gender</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.Gender}
                      onChange={(e) => setEditData({ ...editData, Gender: e.target.value })}
                      className="rounded-3 compact-input"
                      readOnly
                      style={{ backgroundColor: '#f8f9fa' }}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Father's Name</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.FatherName}
                      onChange={(e) => setEditData({ ...editData, FatherName: e.target.value })}
                      className="rounded-3 compact-input"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Father's Phone</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.FatherPhone}
                      onChange={(e) => setEditData({ ...editData, FatherPhone: e.target.value })}
                      className="rounded-3 compact-input"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Course</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.StudChoice}
                      onChange={(e) => setEditData({ ...editData, StudChoice: e.target.value })}
                      className="rounded-3 compact-input"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">University</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.UniversityName}
                      onChange={(e) => setEditData({ ...editData, UniversityName: e.target.value })}
                      className="rounded-3 compact-input"
                    />
                  </Form.Group>
                </Col>
                
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Course Fees</Form.Label>
                    <Form.Control
                      type="number"
                      value={editData.CourseFees}
                      onChange={(e) => setEditData({ ...editData, CourseFees: e.target.value })}
                      className="rounded-3 compact-input"
                      readOnly
                      style={{ backgroundColor: '#f8f9fa' }}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Period</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.Period}
                      onChange={(e) => setEditData({ ...editData, Period: e.target.value })}
                      className="rounded-3 compact-input"
                      readOnly
                      style={{ backgroundColor: '#f8f9fa' }}
                    />
                  </Form.Group>
                </Col>

                {/* ID Fields (Non-editable) */}
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Customer ID</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.CustomerId}
                      onChange={(e) => setEditData({ ...editData, CustomerId: e.target.value })}
                      className="rounded-3 compact-input"
                      readOnly
                      style={{ backgroundColor: '#f8f9fa' }}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">College ID</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.ColgId}
                      onChange={(e) => setEditData({ ...editData, ColgId: e.target.value })}
                      className="rounded-3 compact-input"
                      readOnly
                      style={{ backgroundColor: '#f8f9fa' }}
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">Country ID</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.CountryId}
                      onChange={(e) => setEditData({ ...editData, CountryId: e.target.value })}
                      className="rounded-3 compact-input"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">State ID</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.StateId}
                      onChange={(e) => setEditData({ ...editData, StateId: e.target.value })}
                      className="rounded-3 compact-input"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="fw-medium">City ID</Form.Label>
                    <Form.Control
                      type="text"
                      value={editData.CityId}
                      onChange={(e) => setEditData({ ...editData, CityId: e.target.value })}
                      className="rounded-3 compact-input"
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer className="border-top pt-2">
          <Button variant="secondary" onClick={handleEditClose} className="px-3 rounded-3">
            Close
          </Button>
          <Button variant="primary" onClick={handleEditSave} className="px-3 rounded-3">
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Users;