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
import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import Layout from './superadmin/components/Layout';
import AddProgram from './superadmin/pages/AddProgram';
import Users from './superadmin/pages/Users';
import NotificationPage from './superadmin/pages/NotificationPage';
import Colleges from './superadmin/pages/Colleges';
import Dashboard from './superadmin/pages/Dashboard';
import SuperAdminLogin from './superadmin/auth/Login';
import ManageJobs from './superadmin/pages/manage_jobs';
//testing 10:24pm 01-09-2025
//Second Test in same timing
const PrivateRoute = ({ children }) => {
  const isAuthenticated = !!localStorage.getItem('token');
  return isAuthenticated ? children : <Navigate to="/student-login" />;
};

// Protect superadmin routes with a separate admin token
const AdminProtected = ({ children }) => {
  const isAdminAuthenticated = !!localStorage.getItem('adminToken');
  return isAdminAuthenticated ? children : <Navigate to="/superadmin/login" replace />;
};

const UserLayout = () => {
  return (
    <>
      <Header />
      <Outlet />
    </>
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
          <Route element={<AdminProtected><Layout /></AdminProtected>}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="add-program" element={<AddProgram />} />
            <Route path="users" element={<Users />} />
            <Route path="notifications" element={<NotificationPage />} />
            <Route path="colleges" element={<Colleges />} />
            <Route path="manage-jobs" element={<ManageJobs />} />
          </Route>
        </Route>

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
          {/* Add more user routes as needed */}
        </Route>
      </Routes>
    </Router>
  );
};

export default App;