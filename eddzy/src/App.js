import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Header from './components/Header';
import Home from './components/Home';
import StudentLogin from './auth/Student_Login';
import StudentRegister from './auth/Student_Register';
import JobInternships from './components/Job_Internships';
import AboutUs from './components/About_Us';
import StudyAbroad from './components/Study_Abroad';
import ForRecruiter from './components/recruiter';
import Jobs from './components/Jobs';
import SuggestUniversity from './components/Suggest_University';
import Institutes from './components/Institutes';
import Programs from './components/Programs';
import UploadProgram from './components/UploadProgram';
import Enroll from './components/Enroll';
import ProgramDetails from './components/ProgramDetails';
import InstitueApply from './components/institue_apply';
import InstitueDetails from './components/institue_details';
import JobsDetails from './components/jobs_details';
import JobsApply from './components/jobs_apply';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import Layout from './superadmin/components/Layout';
import AddProgram from './superadmin/pages/AddProgram';
import Users from './superadmin/pages/Users';
import NotificationPage from './superadmin/pages/NotificationPage';
import Colleges from './superadmin/pages/Colleges';
import StudyAbroadAdmin from './superadmin/pages/StudyAbroad';
import Dashboard from './superadmin/pages/Dashboard';
import SuperAdminLogin from './superadmin/auth/Login';
import ManageJobs from './superadmin/pages/manage_jobs';
import CollageLogin from './collage/auth/Login';
import CollageRegister from './collage/auth/Register';
import CollageDashboard from './collage/Components/Dashboard';
import CollageUsers from './collage/Components/Users';
import CollageNotifications from './collage/Components/Notifications';
import CollageProfile from './collage/Components/Profile';
import CollageContactus from './collage/Components/Contactus';
import CollagePrograms from './collage/Components/Programs';
import ContentPage from './collage/Components/ContentPage';
import UserDashboard from './user/pages/Dashboard';
import ExamPapers from "./collage/Components/ExamPapers";
import TakeExam from './user/pages/TakeExam';
import Partners from './superadmin/pages/Partners';
// Partner Dashboard Components
import PartnerLogin from './partner/auth/partner_login';
import PartnerDashboard from './partner/components/Dashboard';
import PartnerRegister from './partner/auth/partner_register';
import AdministrationDetails from './partner/components/AdministrationDetails';
import Contact from './partner/components/Contact';
import PartnerUsers from './partner/components/Users';
import PartnerNavbar from './partner/components/Navbar';
import PaymentHistory from './partner/components/PaymentHistory';
import PartnerNotifications from './partner/components/PartnerNotifications';

const PrivateRoute = ({ children }) => {
  const isAuthenticated = !!localStorage.getItem('token');
  return isAuthenticated ? children : <Navigate to="/student-login" />;
};
const UserPrivateRoute = ({ children }) => {
  const isAuthenticated = !!localStorage.getItem('token');
  return isAuthenticated ? children : <Navigate to="/student-login" />;
};
// Protect superadmin routes with a separate admin token
const AdminProtected = ({ children }) => {
  const isAdminAuthenticated = !!localStorage.getItem('adminToken');
  return isAdminAuthenticated ? children : <Navigate to="/superadmin/login" replace />;
};
// Collage auth protection uses localStorage flag "isLoggedIn"
const CollageProtected = ({ children }) => {
  const isCollageAuthenticated = localStorage.getItem('isLoggedIn') === 'true';
  return isCollageAuthenticated ? children : <Navigate to="/collage/login" replace />;
};
const CollageLoginRoute = () => {
  const isCollageAuthenticated = localStorage.getItem('isLoggedIn') === 'true';
  return isCollageAuthenticated ? <Navigate to="/collage/dashboard" replace /> : <CollageLogin />;
};
const CollageRegisterRoute = () => {
  const isCollageAuthenticated = localStorage.getItem('isLoggedIn') === 'true';
  return isCollageAuthenticated ? <Navigate to="/collage/dashboard" replace /> : <CollageRegister />;
};
// Partner auth protection
const PartnerProtected = ({ children }) => {
  const token = localStorage.getItem('partnerToken');
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  
  if (!token || !isLoggedIn) {
    return <Navigate to="/partner/login" replace />;
  }
  
  return children;
};
const PartnerLoginRoute = () => {
  const isPartnerAuthenticated = localStorage.getItem('partnerToken') === 'true';
  return isPartnerAuthenticated ? <Navigate to="/partner/dashboard" replace /> : <PartnerLogin />;
};
const PartnerRegisterRoute = () => {
  const isPartnerAuthenticated = localStorage.getItem('partnerToken') === 'true';
  return isPartnerAuthenticated ? <Navigate to="/partner/dashboard" replace /> : <PartnerRegister />;
};
const UserLayout = () => {
  return (
    <>
      <Header />
      <Outlet />
    </>
  );
};
// Partner Layout with Navbar
const PartnerLayout = () => {
  return (
    <div style={{ display: 'flex' }}>
      <PartnerNavbar />
      <div style={{ marginLeft: '15%', padding: '20px', width: '85%' }}>
        <Outlet />
      </div>
    </div>
  );
};
const App = () => {
  return (
    <Router>
      <Routes>
        {/* Superadmin routes */}
        <Route path="/superadmin">
          {/* Show ONLY login page without admin layout */}
          <Route index element={<Navigate to="/superadmin/login" replace />} />
          <Route path="login" element={<SuperAdminLogin />} />
          {/* Protected superadmin area wrapped with Layout */}
          <Route element={<AdminProtected><Layout /></AdminProtected>} >
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="add-program" element={<AddProgram />} />
            <Route path="users" element={<Users />} />
            <Route path="notifications" element={<NotificationPage />} />
            <Route path="colleges" element={<Colleges />} />
            <Route path="study-abroad" element={<StudyAbroadAdmin />} />
            <Route path="manage-jobs" element={<ManageJobs />} />
            <Route path="partners" element={<Partners />} />
          </Route>
        </Route>

        {/* Partner routes */}
        <Route path="/partner">
          {/* Always redirect to login page by default */}
          <Route index element={<Navigate to="/partner/login" replace />} />
          {/* Login page - redirect to dashboard if already authenticated */}
          <Route path="login" element={<PartnerLoginRoute />} />
          {/* Register page - redirect to dashboard if already authenticated */}
          <Route path="register" element={<PartnerRegisterRoute />} />
          {/* Protected routes - require authentication */}
          <Route element={<PartnerProtected><PartnerLayout /></PartnerProtected>} >
            <Route path="dashboard" element={<PartnerDashboard />} />
            <Route path="administration" element={<AdministrationDetails />} />
            <Route path="users" element={<PartnerUsers />} />
            <Route path="payment-history" element={<PaymentHistory />} />
            <Route path="contact" element={<Contact />} />
            <Route path="/partner/notifications" element={<PartnerNotifications />} />
          </Route>
        </Route>

        {/* Collage routes (login/register public; rest protected) */}
        <Route path="/collage">
          <Route index element={<Navigate to="/collage/login" replace />} />
          <Route path="login" element={<CollageLoginRoute />} />
          <Route path="register" element={<CollageRegisterRoute />} />
          <Route element={<CollageProtected><Outlet /></CollageProtected>} >
            <Route path="dashboard" element={<CollageDashboard />} />
            <Route path="notifications" element={<CollageNotifications />} />
            <Route path="content" element={<ContentPage />} />
            <Route path="users" element={<CollageUsers />} />
            <Route path="profile" element={<CollageProfile />} />
            <Route path="contactus" element={<CollageContactus />} />
            <Route path="programs" element={<CollagePrograms />} />
            <Route path="exam-papers" element={<ExamPapers />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>
        </Route>
        {/* User dashboard route */}
        <Route 
          path="/user/dashboard" 
          element={
            <UserPrivateRoute>
              <UserDashboard />
            </UserPrivateRoute>
          } 
        />

        <Route 
          path="/exam/take/:examId" 
          element={
            <UserPrivateRoute>
              <TakeExam />
            </UserPrivateRoute>
          } 
        />
        
        {/* User routes wrapped in UserLayout with Header */}
        <Route element={<UserLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/student-login" element={<StudentLogin />} />
          <Route path="/student-register" element={<StudentRegister />} />
          <Route path="/job-internships" element={<JobInternships />} />
          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/study-abroad" element={<StudyAbroad />} />
          <Route path="/for-recruiter" element={<ForRecruiter />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/details" element={<JobsDetails />} />
          <Route path="/jobs/apply" element={<JobsApply />} />
          <Route path="/suggest-university" element={<SuggestUniversity />} />
          <Route path="/institutes" element={<Institutes />} />
          <Route path="/institutes/apply" element={<InstitueApply />} />
          <Route path="/institutes/details" element={<InstitueDetails />} />
          <Route path="/programs" element={<Programs />} />
          <Route
            path="/upload-program"
            element={
              <PrivateRoute>
                <UploadProgram />
              </PrivateRoute>
            }
          />
          <Route
            path="/enroll"
            element={
              <PrivateRoute>
                <Enroll />
              </PrivateRoute>
            }
          />
          <Route
            path="/program-details"
            element={
              <PrivateRoute>
                <ProgramDetails />
              </PrivateRoute>
            }
          />
        </Route>
      </Routes>
    </Router>
  );
};
export default App;