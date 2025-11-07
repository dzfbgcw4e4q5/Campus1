import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { BASE_URL } from '../../config';

const PartnerLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Forgot password states
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");
  const [resetCodeSent, setResetCodeSent] = useState(false);
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Auto-logout effect - runs on every route change and periodically
  useEffect(() => {
    const checkPartnerStatus = async () => {
      const token = localStorage.getItem('partnerToken');
      if (!token) return;

      try {
        // Use the dedicated status endpoint
        const response = await fetch(`${BASE_URL}/api/partners/status`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          console.log('Partner status response:', data); // For debugging
          
          if (data.success) {
            // Check if partner is in Hold or Blocked status
            if (data.status === 'Hold' || data.status === 'Blocked') {
              console.log('Auto-logout: Partner status is', data.status);
              handleLogout();
            }
          } else {
            console.log('Status check failed:', data.message);
            handleLogout();
          }
        } else {
          console.log('Status check response not ok:', response.status);
          handleLogout();
        }
      } catch (err) {
        console.error('Error checking partner status:', err);
        handleLogout();
      }
    };

    // Check status immediately
    checkPartnerStatus();
    
    // Set up interval to check status every 5 seconds
    const intervalId = setInterval(checkPartnerStatus, 5000);
    
    // Clean up interval on component unmount
    return () => {
      clearInterval(intervalId);
    };
  }, [location.pathname]); // Re-run when route changes

  const handleLogout = () => {
    console.log('Logging out partner');
    localStorage.removeItem('partnerToken');
    localStorage.removeItem('partnerData');
    localStorage.removeItem('isLoggedIn');
    navigate('/partner/login');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/api/partners/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (data.success) {
        // Check if partner is active before allowing login
        if (data.partner.status === 'Hold' || data.partner.status === 'Blocked') {
          setError(`Your account is ${data.partner.status}. Please contact support.`);
          setLoading(false);
          return;
        }
        
        // Store token and partner data in localStorage
        localStorage.setItem('partnerToken', data.token);
        localStorage.setItem('partnerData', JSON.stringify(data.partner));
        localStorage.setItem('isLoggedIn', 'true');
        
        alert("Login successful!");
        navigate("/partner/dashboard");
      } else {
        setError(data.message || "Login failed");
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Handle forgot password request
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotError("");
    setForgotSuccess("");
    setForgotLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/api/partners/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: forgotEmail })
      });

      const data = await response.json();

      if (data.success) {
        setForgotSuccess("Reset code sent to your email!");
        setResetCodeSent(true);
      } else {
        setForgotError(data.message || "Failed to send reset code");
      }
    } catch (err) {
      console.error(err);
      setForgotError("An error occurred. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  // Handle password reset
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setForgotError("");
    setForgotSuccess("");
    setForgotLoading(true);

    if (newPassword !== confirmPassword) {
      setForgotError("Passwords do not match");
      setForgotLoading(false);
      return;
    }

    if (newPassword.length < 6) {
      setForgotError("Password must be at least 6 characters");
      setForgotLoading(false);
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/partners/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          email: forgotEmail, 
          code: resetCode, 
          password: newPassword 
        })
      });

      const data = await response.json();

      if (data.success) {
        setForgotSuccess("Password reset successful! You can now login with your new password.");
        setTimeout(() => {
          setShowForgotPassword(false);
          setResetCodeSent(false);
          setForgotEmail("");
          setResetCode("");
          setNewPassword("");
          setConfirmPassword("");
        }, 3000);
      } else {
        setForgotError(data.message || "Failed to reset password");
      }
    } catch (err) {
      console.error(err);
      setForgotError("An error occurred. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  // Clear partner session on tab close (logout on close)
  useEffect(() => {
    const handleTabClose = () => {
      localStorage.removeItem('partnerToken');
      localStorage.removeItem('partnerData');
      localStorage.removeItem('isLoggedIn');
    };
    window.addEventListener('beforeunload', handleTabClose);
    return () => {
      window.removeEventListener('beforeunload', handleTabClose);
    };
  }, []);

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>🔑 Partner Login</h2>
        {error && <div style={styles.error}>{error}</div>}
        <form style={styles.form} onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email ID"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
            required
          />
          <button 
            type="submit" 
            style={styles.button}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
        <div style={styles.forgotPasswordContainer}>
          <button 
            type="button" 
            style={styles.forgotPasswordLink}
            onClick={() => setShowForgotPassword(true)}
          >
            Forgot Password?
          </button>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Reset Password</h3>
              <button 
                style={styles.closeButton}
                onClick={() => {
                  setShowForgotPassword(false);
                  setResetCodeSent(false);
                  setForgotError("");
                  setForgotSuccess("");
                }}
              >
                ×
              </button>
            </div>
            
            {forgotError && <div style={styles.error}>{forgotError}</div>}
            {forgotSuccess && <div style={styles.success}>{forgotSuccess}</div>}
            
            {!resetCodeSent ? (
              <form style={styles.form} onSubmit={handleForgotPassword}>
                <p style={styles.modalText}>Enter your email address and we'll send you a reset code.</p>
                <input
                  type="email"
                  placeholder="Email ID"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  style={styles.input}
                  required
                />
                <button 
                  type="submit" 
                  style={styles.button}
                  disabled={forgotLoading}
                >
                  {forgotLoading ? 'Sending...' : 'Send Reset Code'}
                </button>
              </form>
            ) : (
              <form style={styles.form} onSubmit={handleResetPassword}>
                <p style={styles.modalText}>Enter the reset code we sent to your email and create a new password.</p>
                <input
                  type="text"
                  placeholder="Reset Code"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  style={styles.input}
                  required
                />
                <input
                  type="password"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  style={styles.input}
                  required
                />
                <input
                  type="password"
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={styles.input}
                  required
                />
                <button 
                  type="submit" 
                  style={styles.button}
                  disabled={forgotLoading}
                >
                  {forgotLoading ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  page: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    background: "linear-gradient(to right, #6a11cb, #2575fc)",
  },
  card: {
    background: "#fff",
    padding: "30px",
    borderRadius: "10px",
    width: "100%",
    maxWidth: "400px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
    textAlign: "center",
  },
  title: {
    marginBottom: "20px",
    color: "#333",
  },
  form: {
    display: "flex",
    flexDirection: "column",
  },
  input: {
    marginBottom: "15px",
    padding: "12px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    fontSize: "16px",
  },
  button: {
    padding: "12px",
    background: "#2575fc",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "16px",
    cursor: "pointer",
    transition: "0.3s",
  },
  text: {
    marginTop: "15px",
    fontSize: "14px",
    color: "#555",
  },
  link: {
    color: "#2576fc",
    fontWeight: "bold",
    textDecoration: "none",
  },
  error: {
    color: "red",
    marginBottom: "15px",
    padding: "10px",
    backgroundColor: "#ffebee",
    borderRadius: "4px",
  },
  success: {
    color: "green",
    marginBottom: "15px",
    padding: "10px",
    backgroundColor: "#e8f5e9",
    borderRadius: "4px",
  },
  forgotPasswordContainer: {
    marginTop: "15px",
    textAlign: "right",
  },
  forgotPasswordLink: {
    background: "none",
    border: "none",
    color: "#2576fc",
    cursor: "pointer",
    textDecoration: "underline",
    fontSize: "14px",
    padding: "0",
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modal: {
    background: "#fff",
    padding: "20px",
    borderRadius: "10px",
    width: "100%",
    maxWidth: "400px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
  },
  modalTitle: {
    margin: 0,
    color: "#333",
  },
  closeButton: {
    background: "none",
    border: "none",
    fontSize: "24px",
    cursor: "pointer",
    color: "#666",
  },
  modalText: {
    marginBottom: "15px",
    color: "#555",
    textAlign: "left",
  },
};

export default PartnerLogin;