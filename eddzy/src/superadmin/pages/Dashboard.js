import React, { useState, useEffect } from "react";
import { Card, Row, Col, Table } from "react-bootstrap";
import { FaUsers, FaUniversity, FaCheckCircle, FaUserClock, FaPauseCircle } from "react-icons/fa";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Legend,
  ResponsiveContainer,
} from "recharts";
import "../css/Dashboard.css";

const defaultColleges = [
  { id: "U001", name: "Osmania University", address: "Hyderabad, Telangana", status: "Active" },
  { id: "U002", name: "JNTU Hyderabad", address: "Hyderabad, Telangana", status: "Active" },
  { id: "U003", name: "Delhi University", address: "Delhi, India", status: "Active" },
  { id: "U004", name: "Mumbai University", address: "Mumbai, Maharashtra", status: "Active" },
  { id: "U005", name: "Anna University", address: "Chennai, Tamil Nadu", status: "Active" },
];

const Dashboard = ({ collegesList = defaultColleges }) => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    // Fetch data from the backend
    fetch('http://localhost:5000/api/enroll')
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
          UniversityName: item.university_id, // Adjust based on actual university name mapping
          FatherName: item.father_name,
          FatherPhone: item.father_phone,
        }));
        setUsers(mappedData);
      })
      .catch((error) => console.error('Error fetching students:', error));
  }, []);

  // === DATA CALCULATIONS ===
  const totalStudents = users.length;
  const activeStudents = users.filter((u) => u.Status === "Active").length;
  const onHoldStudents = users.filter((u) => u.Status === "On Hold").length;
  const activeColleges = collegesList ? collegesList.filter((c) => c.status === "Active").length : 0;
  const onHoldColleges = collegesList ? collegesList.filter((c) => c.status === "On Hold").length : 0;

  // Students by University
  const studentsByUniversity = users.reduce((acc, u) => {
    acc[u.UniversityName] = (acc[u.UniversityName] || 0) + 1;
    return acc;
  }, {});
  const universityChartData = Object.keys(studentsByUniversity).map((name) => ({
    name,
    students: studentsByUniversity[name],
  }));

  // Gender Ratio
  const maleCount = users.filter((u) => u.Gender === "Male").length;
  const femaleCount = users.filter((u) => u.Gender === "Female").length;
  const genderChartData = [
    { name: "Male", value: maleCount },
    { name: "Female", value: femaleCount },
  ];
  const COLORS = ["#0d6efd", "#e83e8c"];

  return (
    <div className="super-admin-dashboard">
      {/* Page Title */}
      <h2 className="dashboard-title">📊 Super Admin Dashboard</h2>

      {/* ==== Top Stats ==== */}
      <Row className="mb-4">
        <Col md={3} sm={6} className="mb-3">
          <Card className="stat-card shadow-sm">
            <FaUsers className="stat-icon text-primary" />
            <h6>Total Students</h6>
            <h3>{totalStudents}</h3>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <Card className="stat-card shadow-sm">
            <FaCheckCircle className="stat-icon text-success" />
            <h6>Active Students</h6>
            <h3>{activeStudents}</h3>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <Card className="stat-card shadow-sm">
            <FaUserClock className="stat-icon text-warning" />
            <h6>On Hold Students</h6>
            <h3>{onHoldStudents}</h3>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <Card className="stat-card shadow-sm">
            <FaUniversity className="stat-icon text-purple" />
            <h6>Total Universities</h6>
            <h3>{collegesList.length}</h3>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <Card className="stat-card shadow-sm">
            <FaPauseCircle className="stat-icon text-info" />
            <h6>College Status</h6>
            <h3>Active: {activeColleges} | On Hold: {onHoldColleges}</h3>
          </Card>
        </Col>
      </Row>

      {/* ==== Charts ==== */}
      <Row className="mb-4">
        {/* Bar Chart */}
        <Col md={6} className="mb-3">
          <Card className="chart-card shadow-sm">
            <h5 className="chart-title">🎓 Students by University</h5>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={universityChartData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="students" fill="#0d6efd" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        {/* Pie Chart */}
        <Col md={6} className="mb-3">
          <Card className="chart-card shadow-sm">
            <h5 className="chart-title">⚧ Gender Ratio</h5>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={genderChartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                  dataKey="value"
                >
                  {genderChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* ==== Recent Students Table ==== */}
      <Card className="table-card shadow-sm">
        <h5 className="table-title">📝 Recent Students</h5>
        <Table responsive hover>
          <thead className="table-header">
            <tr>
              <th>Name</th>
              <th>University</th>
              <th>Course</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {users.slice(0, 5).map((student) => (
              <tr key={student.id}>
                <td>{student.Fname} {student.Lname}</td>
                <td>{student.UniversityName}</td>
                <td>{student.StudChoice}</td>
                <td>
                  <span
                    className={`badge ${
                      student.Status === "Active" ? "bg-success" : "bg-warning"
                    }`}
                  >
                    {student.Status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </div>
  );
};

export default Dashboard;