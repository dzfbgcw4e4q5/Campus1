import React, { useState, useEffect } from "react";
import { Table, Button, Modal, Form } from "react-bootstrap";
import { Eye, PencilSquare, PauseCircle, PlayCircle, Trash } from "react-bootstrap-icons";
import { useLocation } from "react-router-dom";
import "../css/UsersPage.css";

const Users = () => {
  const visibleColumns = ["id", "Fname", "Lname", "Phone", "Status"];
  const allColumns = [
    "id", "CustomerId", "ColgId", "Fname", "Mname", "Lname", "Phone", "Phone2",
    "EmailId", "CountryId", "StateId", "CityId", "Address", "Pincode", "Status",
    "CreatedDate", "ModifiedDate", "CourseId", "CourseFees", "Period",
    "Dob", "Gender", "StudChoice", "UniversityName", "FatherName", "FatherPhone"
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

  useEffect(() => {
    // Fetch data from the backend
    fetch('http://13.202.103.156:5000/api/enroll')
      .then((response) => response.json())
      .then((data) => {
        // Map backend data to match frontend field names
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
        // Sort by ID in ascending order
        setUsers(mappedData.sort((a, b) => a.id - b.id));
      })
      .catch((error) => console.error('Error fetching students:', error));
  }, []);

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`http://13.202.103.156:5000/api/enroll/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (response.ok) {
        setUsers(users.filter((s) => s.id !== id));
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
      const response = await fetch(`http://13.202.103.156:5000/api/enroll/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const result = await response.json();
      if (response.ok) {
        setUsers(
          users.map((s) =>
            s.id === id ? { ...s, Status: newStatus } : s
          )
        );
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
      const response = await fetch(`http://13.202.103.156:5000/api/enroll/${editData.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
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
        setUsers(
          users.map((s) =>
            s.id === editData.id ? { ...s, ...editData } : s
          )
        );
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

  const filteredData = users
    .filter((u) => {
      if (selectedCollege && selectedSpec) {
        return (
          u.UniversityName === selectedCollege &&
          u.StudChoice.toLowerCase().startsWith(selectedSpec.toLowerCase())
        );
      }
      return true;
    })
    .filter((s) =>
      Object.values(s).some((val) =>
        val?.toString().toLowerCase().includes(search.toLowerCase())
      )
    );

  return (
    <div className="container mt-4">
      <h3 className="text-center mb-4 text-primary">
        {selectedCollege && selectedSpec
          ? `🎓 Students in ${selectedSpec} (${selectedCollege})`
          : "🎓 All Students"}
      </h3>

      {!selectedCollege && !selectedSpec && (
        <Form.Control
          type="text"
          placeholder="🔍 Search by any field..."
          className="mb-3 shadow-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      )}

      <Table striped bordered hover responsive className="shadow-sm">
        <thead className="table-dark">
          <tr>
            {visibleColumns.map((col) => (
              <th key={col}>{col}</th>
            ))}
            <th>University</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredData.length > 0 ? (
            filteredData.map((student) => (
              <tr key={student.id}>
                {visibleColumns.map((col) => (
                  <td key={col}>{student[col]}</td>
                ))}
                <td>{student.UniversityName}</td>
                <td className="text-center">
                  <Button
                    variant="info"
                    size="sm"
                    className="me-2"
                    onClick={() => handlePreview(student)}
                  >
                    <Eye />
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    className="me-2"
                    onClick={() => handleEdit(student)}
                  >
                    <PencilSquare />
                  </Button>
                  <Button
                    variant={student.Status === "Active" ? "warning" : "success"}
                    size="sm"
                    className="me-2"
                    onClick={() => handleHold(student.id)}
                  >
                    {student.Status === "Active" ? <PauseCircle /> : <PlayCircle />}
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(student.id)}
                  >
                    <Trash />
                  </Button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="8" className="text-center text-danger">
                No students found for "{selectedSpec}" in "{selectedCollege}"
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* Preview Modal */}
      <Modal show={show} onHide={handleClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>👁️ Student Preview</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {previewData && (
            <Table bordered responsive>
              <tbody>
                {allColumns.map((col) => (
                  <tr key={col}>
                    <th style={{ width: "30%" }}>{col}</th>
                    <td>{previewData[col]}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Modal */}
      <Modal show={showEdit} onHide={handleEditClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>✏️ Edit Student</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editData && (
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>First Name</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.Fname}
                  onChange={(e) => setEditData({ ...editData, Fname: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Middle Name</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.Mname || ''}
                  onChange={(e) => setEditData({ ...editData, Mname: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Last Name</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.Lname}
                  onChange={(e) => setEditData({ ...editData, Lname: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Phone</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.Phone}
                  onChange={(e) => setEditData({ ...editData, Phone: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Alternate Phone</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.Phone2 || ''}
                  onChange={(e) => setEditData({ ...editData, Phone2: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  value={editData.EmailId}
                  onChange={(e) => setEditData({ ...editData, EmailId: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Address</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.Address}
                  onChange={(e) => setEditData({ ...editData, Address: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Pincode</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.Pincode}
                  onChange={(e) => setEditData({ ...editData, Pincode: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Date of Birth</Form.Label>
                <Form.Control
                  type="date"
                  value={editData.Dob}
                  onChange={(e) => setEditData({ ...editData, Dob: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Gender</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.Gender}
                  onChange={(e) => setEditData({ ...editData, Gender: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Father's Name</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.FatherName}
                  onChange={(e) => setEditData({ ...editData, FatherName: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Father's Phone</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.FatherPhone}
                  onChange={(e) => setEditData({ ...editData, FatherPhone: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Course</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.StudChoice}
                  onChange={(e) => setEditData({ ...editData, StudChoice: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>University</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.UniversityName}
                  onChange={(e) => setEditData({ ...editData, UniversityName: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Course Fees</Form.Label>
                <Form.Control
                  type="number"
                  value={editData.CourseFees}
                  onChange={(e) => setEditData({ ...editData, CourseFees: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Period</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.Period}
                  onChange={(e) => setEditData({ ...editData, Period: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Customer ID</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.CustomerId}
                  onChange={(e) => setEditData({ ...editData, CustomerId: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>College ID</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.ColgId}
                  onChange={(e) => setEditData({ ...editData, ColgId: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Country ID</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.CountryId}
                  onChange={(e) => setEditData({ ...editData, CountryId: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>State ID</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.StateId}
                  onChange={(e) => setEditData({ ...editData, StateId: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>City ID</Form.Label>
                <Form.Control
                  type="text"
                  value={editData.CityId}
                  onChange={(e) => setEditData({ ...editData, CityId: e.target.value })}
                />
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleEditClose}>
            Close
          </Button>
          <Button variant="primary" onClick={handleEditSave}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Users;