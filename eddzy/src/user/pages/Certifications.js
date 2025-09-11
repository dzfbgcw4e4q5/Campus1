import React, { useState, useEffect, useCallback } from "react";
import { 
  MdWorkspacePremium, 
  MdDownload, 
  MdVisibility,
  MdSearch,
  MdFilterList,
  MdArrowDropDown,
  MdArrowDropUp,
  MdCertificate,
  MdSchool,
  MdCheckCircle,
  MdHourglassEmpty,
  MdFileDownload,
  MdVerified,
  MdCalendarToday,
  MdPerson,
  MdBusiness,
  MdEmail,
  MdPhone,
  MdLocationOn,
  MdStar,
  MdGrade,
  MdLocalLibrary,
  MdPictureAsPdf,
  MdCloudDownload,
  MdClose,
  MdBook,
  MdDateRange,
  MdContactPhone,
  MdContactMail,
  MdLocationCity,
  MdSecurity
} from "react-icons/md";
import { BASE_URL } from "../../config";
import './Certifications.css';

const Certifications = () => {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: 'degree_courses', direction: 'ascending' });
  const [filterStatus, setFilterStatus] = useState('all'); // all, completed, pending
  const [studentInfo, setStudentInfo] = useState({
    name: "",
    email: "",
    phone: "",
    address: ""
  });

  // Fetch enrolled courses for the logged-in user
  const fetchEnrolledCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Authentication required. Please login.");
        setLoading(false);
        return;
      }
      
      const response = await fetch(`${BASE_URL}/api/content/user/courses-certificate`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.msg || "Failed to fetch courses");
      }
      
      const coursesData = await response.json();
      setEnrolledCourses(coursesData);
      setFilteredCourses(coursesData);
      
      // Set student info from the first course (assuming it's the same for all)
      if (coursesData.length > 0) {
        const student = coursesData[0];
        setStudentInfo({
          name: `${student.fname || ''} ${student.mname || ''} ${student.lname || ''}`.trim() || "Student Name",
          email: student.email || "",
          phone: student.mobile_number || student.phone || "",
          address: `${student.address || ''}, ${student.city || ''}`.trim() || "Student Address"
        });
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message || "Failed to load courses");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEnrolledCourses();
  }, [fetchEnrolledCourses]);

  // Apply search, filter, and sort
  useEffect(() => {
    let result = [...enrolledCourses];
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(course => 
        course.degree_courses.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (filterStatus !== 'all') {
      result = result.filter(course => {
        if (filterStatus === 'completed') return course.course_completed === 1;
        if (filterStatus === 'pending') return course.course_completed === 0;
        return true;
      });
    }
    
    // Apply sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    
    setFilteredCourses(result);
  }, [enrolledCourses, searchTerm, sortConfig, filterStatus]);

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const viewCertificate = (course) => {
    setSelectedCertificate(course);
  };

  const downloadCertificate = (course) => {
    // Create a certificate object with all necessary information
    const certificateData = {
      studentName: studentInfo.name,
      courseName: course.degree_courses,
      institution: course.university_id || course.colg_id,
      completionDate: course.course_completed 
        ? new Date(course.updated_at).toLocaleDateString() 
        : 'In Progress',
      certificateId: `CERT-${course.id}-${Date.now().toString().slice(-6)}`,
      email: studentInfo.email,
      phone: studentInfo.phone,
      address: studentInfo.address
    };

    // Create PDF content with professional styling
    const pdfContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Certificate of Completion</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Montserrat:wght@300;400;600&display=swap');
            
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            
            body {
              font-family: 'Montserrat', sans-serif;
              background-color: #f5f5f5;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              padding: 20px;
            }
            
            .certificate-container {
              width: 100%;
              max-width: 900px;
              background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
              border: 20px solid #d4af37;
              position: relative;
              padding: 50px;
              box-sizing: border-box;
              text-align: center;
              box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
            }
            
            .certificate-border {
              position: absolute;
              top: 20px;
              left: 20px;
              right: 20px;
              bottom: 20px;
              border: 2px solid #d4af37;
              pointer-events: none;
            }
            
            .certificate-header {
              position: relative;
              margin-bottom: 40px;
            }
            
            .certificate-title {
              font-family: 'Playfair Display', serif;
              font-size: 42px;
              color: #1a365d;
              margin-bottom: 10px;
              letter-spacing: 2px;
              text-transform: uppercase;
            }
            
            .certificate-subtitle {
              font-size: 18px;
              color: #4a5568;
              font-weight: 300;
              letter-spacing: 1px;
            }
            
            .certificate-seal {
              position: absolute;
              top: -20px;
              right: -20px;
              width: 120px;
              height: 120px;
              background: linear-gradient(135deg, #d4af37 0%, #f9e79f 100%);
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-size: 50px;
              box-shadow: 0 5px 15px rgba(212, 175, 55, 0.3);
              z-index: 2;
            }
            
            .certificate-body {
              margin: 60px 0;
            }
            
            .certificate-text {
              font-size: 20px;
              color: #4a5568;
              margin-bottom: 30px;
              line-height: 1.6;
            }
            
            .student-name {
              font-family: 'Playfair Display', serif;
              font-size: 36px;
              font-weight: 700;
              color: #1a365d;
              margin: 30px 0;
              text-transform: uppercase;
              letter-spacing: 1px;
              position: relative;
              display: inline-block;
            }
            
            .student-name::after {
              content: '';
              position: absolute;
              bottom: -10px;
              left: 50%;
              transform: translateX(-50%);
              width: 100px;
              height: 3px;
              background: linear-gradient(90deg, #d4af37, #f9e79f);
            }
            
            .course-title {
              font-family: 'Playfair Display', serif;
              font-size: 28px;
              font-weight: 700;
              color: #1a365d;
              margin: 30px 0;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            
            .institution-name {
              font-size: 24px;
              font-weight: 600;
              color: #2d3748;
              margin: 20px 0;
            }
            
            .certificate-details {
              margin-top: 50px;
              text-align: left;
              max-width: 600px;
              margin-left: auto;
              margin-right: auto;
              background: rgba(248, 250, 252, 0.7);
              padding: 20px;
              border-radius: 10px;
              border-left: 4px solid #d4af37;
            }
            
            .detail-row {
              display: flex;
              justify-content: space-between;
              margin: 15px 0;
              font-size: 16px;
              border-bottom: 1px solid #e2e8f0;
              padding-bottom: 10px;
            }
            
            .detail-row:last-child {
              border-bottom: none;
            }
            
            .detail-label {
              font-weight: 600;
              color: #4a5568;
              display: flex;
              align-items: center;
            }
            
            .detail-label svg {
              margin-right: 8px;
              color: #d4af37;
            }
            
            .detail-value {
              color: #2d3748;
              font-weight: 500;
            }
            
            .certificate-footer {
              margin-top: 60px;
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
            }
            
            .signature {
              text-align: left;
            }
            
            .signature-line {
              width: 200px;
              height: 2px;
              background: #4a5568;
              margin-bottom: 8px;
            }
            
            .signature-text {
              font-size: 14px;
              color: #4a5568;
              font-weight: 500;
            }
            
            .seal {
              text-align: right;
            }
            
            .seal-circle {
              width: 100px;
              height: 100px;
              border: 3px solid #d4af37;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              color: #d4af37;
              font-size: 40px;
              margin: 0 auto 10px;
              background: rgba(248, 250, 252, 0.8);
            }
            
            .seal-text {
              font-size: 14px;
              color: #4a5568;
              font-weight: 500;
            }
            
            .certificate-id {
              position: absolute;
              bottom: 30px;
              right: 50px;
              font-size: 14px;
              color: #4a5568;
              font-weight: 500;
            }
            
            .decorative-corner {
              position: absolute;
              width: 80px;
              height: 80px;
              border: 3px solid #d4af37;
            }
            
            .top-left {
              top: 20px;
              left: 20px;
              border-right: none;
              border-bottom: none;
            }
            
            .top-right {
              top: 20px;
              right: 20px;
              border-left: none;
              border-bottom: none;
            }
            
            .bottom-left {
              bottom: 20px;
              left: 20px;
              border-right: none;
              border-top: none;
            }
            
            .bottom-right {
              bottom: 20px;
              right: 20px;
              border-left: none;
              border-top: none;
            }
            
            @media print {
              body {
                background-color: white;
                padding: 0;
              }
              
              .certificate-container {
                box-shadow: none;
                max-width: 100%;
              }
            }
          </style>
        </head>
        <body>
          <div class="certificate-container">
            <div class="decorative-corner top-left"></div>
            <div class="decorative-corner top-right"></div>
            <div class="decorative-corner bottom-left"></div>
            <div class="decorative-corner bottom-right"></div>
            <div class="certificate-border"></div>
            
            <div class="certificate-header">
              <h1 class="certificate-title">Certificate of Completion</h1>
              <p class="certificate-subtitle">This is to certify the successful completion of the course</p>
              <div class="certificate-seal">
                <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-1.64-7.03L12 2L3.64 2.21 2 9.24l5.46 4.73L5.82 21 12 17.27z"/>
                </svg>
              </div>
            </div>
            
            <div class="certificate-body">
              <p class="certificate-text">This is to certify that</p>
              <h2 class="student-name">${certificateData.studentName}</h2>
              <p class="certificate-text">has successfully completed the course</p>
              <h3 class="course-title">${certificateData.courseName}</h3>
              <p class="certificate-text">offered by</p>
              <h3 class="institution-name">${certificateData.institution}</h3>
              
              <div class="certificate-details">
                <div class="detail-row">
                  <div class="detail-label">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-4-4z"/>
                    </svg>
                    Student Name:
                  </div>
                  <div class="detail-value">${certificateData.studentName}</div>
                </div>
                <div class="detail-row">
                  <div class="detail-label">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6h16v2z"/>
                    </svg>
                    Email:
                  </div>
                  <div class="detail-value">${certificateData.email}</div>
                </div>
                <div class="detail-row">
                  <div class="detail-label">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17.31-7.61-17.31-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
                    </svg>
                    Phone:
                  </div>
                  <div class="detail-value">${certificateData.phone}</div>
                </div>
                <div class="detail-row">
                  <div class="detail-label">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                    </svg>
                    Address:
                  </div>
                  <div class="detail-value">${certificateData.address}</div>
                </div>
                <div class="detail-row">
                  <div class="detail-label">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z"/>
                    </svg>
                    Completion Date:
                  </div>
                  <div class="detail-value">${certificateData.completionDate}</div>
                </div>
                <div class="detail-row">
                  <div class="detail-label">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                    Certificate ID:
                  </div>
                  <div class="detail-value">${certificateData.certificateId}</div>
                </div>
              </div>
            </div>
            
            <div class="certificate-footer">
              <div class="signature">
                <div class="signature-line"></div>
                <div class="signature-text">Authorized Signatory</div>
              </div>
              <div class="seal">
                <div class="seal-circle">
                  <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/>
                  </svg>
                </div>
                <div class="seal-text">Official Seal</div>
              </div>
            </div>
            
            <div class="certificate-id">ID: ${certificateData.certificateId}</div>
          </div>
        </body>
      </html>
    `;

    // Create a blob with the HTML content
    const blob = new Blob([pdfContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    
    // Create a temporary link to trigger the download
    const a = document.createElement('a');
    a.href = url;
    a.download = `Certificate-${course.degree_courses.replace(/\s+/g, '-')}.html`;
    document.body.appendChild(a);
    a.click();
    
    // Clean up
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    // Open the certificate in a new window for printing
    const printWindow = window.open('', '_blank');
    printWindow.document.write(pdfContent);
    printWindow.document.close();
    
    // Automatically open print dialog after a short delay
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  const getSortDirectionIndicator = (key) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === 'ascending' ? <MdArrowDropUp /> : <MdArrowDropDown />;
  };

  if (loading) {
    return (
      <div className="certifications-loading">
        <div className="spinner"></div>
        <p>Loading your certifications...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="certifications-error">
        <p>{error}</p>
        <button onClick={fetchEnrolledCourses}>Retry</button>
      </div>
    );
  }

  return (
    <div className="certifications-container">
      <div className="certifications-header">
        <div className="header-title">
          <MdWorkspacePremium className="header-icon" />
          <h1>My Certificates</h1>
        </div>
        <p>View and download certificates for your completed courses</p>
      </div>

      <div className="certifications-controls">
        <div className="search-container">
          <MdSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-container">
          <MdFilterList className="filter-icon" />
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Courses</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      <div className="certifications-stats">
        <div className="stat-card">
          <div className="stat-icon completed">
            <MdCheckCircle />
          </div>
          <div className="stat-content">
            <div className="stat-value">
              {enrolledCourses.filter(c => c.course_completed === 1).length}
            </div>
            <div className="stat-label">Completed</div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon pending">
            <MdHourglassEmpty />
          </div>
          <div className="stat-content">
            <div className="stat-value">
              {enrolledCourses.filter(c => c.course_completed === 0).length}
            </div>
            <div className="stat-label">In Progress</div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon total">
            <MdLocalLibrary />
          </div>
          <div className="stat-content">
            <div className="stat-value">{enrolledCourses.length}</div>
            <div className="stat-label">Total Courses</div>
          </div>
        </div>
      </div>

      <div className="certifications-table-container">
        {filteredCourses.length === 0 ? (
          <div className="no-certifications">
            <MdWorkspacePremium className="no-certifications-icon" />
            <h3>No Courses Found</h3>
            <p>No courses match your search criteria.</p>
          </div>
        ) : (
          <table className="certifications-table">
            <thead>
              <tr>
                <th onClick={() => requestSort('degree_courses')}>
                  Course Name {getSortDirectionIndicator('degree_courses')}
                </th>
                <th onClick={() => requestSort('university_id')}>
                  Institution {getSortDirectionIndicator('university_id')}
                </th>
                <th onClick={() => requestSort('status')}>
                  Status {getSortDirectionIndicator('status')}
                </th>
                <th>Completion Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCourses.map((course) => (
                <tr key={course.id}>
                  <td className="course-name">
                    <MdSchool className="course-icon" />
                    {course.degree_courses}
                  </td>
                  <td>{course.university_id || course.colg_id}</td>
                  <td>
                    <span className={`status-badge ${course.course_completed ? 'completed' : 'pending'}`}>
                      {course.course_completed ? 'Completed' : 'In Progress'}
                    </span>
                  </td>
                  <td>
                    {course.course_completed 
                      ? new Date(course.updated_at).toLocaleDateString() 
                      : '-'}
                  </td>
                  <td className="actions">
                    <button 
                      className={`action-btn ${course.course_completed ? 'view' : 'disabled'}`}
                      onClick={() => course.course_completed && viewCertificate(course)}
                      disabled={!course.course_completed}
                      title={course.course_completed ? "View Certificate" : "Complete course to view certificate"}
                    >
                      <MdVisibility />
                    </button>
                    <button 
                      className={`action-btn ${course.course_completed ? 'download' : 'disabled'}`}
                      onClick={() => course.course_completed && downloadCertificate(course)}
                      disabled={!course.course_completed}
                      title={course.course_completed ? "Download Certificate" : "Complete course to download certificate"}
                    >
                      <MdFileDownload />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Certificate Modal */}
      {selectedCertificate && (
        <div className="certificate-modal-overlay">
          <div className="certificate-modal">
            <button 
              className="close-modal"
              onClick={() => setSelectedCertificate(null)}
            >
              <MdClose />
            </button>
            
            <div className="certificate-content">
              <div className="decorative-corner top-left"></div>
              <div className="decorative-corner top-right"></div>
              <div className="decorative-corner bottom-left"></div>
              <div className="decorative-corner bottom-right"></div>
              <div className="certificate-border"></div>
              
              <div className="certificate-header">
                <h1 className="certificate-title">Certificate of Completion</h1>
                <p className="certificate-subtitle">This is to certify the successful completion of the course</p>
                <div className="certificate-seal">
                  <MdStar /> {/* Using MdStar which is definitely available */}
                </div>
              </div>
              
              <div className="certificate-body">
                <p className="certificate-text">This is to certify that</p>
                <h2 className="student-name">{studentInfo.name}</h2>
                <p className="certificate-text">has successfully completed the course</p>
                <h3 className="course-title">{selectedCertificate.degree_courses}</h3>
                <p className="certificate-text">offered by</p>
                <h3 className="institution-name">
                  {selectedCertificate.university_id || selectedCertificate.colg_id}
                </h3>
                
                <div className="certificate-details">
                  <div className="detail-row">
                    <div className="detail-label">
                      <MdPerson /> Student Name:
                    </div>
                    <div className="detail-value">{studentInfo.name}</div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">
                      <MdEmail /> Email:
                    </div>
                    <div className="detail-value">{studentInfo.email}</div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">
                      <MdPhone /> Phone:
                    </div>
                    <div className="detail-value">{studentInfo.phone}</div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">
                      <MdLocationOn /> Address:
                    </div>
                    <div className="detail-value">{studentInfo.address}</div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">
                      <MdCalendarToday /> Completion Date:
                    </div>
                    <div className="detail-value">
                      {selectedCertificate.course_completed 
                        ? new Date(selectedCertificate.updated_at).toLocaleDateString() 
                        : 'In Progress'}
                    </div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">
                      <MdSecurity /> Certificate ID:
                    </div>
                    <div className="detail-value">CERT-{selectedCertificate.id}-{Date.now().toString().slice(-6)}</div>
                  </div>
                </div>
              </div>
              
              <div className="certificate-footer">
                <div className="signature">
                  <div className="signature-line"></div>
                  <div className="signature-text">Authorized Signatory</div>
                </div>
                <div className="seal">
                  <div className="seal-circle">
                    <MdWorkspacePremium />
                  </div>
                  <div className="seal-text">Official Seal</div>
                </div>
              </div>
              
              <div className="certificate-id">ID: CERT-{selectedCertificate.id}-{Date.now().toString().slice(-6)}</div>
            </div>
            
            <div className="certificate-actions">
              <button 
                className="download-certificate-btn"
                onClick={() => downloadCertificate(selectedCertificate)}
              >
                <MdCloudDownload /> Download Certificate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Certifications;