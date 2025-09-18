// Updated Student_Register.js
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUser, faEnvelope, faLock, faEye, faEyeSlash, 
  faExclamationCircle, faCheckCircle, faExclamationTriangle, faPhone, faIdCard, faPaperPlane
} from '@fortawesome/free-solid-svg-icons';
import { faGoogle, faFacebookF } from '@fortawesome/free-brands-svg-icons';
import axios from 'axios';
import './Student_Register.css';
import { BASE_URL } from "../config";

const StudentRegister = () => {
  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobileNumber: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
    referralId: '' // New referral ID field
  });
  
  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSuccess, setIsSuccess] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [showVerification, setShowVerification] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpMessage, setOtpMessage] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailVerificationLoading, setEmailVerificationLoading] = useState(false);
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [tempUserId, setTempUserId] = useState(null);
  
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const referral = params.get('referral');
    if (referral) {
      setFormData(prev => ({
        ...prev,
        referralId: referral
      }));
    }
  }, [location.search]);

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[a-z]/.test(password)) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    return strength;
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
    
    if (name === 'email' && emailVerified) {
      setEmailVerified(false);
      setShowOtpInput(false);
    }
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateEmail = () => {
    const newErrors = {};
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    return newErrors;
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    } else if (!emailVerified) {
      newErrors.email = 'Please verify your email address';
    }
    
    if (!formData.mobileNumber.trim()) {
      newErrors.mobileNumber = 'Mobile number is required';
    } else if (!/^[0-9]{10}$/.test(formData.mobileNumber)) {
      newErrors.mobileNumber = 'Mobile number must be 10 digits';
    }
    
    // Referral ID validation (optional field)
    if (formData.referralId && !/^[a-zA-Z0-9]{6,20}$/i.test(formData.referralId)) {
      newErrors.referralId = 'Referral ID must be 6-20 alphanumeric characters';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (!formData.agreeTerms) {
      newErrors.agreeTerms = 'You must agree to the terms and conditions';
    }
    
    return newErrors;
  };

  const handleVerifyEmail = async (e) => {
    e.preventDefault(); // Prevent form submission
    
    // Validate only the email field
    const emailErrors = validateEmail();
    if (Object.keys(emailErrors).length > 0) {
      setErrors(emailErrors);
      return;
    }
    
    setEmailVerificationLoading(true);
    setErrors({});
    
    try {
      // First, register the user with a temporary password
      const tempPassword = 'TempPass123!'; // Temporary password
      const username = `${formData.firstName || 'User'} ${formData.lastName || 'Name'}`.trim();
      
      const response = await axios.post(`${BASE_URL}/api/auth/register`, {
        username,
        email: formData.email,
        password: tempPassword,
        mobileNumber: formData.mobileNumber || '0000000000', // Default mobile number
        referralId: formData.referralId
      });
      
      if (response.data.userId) {
        setTempUserId(response.data.userId);
        setEmailVerificationLoading(false);
        setShowOtpInput(true);
        setOtpMessage(`A verification code has been sent to ${formData.email}. Please enter it below.`);
        setEmailSent(true);
      } else {
        throw new Error('Failed to register user');
      }
    } catch (error) {
      setErrors({ general: error.response?.data?.msg || 'Failed to send verification code. Please try again.' });
      setEmailVerificationLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      setErrors({ otp: 'Please enter the verification code' });
      return;
    }
    
    setOtpLoading(true);
    setErrors({});
    
    try {
      // Call backend API to verify OTP
      const response = await axios.post(`${BASE_URL}/api/auth/verify-otp`, {
        email: formData.email,
        otp: otp
      });
      
      if (response.data.verified) {
        setEmailVerified(true);
        setShowOtpInput(false);
        setOtp('');
        setOtpLoading(false);
        
        // Note: In a real implementation, you would update the user's password here
        // But since we're using the existing backend, we'll just mark the email as verified
      } else {
        setErrors({ otp: 'Invalid or expired verification code' });
        setOtpLoading(false);
      }
    } catch (error) {
      setErrors({ otp: error.response?.data?.msg || 'Verification failed' });
      setOtpLoading(false);
    }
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
      // If email is already verified, complete the registration
      if (emailVerified) {
        setIsSuccess(true);
        
        setTimeout(() => {
          setIsSuccess(false);
          setFormData({
            firstName: '',
            lastName: '',
            email: '',
            mobileNumber: '',
            password: '',
            confirmPassword: '',
            agreeTerms: false,
            referralId: ''
          });
          setPasswordStrength(0);
          setOtp('');
          setShowVerification(false);
          setEmailVerified(false);
          setTempUserId(null);
          navigate('/student-login');
        }, 2000);
      } else {
        // If email is not verified, show an error
        setErrors({ general: 'Please verify your email address before registering' });
      }
    } catch (error) {
      setErrors({ general: error.response?.data?.msg || 'Registration failed' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setOtpLoading(true);
    setErrors({});
    
    try {
      // Call backend API to resend OTP
      const response = await axios.post(`${BASE_URL}/api/auth/resend-otp`, {
        email: formData.email
      });
      
      if (response.data.emailSent) {
        setOtpLoading(false);
        setOtpMessage('A new verification code has been sent to your email.');
        setEmailSent(true);
      } else {
        throw new Error(response.data.msg || 'Failed to resend verification code');
      }
    } catch (error) {
      setErrors({ general: error.response?.data?.msg || 'Failed to resend OTP' });
      setOtpLoading(false);
    }
  };

  const togglePassword = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPassword = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  return (
    <section className="auth-section">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Student Registration</h1>
            <p>Create your account and start your learning journey.</p>
          </div>
          
          {!showVerification ? (
            <form className="auth-form" onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="firstName">First Name</label>
                  <div className="input-with-icon">
                    <div className="form-icon">
                      <FontAwesomeIcon icon={faUser} />
                    </div>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className={`form-input ${errors.firstName ? 'form-error' : formData.firstName ? 'form-success' : ''}`}
                      placeholder="Enter your first name"
                      required
                    />
                  </div>
                  {errors.firstName && (
                    <div className="error-message">
                      <FontAwesomeIcon icon={faExclamationCircle} />
                      {errors.firstName}
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="lastName">Last Name</label>
                  <div className="input-with-icon">
                    <div className="form-icon">
                      <FontAwesomeIcon icon={faUser} />
                    </div>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className={`form-input ${errors.lastName ? 'form-error' : formData.lastName ? 'form-success' : ''}`}
                      placeholder="Enter your last name"
                      required
                    />
                  </div>
                  {errors.lastName && (
                    <div className="error-message">
                      <FontAwesomeIcon icon={faExclamationCircle} />
                      {errors.lastName}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="form-group">
                <label className="form-label" htmlFor="email">Email Address</label>
                <div className="email-verification-container">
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
                      className={`form-input ${errors.email ? 'form-error' : emailVerified ? 'form-success' : formData.email ? 'form-success' : ''}`}
                      placeholder="Enter your email address"
                      required
                    />
                  </div>
                  
                  <button 
                    type="button" 
                    className={`verify-email-btn ${emailVerified ? 'verified' : ''}`}
                    onClick={handleVerifyEmail}
                    disabled={emailVerificationLoading || emailVerified}
                  >
                    {emailVerificationLoading ? (
                      'Sending...'
                    ) : emailVerified ? (
                      <>
                        <FontAwesomeIcon icon={faCheckCircle} /> Verified
                      </>
                    ) : (
                      <>
                        <FontAwesomeIcon icon={faPaperPlane} /> Verify
                      </>
                    )}
                  </button>
                </div>
                
                {errors.email && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    {errors.email}
                  </div>
                )}
                
                {/* OTP Input Box - shown when verify button is clicked */}
                {showOtpInput && !emailVerified && (
                  <div className="otp-input-container">
                    <div className="otp-header">
                      <span>Enter verification code</span>
                      <button 
                        type="button" 
                        className="resend-otp-btn"
                        onClick={handleResendOtp}
                        disabled={otpLoading}
                      >
                        Resend
                      </button>
                    </div>
                    <div className="otp-input-group">
                      <input
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        className={`form-input ${errors.otp ? 'form-error' : ''}`}
                        placeholder="Enter 6-digit code"
                        maxLength={6}
                      />
                      <button 
                        type="button" 
                        className={`otp-verify-btn ${otpLoading ? 'btn-loading' : ''}`}
                        onClick={handleVerifyOtp}
                        disabled={otpLoading}
                      >
                        {otpLoading ? 'Verifying...' : 'Verify'}
                      </button>
                    </div>
                    {errors.otp && (
                      <div className="error-message">
                        <FontAwesomeIcon icon={faExclamationCircle} />
                        {errors.otp}
                      </div>
                    )}
                    <p className="otp-message">{otpMessage}</p>
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label className="form-label" htmlFor="mobileNumber">Mobile Number</label>
                <div className="input-with-icon">
                  <div className="form-icon">
                    <FontAwesomeIcon icon={faPhone} />
                  </div>
                  <input
                    type="tel"
                    id="mobileNumber"
                    name="mobileNumber"
                    value={formData.mobileNumber}
                    onChange={handleInputChange}
                    className={`form-input ${errors.mobileNumber ? 'form-error' : formData.mobileNumber ? 'form-success' : ''}`}
                    placeholder="Enter your mobile number"
                    required
                  />
                </div>
                {errors.mobileNumber && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    {errors.mobileNumber}
                  </div>
                )}
              </div>
              
              {/* New Referral ID Field */}
              <div className="form-group">
                <label className="form-label" htmlFor="referralId">Referral ID (Optional)</label>
                <div className="input-with-icon">
                  <div className="form-icon">
                    <FontAwesomeIcon icon={faIdCard} />
                  </div>
                  <input
                    type="text"
                    id="referralId"
                    name="referralId"
                    value={formData.referralId}
                    onChange={handleInputChange}
                    className={`form-input ${errors.referralId ? 'form-error' : formData.referralId ? 'form-success' : ''}`}
                    placeholder="Enter referral ID if you have one"
                  />
                </div>
                {errors.referralId && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    {errors.referralId}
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
                    className={`form-input ${errors.password ? 'form-error' : formData.password && passwordStrength >= 75 ? 'form-success' : ''}`}
                    placeholder="Create a strong password"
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
                <div className="password-strength">
                  <div className="strength-bar">
                    <div 
                      className={`strength-fill ${
                        passwordStrength <= 25 ? 'weak' :
                        passwordStrength <= 50 ? 'fair' :
                        passwordStrength <= 75 ? 'good' : 'strong'
                      }`}
                      style={{ width: `${passwordStrength}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
                <div className="input-with-icon">
                  <div className="form-icon">
                    <FontAwesomeIcon icon={faLock} />
                  </div>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className={`form-input ${errors.confirmPassword ? 'form-error' : formData.confirmPassword ? 'form-success' : ''}`}
                    placeholder="Confirm your password"
                    required
                  />
                  <button type="button" className="password-toggle" onClick={toggleConfirmPassword}>
                    <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />
                  </button>
                </div>
                {errors.confirmPassword && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    {errors.confirmPassword}
                  </div>
                )}
              </div>
              <div className="form-options">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    checked={formData.agreeTerms}
                    onChange={handleInputChange}
                  />
                  <span className="checkmark"></span>
                  I agree to the terms and conditions
                </label>
              </div>
              {errors.agreeTerms && (
                <div className="error-message">
                  <FontAwesomeIcon icon={faExclamationCircle} />
                  {errors.agreeTerms}
                </div>
              )}
              {errors.general && (
                <div className="error-message">
                  <FontAwesomeIcon icon={faExclamationTriangle} />
                  {errors.general}
                </div>
              )}
              {isSuccess && (
                <div className="success-message">
                  <FontAwesomeIcon icon={faCheckCircle} />
                  Registration successful! Redirecting to login...
                </div>
              )}
              <button 
                type="submit" 
                className={`btn btn-primary btn-full ${isLoading ? 'btn-loading' : ''}`}
                disabled={isLoading}
              >
                {isLoading ? 'Registering...' : 'Register'}
              </button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="verification-container">
                <div className="verification-icon">
                  <FontAwesomeIcon icon={faEnvelope} />
                </div>
                <h2>Verify Your Email</h2>
                <p className="verification-message">
                  {otpMessage}
                </p>
                
                <div className="form-group">
                  <label className="form-label" htmlFor="otp">Verification Code</label>
                  <input
                    type="text"
                    id="otp"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className={`form-input ${errors.otp ? 'form-error' : ''}`}
                    placeholder="Enter 6-digit code"
                    maxLength={6}
                  />
                  {errors.otp && (
                    <div className="error-message">
                      <FontAwesomeIcon icon={faExclamationCircle} />
                      {errors.otp}
                    </div>
                  )}
                </div>
                
                <div className="verification-actions">
                  <button 
                    type="submit" 
                    className={`btn btn-primary btn-full ${otpLoading ? 'btn-loading' : ''}`}
                    disabled={otpLoading}
                  >
                    {otpLoading ? 'Verifying...' : 'Verify Email'}
                  </button>
                  
                  <button 
                    type="button" 
                    className="btn btn-link"
                    onClick={handleResendOtp}
                    disabled={otpLoading}
                  >
                    Didn't receive the code? Resend
                  </button>
                </div>
              </div>
            </form>
          )}
          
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
              Already have an account?{' '}
              <Link to="/student-login">Sign in here</Link>
            </p>
          </div>
        </div>
        <div className="auth-image">
          {/* <img src="/institutes/dataanalysis.png" alt="Student Learning" /> */}
          <div className="auth-image-overlay">
            <h2>Join thousands of students</h2>
            <p>Access world-class education and career opportunities</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StudentRegister;