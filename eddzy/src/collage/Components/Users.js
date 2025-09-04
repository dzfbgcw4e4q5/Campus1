import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../Styles/Users.css";
import Sidebar from "./Sidebar";
import { BASE_URL } from "../../config";

// Helper: find a phone/mobile/contact field in arbitrary schemas
const pickPhone = (row) => {
  // Direct common keys first
  const direct = row.phone ?? row.Phone ?? row.mobile ?? row.Mobile ??
    row.phoneNumber ?? row.PhoneNumber ?? row.mobileNumber ?? row.MobileNumber ??
    row.contact ?? row.Contact ?? row.contact_no ?? row.ContactNo ?? row.ContactNumber ??
    row.phone_no ?? row.mobile_no ?? row.PhoneNo ?? row.MobileNo ??
    row.contactnumber ?? row.Contact_Number;
  if (direct) return String(direct);
  // Scan object keys to catch variants like 'Mobile No', 'Phone No'
  for (const [key, val] of Object.entries(row)) {
    if (val == null || val === '') continue;
    const nk = key.toLowerCase().replace(/[^a-z0-9]/g, '');
    // Exclude guardian/parent numbers
    if (nk.includes('father') || nk.includes('mother') || nk.includes('guardian') || nk.includes('parent')) continue;
    if (nk.includes('mobile')) return String(val);
  }
  for (const [key, val] of Object.entries(row)) {
    if (val == null || val === '') continue;
    const nk = key.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (nk.includes('father') || nk.includes('mother') || nk.includes('guardian') || nk.includes('parent')) continue;
    if (nk.includes('phone') || nk.includes('contact')) return String(val);
  }
  return '';
};

const users = [
  // ... existing user data ...
];

const programs = [
  // ... existing program data ...
];

function highlightMatch(text, searchTerm) {
  if (!searchTerm) return text;
  const regex = new RegExp(`(${searchTerm})`, "gi");
  return (
    <span
      dangerouslySetInnerHTML={{
        __html: text.replace(regex, '<span class="highlight-search">$1</span>'),
      }}
    />
  );
}

function Users() {
  const [mainSearch, setMainSearch] = useState("");
  const [tableSearchTerm, setTableSearchTerm] = useState("");
  const [userData, setUserData] = useState([]);
  const [statusFilter, setStatusFilter] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const programTitle = location.state?.programTitle || null;
  const highlightUserId = location.state?.highlightUserId || null;

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css";
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  // Load students/enrollments filtered by admin's registered colg_id
  useEffect(() => {
    const load = async () => {
      try {
        const baseUrl = process.env.REACT_APP_API_BASE_URL ||`${BASE_URL}`;
        // Read admin profile from localStorage to get registered colg_id
        let adminColgId = null;
        try {
          const raw = localStorage.getItem('adminProfile');
          if (raw) {
            const ap = JSON.parse(raw);
            adminColgId = ap?.colg_id || ap?.ColgId || ap?.colgId || null;
          }
        } catch {}
        // Fetch enrollments from backend
        const res = await fetch(`${baseUrl}/api/enroll`);
        if (!res.ok) return;
        const rows = await res.json();
        // Filter by admin's colg_id if available
        const filtered = Array.isArray(rows) && adminColgId != null
          ? rows.filter((r) => {
              const val = r.colg_id ?? r.ColgId ?? r.colgID ?? r.college_id ?? r.collegeId;
              if (val == null) return false;
              return String(val).trim() === String(adminColgId).trim();
            })
          : rows;
        const mapped = filtered.map((s) => {
          // Try multiple possible schema keys
          const email = s.email || s.Email || s.EmailId || s.email_id || '-';
          const contact = pickPhone(s);
          // Name handling: prefer separate fields, otherwise split a combined name
          const Fname = s.Fname || s.fname || s.first_name || s.firstname || s.firstName || s.FirstName || '';
          const Lname = s.Lname || s.lname || s.last_name || s.lastname || s.lastName || s.LastName || '';
          let f = Fname, l = Lname;
          if (!f && !l) {
            const combinedName =
              s.name || s.Name || s.full_name || s.FullName ||
              s.username || s.user_name || s.UserName || s.student_name || s.StudentName || s.display_name || s.displayName || '';
            const name = String(combinedName).trim();
            if (name) {
              const parts = name.split(/\s+/);
              f = parts[0] || '';
              l = parts.slice(1).join(' ') || '';
            }
          }
          const displayName =
            [f, s.Mname || s.mname || '', l].filter(Boolean).join(' ') ||
            String(
              s.name || s.Name || s.full_name || s.FullName ||
              s.username || s.user_name || s.UserName || s.student_name || s.StudentName || ''
            ).trim() || `ID ${s.id}`;
          
          // Handle status conversion
          let status = s.Status ?? s.status ?? 1;
          if (typeof status === 'string') {
            if (status === 'Active') status = 1;
            else if (status === 'Blocked') status = 0;
            else if (status === 'On Hold') status = 2;
            else status = 1; // Default to Active
          }
          
          return {
            id: s.id,
            ColgId: s.ColgId ?? s.colg_id ?? null,
            CourseId: s.CourseId ?? s.course_id ?? null,
            Fname: f,
            Mname: s.Mname || s.mname || '',
            Lname: l,
            DisplayName: displayName,
            Contact: contact || '-',
            Phone: contact || '-',
            Phone2: '-',
            EmailId: email,
            Status: status,
            _source: 'enroll',
          };
        });
        setUserData(mapped);
      } catch (e) {
        console.error('Error loading users:', e);
        setError('Failed to load users');
      }
    };
    load();
  }, []);

  const handleStatusChange = async (userId, newStatus) => {
    try {
      const baseUrl = process.env.REACT_APP_API_BASE_URL || `${BASE_URL}`;
      const response = await fetch(`${baseUrl}/api/enroll/${userId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus === 1 ? 'Active' : newStatus === 0 ? 'Blocked' : 'On Hold' }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update status');
      }
      
      // Update local state on success
      setUserData((prevUsers) =>
        prevUsers.map((user) =>
          user.id === userId ? { ...user, Status: newStatus } : user
        )
      );
    } catch (error) {
      console.error('Error updating status:', error);
      setError('Failed to update user status');
    }
  };

  const selectedProgram = programTitle ? programs.find(p => p.title === programTitle) : null;
  const programId = selectedProgram ? selectedProgram.id : null;
  const filteredUsers = userData.filter((user) => {
    // Show students even if a specific program was selected when they have no CourseId mapping
    const programMatch = !programId || user.CourseId === programId || user.CourseId == null;
    const searchTerm = tableSearchTerm.toLowerCase();
    const searchMatch =
      !searchTerm ||
      user.DisplayName?.toLowerCase().includes(searchTerm) ||
      user.EmailId?.toLowerCase().includes(searchTerm) ||
      user.Contact?.toLowerCase().includes(searchTerm) ||
      String(user.id).includes(searchTerm);
    const statusMatch = statusFilter === null || user.Status === statusFilter;
    return programMatch && searchMatch && statusMatch;
  });

  const getStatusColorClass = () => {
    switch (statusFilter) {
      case 1:
        return "highlight-total-row-active";
      case 0:
        return "highlight-total-row-blocked";
      case 2:
        return "highlight-total-row-hold";
      default:
        return "highlight-total-row";
    }
  };

  return (
    <div className="dashboard-root">
      <Sidebar />
      <main className="main-content">
        <header className="main-header">
          <h1>{programTitle ? `${programTitle} - Users` : "Users"}</h1>
          <div className="main-search">
            <input
              type="text"
              placeholder="Search....."
              value={mainSearch}
              onChange={(e) => setMainSearch(e.target.value)}
            />
            <button>
              <i className="fa-solid fa-magnifying-glass"></i>
            </button>
          </div>
          <div className="main-actions">
            <button>
              <i className="fa-solid fa-bell"></i>
            </button>
            <button onClick={() => navigate("/profile")}>
              <i className="fa-solid fa-user"></i>
            </button>
          </div>
        </header>
        <section className="users-section">
          {error && <div className="error-message">{error}</div>}
          <div className="users-management-card">
            <div className="users-management-header">
              <div className="users-management-title">
                <i className="fa-solid fa-users"></i>
                <span>Users Management</span>
              </div>
              <div className="status-filter">
                <button
                  className={`${statusFilter === 1 ? "active active-active" : ""}`}
                  onClick={() => setStatusFilter(1)}
                >
                  Active
                </button>
                <button
                  className={`${statusFilter === 0 ? "active active-blocked" : ""}`}
                  onClick={() => setStatusFilter(0)}
                >
                  Blocked
                </button>
                <button
                  className={`${statusFilter === 2 ? "active active-hold" : ""}`}
                  onClick={() => setStatusFilter(2)}
                >
                  Hold
                </button>
                <button
                  className={`${statusFilter === null ? "active active-all" : ""}`}
                  onClick={() => setStatusFilter(null)}
                >
                  All
                </button>
              </div>
              <span className={`users-management-count ${getStatusColorClass()}`}>
                Total: {filteredUsers.length} users
              </span>
            </div>
            <div className="users-management-actions">
              <div className="users-management-search">
                <i className="fa-solid fa-search"></i>
                <input
                  type="text"
                  placeholder="Search users in table..."
                  value={tableSearchTerm}
                  onChange={(e) => setTableSearchTerm(e.target.value)}
                  style={{ width: "350px" }}
                />
              </div>
            </div>
            <div className="users-table-container">
              <table className="users-table">
                <thead>
                  <tr>
                    <th># ID</th>
                    <th>
                      <i className="fa-solid fa-user"></i> Name
                    </th>
                    <th>
                      <i className="fa-solid fa-envelope"></i> Email
                    </th>
                    <th>
                      <i className="fa-solid fa-phone"></i> Contact
                    </th>
                    <th className="status-column">
                      <i className="fa-solid fa-info-circle"></i> Status
                    </th>
                    <th className="actions-column">
                      <i className="fa-solid fa-cog"></i> Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => {
                      const isHold = user.Status === 2;
                      const isBlocked = user.Status === 0;
                      return (
                        <tr
                          key={user.id}
                          className={
                            highlightUserId && user.id === highlightUserId
                              ? "highlight-user-row"
                              : isBlocked
                              ? "blocked-user-row"
                              : ""
                          }
                          style={{
                            ...(highlightUserId && user.id === highlightUserId
                              ? { background: "#ffe066", fontWeight: "bold" }
                              : {}),
                            ...(isBlocked
                              ? { textDecoration: "line-through", opacity: 0.6 }
                              : {}),
                            ...(isHold
                              ? { background: "#ff9800", color: "#fff", opacity: 0.7 }
                              : {}),
                          }}
                        >
                          <td>{highlightMatch(String(user.id), tableSearchTerm)}</td>
                          <td>
                            <strong>
                              {highlightMatch(
                                user.DisplayName,
                                tableSearchTerm
                              )}
                            </strong>
                          </td>
                          <td>{highlightMatch(user.EmailId, tableSearchTerm)}</td>
                          <td>{highlightMatch(user.Contact, tableSearchTerm)}</td>
                          <td className="status-column">
                            {user.Status === 1 ? "Active" : user.Status === 0 ? "Blocked" : "On Hold"}
                          </td>
                          <td className="actions-column">
                            <button
                              className="users-view-btn"
                              onClick={() => !isHold && !isBlocked && setSelectedUser(user)}
                              disabled={isHold || isBlocked}
                              style={{
                                ...(isHold
                                  ? { background: "#bdbdbd", color: "#fff", cursor: "not-allowed" }
                                  : {}),
                                ...(isBlocked
                                  ? { background: "#f44336", color: "#fff", cursor: "not-allowed" }
                                  : {}),
                              }}
                            >
                              <i className="fa-solid fa-eye"></i> View Details
                            </button>
                            <select
                              className="users-status-select"
                              value={user.Status}
                              onChange={(e) => {
                                const newStatus = parseInt(e.target.value);
                                handleStatusChange(user.id, newStatus);
                              }}
                              style={{
                                ...(isBlocked
                                  ? { background: "#f44336", color: "#fff" }
                                  : {}),
                                ...(isHold
                                  ? { background: "#ff9800", color: "#fff" }
                                  : {}),
                              }}
                            >
                              <option value={1}>Active</option>
                              <option value={0}>Blocked</option>
                              <option value={2}>Hold</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="7">No users found for this program.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          {/* User Details Modal */}
          {selectedUser && (
            <div className="user-details-modal" onClick={() => setSelectedUser(null)}>
              <div className="user-details-card" onClick={e => e.stopPropagation()}>
                <button className="close-details-btn" onClick={() => setSelectedUser(null)}>
                  &times;
                </button>
                <div className="user-details-title">
                  User Details - {selectedUser.Fname} {selectedUser.Lname}
                </div>
                <div className="user-details-sections">
                  {/* Basic Info */}
                  <div className="user-details-section">
                    <div className="user-details-section-title">Basic Info</div>
                    <div className="user-details-grid">
                      <div><span className="user-details-label">ID:</span><span>{selectedUser.id}</span></div>
                      <div><span className="user-details-label">Customer ID:</span><span>{selectedUser.CustomerId}</span></div>
                      <div><span className="user-details-label">College ID:</span><span>{selectedUser.ColgId}</span></div>
                      <div><span className="user-details-label">Course ID:</span><span>{selectedUser.CourseId}</span></div>
                      <div><span className="user-details-label">Category ID:</span><span>{selectedUser.CatId}</span></div>
                      <div><span className="user-details-label">Name:</span><span>{selectedUser.Fname} {selectedUser.Mname} {selectedUser.Lname}</span></div>
                      <div><span className="user-details-label">Gender:</span><span>{selectedUser.Gender}</span></div>
                      <div><span className="user-details-label">DOB:</span><span>{selectedUser.Dob}</span></div>
                      <div><span className="user-details-label">Nationality:</span><span>{selectedUser.Nationality}</span></div>
                      <div><span className="user-details-label">Religion:</span><span>{selectedUser.Religion}</span></div>
                      <div><span className="user-details-label">Cast:</span><span>{selectedUser.Cast}</span></div>
                      <div><span className="user-details-label">Stud Choice:</span><span>{selectedUser.StudChoice}</span></div>
                      <div><span className="user-details-label">Expert Rating:</span><span>{selectedUser.ExpertRating}</span></div>
                      <div><span className="user-details-label">Tokens:</span><span>{selectedUser.Tokens}</span></div>
                      <div><span className="user-details-label">Status:</span><span>{selectedUser.Status === 1 ? "Active" : selectedUser.Status === 0 ? "Blocked" : "On Hold"}</span></div>
                      <div><span className="user-details-label">Approval:</span><span>{selectedUser.Approval}</span></div>
                      <div><span className="user-details-label">Roll:</span><span>{selectedUser.Roll}</span></div>
                      <div><span className="user-details-label">Created By:</span><span>{selectedUser.CreatedBy}</span></div>
                      <div><span className="user-details-label">Modified By:</span><span>{selectedUser.ModifiedBy}</span></div>
                      <div><span className="user-details-label">Created Date:</span><span>{selectedUser.CreatedDate}</span></div>
                      <div><span className="user-details-label">Modified Date:</span><span>{selectedUser.ModifiedDate}</span></div>
                      <div><span className="user-details-label">Created Time:</span><span>{selectedUser.CreatedTime}</span></div>
                    </div>
                  </div>
                  {/* Contact Info */}
                  <div className="user-details-section">
                    <div className="user-details-section-title">Contact Info</div>
                    <div className="user-details-grid">
                      <div><span className="user-details-label">Email:</span><span>{selectedUser.EmailId}</span></div>
                      <div><span className="user-details-label">Phone:</span><span>{selectedUser.Phone}</span></div>
                      <div><span className="user-details-label">Phone2:</span><span>{selectedUser.Phone2}</span></div>
                      <div><span className="user-details-label">Father Name:</span><span>{selectedUser.FatherName}</span></div>
                      <div><span className="user-details-label">Father Occupation:</span><span>{selectedUser.FatherOccupation}</span></div>
                      <div><span className="user-details-label">Father Phone:</span><span>{selectedUser.FatherPhone}</span></div>
                      <div><span className="user-details-label">Contact Person Name:</span><span>{selectedUser.ContactPersonName}</span></div>
                      <div><span className="user-details-label">Designation:</span><span>{selectedUser.Designation}</span></div>
                    </div>
                  </div>
                  {/* Address Info */}
                  <div className="user-details-section">
                    <div className="user-details-section-title">Address Info</div>
                    <div className="user-details-grid">
                      <div><span className="user-details-label">Address:</span><span>{selectedUser.Address}</span></div>
                      <div><span className="user-details-label">Address2:</span><span>{selectedUser.Address2}</span></div>
                      <div><span className="user-details-label">City ID:</span><span>{selectedUser.CityId}</span></div>
                      <div><span className="user-details-label">State ID:</span><span>{selectedUser.StateId}</span></div>
                      <div><span className="user-details-label">Country ID:</span><span>{selectedUser.CountryId}</span></div>
                      <div><span className="user-details-label">Pincode:</span><span>{selectedUser.Pincode}</span></div>
                      <div><span className="user-details-label">Latitude:</span><span>{selectedUser.latitude}</span></div>
                      <div><span className="user-details-label">Longitude:</span><span>{selectedUser.longitude}</span></div>
                    </div>
                  </div>
                  {/* Documents */}
                  <div className="user-details-section">
                    <div className="user-details-section-title">Documents</div>
                    <div className="user-details-grid">
                      <div><span className="user-details-label">Aadhar Card:</span><span>{selectedUser.AadharCard}</span></div>
                      <div><span className="user-details-label">Aadhar Card2:</span><span>{selectedUser.AadharCard2}</span></div>
                      <div><span className="user-details-label">Photo:</span><span>{selectedUser.Photo}</span></div>
                      <div><span className="user-details-label">Photo2:</span><span>{selectedUser.Photo2}</span></div>
                      <div><span className="user-details-label">Photo3:</span><span>{selectedUser.Photo3}</span></div>
                      <div><span className="user-details-label">Gst No:</span><span>{selectedUser.GstNo}</span></div>
                      <div><span className="user-details-label">Options:</span><span>{selectedUser.Options}</span></div>
                      <div><span className="user-details-label">Password:</span><span>{selectedUser.Password}</span></div>
                    </div>
                  </div>
                  {/* Academic Info */}
                  <div className="user-details-section">
                    <div className="user-details-section-title">Academic Info</div>
                    <div className="user-details-grid">
                      <div><span className="user-details-label">Degree Courses:</span><span>{selectedUser.DegreeCourses}</span></div>
                      <div><span className="user-details-label">Course Fees:</span><span>{selectedUser.CourseFees}</span></div>
                      <div><span className="user-details-label">Period:</span><span>{selectedUser.Period}</span></div>
                      <div><span className="user-details-label">Paid Status:</span><span>{selectedUser.PaidStatus}</span></div>
                      <div><span className="user-details-label">ColgId2:</span><span>{selectedUser.ColgId2}</span></div>
                      <div><span className="user-details-label">CourseId2:</span><span>{selectedUser.CourseId2}</span></div>
                      <div><span className="user-details-label">PartnerId:</span><span>{selectedUser.PartnerId}</span></div>
                      <div><span className="user-details-label">UniversityId:</span><span>{selectedUser.UniversityId}</span></div>
                      <div><span className="user-details-label">Details:</span><span>{selectedUser.Details}</span></div>
                    </div>
                  </div>
                  {/* SSC Info */}
                  <div className="user-details-section">
                    <div className="user-details-section-title">SSC Info</div>
                    <div className="user-details-grid">
                      <div><span className="user-details-label">SSC Year:</span><span>{selectedUser.SscYear}</span></div>
                      <div><span className="user-details-label">SSC Percentage:</span><span>{selectedUser.SscPercentage}</span></div>
                      <div><span className="user-details-label">SSC Institution:</span><span>{selectedUser.SscInstitution}</span></div>
                      <div><span className="user-details-label">SSC Marksheet:</span><span>{selectedUser.SscMarksheet}</span></div>
                      <div><span className="user-details-label">SSC Leaving:</span><span>{selectedUser.SscLeaving}</span></div>
                    </div>
                  </div>
                  {/* HSSC Info */}
                  <div className="user-details-section">
                    <div className="user-details-section-title">HSSC Info</div>
                    <div className="user-details-grid">
                      <div><span className="user-details-label">HSSC Year:</span><span>{selectedUser.HsscYear}</span></div>
                      <div><span className="user-details-label">HSSC Percentage:</span><span>{selectedUser.HsscPercentage}</span></div>
                      <div><span className="user-details-label">HSSC Institution:</span><span>{selectedUser.HsscInstitution}</span></div>
                      <div><span className="user-details-label">HSSC Marksheet:</span><span>{selectedUser.HsscMarksheet}</span></div>
                      <div><span className="user-details-label">HSSC Leaving:</span><span>{selectedUser.HsscLeaving}</span></div>
                    </div>
                  </div>
                  {/* Graduation Info */}
                  <div className="user-details-section">
                    <div className="user-details-section-title">Graduation Info</div>
                    <div className="user-details-grid">
                      <div><span className="user-details-label">Grad Year:</span><span>{selectedUser.GradYear}</span></div>
                      <div><span className="user-details-label">Grad Percentage:</span><span>{selectedUser.GradPercentage}</span></div>
                      <div><span className="user-details-label">Grad Institution:</span><span>{selectedUser.GradInstitution}</span></div>
                      <div><span className="user-details-label">Grad Marksheet:</span><span>{selectedUser.GradMarksheet}</span></div>
                      <div><span className="user-details-label">Grad Leaving:</span><span>{selectedUser.GradLeaving}</span></div>
                    </div>
                  </div>
                  {/* Post Graduation Info */}
                  <div className="user-details-section">
                    <div className="user-details-section-title">Post Graduation Info</div>
                    <div className="user-details-grid">
                      <div><span className="user-details-label">PG Year:</span><span>{selectedUser.PgYear}</span></div>
                      <div><span className="user-details-label">PG Percentage:</span><span>{selectedUser.PgPercentage}</span></div>
                      <div><span className="user-details-label">PG Institution:</span><span>{selectedUser.PgInstitution}</span></div>
                      <div><span className="user-details-label">PG Marksheet:</span><span>{selectedUser.PgMarksheet}</span></div>
                      <div><span className="user-details-label">PG Leaving:</span><span>{selectedUser.PgLeaving}</span></div>
                    </div>
                  </div>
                  {/* Other Info */}
                  <div className="user-details-section">
                    <div className="user-details-section-title">Other Info</div>
                    <div className="user-details-grid">
                      <div><span className="user-details-label">URL:</span><span>{selectedUser.url}</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Users;