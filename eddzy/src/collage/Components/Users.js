import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../Styles/Users.css";
import Sidebar from "./Sidebar";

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
  { id: 1, CustomerId: "CUST001", ColgId: 101, CourseId: 1, Fname: "John", Mname: "A.", Lname: "Smith", Phone: "+91-9876543210", Phone2: "+91-9876543211", EmailId: "john.smith@email.com", Password: "hashed_password_1", CountryId: 1, StateId: "MH", CityId: 101, Address: "123 Main St, Mumbai", Pincode: "400001", Photo: "photo1.jpg", Photo2: "photo2.jpg", Photo3: null, GstNo: "27AAAAA0000A1Z5", Roll: 1, Status: 1, CreatedBy: 1, ModifiedBy: 2, CreatedDate: "2022-01-01", ModifiedDate: "2022-02-01", Options: "Option1,Option2", CatId: 1, Details: "Additional details here", CourseFees: 50400, Period: "2022", PaidStatus: 1, ColgId2: "102", CourseId2: "2", PartnerId: 1, DegreeCourses: "BSc Computer Science", Approval: "Approved", Dob: "1995-05-10", Gender: "Male", StudChoice: "Science", ExpertRating: "4.2", Tokens: "token1,token2", latitude: "19.0760", longitude: "72.8777", AadharCard: "1234-5678-9012", AadharCard2: null, Religion: "Hindu", Cast: "General", Nationality: "Indian", FatherName: "Robert Smith", FatherOccupation: "Engineer", FatherPhone: "+91-9876543200", Address2: "456 Secondary St, Mumbai", SscYear: "2010", SscPercentage: "85%", SscInstitution: "XYZ School", SscMarksheet: "ssc_marksheet.jpg", SscLeaving: "ssc_leaving.jpg", HsscYear: "2012", HsscPercentage: "88%", HsscInstitution: "ABC College", HsscMarksheet: "hssc_marksheet.jpg", HsscLeaving: "hssc_leaving.jpg", GradYear: "2016", GradPercentage: "75%", GradInstitution: "PQR University", GradMarksheet: "grad_marksheet.jpg", GradLeaving: "grad_leaving.jpg", PgYear: null, PgPercentage: null, PgInstitution: null, PgMarksheet: null, PgLeaving: null, UniversityId: 1, CreatedTime: "10:00:00", url: "http://example.com", ContactPersonName: "Jane Doe", Designation: "Manager" },
  { id: 2, CustomerId: "CUST002", ColgId: 102, CourseId: 2, Fname: "Emily", Mname: "", Lname: "Davis", Phone: "+91-9988776655", Phone2: "+91-9001122334", EmailId: "emily.davis@email.com", Password: "hashed_password_2", CountryId: 1, StateId: "MH", CityId: 101, Address: "789 Pine St, Mumbai", Pincode: "400002", Photo: "photo_emily.jpg", Photo2: null, Photo3: null, GstNo: null, Roll: 2, Status: 1, CreatedBy: 1, ModifiedBy: 1, CreatedDate: "2022-03-01", ModifiedDate: "2022-03-01", Options: null, CatId: 6, Details: "Additional details here", CourseFees: 50400, Period: "2022", PaidStatus: 1, ColgId2: null, CourseId2: null, PartnerId: null, DegreeCourses: "MSc Data Science", Approval: "Approved", Dob: "1996-07-15", Gender: "Female", StudChoice: "Artificial Intelligence", ExpertRating: "4.2", Tokens: null, latitude: "19.0760", longitude: "72.8777", AadharCard: "2345-6789-0123", AadharCard2: null, Religion: "Christian", Cast: "General", Nationality: "Indian", FatherName: "William Davis", FatherOccupation: "Doctor", FatherPhone: "+91-9988776656", Address2: null, SscYear: "2012", SscPercentage: "87%", SscInstitution: "City High School", SscMarksheet: null, SscLeaving: null, HsscYear: "2014", HsscPercentage: "89%", HsscInstitution: "City College", HsscMarksheet: null, HsscLeaving: null, GradYear: "2018", GradPercentage: "91%", GradInstitution: "IIT Bombay", GradMarksheet: null, GradLeaving: null, PgYear: null, PgPercentage: null, PgInstitution: null, PgMarksheet: null, PgLeaving: null, UniversityId: 101, CreatedTime: "12:00:00", url: null, ContactPersonName: null, Designation: null },
  { id: 3, CustomerId: "CUST003", ColgId: 103, CourseId: 3, Fname: "Sarah", Mname: "", Lname: "Wilson", Phone: "+91-9123456789", Phone2: "+91-9123987654", EmailId: "sarah.wilson@email.com", Password: "hashed_password_3", CountryId: 1, StateId: "MH", CityId: 101, Address: "303 Cedar St, Mumbai", Pincode: "400003", Photo: "photo_sarah.jpg", Photo2: null, Photo3: null, GstNo: null, Roll: 2, Status: 1, CreatedBy: 1, ModifiedBy: 1, CreatedDate: "2022-06-01", ModifiedDate: "2022-06-01", Options: null, CatId: 9, Details: "Additional details here", CourseFees: 50400, Period: "2022", PaidStatus: 1, ColgId2: null, CourseId2: null, PartnerId: null, DegreeCourses: "BSc Data Science", Approval: "Approved", Dob: "1994-09-25", Gender: "Female", StudChoice: "Data Analytics", ExpertRating: "4.1", Tokens: null, latitude: "19.0760", longitude: "72.8777", AadharCard: "5678-9012-3456", AadharCard2: null, Religion: "Christian", Cast: "General", Nationality: "Indian", FatherName: "Thomas Wilson", FatherOccupation: "Professor", FatherPhone: "+91-9123456790", Address2: null, SscYear: "2010", SscPercentage: "85%", SscInstitution: "East High School", SscMarksheet: null, SscLeaving: null, HsscYear: "2012", HsscPercentage: "87%", HsscInstitution: "East College", HsscMarksheet: null, HsscLeaving: null, GradYear: "2016", GradPercentage: "90%", GradInstitution: "IIT Bombay", GradMarksheet: null, GradLeaving: null, PgYear: null, PgPercentage: null, PgInstitution: null, PgMarksheet: null, PgLeaving: null, UniversityId: 104, CreatedTime: "18:00:00", url: null, ContactPersonName: null, Designation: null },
  { id: 4, CustomerId: "CUST004", ColgId: 104, CourseId: 4, Fname: "Emma", Mname: "", Lname: "Taylor", Phone: "+91-9345678901", Phone2: "+91-9345678902", EmailId: "emma.taylor@email.com", Password: "hashed_password_4", CountryId: 1, StateId: "MH", CityId: 101, Address: "505 Elm St, Mumbai", Pincode: "400004", Photo: "photo_emma.jpg", Photo2: null, Photo3: null, GstNo: null, Roll: 2, Status: 1, CreatedBy: 1, ModifiedBy: 1, CreatedDate: "2022-08-01", ModifiedDate: "2022-08-01", Options: null, CatId: 11, Details: "Additional details here", CourseFees: 50400, Period: "2022", PaidStatus: 1, ColgId2: null, CourseId2: null, PartnerId: null, DegreeCourses: "BSc Data Science", Approval: "Approved", Dob: "1996-04-20", Gender: "Female", StudChoice: "Data Analytics", ExpertRating: "4.3", Tokens: null, latitude: "19.0760", longitude: "72.8777", AadharCard: "7890-1234-5678", AadharCard2: null, Religion: "Christian", Cast: "General", Nationality: "Indian", FatherName: "Charles Taylor", FatherOccupation: "Manager", FatherPhone: "+91-9345678903", Address2: null, SscYear: "2012", SscPercentage: "87%", SscInstitution: "North High School", SscMarksheet: null, SscLeaving: null, HsscYear: "2014", HsscPercentage: "90%", HsscInstitution: "North College", HsscMarksheet: null, HsscLeaving: null, GradYear: "2018", GradPercentage: "91%", GradInstitution: "IIT Bombay", GradMarksheet: null, GradLeaving: null, PgYear: null, PgPercentage: null, PgInstitution: null, PgMarksheet: null, PgLeaving: null, UniversityId: 106, CreatedTime: "11:00:00", url: null, ContactPersonName: null, Designation: null },
  { id: 5, CustomerId: "CUST005", ColgId: 105, CourseId: 5, Fname: "Olivia", Mname: "", Lname: "Martinez", Phone: "+91-9567890123", Phone2: "+91-9567890124", EmailId: "olivia.martinez@email.com", Password: "hashed_password_5", CountryId: 1, StateId: "MH", CityId: 101, Address: "707 Oak St, Mumbai", Pincode: "400005", Photo: "photo_olivia.jpg", Photo2: null, Photo3: null, GstNo: null, Roll: 2, Status: 1, CreatedBy: 1, ModifiedBy: 1, CreatedDate: "2022-10-01", ModifiedDate: "2022-10-01", Options: null, CatId: 13, Details: "Additional details here", CourseFees: 50400, Period: "2022", PaidStatus: 1, ColgId2: null, CourseId2: null, PartnerId: null, DegreeCourses: "BSc Computer Science", Approval: "Approved", Dob: "1996-08-05", Gender: "Female", StudChoice: "Full Stack Development", ExpertRating: "4.4", Tokens: null, latitude: "19.0760", longitude: "72.8777", AadharCard: "9012-3456-7890", AadharCard2: null, Religion: "Christian", Cast: "General", Nationality: "Indian", FatherName: "Joseph Martinez", FatherOccupation: "Engineer", FatherPhone: "+91-9567890125", Address2: null, SscYear: "2012", SscPercentage: "89%", SscInstitution: "East High School", SscMarksheet: null, SscLeaving: null, HsscYear: "2014", HsscPercentage: "91%", HsscInstitution: "East College", HsscMarksheet: null, HsscLeaving: null, GradYear: "2018", GradPercentage: "92%", GradInstitution: "IIT Bombay", GradMarksheet: null, GradLeaving: null, PgYear: null, PgPercentage: null, PgInstitution: null, PgMarksheet: null, PgLeaving: null, UniversityId: 108, CreatedTime: "15:00:00", url: null, ContactPersonName: null, Designation: null },
  { id: 6, CustomerId: "CUST006", ColgId: 106, CourseId: 6, Fname: "Sophia", Mname: "", Lname: "Garcia", Phone: "+91-9789012345", Phone2: "+91-9789012346", EmailId: "sophia.garcia@email.com", Password: "hashed_password_6", CountryId: 1, StateId: "MH", CityId: 101, Address: "909 Cedar St, Mumbai", Pincode: "400006", Photo: "photo_sophia.jpg", Photo2: null, Photo3: null, GstNo: null, Roll: 2, Status: 1, CreatedBy: 1, ModifiedBy: 1, CreatedDate: "2022-12-01", ModifiedDate: "2022-12-01", Options: null, CatId: 15, Details: "Additional details here", CourseFees: 50400, Period: "2022", PaidStatus: 1, ColgId2: null, CourseId2: null, PartnerId: null, DegreeCourses: "BSc Computer Science", Approval: "Approved", Dob: "1996-01-25", Gender: "Female", StudChoice: "Cloud Computing", ExpertRating: "4.2", Tokens: null, latitude: "19.0760", longitude: "72.8777", AadharCard: "1234-5678-9013", AadharCard2: null, Religion: "Christian", Cast: "General", Nationality: "Indian", FatherName: "Henry Garcia", FatherOccupation: "Engineer", FatherPhone: "+91-9789012347", Address2: null, SscYear: "2012", SscPercentage: "88%", SscInstitution: "North High School", SscMarksheet: null, SscLeaving: null, HsscYear: "2014", HsscPercentage: "91%", HsscInstitution: "North College", HsscMarksheet: null, HsscLeaving: null, GradYear: "2018", GradPercentage: "92%", GradInstitution: "IIT Bombay", GradMarksheet: null, GradLeaving: null, PgYear: null, PgPercentage: null, PgInstitution: null, PgMarksheet: null, PgLeaving: null, UniversityId: 110, CreatedTime: "19:00:00", url: null, ContactPersonName: null, Designation: null },
  { id: 7, CustomerId: "CUST007", ColgId: 107, CourseId: 7, Fname: "Isabella", Mname: "", Lname: "Hernandez", Phone: "+91-9901234567", Phone2: "+91-9901234568", EmailId: "isabella.hernandez@email.com", Password: "hashed_password_7", CountryId: 1, StateId: "MH", CityId: 101, Address: "1111 Pine St, Mumbai", Pincode: "400007", Photo: "photo_isabella.jpg", Photo2: null, Photo3: null, GstNo: null, Roll: 2, Status: 1, CreatedBy: 1, ModifiedBy: 1, CreatedDate: "2023-02-01", ModifiedDate: "2023-02-01", Options: null, CatId: 17, Details: "Additional details here", CourseFees: 50400, Period: "2022", PaidStatus: 1, ColgId2: null, CourseId2: null, PartnerId: null, DegreeCourses: "BSc Data Science", Approval: "Approved", Dob: "1996-05-20", Gender: "Female", StudChoice: "Machine Learning", ExpertRating: "4.3", Tokens: null, latitude: "19.0760", longitude: "72.8777", AadharCard: "3456-7890-1235", AadharCard2: null, Religion: "Christian", Cast: "General", Nationality: "Indian", FatherName: "Daniel Hernandez", FatherOccupation: "Doctor", FatherPhone: "+91-9901234569", Address2: null, SscYear: "2012", SscPercentage: "87%", SscInstitution: "North High School", SscMarksheet: null, SscLeaving: null, HsscYear: "2014", HsscPercentage: "90%", HsscInstitution: "North College", HsscMarksheet: null, HsscLeaving: null, GradYear: "2018", GradPercentage: "91%", GradInstitution: "IIT Bombay", GradMarksheet: null, GradLeaving: null, PgYear: null, PgPercentage: null, PgInstitution: null, PgMarksheet: null, PgLeaving: null, UniversityId: 112, CreatedTime: "12:00:00", url: null, ContactPersonName: null, Designation: null },
  { id: 8, CustomerId: "CUST008", ColgId: 108, CourseId: 8, Fname: "Ava", Mname: "", Lname: "Gonzalez", Phone: "+91-9123456780", Phone2: "+91-9123456781", EmailId: "ava.gonzalez@email.com", Password: "hashed_password_8", CountryId: 1, StateId: "MH", CityId: 101, Address: "1313 Maple St, Mumbai", Pincode: "400008", Photo: "photo_ava.jpg", Photo2: null, Photo3: null, GstNo: null, Roll: 2, Status: 1, CreatedBy: 1, ModifiedBy: 1, CreatedDate: "2023-04-01", ModifiedDate: "2023-04-01", Options: null, CatId: 19, Details: "Additional details here", CourseFees: 50400, Period: "2022", PaidStatus: 1, ColgId2: null, CourseId2: null, PartnerId: null, DegreeCourses: "BSc Computer Science", Approval: "Approved", Dob: "1996-09-20", Gender: "Female", StudChoice: "Natural Language Processing", ExpertRating: "4.3", Tokens: null, latitude: "19.0760", longitude: "72.8777", AadharCard: "5678-9012-3457", AadharCard2: null, Religion: "Christian", Cast: "General", Nationality: "Indian", FatherName: "Mark Gonzalez", FatherOccupation: "Professor", FatherPhone: "+91-9123456782", Address2: null, SscYear: "2012", SscPercentage: "89%", SscInstitution: "East High School", SscMarksheet: null, SscLeaving: null, HsscYear: "2014", HsscPercentage: "91%", HsscInstitution: "East College", HsscMarksheet: null, HsscLeaving: null, GradYear: "2018", GradPercentage: "92%", GradInstitution: "IIT Bombay", GradMarksheet: null, GradLeaving: null, PgYear: null, PgPercentage: null, PgInstitution: null, PgMarksheet: null, PgLeaving: null, UniversityId: 114, CreatedTime: "16:00:00", url: null, ContactPersonName: null, Designation: null },
  { id: 9, CustomerId: "CUST009", ColgId: 109, CourseId: 9, Fname: "Mia", Mname: "", Lname: "Davis", Phone: "+91-9345678902", Phone2: "+91-9345678903", EmailId: "mia.davis@email.com", Password: "hashed_password_9", CountryId: 1, StateId: "MH", CityId: 101, Address: "1515 Elm St, Mumbai", Pincode: "400009", Photo: "photo_mia.jpg", Photo2: null, Photo3: null, GstNo: null, Roll: 2, Status: 1, CreatedBy: 1, ModifiedBy: 1, CreatedDate: "2023-06-01", ModifiedDate: "2023-06-01", Options: null, CatId: 21, Details: "Additional details here", CourseFees: 50400, Period: "2022", PaidStatus: 1, ColgId2: null, CourseId2: null, PartnerId: null, DegreeCourses: "BSc Computer Science", Approval: "Approved", Dob: "1996-02-10", Gender: "Female", StudChoice: "Python Programming", ExpertRating: "4.3", Tokens: null, latitude: "19.0760", longitude: "72.8777", AadharCard: "7890-1234-5679", AadharCard2: null, Religion: "Christian", Cast: "General", Nationality: "Indian", FatherName: "Robert Davis", FatherOccupation: "Professor", FatherPhone: "+91-9345678904", Address2: null, SscYear: "2012", SscPercentage: "88%", SscInstitution: "North High School", SscMarksheet: null, SscLeaving: null, HsscYear: "2014", HsscPercentage: "91%", HsscInstitution: "North College", HsscMarksheet: null, HsscLeaving: null, GradYear: "2018", GradPercentage: "92%", GradInstitution: "IIT Bombay", GradMarksheet: null, GradLeaving: null, PgYear: null, PgPercentage: null, PgInstitution: null, PgMarksheet: null, PgLeaving: null, UniversityId: 116, CreatedTime: "10:00:00", url: null, ContactPersonName: null, Designation: null },
  { id: 10, CustomerId: "CUST010", ColgId: 110, CourseId: 10, Fname: "Charlotte", Mname: "", Lname: "Lewis", Phone: "+91-9567890124", Phone2: "+91-9567890125", EmailId: "charlotte.lewis@email.com", Password: "hashed_password_10", CountryId: 1, StateId: "MH", CityId: 101, Address: "1717 Oak St, Mumbai", Pincode: "400010", Photo: "photo_charlotte.jpg", Photo2: null, Photo3: null, GstNo: null, Roll: 2, Status: 1, CreatedBy: 1, ModifiedBy: 1, CreatedDate: "2023-08-01", ModifiedDate: "2023-08-01", Options: null, CatId: 23, Details: "Additional details here", CourseFees: 50400, Period: "2022", PaidStatus: 1, ColgId2: null, CourseId2: null, PartnerId: null, DegreeCourses: "BSc Computer Science", Approval: "Approved", Dob: "1996-03-15", Gender: "Female", StudChoice: "Computer Vision", ExpertRating: "4.2", Tokens: null, latitude: "19.0760", longitude: "72.8777", AadharCard: "9012-3456-7891", AadharCard2: null, Religion: "Christian", Cast: "General", Nationality: "Indian", FatherName: "Edward Lewis", FatherOccupation: "Engineer", FatherPhone: "+91-9567890126", Address2: null, SscYear: "2012", SscPercentage: "88%", SscInstitution: "South High School", SscMarksheet: null, SscLeaving: null, HsscYear: "2014", HsscPercentage: "90%", HsscInstitution: "South College", HsscMarksheet: null, HsscLeaving: null, GradYear: "2018", GradPercentage: "91%", GradInstitution: "IIT Bombay", GradMarksheet: null, GradLeaving: null, PgYear: null, PgPercentage: null, PgInstitution: null, PgMarksheet: null, PgLeaving: null, UniversityId: 118, CreatedTime: "12:00:00", url: null, ContactPersonName: null, Designation: null },
];

const programs = [
  { id: 1, title: "Microsoft Dynamics 365" },
  { id: 2, title: "Artificial Intelligence" },
  { id: 3, title: "Power BI" },
  { id: 4, title: "Microsoft Azure Data Factory" },
  { id: 5, title: "Java Full Stack Program" },
  { id: 6, title: "Microsoft Azure" },
  { id: 7, title: "Artificial Intelligence and Machine Learning" },
  { id: 8, title: "NLP Natural Language Processing" },
  { id: 9, title: "Python" },
  { id: 10, title: "Computer Vision" },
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
        const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://13.202.103.156:5000';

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
            Status: s.Status ?? s.status ?? 1, // default Active
            _source: 'enroll',
          };
        });
        setUserData(mapped);
      } catch (e) {
        // swallow error; keep empty list
      }
    };
    load();
  }, []);

  const handleStatusChange = (userId, newStatus) => {
    setUserData((prevUsers) =>
      prevUsers.map((user) =>
        user.id === userId ? { ...user, Status: newStatus } : user
      )
    );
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
          <div className="users-management-card">
            <div className="users-management-header">
              <div className="users-management-title">
                <i className="fa-solid fa-users"></i>
                <span>Users Management</span>
              </div>
              <div className="status-filter">
                <button
                  className={`${
                    statusFilter === 1 ? "active active-active" : ""
                  }`}
                  onClick={() => setStatusFilter(1)}
                >
                  Active
                </button>
                <button
                  className={`${
                    statusFilter === 0 ? "active active-blocked" : ""
                  }`}
                  onClick={() => setStatusFilter(0)}
                >
                  Blocked
                </button>
                <button
                  className={`${
                    statusFilter === 2 ? "active active-hold" : ""
                  }`}
                  onClick={() => setStatusFilter(2)}
                >
                  Hold
                </button>
                <button
                  className={`${
                    statusFilter === null ? "active active-all" : ""
                  }`}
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
                            {user.Status === 1
                              ? "Active"
                              : user.Status === 0
                              ? "Blocked"
                              : "Hold"}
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
                                // Only allow switching to Active if currently Hold/Blocked
                                if (
                                  (isHold || isBlocked)
                                    ? newStatus === 1
                                    : true
                                ) {
                                  handleStatusChange(user.id, newStatus);
                                }
                              }}
                              // Always enabled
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
                              <option value={0} disabled={isHold || isBlocked} title="Only Active allowed from Hold/Blocked">Blocked</option>
                              <option value={2} disabled={isHold || isBlocked} title="Only Active allowed from Hold/Blocked">Hold</option>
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
                      <div><span className="user-details-label">Status:</span><span>{selectedUser.Status === 1 ? "Active" : selectedUser.Status === 0 ? "Blocked" : "Hold"}</span></div>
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