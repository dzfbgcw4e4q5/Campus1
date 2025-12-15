import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUser, faEnvelope, faLock, faEye, faEyeSlash, 
  faExclamationCircle, faCheckCircle, faExclamationTriangle, faPhone, faIdCard, faPaperPlane
} from '@fortawesome/free-solid-svg-icons';
import { faGoogle } from '@fortawesome/free-brands-svg-icons';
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
    referralId: ''
  });
  
  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSuccess, setIsSuccess] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [otp, setOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpMessage, setOtpMessage] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailVerificationLoading, setEmailVerificationLoading] = useState(false);
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [referralStatus, setReferralStatus] = useState(null);
  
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

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (formData.referralId && formData.referralId.length >= 6) {
        checkReferralStatus();
      } else if (!formData.referralId) {
        setReferralStatus(null);
        setErrors(prev => ({ ...prev, referralId: '' }));
      }
    }, 500);
    
    return () => clearTimeout(debounceTimer);
  }, [formData.referralId]);

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength += 20;
    if (/[a-z]/.test(password)) strength += 20;
    if (/[A-Z]/.test(password)) strength += 20;
    if (/[0-9]/.test(password)) strength += 20;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) strength += 20;
    return strength;
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name === 'firstName' || name === 'lastName') {
      const filteredValue = value.replace(/[^a-zA-Z\s]/g, '');
      setFormData(prev => ({
        ...prev,
        [name]: filteredValue
      }));
    } else if (name === 'email') {
      setFormData(prev => ({
        ...prev,
        [name]: value.toLowerCase()
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
    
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
    const email = formData.email.toLowerCase();
    
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }
    
    return newErrors;
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (!/^[a-zA-Z\s]+$/.test(formData.firstName)) {
      newErrors.firstName = 'Only letters and spaces allowed';
    }
    
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    } else if (!/^[a-zA-Z\s]+$/.test(formData.lastName)) {
      newErrors.lastName = 'Only letters and spaces allowed';
    }
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    } else if (!emailVerified) {
      newErrors.email = 'Please verify your email';
    }
    
    if (!formData.mobileNumber.trim()) {
      newErrors.mobileNumber = 'Mobile number is required';
    } else if (!/^[0-9]{10}$/.test(formData.mobileNumber)) {
      newErrors.mobileNumber = 'Must be 10 digits';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'At least 8 characters';
    } else if (!/[a-z]/.test(formData.password)) {
      newErrors.password = 'Need lowercase letter';
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password = 'Need uppercase letter';
    } else if (!/[0-9]/.test(formData.password)) {
      newErrors.password = 'Need a digit';
    } else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password)) {
      newErrors.password = 'Need special character';
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (!formData.agreeTerms) {
      newErrors.agreeTerms = 'You must agree to terms';
    }
    
    return newErrors;
  };

  const checkReferralStatus = async () => {
    if (!formData.referralId) return;
    
    setReferralStatus('checking');
    
    try {
      const response = await axios.get(`${BASE_URL}/api/auth/check-referral/${formData.referralId}`);
      if (response.data.status === 'Active') {
        setReferralStatus('valid');
        setErrors(prev => ({ ...prev, referralId: '' }));
      } else {
        setReferralStatus('invalid');
        setErrors(prev => ({ ...prev, referralId: 'Referral ID is not active' }));
      }
    } catch (error) {
      if (error.response?.status === 404) {
        setReferralStatus(null);
        setErrors(prev => ({ ...prev, referralId: '' }));
      } else {
        console.error('Error checking referral status:', error);
        setReferralStatus('invalid');
        setErrors(prev => ({ ...prev, referralId: 'Error validating referral ID' }));
      }
    }
  };

  const handleVerifyEmail = async (e) => {
    e.preventDefault();
    
    const emailErrors = validateEmail();
    if (Object.keys(emailErrors).length > 0) {
      setErrors(emailErrors);
      return;
    }
    
    setEmailVerificationLoading(true);
    setErrors({});
    
    try {
      const checkResponse = await axios.get(`${BASE_URL}/api/auth/check-email-existence`, {
        params: { email: formData.email }
      });
      
      if (checkResponse.data.exists) {
        setErrors({ 
          email: `Email already registered as ${checkResponse.data.role}` 
        });
        setEmailVerificationLoading(false);
        return;
      }
      
      const response = await axios.post(`${BASE_URL}/api/auth/student-send-otp`, {
        email: formData.email
      });
      
      if (response.data.emailSent) {
        setEmailVerificationLoading(false);
        setShowOtpInput(true);
        setOtpMessage(`Verification code sent to ${formData.email}`);
        setEmailSent(true);
      } else {
        throw new Error(response.data.msg || 'Failed to send code');
      }
    } catch (error) {
      if (error.response?.status === 409) {
        setErrors({ 
          email: error.response.data.msg || 'Email already registered' 
        });
      } else {
        setErrors({ general: error.response?.data?.msg || 'Failed to send code' });
      }
      setEmailVerificationLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      setErrors({ otp: 'Enter verification code' });
      return;
    }
    
    setOtpLoading(true);
    setErrors({});
    
    try {
      const response = await axios.post(`${BASE_URL}/api/auth/student-verify-otp`, {
        email: formData.email,
        otp: otp
      });
      
      if (response.data.verified) {
        setEmailVerified(true);
        setShowOtpInput(false);
        setOtp('');
        setOtpLoading(false);
      } else {
        setErrors({ otp: 'Invalid or expired code' });
        setOtpLoading(false);
      }
    } catch (error) {
      setErrors({ otp: error.response?.data?.msg || 'Verification failed' });
      setOtpLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setOtpLoading(true);
    setErrors({});
    
    try {
      const response = await axios.post(`${BASE_URL}/api/auth/student-send-otp`, {
        email: formData.email
      });
      
      if (response.data.emailSent) {
        setOtpLoading(false);
        setOtpMessage('New verification code sent');
        setEmailSent(true);
      } else {
        throw new Error(response.data.msg || 'Failed to resend code');
      }
    } catch (error) {
      setErrors({ general: error.response?.data?.msg || 'Failed to resend OTP' });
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
      const response = await axios.post(`${BASE_URL}/api/auth/register`, {
        username: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        password: formData.password,
        mobileNumber: formData.mobileNumber,
        referralId: formData.referralId
      });
      
      if (response.data.userId) {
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
          setShowOtpInput(false);
          setEmailVerified(false);
          setReferralStatus(null);
          navigate('/student-login');
        }, 2000);
      }
    } catch (error) {
      if (error.response?.data?.msg === 'Referral ID is not active') {
        setErrors({ referralId: error.response.data.msg });
        setReferralStatus('invalid');
      } else {
        setErrors({ general: error.response?.data?.msg || 'Registration failed' });
      }
    } finally {
      setIsLoading(false);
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
            <p>Create your account to start learning</p>
          </div>
          
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="name-fields-grid">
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
                    placeholder="First name"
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
                    placeholder="Last name"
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
              <label className="form-label" htmlFor="email">Email</label>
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
                    placeholder="Email address"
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
                    'Verify'
                  )}
                </button>
              </div>
              
              {errors.email && (
                <div className="error-message">
                  <FontAwesomeIcon icon={faExclamationCircle} />
                  {errors.email}
                </div>
              )}
              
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
                      placeholder="6-digit code"
                      maxLength={6}
                    />
                    <button 
                      type="button" 
                      className={`otp-verify-btn ${otpLoading ? 'auth-btn-loading' : ''}`}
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
            
            <div className="mobile-referral-grid">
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
                    placeholder="Mobile number"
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
                    className={`form-input ${errors.referralId ? 'form-error' : referralStatus === 'valid' ? 'form-success' : ''}`}
                    placeholder="Referral ID"
                  />
                </div>
                {errors.referralId && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    {errors.referralId}
                  </div>
                )}
                {formData.referralId && !errors.referralId && referralStatus === 'valid' && (
                  <div className="success-message">
                    <FontAwesomeIcon icon={faCheckCircle} />
                    Valid referral ID
                  </div>
                )}
              </div>
            </div>
            
            <div className="password-fields-grid">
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
                    className={`form-input ${errors.password ? 'form-error' : formData.password && passwordStrength === 100 ? 'form-success' : ''}`}
                    placeholder="Create password"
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
                        passwordStrength <= 20 ? 'weak' :
                        passwordStrength <= 40 ? 'fair' :
                        passwordStrength <= 60 ? 'good' :
                        passwordStrength <= 80 ? 'strong' : 'very-strong'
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
                    placeholder="Confirm password"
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
                Registration successful! Redirecting...
              </div>
            )}
            
            <button 
              type="submit" 
              className={`auth-btn auth-btn-primary auth-btn-full ${isLoading ? 'auth-btn-loading' : ''}`}
              disabled={isLoading || !emailVerified || (formData.referralId && referralStatus === 'invalid')}
            >
              {isLoading ? 'Registering...' : 'Register'}
            </button>
          </form>
          
          <div className="auth-divider">
            <span>or</span>
          </div>
          
          <div className="social-login">
            <button className="social-button btn-google">
              <FontAwesomeIcon icon={faGoogle} />
              Continue with Google
            </button>
          </div>
          
          <div className="auth-footer">
            <p>
              Already have an account?{' '}
              <Link to="/student-login">Sign in here</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StudentRegister;