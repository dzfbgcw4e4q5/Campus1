import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';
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
import PartnerLayout from './partner/components/PartnerLayout'; 
import CollegeLayout from './collage/Components/CollegeLayout';
import DPU_Info from './components/UniversityInfo/DPU_Info';
import Amity_Info from './components/UniversityInfo/Amity_Info';
import Chandigarh_Info from './components/UniversityInfo/Chandigarh_Info';
import GLA_Info from './components/UniversityInfo/GLA_Info';
import LPUInfo from './components/UniversityInfo/LPU_Info';
import MIT from './components/UniversityInfo/MIT';
import Manipal from './components/UniversityInfo/Manipal';
import Jain_Info from './components/UniversityInfo/Jain_Info';
import Symbiosis_Info from './components/UniversityInfo/Symbiosis_Info';
import Upes from './components/UniversityInfo/Upes';
import { BASE_URL } from "./config";

// Create a dedicated axios instance for API calls
const api = axios.create({
  baseURL: BASE_URL,
});

// Request interceptor to add token to all requests
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

// Response interceptor to handle session expiration
api.interceptors.response.use(
  response => {
    console.log('API Response:', response.config.url, response.status);
    return response;
  },
  error => {
    console.error('API Error:', error.config?.url, error.response?.status);
    
    if (error.response && error.response.status === 401) {
      const errorData = error.response.data;
      
      // Check if it's a session expiration error
      if (errorData.code === 'SESSION_EXPIRED') {
        console.log('Session expired detected');
        
        // Clear all auth data
        localStorage.removeItem('token');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('user');
        localStorage.removeItem('referral_id');
        
        // Show session expired notification
        const event = new CustomEvent('sessionExpired', {
          detail: {
            message: errorData.error || 'Your session has expired because you logged in from another device.'
          }
        });
        window.dispatchEvent(event);
        
        // Prevent infinite loop
        if (window.location.pathname !== '/student-login') {
          // Redirect to login page
          window.location.href = '/student-login';
        }
      }
    }
    
    return Promise.reject(error);
  }
);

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

// College auth protection uses localStorage flag "isLoggedIn"
const CollegeProtected = ({ children }) => {
  const isCollegeAuthenticated = localStorage.getItem('isLoggedIn') === 'true';
  return isCollegeAuthenticated ? children : <Navigate to="/college/login" replace />;
};

const CollegeLoginRoute = () => {
  const isCollegeAuthenticated = localStorage.getItem('isLoggedIn') === 'true';
  return isCollegeAuthenticated ? <Navigate to="/college/dashboard" replace /> : <CollageLogin />;
};

const CollegeRegisterRoute = () => {
  const isCollegeAuthenticated = localStorage.getItem('isLoggedIn') === 'true';
  return isCollegeAuthenticated ? <Navigate to="/college/dashboard" replace /> : <CollageRegister />;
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

// Component that handles session management
const SessionManager = ({ children }) => {
  const [sessionExpired, setSessionExpired] = useState(false);
  const [sessionMessage, setSessionMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    // Listen for session expired events
    const handleSessionExpired = (event) => {
      setSessionMessage(event.detail.message);
      setSessionExpired(true);
    };

    window.addEventListener('sessionExpired', handleSessionExpired);

    // Check session status on component mount
    const checkSession = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await api.get('/api/auth/check-session');
          console.log('Session check successful:', response.data);
        } catch (error) {
          console.error('Session check failed:', error);
          // The interceptor will handle the redirect
        }
      }
    };

    // Periodic session check every 1 minute
    const intervalId = setInterval(checkSession, 5000);

    checkSession();

    return () => {
      window.removeEventListener('sessionExpired', handleSessionExpired);
      clearInterval(intervalId);
    };
  }, [navigate]);

  const handleSessionExpiredClose = () => {
    setSessionExpired(false);
    navigate('/student-login');
  };

  return (
    <>
      {children}
      {sessionExpired && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '30px',
            borderRadius: '8px',
            maxWidth: '400px',
            textAlign: 'center',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
          }}>
            <FontAwesomeIcon 
              icon={faExclamationTriangle} 
              style={{ 
                color: '#f44336', 
                fontSize: '48px', 
                marginBottom: '20px' 
              }} 
            />
            <h3 style={{ marginBottom: '15px' }}>Session Expired</h3>
            <p style={{ marginBottom: '20px', color: '#666' }}>{sessionMessage}</p>
            <button 
              onClick={handleSessionExpiredClose}
              style={{
                backgroundColor: '#4caf50',
                color: 'white',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </>
  );
};

// Partner Session Manager Component for Auto-Logout
const PartnerSessionManager = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const checkPartnerStatus = async () => {
      const token = localStorage.getItem('partnerToken');
      if (!token) return;

      try {
        const response = await fetch(`${BASE_URL}/api/partners/status`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          console.log('Partner status response:', data);
          
          if (data.success) {
            // Check if partner is in Hold or Blocked status
            if (data.status === 'Hold' || data.status === 'Blocked') {
              console.log('Auto-logout: Partner status is', data.status);
              handlePartnerLogout();
            }
          } else {
            console.log('Status check failed:', data.message);
            handlePartnerLogout();
          }
        } else {
          console.log('Status check response not ok:', response.status);
          handlePartnerLogout();
        }
      } catch (err) {
        console.error('Error checking partner status:', err);
        handlePartnerLogout();
      }
    };

    const handlePartnerLogout = () => {
      console.log('Logging out partner');
      localStorage.removeItem('partnerToken');
      localStorage.removeItem('partnerData');
      localStorage.removeItem('isLoggedIn');
      navigate('/partner/login');
    };

    // Check status immediately
    checkPartnerStatus();
    
    // Set up interval to check status every 5 seconds
    const intervalId = setInterval(checkPartnerStatus, 5000);
    
    // Clean up interval on component unmount
    return () => {
      clearInterval(intervalId);
    };
  }, [navigate, location.pathname]);

  return <>{children}</>;
};

// App content component
const AppContent = () => {
  return (
    <SessionManager>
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
            <Route path="dashboard" element={
              <PartnerSessionManager>
                <PartnerDashboard />
              </PartnerSessionManager>
            } />
            <Route path="administration" element={
              <PartnerSessionManager>
                <AdministrationDetails />
              </PartnerSessionManager>
            } />
            <Route path="users" element={
              <PartnerSessionManager>
                <PartnerUsers />
              </PartnerSessionManager>
            } />
            <Route path="payment-history" element={
              <PartnerSessionManager>
                <PaymentHistory />
              </PartnerSessionManager>
            } />
            <Route path="contact" element={
              <PartnerSessionManager>
                <Contact />
              </PartnerSessionManager>
            } />
            <Route path="notifications" element={
              <PartnerSessionManager>
                <PartnerNotifications />
              </PartnerSessionManager>
            } />
          </Route>
        </Route>

        {/* College routes (login/register public; rest protected) */}
        <Route path="/college">
          <Route index element={<Navigate to="/college/login" replace />} />
          <Route path="login" element={<CollegeLoginRoute />} />
          <Route path="register" element={<CollegeRegisterRoute />} />
          <Route element={<CollegeProtected><CollegeLayout /></CollegeProtected>}>
            <Route path="dashboard" element={<CollageDashboard />} />
            <Route path="notifications" element={<CollageNotifications />} />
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
            element={<ProgramDetails />}
          />
          <Route path="/university/dpu" element={<DPU_Info />} />
          <Route path="/university/amity" element={<Amity_Info />} />
          <Route path="/university/chandigarh" element={<Chandigarh_Info />} />
          <Route path="/university/gla" element={<GLA_Info />} />
          <Route path="/university/lfu" element={<LPUInfo />} />
          <Route path="/university/mit" element={<MIT />} />
          <Route path="/university/manipal" element={<Manipal />} />
          <Route path="/university/jain" element={<Jain_Info />} />
          <Route path="/university/symbiosis" element={<Symbiosis_Info />} />
          <Route path="/university/upes" element={<Upes />} />
        </Route>
      </Routes>
    </SessionManager>
  );
};

// Main App component
const App = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;