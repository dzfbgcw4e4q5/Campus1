import React, { useEffect, useState } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import { BASE_URL } from '../../config'; // Adjust path if needed

const CollegeLayout = () => {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      if (checking) return;
      setChecking(true);
      try {
        const response = await fetch(`${BASE_URL}/api/auth/admin/check-session`, {
          method: 'GET',
          credentials: 'include', // Required for cookies/sessions
        });
        
        if (!response.ok) {
          handleLogout();
          return;
        }
        
        // Parse the response to check if session is actually valid
        const sessionData = await response.json();
        
        // If the session check returns inactive or invalid data, logout
        if (!sessionData || !sessionData.active) {
          handleLogout();
          return;
        }
        
      } catch (err) {
        console.error('Session check error:', err);
        handleLogout();
      } finally {
        setChecking(false);
      }
    };

    // Check immediately on mount
    checkSession();

    // Then check every 30 seconds
    const interval = setInterval(checkSession, 30000);

    // Cleanup
    return () => clearInterval(interval);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('adminProfile');
    navigate('/college/login', { replace: true });
  };

  return <Outlet />;
};

export default CollegeLayout;