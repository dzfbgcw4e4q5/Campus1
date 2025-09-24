import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faEnvelope, 
  faLock, 
  faEye, 
  faEyeSlash, 
  faExclamationCircle, 
  faCheckCircle, 
  faExclamationTriangle,
  faArrowLeft 
} from '@fortawesome/free-solid-svg-icons';
import { faGoogle, faFacebookF } from '@fortawesome/free-brands-svg-icons';
import axios from 'axios';
import './Student_Login.css';
import { BASE_URL } from "../config";

const StudentLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    remember: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSuccess, setIsSuccess] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetErrors, setResetErrors] = useState({});
  const [resetSuccess, setResetSuccess] = useState(false);
  const [showResetForm, setShowResetForm] = useState(false);
  const navigate = useNavigate();
  
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } 
    
    return newErrors;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    setIsLoading(true);
    setErrors({});
    
    try {
      const response = await axios.post(`${BASE_URL}/api/auth/login`, {
        email: formData.email,
        password: formData.password
      });
      
      console.log("Login response:", response.data);
      
      setIsSuccess(true);
      
      // Store the token and user object
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('isLoggedIn', 'true');
      
      // Store the user object with all necessary fields
      if (response.data.user) {
        const userData = response.data.user;
        localStorage.setItem('user', JSON.stringify(userData));
        console.log("User object stored:", userData);
        
        // Store referral_id separately for easier access
        if (userData.referral_id) {
          localStorage.setItem('referral_id', userData.referral_id);
          console.log("Referral ID stored:", userData.referral_id);
        }
      } else {
        // Fallback if user object is not in response
        localStorage.setItem('user', JSON.stringify({ 
          email: formData.email,
          id: response.data.id // Use id if available
        }));
      }
      
      window.dispatchEvent(new Event('loginStateChange'));
      
      setTimeout(() => {
        setIsSuccess(false);
        setFormData({ email: '', password: '', remember: false });
        navigate('/');
      }, 500);
      
    } catch (error) {
      console.error("Login error:", error);
      setErrors({ general: error.response?.data?.msg || 'Login failed' });
    } finally {
      setIsLoading(false);
    }
  };
  
  const togglePassword = () => {
    setShowPassword(!showPassword);
  };
  
  // Handle forgot password request
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    
    if (!resetEmail) {
      setResetErrors({ email: 'Email is required' });
      return;
    } else if (!/\S+@\S+\.\S+/.test(resetEmail)) {
      setResetErrors({ email: 'Email is invalid' });
      return;
    }
    
    setResetLoading(true);
    setResetErrors({});
    
    try {
      const response = await axios.post(`${BASE_URL}/api/auth/forgot-password`, {
        email: resetEmail
      });
      
      setResetSuccess(true);
      setTimeout(() => {
        setShowResetForm(true);
        setResetSuccess(false);
      }, 1500);
      
    } catch (error) {
      console.error("Forgot password error:", error);
      setResetErrors({ general: error.response?.data?.msg || 'Failed to send reset code' });
    } finally {
      setResetLoading(false);
    }
  };
  
  // Handle password reset
  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    const newErrors = {};
    
    if (!resetOtp) {
      newErrors.otp = 'Reset code is required';
    }
    
    if (!newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }
    
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setResetErrors(newErrors);
      return;
    }
    
    setResetLoading(true);
    setResetErrors({});
    
    try {
      const response = await axios.post(`${BASE_URL}/api/auth/reset-password`, {
        email: resetEmail,
        otp: resetOtp,
        password: newPassword
      });
      
      setResetSuccess(true);
      setTimeout(() => {
        setShowForgotPassword(false);
        setShowResetForm(false);
        setResetEmail('');
        setResetOtp('');
        setNewPassword('');
        setConfirmPassword('');
        setResetSuccess(false);
      }, 2000);
      
    } catch (error) {
      console.error("Reset password error:", error);
      setResetErrors({ general: error.response?.data?.msg || 'Failed to reset password' });
    } finally {
      setResetLoading(false);
    }
  };
  
  const backToLogin = () => {
    setShowForgotPassword(false);
    setShowResetForm(false);
    setResetEmail('');
    setResetOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setResetErrors({});
    setResetSuccess(false);
  };
  
  return (
    <section className="auth-section">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            {!showForgotPassword ? (
              <>
                <h1>Student Login</h1>
                <p>Welcome back! Please sign in to your account.</p>
              </>
            ) : showResetForm ? (
              <>
                <h1>Reset Password</h1>
                <p>Enter the reset code and your new password</p>
              </>
            ) : (
              <>
                <h1>Forgot Password</h1>
                <p>Enter your email to receive a reset code</p>
              </>
            )}
          </div>
          
          {!showForgotPassword ? (
            // Login Form
            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="email">Email Address</label>
                <div className="input-with-icon">
                  <div className="form-icon">
                    <FontAwesomeIcon icon={faEnvelope} />
                  </div>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`form-input ${errors.email ? 'form-error' : formData.email ? 'form-success' : ''}`}
                    placeholder="Enter your email address"
                    required
                  />
                </div>
                {errors.email && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    {errors.email}
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label className="form-label" htmlFor="password">Password</label>
                <div className="input-with-icon">
                  <div className="form-icon">
                    <FontAwesomeIcon icon={faLock} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className={`form-input ${errors.password ? 'form-error' : formData.password ? 'form-success' : ''}`}
                    placeholder="Enter your password"
                    required
                  />
                  <button type="button" className="password-toggle" onClick={togglePassword}>
                    <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                  </button>
                </div>
                {errors.password && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    {errors.password}
                  </div>
                )}
              </div>
              
              <div className="form-options">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    name="remember"
                    checked={formData.remember}
                    onChange={handleInputChange}
                  />
                  <span className="checkmark"></span>
                  Remember me
                </label>
                <button 
                  type="button" 
                  className="forgot-password" 
                  onClick={() => setShowForgotPassword(true)}
                >
                  Forgot Password?
                </button>
              </div>
              
              {errors.general && (
                <div className="error-message">
                  <FontAwesomeIcon icon={faExclamationTriangle} />
                  {errors.general}
                </div>
              )}
              
              {isSuccess && (
                <div className="success-message">
                  <FontAwesomeIcon icon={faCheckCircle} />
                  Login successful! Redirecting...
                </div>
              )}
              
              <button 
                type="submit" 
                className={`auth-btn auth-btn-primary auth-btn-full ${isLoading ? 'auth-btn-loading' : ''}`}
                disabled={isLoading}
              >
                {isLoading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          ) : showResetForm ? (
            // Reset Password Form
            <form className="auth-form" onSubmit={handleResetPassword}>
              <div className="form-group">
                <label className="form-label" htmlFor="resetOtp">Reset Code</label>
                <div className="input-with-icon">
                  <div className="form-icon">
                    <FontAwesomeIcon icon={faEnvelope} />
                  </div>
                  <input
                    type="text"
                    id="resetOtp"
                    value={resetOtp}
                    onChange={(e) => setResetOtp(e.target.value)}
                    className={`form-input ${resetErrors.otp ? 'form-error' : resetOtp ? 'form-success' : ''}`}
                    placeholder="Enter the reset code"
                    required
                  />
                </div>
                {resetErrors.otp && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    {resetErrors.otp}
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label className="form-label" htmlFor="newPassword">New Password</label>
                <div className="input-with-icon">
                  <div className="form-icon">
                    <FontAwesomeIcon icon={faLock} />
                  </div>
                  <input
                    type="password"
                    id="newPassword"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={`form-input ${resetErrors.newPassword ? 'form-error' : newPassword ? 'form-success' : ''}`}
                    placeholder="Enter your new password"
                    required
                  />
                </div>
                {resetErrors.newPassword && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    {resetErrors.newPassword}
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
                <div className="input-with-icon">
                  <div className="form-icon">
                    <FontAwesomeIcon icon={faLock} />
                  </div>
                  <input
                    type="password"
                    id="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`form-input ${resetErrors.confirmPassword ? 'form-error' : confirmPassword ? 'form-success' : ''}`}
                    placeholder="Confirm your new password"
                    required
                  />
                </div>
                {resetErrors.confirmPassword && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    {resetErrors.confirmPassword}
                  </div>
                )}
              </div>
              
              {resetErrors.general && (
                <div className="error-message">
                  <FontAwesomeIcon icon={faExclamationTriangle} />
                  {resetErrors.general}
                </div>
              )}
              
              {resetSuccess && (
                <div className="success-message">
                  <FontAwesomeIcon icon={faCheckCircle} />
                  Password reset successful! Redirecting to login...
                </div>
              )}
              
              <div className="form-actions">
                <button 
                  type="button" 
                  className="auth-btn auth-btn-outline"
                  onClick={backToLogin}
                >
                  <FontAwesomeIcon icon={faArrowLeft} /> Back to Login
                </button>
                
                <button 
                  type="submit" 
                  className={`auth-btn auth-btn-primary ${resetLoading ? 'auth-btn-loading' : ''}`}
                  disabled={resetLoading}
                >
                  {resetLoading ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </form>
          ) : (
            // Forgot Password Form
            <form className="auth-form" onSubmit={handleForgotPassword}>
              <div className="form-group">
                <label className="form-label" htmlFor="resetEmail">Email Address</label>
                <div className="input-with-icon">
                  <div className="form-icon">
                    <FontAwesomeIcon icon={faEnvelope} />
                  </div>
                  <input
                    type="email"
                    id="resetEmail"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className={`form-input ${resetErrors.email ? 'form-error' : resetEmail ? 'form-success' : ''}`}
                    placeholder="Enter your email address"
                    required
                  />
                </div>
                {resetErrors.email && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    {resetErrors.email}
                  </div>
                )}
              </div>
              
              {resetErrors.general && (
                <div className="error-message">
                  <FontAwesomeIcon icon={faExclamationTriangle} />
                  {resetErrors.general}
                </div>
              )}
              
              {resetSuccess && (
                <div className="success-message">
                  <FontAwesomeIcon icon={faCheckCircle} />
                  Reset code sent to your email!
                </div>
              )}
              
              <div className="form-actions">
                <button 
                  type="button" 
                  className="auth-btn auth-btn-outline"
                  onClick={backToLogin}
                >
                  <FontAwesomeIcon icon={faArrowLeft} /> Back to Login
                </button>
                
                <button 
                  type="submit" 
                  className={`auth-btn auth-btn-primary ${resetLoading ? 'auth-btn-loading' : ''}`}
                  disabled={resetLoading}
                >
                  {resetLoading ? 'Sending...' : 'Send Reset Code'}
                </button>
              </div>
            </form>
          )}
          
          {!showForgotPassword && (
            <>
              <div className="auth-divider">
                <span>or</span>
              </div>
              <div className="social-login">
                <button className="social-button btn-google">
                  <FontAwesomeIcon icon={faGoogle} />
                  Continue with Google
                </button>
                <button className="social-button btn-facebook">
                  <FontAwesomeIcon icon={faFacebookF} />
                  Continue with Facebook
                </button>
              </div>
              <div className="auth-footer">
                <p>
                  Don't have an account?{' '}
                  <Link to="/student-register">Sign up here</Link>
                </p>
              </div>
            </>
          )}
        </div>
        <div className="auth-image">
          <img src="/login.png" alt="Student Learning" />
          <div className="auth-image-overlay">
            <h2>Join thousands of students</h2>
            <p>Access world-class education and career opportunities</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StudentLogin;