import React, { useState, useEffect } from "react";
import { Card, Row, Col, Table, Button, Spinner } from "react-bootstrap";
import { FaUsers, FaUniversity, FaCheckCircle, FaUserClock, FaPauseCircle, FaSyncAlt, FaChartBar, FaChartPie } from "react-icons/fa";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

import "../css/Dashboard.css";
import { BASE_URL } from "../../config";

const Dashboard = () => {
  const [users, setUsers] = useState([]);
  const [collegesList, setCollegesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch students with deduplication
      const studentsRes = await fetch(`${BASE_URL}/api/enroll`);
      const studentsData = await studentsRes.json();
      
      // Remove duplicates and filter invalid data
      const uniqueStudentsMap = new Map();
      const mappedStudents = studentsData.filter((item) => {
        // Skip if essential fields are missing
        if (!item.email || !item.fname || !item.lname) {
          return false;
        }
        
        const uniqueKey = `${item.email}_${item.phone}`;
        if (uniqueStudentsMap.has(uniqueKey)) {
          return false; // Skip duplicate
        }
        uniqueStudentsMap.set(uniqueKey, true);
        return true;
      }).map((item) => ({
        id: item.id,
        CustomerId: item.customer_id,
        ColgId: item.colg_id,
        Fname: item.fname,
        Mname: item.mname,
        Lname: item.lname,
        Name: `${item.fname || ''} ${item.lname || ''}`.trim(),
        Phone: item.phone,
        Phone2: item.phone2,
        EmailId: item.email,
        CountryId: item.country_id,
        StateId: item.state_id,
        CityId: item.city_id,
        Address: item.address,
        Pincode: item.pincode,
        Status: item.status,
        CreatedDate: item.created_time || item.created_at || item.createdAt || item.CreatedDate,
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
      
      setUsers(mappedStudents.sort((a, b) => a.id - b.id));

      // Fetch programs (colleges/universities) with deduplication
      const programsRes = await fetch(`${BASE_URL}/api/admin/programs`);
      const programsData = await programsRes.json();
      
      // Remove duplicates and filter invalid program data
      const uniqueProgramsMap = new Map();
      const uniquePrograms = programsData.filter((program) => {
        // Skip if essential fields are missing
        if (!program.university_name || !program.course_name || !program.colg_id) {
          return false;
        }
        
        const uniqueKey = `${program.colg_id}_${program.university_name}_${program.course_name}`;
        if (uniqueProgramsMap.has(uniqueKey)) {
          return false; // Skip duplicate
        }
        uniqueProgramsMap.set(uniqueKey, true);
        return true;
      });
      
      setCollegesList(uniquePrograms);
    } catch (err) {
      setError('Failed to fetch data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger m-4">{error}</div>
    );
  }

  // === DATA CALCULATIONS ===
  const totalStudents = users.length;
  const activeStudents = users.filter((u) => u.Status === "Active").length;
  const onHoldStudents = users.filter((u) => u.Status === "On Hold").length;
  const totalRevenue = users.reduce((sum, u) => sum + (parseFloat(u.CourseFees) || 0), 0);
  const averageFees = totalStudents ? (totalRevenue / totalStudents).toFixed(2) : 0;

  const totalUniversities = [...new Set(collegesList.map(c => c.university_name))].length;
  const totalPrograms = collegesList.length;
  const activePrograms = collegesList.filter((c) => c.status === "Active").length;
  
  // Students by University
  const studentsByUniversity = users.reduce((acc, u) => {
    acc[u.UniversityName] = (acc[u.UniversityName] || 0) + 1;
    return acc;
  }, {});
  const universityChartData = Object.keys(studentsByUniversity)
    .map((name) => ({ name, students: studentsByUniversity[name] }))
    .sort((a, b) => b.students - a.students)
    .slice(0, 10); // Top 10

  // Gender Ratio
  const maleCount = users.filter((u) => u.Gender === "Male").length;
  const femaleCount = users.filter((u) => u.Gender === "Female").length;
  const genderChartData = [
    { name: "Male", value: maleCount },
    { name: "Female", value: femaleCount },
  ];
  const COLORS = ["#0d6efd", "#e83e8c"];

  // Student Status Distribution
  const statusChartData = [
    { name: "Active", value: activeStudents },
    { name: "On Hold", value: onHoldStudents },
  ];
  const STATUS_COLORS = ["#28a745", "#ffc107"];

  // Enrollments Over Time (Monthly) - Enhanced debugging
  console.log("Processing enrollment dates...");
  const enrollmentsByMonth = users.reduce((acc, u) => {
    // Try multiple possible date fields
    const dateFields = [u.CreatedDate, u.created_time, u.created_at, u.createdAt];
    let validDate = null;
    
    for (const dateField of dateFields) {
      if (!dateField) continue;
      
      try {
        let date;
        if (typeof dateField === 'string') {
          // Check if it's a timestamp string or ISO string
          if (dateField.includes('T')) {
            // ISO format
            date = new Date(dateField);
          } else if (!isNaN(dateField)) {
            // Unix timestamp
            date = new Date(parseInt(dateField));
          } else {
            // Try to parse as date string
            date = new Date(dateField);
          }
        } else {
          // Already a Date object
          date = dateField;
        }
        
        // Check if date is valid
        if (!isNaN(date.getTime())) {
          validDate = date;
          break;
        }
      } catch (error) {
        console.error("Error parsing date:", dateField, error);
      }
    }
    
    if (validDate) {
      const monthKey = `${validDate.getFullYear()}-${String(validDate.getMonth() + 1).padStart(2, '0')}`;
      acc[monthKey] = (acc[monthKey] || 0) + 1;
    } else {
      console.warn("No valid date found for user:", u.Fname, u.Lname);
    }
    
    return acc;
  }, {});
  
  console.log("Enrollments by month:", enrollmentsByMonth);
  
  // Format month names for better display
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  
  const enrollmentChartData = Object.keys(enrollmentsByMonth)
    .sort()
    .map((month) => {
      const [year, monthNum] = month.split('-');
      const monthName = monthNames[parseInt(monthNum) - 1];
      return { 
        month: `${monthName} ${year}`, 
        enrollments: enrollmentsByMonth[month],
        originalMonth: month // Keep original for sorting
      };
    });

  // Top Courses
  const coursesCount = users.reduce((acc, u) => {
    acc[u.StudChoice] = (acc[u.StudChoice] || 0) + 1;
    return acc;
  }, {});
  const topCourses = Object.keys(coursesCount)
    .map((course) => ({ course, count: coursesCount[course] }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="super-admin-dashboard p-4">
      {/* Header with Refresh */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="dashboard-title">📊 Super Admin Dashboard</h2>
        <Button variant="outline-primary" onClick={fetchData} size="sm">
          <FaSyncAlt className="me-2" /> Refresh Data
        </Button>
      </div>

      {/* Key Metrics Cards */}
      <Row className="mb-4 g-3">
        <Col md={3} sm={6}>
          <Card className="stat-card shadow-lg border-0 hover-scale">
            <FaUsers className="stat-icon text-primary" />
            <h6>Total Students</h6>
            <h3 className="count-up">{totalStudents}</h3>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="stat-card shadow-lg border-0 hover-scale">
            <FaCheckCircle className="stat-icon text-success" />
            <h6>Active Students</h6>
            <h3 className="count-up">{activeStudents}</h3>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="stat-card shadow-lg border-0 hover-scale">
            <FaUserClock className="stat-icon text-warning" />
            <h6>On Hold Students</h6>
            <h3 className="count-up">{onHoldStudents}</h3>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="stat-card shadow-lg border-0 hover-scale">
            <FaUniversity className="stat-icon text-info" />
            <h6>Total Universities</h6>
            <h3 className="count-up">{totalUniversities}</h3>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="stat-card shadow-lg border-0 hover-scale">
            <FaChartBar className="stat-icon text-purple" />
            <h6>Total Programs</h6>
            <h3 className="count-up">{totalPrograms}</h3>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="stat-card shadow-lg border-0 hover-scale">
            <FaPauseCircle className="stat-icon text-danger" />
            <h6>Active Programs</h6>
            <h3 className="count-up">{activePrograms}</h3>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="stat-card shadow-lg border-0 hover-scale">
            <FaChartPie className="stat-icon text-success" />
            <h6>Total Revenue</h6>
            <h3 className="count-up">₹{totalRevenue.toLocaleString()}</h3>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="stat-card shadow-lg border-0 hover-scale">
            <FaSyncAlt className="stat-icon text-warning" />
            <h6>Avg. Course Fees</h6>
            <h3 className="count-up">₹{averageFees}</h3>
          </Card>
        </Col>
      </Row>

      {/* Charts Section */}
      <Row className="mb-4 g-3">
        {/* Bar Chart: Students by University */}
        <Col md={6}>
          <Card className="chart-card shadow-lg border-0">
            <h5 className="chart-title">🎓 Top Universities by Students</h5>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={universityChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-25} textAnchor="end" interval={0} height={80} tick={{ fontSize: 12, fill: "#555", fontWeight: 500, wordBreak: "break-word" }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="students" fill="#0d6efd" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        {/* Pie Chart: Gender Ratio */}
        <Col md={3}>
          <Card className="chart-card shadow-lg border-0">
            <h5 className="chart-title">⚧ Gender Distribution</h5>
            <ResponsiveContainer width="105%" height={300}>
              <PieChart>
                <Pie data={genderChartData} dataKey="value" cx="50%" cy="50%" outerRadius={100} label>
                  {genderChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        {/* Pie Chart: Student Status */}
        <Col md={3}>
          <Card className="chart-card shadow-lg border-0">
            <h5 className="chart-title">📊 Student Status</h5>
            <ResponsiveContainer width="105%" height={300}>
              <PieChart>
                <Pie data={statusChartData} dataKey="value" cx="50%" cy="50%" innerRadius={60} outerRadius={100} label>
                  {statusChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        {/* Line Chart: Enrollments Over Time */}
        <Col md={6}>
          <Card className="chart-card shadow-lg border-0">
            <h5 className="chart-title">📈 Enrollments Trend</h5>
            {enrollmentChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={enrollmentChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="enrollments" stroke="#28a745" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="d-flex justify-content-center align-items-center h-100">
                <p className="text-muted">No enrollment data available</p>
              </div>
            )}
          </Card>
        </Col>

        {/* Top Courses Table */}
        <Col md={6}>
          <Card className="table-card shadow-lg border-0">
            <h5 className="table-title">🏆 Top Courses</h5>
            <Table responsive hover striped>
              <thead className="table-header">
                <tr>
                  <th>Course</th>
                  <th>Enrollments</th>
                </tr>
              </thead>
              <tbody>
                {topCourses.map((course, index) => (
                  <tr key={index}>
                    <td>{course.course}</td>
                    <td>{course.count}</td>
                  </tr>
                ))}
                {!topCourses.length && (
                  <tr>
                    <td colSpan={2} className="text-center text-muted">No data available.</td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Card>
        </Col>
      </Row>

      {/* Recent Students Table */}
      <Card className="table-card shadow-lg border-0">
        <h5 className="table-title">📝 Recent Students</h5>
        <Table responsive hover striped>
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
                <td>{student.Name}</td>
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