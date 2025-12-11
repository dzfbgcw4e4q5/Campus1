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
  const [editMode, setEditMode] = useState(false);
  const [editedUser, setEditedUser] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const programTitle = location.state?.programTitle || null;
  const highlightUserId = location.state?.highlightUserId || null;

  // Define non-editable fields
  const nonEditableFields = [
    'id', 
    'EmailId', 
    'DisplayName', 
    'Fname', 
    'Mname', 
    'Lname', 
    'ColgId', 
    'CourseId',
    'Dob',
    // Academic Info fields
    'SscYear', 
    'SscPercentage', 
    'SscInstitution',
    'HsscYear', 
    'HsscPercentage', 
    'HsscInstitution',
    'GradYear', 
    'GradPercentage', 
    'GradInstitution',
    'PgYear', 
    'PgPercentage', 
    'PgInstitution',
    'CourseFees',
    'PartnerId',
    'UniversityId',
    'PaidStatus',
    'DegreeCourses',
    'Period',
    'Gender',
    'Address',
    'Phone',
    // Address Info fields
    'Address2',
    'CityId',
    'StateId',
    'CountryId',
    'Pincode',
    // 'Latitude',
    // 'Longitude',
    // Contact Info fields
    'Phone2',
    'FatherName',
    'FatherOccupation',
    'FatherPhone',
    'ContactPersonName',
    'Designation',
    'CreatedDate',
    'ModifiedDate'
  ];

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css";
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  // Load students/enrollments filtered by admin's registered colg_id
useEffect(() => {
  const loadUsers = async () => {
    try {
      // 1. Determine the base URL for the API
      const baseUrl = process.env.REACT_APP_API_BASE_URL || `${BASE_URL}`;
      
      // 2. Retrieve and parse the admin's profile from localStorage
      let adminColgId = null;
      try {
        const rawProfile = localStorage.getItem('adminProfile');
        console.log('Raw admin profile from localStorage:', rawProfile);

        if (rawProfile) {
          const adminProfile = JSON.parse(rawProfile);
          console.log('Parsed admin profile object:', adminProfile);
          
          // Try multiple possible field names for college ID to be safe
          adminColgId = adminProfile?.colg_id || adminProfile?.ColgId || 
                         adminProfile?.colgId || adminProfile?.college_id || 
                         adminProfile?.collegeId || null;
          
          console.log('Extracted Admin College ID:', adminColgId);
        } else {
          console.warn('No admin profile found in localStorage. The admin might not be logged in correctly.');
          setError('Warning: Admin profile not found. Showing all users.');
        }
      } catch (parseError) {
        console.error('Error parsing admin profile from localStorage:', parseError);
        setError('Error reading admin profile. Showing all users.');
      }
      
      // 3. Construct the API URL, adding the college ID as a query parameter if it exists
      let apiUrl = `${baseUrl}/api/enroll`;
      if (adminColgId) {
        apiUrl += `?colg_id=${encodeURIComponent(adminColgId)}`;
      }
      console.log('Fetching users from API URL:', apiUrl);
      
      // 4. Fetch the data from the backend
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status} - ${response.statusText}`);
      }
      const rows = await response.json();
      console.log("Raw user data received from server:", rows);
      
      // 5. Map the raw data to the format required by the frontend
      const mapped = rows.map((s) => {
        // Helper: find a phone/mobile/contact field in arbitrary schemas
        const pickPhone = (row) => {
          const direct = row.phone ?? row.Phone ?? row.mobile ?? row.Mobile ??
            row.phoneNumber ?? row.PhoneNumber ?? row.mobileNumber ?? row.MobileNumber ??
            row.contact ?? row.Contact ?? row.contact_no ?? row.ContactNo ?? row.ContactNumber ??
            row.phone_no ?? row.mobile_no ?? row.PhoneNo ?? row.MobileNo ??
            row.contactnumber ?? row.Contact_Number;
          if (direct) return String(direct);
          for (const [key, val] of Object.entries(row)) {
            if (val == null || val === '') continue;
            const nk = key.toLowerCase().replace(/[^a-z0-9]/g, '');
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

        const email = s.email || s.Email || s.EmailId || s.email_id || '-';
        const contact = pickPhone(s);
        const Fname = s.Fname || s.fname || s.first_name || s.firstname || s.firstName || s.FirstName || '';
        const Lname = s.Lname || s.lname || s.last_name || s.lastname || s.lastName || s.LastName || '';
        let f = Fname, l = Lname;
        if (!f && !l) {
          const combinedName = s.name || s.Name || s.full_name || s.FullName || s.username || s.user_name || s.UserName || s.student_name || s.StudentName || s.display_name || s.displayName || '';
          const name = String(combinedName).trim();
          if (name) {
            const parts = name.split(/\s+/);
            f = parts[0] || '';
            l = parts.slice(1).join(' ') || '';
          }
        }
        const displayName = [f, s.Mname || s.mname || '', l].filter(Boolean).join(' ') || String(s.name || s.Name || s.full_name || s.FullName || s.username || s.user_name || s.UserName || s.student_name || s.StudentName || '').trim() || `ID ${s.id}`;
        
        // --- Fix Date of Birth timezone issue ---
        let dobValue = s.Dob || s.dob || '';
        if (dobValue) {
          try {
            const d = new Date(dobValue);
            const localDob = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0];
            dobValue = localDob;
          } catch (err) {
            console.warn('Invalid DOB value:', dobValue, err);
          }
        }

        let status = s.Status ?? s.status ?? 1;
        if (typeof status === 'string') {
          if (status.toLowerCase() === 'active') status = 1;
          else if (status.toLowerCase() === 'blocked') status = 0;
          else if (status.toLowerCase() === 'on hold') status = 2;
          else status = 1;
        }
        
        return {
          id: s.id,
          ColgId: s.ColgId ?? s.colg_id ?? null,
          CourseId: s.CourseId ?? s.course_id ?? null,
          RollNo: s.roll_no ?? null,
          Fname: f,
          Mname: s.Mname || s.mname || '',
          Lname: l,
          DisplayName: displayName,
          Contact: contact || '-',
          Phone: contact || '-',
          Phone2: s.Phone2 || s.phone2 || '-',
          EmailId: email,
          Status: status,
          Address: s.Address || s.address || '',
          Address2: s.Address2 || s.address2 || '',
          CityId: s.CityId || s.city_id || null,
          StateId: s.StateId || s.state_id || null,
          CountryId: s.CountryId || s.country_id || null,
          Pincode: s.Pincode || s.pincode || '',
          Gender: s.Gender || s.gender || '',
          Dob: dobValue || '',
          Nationality: s.Nationality || s.nationality || '',
          Religion: s.Religion || s.religion || '',
          Caste: s.Cast || s.caste || '',
          FatherName: s.FatherName || s.father_name || '',
          FatherOccupation: s.FatherOccupation || s.father_occupation || '',
          FatherPhone: s.FatherPhone || s.father_phone || '',
          ContactPersonName: s.ContactPersonName || s.contact_person_name || '',
          Designation: s.Designation || s.designation || '',
          DegreeCourses: s.DegreeCourses || s.degree_courses || '',
          CourseFees: s.CourseFees || s.course_fees || '',
          Period: s.Period || s.period || '',
          PaidStatus: s.PaidStatus || s.paid_status || '',
          ColgId2: s.ColgId2 || s.colg_id2 || null,
          CourseId2: s.CourseId2 || s.course_id2 || null,
          PartnerId: s.PartnerId || s.partner_id || null,
          UniversityId: s.UniversityId || s.university_id || null,
          SscYear: s.SscYear || s.ssc_year || '',
          SscPercentage: s.SscPercentage || s.ssc_percentage || '',
          SscInstitution: s.SscInstitution || s.ssc_institution || '',
          HsscYear: s.HsscYear || s.hssc_year || '',
          HsscPercentage: s.HsscPercentage || s.hssc_percentage || '',
          HsscInstitution: s.HsscInstitution || s.hssc_institution || '',
          GradYear: s.GradYear || s.grad_year || '',
          GradPercentage: s.GradPercentage || s.grad_percentage || '',
          GradInstitution: s.GradInstitution || s.grad_institution || '',
          PgYear: s.PgYear || s.pg_year || '',
          PgPercentage: s.PgPercentage || s.pg_percentage || '',
          PgInstitution: s.PgInstitution || s.pg_institution || '',
          Approval: s.Approval || s.approval || '',
          CreatedBy: s.CreatedBy || s.created_by || '',
          ModifiedBy: s.ModifiedBy || s.modified_by || '',
          CreatedDate: s.created_at ? new Date(s.created_at).toISOString().split('T')[0] : '',
          ModifiedDate: s.updated_at ? new Date(s.updated_at).toISOString().split('T')[0] : '',
          CreatedTime: s.CreatedTime || s.created_time || '',
          CatId: s.CatId || s.cat_id || null,
          ExpertRating: s.ExpertRating || s.expert_rating || '',
          Tokens: s.Tokens || s.tokens || '',
          Options: s.Options || s.options || '',
          url: s.url || '',
          _source: 'enroll',
          ...s
        };
      });
      
      // 6. Update the component state with the mapped data
      console.log('Mapped user data for frontend:', mapped);
      setUserData(mapped);

    } catch (e) {
      console.error('Error loading users:', e);
      setError('Failed to load users: ' + e.message);
    }
  };

  loadUsers();
}, []); // Empty dependency array ensures this runs only once on mount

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
      
      // Also update selectedUser if it's the one being edited
      if (selectedUser && selectedUser.id === userId) {
        setSelectedUser(prev => ({ ...prev, Status: newStatus }));
      }
    } catch (error) {
      console.error('Error updating status:', error);
      setError('Failed to update user status');
    }
  };

  const handleEditClick = () => {
    // Format date without timezone conversion
    const normalizeDate = (dateStr) => {
      if (!dateStr) return '';
      // Remove any time component and handle timezone offset
      const datePart = dateStr.split('T')[0];
      const [year, month, day] = datePart.split('-');
      return `${year}-${month}-${day}`;
    };
    
    setEditedUser({
      ...selectedUser,
      Dob: normalizeDate(selectedUser.Dob)
    });
    setEditMode(true);
  };

  const handleSaveClick = async () => {
    try {
      // Check if roll number is changed
      if (editedUser.RollNo !== selectedUser.RollNo) {
        // Check if new roll number exists
        const checkRollResponse = await fetch(
          `${BASE_URL}/api/check-duplicate-roll/${editedUser.RollNo}/${selectedUser.id}`
        );
        const rollData = await checkRollResponse.json();
        if (rollData.exists) {
          alert("This roll number is already assigned to another student");
          return;
        }
      }

      // Format DOB without timezone conversion
      let formattedDob = null;
      if (editedUser.Dob) {
        // Keep the date as is without any timezone manipulation
        formattedDob = editedUser.Dob;
      }

      const updateData = {
        ...editedUser,
        Dob: formattedDob
      };
      
      // Remove non-editable fields from update data
      nonEditableFields.forEach(field => {
        delete updateData[field];
      });
      
      // Check if roll_no was updated from null to a value
      const originalRollNo = selectedUser.roll_no;
      const newRollNo = editedUser.RollNo; // Use RollNo (camelCase) from editedUser
      
      let statusChangedDueToRollNo = false;
      
      if (newRollNo && newRollNo.trim() !== '' && 
          (!originalRollNo || originalRollNo.trim() === '')) {
        // Set status to Active (1) in the updateData
        updateData.status = 'Active';
        statusChangedDueToRollNo = true;
      }
      
      // Convert frontend field names to backend field names
      if (updateData.EmailId !== undefined) {
        updateData.email = updateData.EmailId;
        delete updateData.EmailId;
      }
      if (updateData.Fname !== undefined) {
        updateData.fname = updateData.Fname;
        delete updateData.Fname;
      }
      if (updateData.Mname !== undefined) {
        updateData.mname = updateData.Mname;
        delete updateData.Mname;
      }
      if (updateData.Lname !== undefined) {
        updateData.lname = updateData.Lname;
        delete updateData.Lname;
      }
      if (updateData.Address !== undefined) {
        updateData.address = updateData.Address;
        delete updateData.Address;
      }
      if (updateData.Address2 !== undefined) {
        updateData.address2 = updateData.Address2;
        delete updateData.Address2;
      }
      if (updateData.Phone !== undefined) {
        updateData.phone = updateData.Phone;
        delete updateData.Phone;
      }
      if (updateData.Phone2 !== undefined) {
        updateData.phone2 = updateData.Phone2;
        delete updateData.Phone2;
      }
      if (updateData.ColgId !== undefined) {
        updateData.colg_id = updateData.ColgId;
        delete updateData.ColgId;
      }
      if (updateData.CourseId !== undefined) {
        updateData.course_id = updateData.CourseId;
        delete updateData.CourseId;
      }
      if (updateData.CityId !== undefined) {
        updateData.city_id = updateData.CityId;
        delete updateData.CityId;
      }
      if (updateData.StateId !== undefined) {
        updateData.state_id = updateData.StateId;
        delete updateData.StateId;
      }
      if (updateData.CountryId !== undefined) {
        updateData.country_id = updateData.CountryId;
        delete updateData.CountryId;
      }
      if (updateData.Pincode !== undefined) {
        updateData.pincode = updateData.Pincode;
        delete updateData.Pincode;
      }
      if (updateData.Gender !== undefined) {
        updateData.gender = updateData.Gender;
        delete updateData.Gender;
      }
      if (updateData.Dob !== undefined) {
        updateData.dob = updateData.Dob;
        delete updateData.Dob;
      }
      if (updateData.Nationality !== undefined) {
        updateData.nationality = updateData.Nationality;
        delete updateData.Nationality;
      }
      if (updateData.Religion !== undefined) {
        updateData.religion = updateData.Religion;
        delete updateData.Religion;
      }
      if (updateData.Cast !== undefined) {
        updateData.caste = updateData.Cast;
        delete updateData.Cast;
      }
      if (updateData.FatherName !== undefined) {
        updateData.father_name = updateData.FatherName;
        delete updateData.FatherName;
      }
      if (updateData.FatherOccupation !== undefined) {
        updateData.father_occupation = updateData.FatherOccupation;
        delete updateData.FatherOccupation;
      }
      if (updateData.FatherPhone !== undefined) {
        updateData.father_phone = updateData.FatherPhone;
        delete updateData.FatherPhone;
      }
      if (updateData.ContactPersonName !== undefined) {
        updateData.contact_person_name = updateData.ContactPersonName;
        delete updateData.ContactPersonName;
      }
      if (updateData.Designation !== undefined) {
        updateData.designation = updateData.Designation;
        delete updateData.Designation;
      }
      if (updateData.DegreeCourses !== undefined) {
        updateData.degree_courses = updateData.DegreeCourses;
        delete updateData.DegreeCourses;
      }
      if (updateData.CourseFees !== undefined) {
        updateData.course_fees = updateData.CourseFees;
        delete updateData.CourseFees;
      }
      if (updateData.Period !== undefined) {
        updateData.period = updateData.Period;
        delete updateData.Period;
      }
      if (updateData.PaidStatus !== undefined) {
        updateData.paid_status = updateData.PaidStatus;
        delete updateData.PaidStatus;
      }
      if (updateData.ColgId2 !== undefined) {
        updateData.colg_id2 = updateData.ColgId2;
        delete updateData.ColgId2;
      }
      if (updateData.CourseId2 !== undefined) {
        updateData.course_id2 = updateData.CourseId2;
        delete updateData.CourseId2;
      }
      if (updateData.PartnerId !== undefined) {
        updateData.partner_id = updateData.PartnerId;
        delete updateData.PartnerId;
      }
      if (updateData.UniversityId !== undefined) {
        updateData.university_id = updateData.UniversityId;
        delete updateData.UniversityId;
      }
      if (updateData.SscYear !== undefined) {
        updateData.ssc_year = updateData.SscYear;
        delete updateData.SscYear;
      }
      if (updateData.SscPercentage !== undefined) {
        updateData.ssc_percentage = updateData.SscPercentage;
        delete updateData.SscPercentage;
      }
      if (updateData.SscInstitution !== undefined) {
        updateData.ssc_institution = updateData.SscInstitution;
        delete updateData.SscInstitution;
      }
      if (updateData.HsscYear !== undefined) {
        updateData.hssc_year = updateData.HsscYear;
        delete updateData.HsscYear;
      }
      if (updateData.HsscPercentage !== undefined) {
        updateData.hssc_percentage = updateData.HsscPercentage;
        delete updateData.HsscPercentage;
      }
      if (updateData.HsscInstitution !== undefined) {
        updateData.hssc_institution = updateData.HsscInstitution;
        delete updateData.HsscInstitution;
      }
      if (updateData.GradYear !== undefined) {
        updateData.grad_year = updateData.GradYear;
        delete updateData.GradYear;
      }
      if (updateData.GradPercentage !== undefined) {
        updateData.grad_percentage = updateData.GradPercentage;
        delete updateData.GradPercentage;
      }
      if (updateData.GradInstitution !== undefined) {
        updateData.grad_institution = updateData.GradInstitution;
        delete updateData.GradInstitution;
      }
      if (updateData.PgYear !== undefined) {
        updateData.pg_year = updateData.PgYear;
        delete updateData.PgYear;
      }
      if (updateData.PgPercentage !== undefined) {
        updateData.pg_percentage = updateData.PgPercentage;
        delete updateData.PgPercentage;
      }
      if (updateData.PgInstitution !== undefined) {
        updateData.pg_institution = updateData.PgInstitution;
        delete updateData.PgInstitution;
      }
      // if (updateData.latitude !== undefined) {
      //   updateData.latitude = updateData.latitude;
      // }
      // if (updateData.longitude !== undefined) {
      //   updateData.longitude = updateData.longitude;
      // }
      if (updateData.Approval !== undefined) {
        updateData.approval = updateData.Approval;
        delete updateData.Approval;
      }
      if (updateData.CreatedBy !== undefined) {
        updateData.created_by = updateData.CreatedBy;
        delete updateData.CreatedBy;
      }
      if (updateData.ModifiedBy !== undefined) {
        updateData.modified_by = updateData.ModifiedBy;
        delete updateData.ModifiedBy;
      }
      if (updateData.CreatedDate !== undefined) {
        updateData.created_date = updateData.CreatedDate;
        delete updateData.CreatedDate;
      }
      if (updateData.ModifiedDate !== undefined) {
        updateData.modified_date = updateData.ModifiedDate;
        delete updateData.ModifiedDate;
      }
      if (updateData.CreatedTime !== undefined) {
        updateData.created_time = updateData.CreatedTime;
        delete updateData.CreatedTime;
      }
      if (updateData.CatId !== undefined) {
        updateData.cat_id = updateData.CatId;
        delete updateData.CatId;
      }
      if (updateData.ExpertRating !== undefined) {
        updateData.expert_rating = updateData.ExpertRating;
        delete updateData.ExpertRating;
      }
      if (updateData.Tokens !== undefined) {
        updateData.tokens = updateData.Tokens;
        delete updateData.Tokens;
      }
      if (updateData.Options !== undefined) {
        updateData.options = updateData.Options;
        delete updateData.Options;
      }
      if (updateData.url !== undefined) {
        updateData.url = updateData.url;
      }
      // Convert RollNo to roll_no for backend
      if (updateData.RollNo !== undefined) {
        updateData.roll_no = updateData.RollNo;
        delete updateData.RollNo;
      }
      if (updateData.Status !== undefined) {
        // Convert numeric status to string
        if (updateData.Status === 1) updateData.status = 'Active';
        else if (updateData.Status === 0) updateData.status = 'Blocked';
        else if (updateData.Status === 2) updateData.status = 'On Hold';
        delete updateData.Status;
      }
      
      const response = await fetch(`${BASE_URL}/api/enroll/${editedUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.msg || 'Failed to update user');
      }
      
      // Create updated user object with new status if needed
      let updatedUser = { ...editedUser };
      
      if (statusChangedDueToRollNo) {
        updatedUser = { ...updatedUser, Status: 1 };
      }
      
      // Update the selectedUser with the edited data
      setSelectedUser(updatedUser);
      setEditMode(false);
      
      // Also update the user in the table data
      setUserData(prevUsers => 
        prevUsers.map(user => 
          user.id === updatedUser.id ? updatedUser : user
        )
      );
      
      // Show success message with status change notification if applicable
      if (statusChangedDueToRollNo) {
        alert('User updated successfully! Status has been set to Active.');
      } else {
        alert('User updated successfully!');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      setError('Failed to update user: ' + error.message);
      alert('Error updating user: ' + error.message);
    }
  };

  const handleCancelClick = () => {
    setEditMode(false);
    setEditedUser(null);
  };

  const handleInputChange = (field, value) => {
    setEditedUser(prev => {
      if (!prev) return null;
      
      // Handle nested fields if needed
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        return {
          ...prev,
          [parent]: {
            ...prev[parent],
            [child]: value
          }
        };
      } else {
        return {
          ...prev,
          [field]: value
        };
      }
    });
  };

  // Filter users based on search term and status filter
  const filteredUsers = userData.filter((user) => {
    const searchTerm = tableSearchTerm.toLowerCase();
    const searchMatch =
      !searchTerm ||
      user.DisplayName?.toLowerCase().includes(searchTerm) ||
      user.EmailId?.toLowerCase().includes(searchTerm) ||
      user.Contact?.toLowerCase().includes(searchTerm) ||
      String(user.id).includes(searchTerm) ||
      (user.RollNo && String(user.RollNo).toLowerCase().includes(searchTerm)); // Added RollNo to search
    const statusMatch = statusFilter === null || user.Status === statusFilter;
    return searchMatch && statusMatch;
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

  // Render editable field with support for different field types
  const renderEditableField = (label, value, field, type = "text") => {
    // Check if this field is non-editable
    if (nonEditableFields.includes(field)) {
      return (
        <div>
          <span className="user-details-label">{label}:</span>
          <span>{value}</span>
        </div>
      );
    }
    
    // For display name, we need to handle it differently since it's a combination of fields
    if (field === "DisplayName") {
      return (
        <div>
          <span className="user-details-label">{label}:</span>
          {editMode ? (
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                placeholder="First Name"
                value={editedUser?.Fname || ''}
                onChange={(e) => handleInputChange('Fname', e.target.value)}
                className="user-details-input"
                style={{ width: '30%' }}
                disabled={nonEditableFields.includes('Fname')}
              />
              <input
                type="text"
                placeholder="Middle Name"
                value={editedUser?.Mname || ''}
                onChange={(e) => handleInputChange('Mname', e.target.value)}
                className="user-details-input"
                style={{ width: '30%' }}
                disabled={nonEditableFields.includes('Mname')}
              />
              <input
                type="text"
                placeholder="Last Name"
                value={editedUser?.Lname || ''}
                onChange={(e) => handleInputChange('Lname', e.target.value)}
                className="user-details-input"
                style={{ width: '30%' }}
                disabled={nonEditableFields.includes('Lname')}
              />
            </div>
          ) : (
            <span>{value}</span>
          )}
        </div>
      );
    }
    
    // For status field, use a dropdown
    if (field === "Status") {
      return (
        <div>
          <span className="user-details-label">{label}:</span>
          {editMode ? (
            <select
              value={editedUser?.Status || 1}
              onChange={(e) => handleInputChange('Status', parseInt(e.target.value))}
              className="user-details-input"
            >
              <option value={1}>Active</option>
              <option value={0}>Blocked</option>
              <option value={2}>On Hold</option>
            </select>
          ) : (
            <span>{value}</span>
          )}
        </div>
      );
    }
    
    // For date fields
    if (type === "date") {
      // Format display date without timezone conversion
      const formatDisplayDate = (dateStr) => {
        if (!dateStr) return '';
        // Handle different date formats
        if (dateStr.includes('T')) {
          return dateStr.split('T')[0];
        }
        if (dateStr.includes(' ')) {
          return dateStr.split(' ')[0];
        }
        return dateStr;
      };

      const displayValue = formatDisplayDate(value);
      
      return (
        <div>
          <span className="user-details-label">{label}:</span>
          {editMode ? (
            <input
              type="date"
              value={editedUser?.[field] ? formatDisplayDate(editedUser[field]) : ''}
              onChange={(e) => handleInputChange(field, e.target.value)}
              className="user-details-input"
              disabled={nonEditableFields.includes(field)}
            />
          ) : (
            <span>{displayValue || ''}</span>
          )}
        </div>
      );
    }
    
    // For numeric fields
    if (type === "number") {
      return (
        <div>
          <span className="user-details-label">{label}:</span>
          {editMode ? (
            <input
              type="number"
              value={editedUser?.[field] || ''}
              onChange={(e) => handleInputChange(field, parseFloat(e.target.value))}
              className="user-details-input"
            />
          ) : (
            <span>{value}</span>
          )}
        </div>
      );
    }
    
    // Default text input
    return (
      <div>
        <span className="user-details-label">{label}:</span>
        {editMode ? (
          <input
            type="text"
            value={editedUser?.[field] || ''}
            onChange={(e) => handleInputChange(field, e.target.value)}
            className="user-details-input"
          />
        ) : (
          <span>{value}</span>
        )}
      </div>
    );
  };

  return (
    <div className="dashboard-root">
      <Sidebar />
      <main className="main-content">
        <header className="main-header">
          <h1>{programTitle ? `${programTitle} - Users` : "Users"}</h1>
          <div className="main-actions">
            <button onClick={() => navigate("/college/notifications")}>
              <i className="fa-solid fa-bell"></i>
            </button>
            <button onClick={() => navigate("/college/profile")}>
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
                    <th>
                      <i className="fa-solid fa-id-card"></i> Roll No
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
                          <td>{highlightMatch(user.RollNo || '-', tableSearchTerm)}</td>
                          <td className="status-column">
                            {user.Status === 1 ? "Active" : user.Status === 0 ? "Blocked" : "On Hold"}
                          </td>
                          <td className="actions-column">
                            <button
                              className="users-view-btn"
                              onClick={() => setSelectedUser(user)}
                              disabled={isBlocked} // Only disable for blocked users, not for "On Hold"
                              style={{
                                ...(isBlocked
                                  ? { background: "#f44336", color: "#fff", cursor: "not-allowed" }
                                  : {}),
                                ...(isHold
                                  ? { background: "#ff9800", color: "#fff" }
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
            <div className={`user-details-modal ${editMode ? 'edit-mode' : ''}`} onClick={() => {
              if (!editMode) setSelectedUser(null);
            }}>
              <div className="user-details-card" onClick={e => e.stopPropagation()}>
                <div className="user-details-header">
                  <button className="close-details-btn" onClick={() => {
                    if (!editMode) setSelectedUser(null);
                  }}>
                    &times;
                  </button>
                  <div className={`user-details-title ${editMode ? 'edit-mode' : ''}`}>
                    User Details - {selectedUser.Fname} {selectedUser.Lname}
                    {editMode ? " (Edit Mode)" : ""}
                  </div>
                  
                  {/* Edit/Save/Cancel buttons */}
                  <div className="user-details-actions">
                    {!editMode ? (
                      <button className="user-edit-btn" onClick={handleEditClick}>
                        <i className="fa-solid fa-edit"></i> Edit
                      </button>
                    ) : (
                      <>
                        <button className="user-save-btn" onClick={handleSaveClick}>
                          <i className="fa-solid fa-save"></i> Save
                        </button>
                        <button className="user-cancel-btn" onClick={handleCancelClick}>
                          <i className="fa-solid fa-times"></i> Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
                
                <div className="user-details-content">
                  <div className="user-details-sections">
                    {/* Basic Info */}
                    <div className="user-details-section">
                      <div className="user-details-section-title">Basic Info</div>
                      <div className="user-details-grid">
                        {renderEditableField("ID", selectedUser.id, "id")}
                        {renderEditableField("Roll No", selectedUser.RollNo || '-', "RollNo")}
                        {renderEditableField("College ID", selectedUser.ColgId, "ColgId")}
                        {renderEditableField("Course ID", selectedUser.CourseId, "CourseId")}
                        {renderEditableField("Category ID", selectedUser.CatId, "CatId")}
                        {renderEditableField("Name", `${selectedUser.Fname} ${selectedUser.Mname} ${selectedUser.Lname}`, "DisplayName")}
                        {renderEditableField("First Name", selectedUser.Fname, "Fname")}
                        {renderEditableField("Middle Name", selectedUser.Mname, "Mname")}
                        {renderEditableField("Last Name", selectedUser.Lname, "Lname")}
                        {renderEditableField("Gender", selectedUser.Gender, "Gender")}
                        {renderEditableField("DOB", selectedUser.Dob, "Dob", "date")}
                        {renderEditableField("Nationality", selectedUser.Nationality, "Nationality")}
                        {renderEditableField("Religion", selectedUser.Religion, "Religion")}
                        {renderEditableField("Caste", selectedUser.Cast, "Cast")}
                        {renderEditableField("Status", selectedUser.Status === 1 ? "Active" : selectedUser.Status === 0 ? "Blocked" : "On Hold", "Status")}
                        {renderEditableField("Approval", selectedUser.Approval, "Approval")}
                        {/* {renderEditableField("Created By", selectedUser.CreatedBy, "CreatedBy")} */}
                        {/* {renderEditableField("Modified By", selectedUser.ModifiedBy, "ModifiedBy")} */}
                        {renderEditableField("Created Date", selectedUser.CreatedDate, "CreatedDate", "date")}
                        {renderEditableField("Modified Date", selectedUser.ModifiedDate, "ModifiedDate", "date")}
                        {/* {renderEditableField("Created Time", selectedUser.CreatedTime, "CreatedTime")} */}
                      </div>
                    </div>
                    
                    {/* Contact Info */}
                    <div className="user-details-section">
                      <div className="user-details-section-title">Contact Info</div>
                      <div className="user-details-grid">
                        {renderEditableField("Email", selectedUser.EmailId, "EmailId")}
                        {renderEditableField("Phone", selectedUser.Phone, "Phone")}
                        {renderEditableField("Phone2", selectedUser.Phone2, "Phone2")}
                        {renderEditableField("Father Name", selectedUser.FatherName, "FatherName")}
                        {renderEditableField("Father Occupation", selectedUser.FatherOccupation, "FatherOccupation")}
                        {renderEditableField("Father Phone", selectedUser.FatherPhone, "FatherPhone")}
                        {renderEditableField("Contact Person Name", selectedUser.ContactPersonName, "ContactPersonName")}
                        {renderEditableField("Designation", selectedUser.Designation, "Designation")}
                      </div>
                    </div>
                    
                    {/* Address Info */}
                    <div className="user-details-section">
                      <div className="user-details-section-title">Address Info</div>
                      <div className="user-details-grid">
                        {renderEditableField("Address", selectedUser.Address, "Address")}
                        {renderEditableField("Address2", selectedUser.Address2, "Address2")}
                        {renderEditableField("City ID", selectedUser.CityId, "CityId")}
                        {renderEditableField("State ID", selectedUser.StateId, "StateId")}
                        {renderEditableField("Country ID", selectedUser.CountryId, "CountryId")}
                        {renderEditableField("Pincode", selectedUser.Pincode, "Pincode")}
                        {/* {renderEditableField("Latitude", selectedUser.latitude, "latitude")}
                        {renderEditableField("Longitude", selectedUser.longitude, "longitude")} */}
                      </div>
                    </div>
                    
                    {/* Academic Info */}
                    <div className="user-details-section">
                      <div className="user-details-section-title">Academic Info</div>
                      <div className="user-details-grid">
                        {renderEditableField("Degree Courses", selectedUser.DegreeCourses, "DegreeCourses")}
                        {renderEditableField("Course Fees", selectedUser.CourseFees, "CourseFees", "number")}
                        {renderEditableField("Period", selectedUser.Period, "Period")}
                        {renderEditableField("Paid Status", selectedUser.PaidStatus, "PaidStatus")}
                        {renderEditableField("ColgId2", selectedUser.ColgId2, "ColgId2")}
                        {renderEditableField("CourseId2", selectedUser.CourseId2, "CourseId2")}
                        {renderEditableField("PartnerId", selectedUser.PartnerId, "PartnerId")}
                        {renderEditableField("UniversityId", selectedUser.UniversityId, "UniversityId")}
                      </div>
                    </div>
                    
                    {/* SSC Info */}
                    <div className="user-details-section">
                      <div className="user-details-section-title">SSC Info</div>
                      <div className="user-details-grid">
                        {renderEditableField("SSC Year", selectedUser.SscYear, "SscYear")}
                        {renderEditableField("SSC Percentage", selectedUser.SscPercentage, "SscPercentage")}
                        {renderEditableField("SSC Institution", selectedUser.SscInstitution, "SscInstitution")}
                      </div>
                    </div>
                    
                    {/* HSSC Info */}
                    <div className="user-details-section">
                      <div className="user-details-section-title">HSSC Info</div>
                      <div className="user-details-grid">
                        {renderEditableField("HSSC Year", selectedUser.HsscYear, "HsscYear")}
                        {renderEditableField("HSSC Percentage", selectedUser.HsscPercentage, "HsscPercentage")}
                        {renderEditableField("HSSC Institution", selectedUser.HsscInstitution, "HsscInstitution")}
                      </div>
                    </div>
                    
                    {/* Graduation Info */}
                    <div className="user-details-section">
                      <div className="user-details-section-title">Graduation Info</div>
                      <div className="user-details-grid">
                        {renderEditableField("Grad Year", selectedUser.GradYear, "GradYear")}
                        {renderEditableField("Grad Percentage", selectedUser.GradPercentage, "GradPercentage")}
                        {renderEditableField("Grad Institution", selectedUser.GradInstitution, "GradInstitution")}
                      </div>
                    </div>
                    
                    {/* Post Graduation Info */}
                    <div className="user-details-section">
                      <div className="user-details-section-title">Post Graduation Info</div>
                      <div className="user-details-grid">
                        {renderEditableField("PG Year", selectedUser.PgYear, "PgYear")}
                        {renderEditableField("PG Percentage", selectedUser.PgPercentage, "PgPercentage")}
                        {renderEditableField("PG Institution", selectedUser.PgInstitution, "PgInstitution")}
                      </div>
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