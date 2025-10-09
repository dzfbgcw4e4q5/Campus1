import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css";
import { BASE_URL } from "../../config";
import { FaLock, FaUser, FaKey, FaFacebookF, FaTwitter, FaGoogle, FaRedo } from "react-icons/fa";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const particlesRef = useRef(null);
  
  // Forgot password states
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetStep, setResetStep] = useState(1); // 1: email, 2: otp, 3: new password
  const [resetError, setResetError] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState("");
  const [otpResendLoading, setOtpResendLoading] = useState(false);
  const [otpResendSuccess, setOtpResendSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);


  useEffect(() => {
    const checkInitialAuth = async () => {
      const isLoggedIn = localStorage.getItem('isLoggedIn');
      if (isLoggedIn === 'true') {
        try {
          const response = await fetch(`${BASE_URL}/api/auth/admin/check-session`, {
            method: 'GET',
            credentials: 'include',
          });
          
          if (!response.ok) {
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('adminProfile');
          } else {
            const sessionData = await response.json();
            if (!sessionData.active) {
              localStorage.removeItem('isLoggedIn');
              localStorage.removeItem('adminProfile');
            }
          }
        } catch (err) {
          console.error('Initial auth check error:', err);
          localStorage.removeItem('isLoggedIn');
          localStorage.removeItem('adminProfile');
        }
      }
    };
    
    checkInitialAuth();
  }, []);
  
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    try {
      const baseUrl = BASE_URL;
      const response = await fetch(`${baseUrl}/api/auth/admin/login`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json"
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setError(data?.error || "Invalid email or password. Please try again.");
        setLoading(false);
        return;
      }
      
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("adminProfile", JSON.stringify(data.admin));
      
      navigate("/college/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      setError("Login failed. Please try again.");
      setLoading(false);
    }
  };

  // Forgot password functions
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setResetError("");
    setResetLoading(true);
    setOtpResendSuccess("");
    
    try {
      const response = await fetch(`${BASE_URL}/api/auth/admin/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setResetError(data?.error || "Failed to send reset code. Please try again.");
      } else {
        setResetSuccess(data.msg);
        setResetStep(2);
      }
    } catch (err) {
      console.error("Forgot password error:", err);
      setResetError("Failed to send reset code. Please try again.");
    } finally {
      setResetLoading(false);
    }
  };

const handleVerifyOtp = async (e) => {
  e.preventDefault();
  
  if (isSubmitting) {
    console.log("Already submitting OTP verification, preventing duplicate");
    return;
  }
  
  console.log("Starting OTP verification");
  setIsSubmitting(true);
  setResetError("");
  setResetLoading(true);
  
  try {
    console.log("Sending OTP verification request");
    const response = await fetch(`${BASE_URL}/api/auth/admin/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        email: resetEmail, 
        otp: resetOtp,
        password: "placeholder"
      }),
    });
    
    console.log("Received OTP response:", response.status);
    const data = await response.json();
    console.log("OTP response data:", data);
    
    if (!response.ok) {
      setResetError(data?.error || "Invalid or expired code. Please try again.");
    } else {
      setResetStep(3);
    }
  } catch (err) {
    console.error("OTP verification error:", err);
    setResetError("Failed to verify code. Please try again.");
  } finally {
    setResetLoading(false);
    setIsSubmitting(false);
  }
};


// Update your handleResetPassword function
const handleResetPassword = async (e) => {
  e.preventDefault();
  
  // Prevent duplicate submissions
  if (isSubmitting) {
    console.log("Already submitting, preventing duplicate submission");
    return;
  }
  
  console.log("Starting password reset submission");
  setIsSubmitting(true);
  setResetError("");
  setResetLoading(true);
  
  if (newPassword !== confirmPassword) {
    setResetError("Passwords do not match");
    setResetLoading(false);
    setIsSubmitting(false);
    return;
  }
  
  if (newPassword.length < 6) {
    setResetError("Password must be at least 6 characters");
    setResetLoading(false);
    setIsSubmitting(false);
    return;
  }
  
  try {
    console.log("Sending reset password request");
    const response = await fetch(`${BASE_URL}/api/auth/admin/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        email: resetEmail, 
        otp: resetOtp,
        password: newPassword
      }),
    });
    
    console.log("Received response:", response.status);
    const data = await response.json();
    console.log("Response data:", data);
    
    if (!response.ok) {
      setResetError(data?.error || "Failed to reset password. Please try again.");
    } else {
      setResetSuccess(data.msg);
      setTimeout(() => {
        setShowForgotPassword(false);
        setResetStep(1);
        setResetEmail("");
        setResetOtp("");
        setNewPassword("");
        setConfirmPassword("");
        setIsSubmitting(false);
      }, 3000);
    }
  } catch (err) {
    console.error("Reset password error:", err);
    setResetError("Failed to reset password. Please try again.");
  } finally {
    setResetLoading(false);
    // Only reset isSubmitting if we're not in the success case (which has its own timeout)
    if (!resetSuccess) {
      setIsSubmitting(false);
    }
  }
};


  // Resend OTP function
  const handleResendOtp = async () => {
    setOtpResendLoading(true);
    setResetError("");
    setOtpResendSuccess("");
    
    try {
      const response = await fetch(`${BASE_URL}/api/auth/admin/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setResetError(data?.error || "Failed to resend code. Please try again.");
      } else {
        setOtpResendSuccess("A new code has been sent to your email");
      }
    } catch (err) {
      console.error("Resend OTP error:", err);
      setResetError("Failed to resend code. Please try again.");
    } finally {
      setOtpResendLoading(false);
    }
  };

  useEffect(() => {
    const createParticles = () => {
      if (!particlesRef.current) return;
      
      const particlesContainer = particlesRef.current;
      const particleCount = 50;
      
      for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        
        const size = Math.random() * 20 + 5;
        const posX = Math.random() * 100;
        const posY = Math.random() * 100;
        const delay = Math.random() * 15;
        const duration = Math.random() * 10 + 15;
        
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${posX}vw`;
        particle.style.top = `${posY}vh`;
        particle.style.animationDelay = `${delay}s`;
        particle.style.animationDuration = `${duration}s`;
        
        const colors = ['rgba(149, 102, 224, 0.5)', 'rgba(79, 172, 254, 0.5)', 'rgba(255, 138, 0, 0.5)'];
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        
        particlesContainer.appendChild(particle);
      }
    };
    
    createParticles();
    
    return () => {
      if (particlesRef.current) {
        particlesRef.current.innerHTML = '';
      }
    };
  }, []);

  return (
    <div className="new-login-page">
      <div className="background-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>
      
      <div className="particles" ref={particlesRef}></div>
      
      <div className="container">
        <div className="login-card">
          <div className="logo">
            <div className="icon"><FaLock /></div>
            <h1>Welcome Back</h1>
            <p>Sign in to continue your journey</p>
          </div>
          
          <form onSubmit={handleLogin}>
            {error && <p className="error-message">{error}</p>}
            
            <div className="input-group">
              <input 
                type="text" 
                className="input-field" 
                placeholder="Username or Email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="off"
              />
              <i className="input-icon"><FaUser /></i>
            </div>
            
            <div className="input-group">
              <input 
                type="password" 
                className="input-field" 
                placeholder="Password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <i className="input-icon"><FaKey /></i>
            </div>
            
            <div className="remember-forgot">
              <div className="remember">
                <input type="checkbox" id="remember" />
                <label htmlFor="remember">Remember me</label>
              </div>
              <a 
                href="#" 
                className="forgot" 
                onClick={(e) => {
                  e.preventDefault();
                  setShowForgotPassword(true);
                }}
              >
                Forgot Password?
              </a>
            </div>
            
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? <span><i className="fas fa-spinner fa-spin"></i> Authenticating...</span> : "Login Now"}
            </button>
            
            <div className="social-login">
              <div className="social-text">Or login with</div>
              <div className="social-icons">
                <a href="#" className="social-icon"><FaFacebookF /></a>
                <a href="#" className="social-icon"><FaTwitter /></a>
                <a href="#" className="social-icon"><FaGoogle /></a>
              </div>
            </div>
            
            <div className="signup-link">
              Don't have an account? <Link to="/college/register">Sign Up Now</Link>
            </div>
          </form>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="forgot-password-modal">
          <div className="forgot-password-card">
            <button 
              className="close-btn" 
              onClick={() => {
                setShowForgotPassword(false);
                setResetStep(1);
                setResetEmail("");
                setResetOtp("");
                setNewPassword("");
                setConfirmPassword("");
                setResetError("");
                setResetSuccess("");
                setOtpResendSuccess("");
              }}
            >
              &times;
            </button>
            
            <h2>Reset Password</h2>
            
            {resetSuccess && <p className="success-message">{resetSuccess}</p>}
            {resetError && <p className="error-message">{resetError}</p>}
            {otpResendSuccess && <p className="success-message">{otpResendSuccess}</p>}
            
            {resetStep === 1 && (
              <form onSubmit={handleForgotPassword}>
                <div className="input-group">
                  <input 
                    type="email" 
                    className="input-field" 
                    placeholder="Enter your admin email address" 
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    required
                  />
                  <i className="input-icon"><FaUser /></i>
                </div>
                
                <button type="submit" className="login-btn" disabled={resetLoading || isSubmitting}>
                  {resetLoading ? <span><i className="fas fa-spinner fa-spin"></i> Resetting...</span> : "Reset Password"}
                </button>
              </form>
            )}
            
            {resetStep === 2 && (
              <form onSubmit={handleVerifyOtp}>
                <div className="input-group">
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="Enter the 6-digit code sent to your email" 
                    value={resetOtp}
                    onChange={(e) => setResetOtp(e.target.value)}
                    maxLength={6}
                    required
                  />
                  <i className="input-icon"><FaKey /></i>
                </div>
                
                <div className="otp-info">
                  <p>The code is case-sensitive and expires in 15 minutes.</p>
                  <button 
                    type="button" 
                    className="resend-btn" 
                    onClick={handleResendOtp}
                    disabled={otpResendLoading}
                  >
                    {otpResendLoading ? 
                      <span><i className="fas fa-spinner fa-spin"></i> Sending...</span> : 
                      <span><FaRedo /> Resend Code</span>
                    }
                  </button>
                </div>
                
                <button type="submit" className="login-btn" disabled={resetLoading}>
                  {resetLoading ? <span><i className="fas fa-spinner fa-spin"></i> Verifying...</span> : "Verify Code"}
                </button>
              </form>
            )}
            
            {resetStep === 3 && (
              <form onSubmit={handleResetPassword}>
                <div className="input-group">
                  <input 
                    type="password" 
                    className="input-field" 
                    placeholder="Enter your new password" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                  <i className="input-icon"><FaLock /></i>
                </div>
                
                <div className="input-group">
                  <input 
                    type="password" 
                    className="input-field" 
                    placeholder="Confirm your new password" 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <i className="input-icon"><FaLock /></i>
                </div>
                
                <div className="password-requirements">
                  <p>Password must be at least 6 characters long</p>
                </div>
                
                <button type="submit" className="login-btn" disabled={resetLoading}>
                  {resetLoading ? <span><i className="fas fa-spinner fa-spin"></i> Resetting...</span> : "Reset Password"}
                </button>
              </form>
            )}
            
            <div className="back-to-login">
              <button onClick={() => setShowForgotPassword(false)}>
                Back to Login
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Login;