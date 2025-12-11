import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Register.css";
import { BASE_URL } from "../../config";
import { FaUser, FaEnvelope, FaPhone, FaLock, FaImage, FaUniversity, FaShieldAlt, FaCheck } from "react-icons/fa";


function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [colgId, setColgId] = useState("");
  const [profileFile, setProfileFile] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [colgOptions, setColgOptions] = useState([]);
  const [colgOptionsLoading, setColgOptionsLoading] = useState(false);
  const [otp, setOtp] = useState("");
  const [showOtpField, setShowOtpField] = useState(false);
  const [registrationEmail, setRegistrationEmail] = useState("");
  
  // New states for email verification
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [emailOtp, setEmailOtp] = useState("");
  const [showEmailOtpField, setShowEmailOtpField] = useState(false);
  const [emailVerificationLoading, setEmailVerificationLoading] = useState(false);

  const validate = () => {
    const nameVal = name.trim();
    const emailVal = email.trim().toLowerCase();
    const phoneVal = phoneNo.trim();
    const colgVal = colgId ? String(colgId).trim() : "";
    
    if (!nameVal) return "Name is required";
    if (nameVal.length > 150) return "Name must be 150 characters or fewer";
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailVal)) return "Enter a valid email";
    if (emailVal.length > 255) return "Email must be 255 characters or fewer";
    
    if (!colgVal) return "College ID is required";
    if (colgVal.length > 50) return "College ID must be 50 characters or fewer";
    
    if (phoneVal && phoneVal.length !== 10) return "Phone must be 10 characters";
    
    if (password.length < 8) return "Password must be at least 8 characters";
    if (!/[A-Z]/.test(password)) return "Password must contain an uppercase letter";
    if (!/[a-z]/.test(password)) return "Password must contain a lowercase letter";
    if (!/[0-9]/.test(password)) return "Password must contain a number";
    if (password.length > 255) return "Password must be 255 characters or fewer";
    
    if (password !== confirmPassword) return "Passwords do not match";
    
    if (profileFile && !/^image\//.test(profileFile.type)) return "Profile photo must be an image";
    if (profileFile && profileFile.size > 3 * 1024 * 1024) return "Profile photo must be <= 3MB";
    
    return "";
  };

  const handleVerifyEmail = async () => {
  const emailVal = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailRegex.test(emailVal)) {
    setError("Enter a valid email");
    return;
  }
  
  setEmailVerificationLoading(true);
  setError("");
  
  try {
    const baseUrl = BASE_URL;
    
    // First check if email is already registered using the comprehensive check
    // Fix: Pass email as query parameter, not in the body, and use GET method correctly
    const checkResponse = await fetch(`${baseUrl}/api/auth/check-email-existence?email=${encodeURIComponent(emailVal)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    const checkData = await checkResponse.json();
    
    if (!checkResponse.ok) {
      setError(checkData?.msg || 'Failed to check email. Please try again.');
      return;
    }
    
    if (checkData.exists) {
      // Email exists in one of the tables
      setError(checkData.msg || `Email is already registered as a ${checkData.role}. Please use a different email.`);
      return;
    }
    
    // Send OTP for email verification
    const response = await fetch(`${baseUrl}/api/auth/admin/send-email-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: emailVal
      }),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      setError(data?.error || 'Failed to send verification OTP. Please try again.');
      return;
    }
    
    setShowEmailOtpField(true);
  } catch (err) {
    console.error('Error in handleVerifyEmail:', err);
    setError('Failed to send verification OTP. Please try again.');
  } finally {
    setEmailVerificationLoading(false);
  }
};

  // New function to verify email OTP
  const handleVerifyEmailOtp = async () => {
    if (!emailOtp || emailOtp.length !== 6) {
      setError("Please enter a valid 6-digit OTP");
      return;
    }
    
    setEmailVerificationLoading(true);
    setError("");
    
    try {
      const baseUrl = BASE_URL;
      
      const response = await fetch(`${baseUrl}/api/auth/admin/verify-email-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: emailOtp
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setError(data?.error || 'OTP verification failed. Please try again.');
        return;
      }
      
      setIsEmailVerified(true);
      setShowEmailOtpField(false);
      setEmailOtp("");
    } catch (err) {
      setError('OTP verification failed. Please try again.');
    } finally {
      setEmailVerificationLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    // Check if email is verified
    if (!isEmailVerified) {
      setError("Please verify your email before registering");
      return;
    }
    
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    
    try {
      setLoading(true);
      const baseUrl = BASE_URL;
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('email', email.trim().toLowerCase());
      if (phoneNo.trim()) formData.append('phone_no', phoneNo.trim());
      formData.append('colg_id', String(colgId).trim());
      formData.append('password', password);
      if (profileFile) formData.append('profile_photo', profileFile);
      formData.append('email_verified', 'true'); // Indicate email is already verified
      
      const response = await fetch(`${baseUrl}/api/auth/admin/register`, {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setError(data?.error || 'Registration failed. Please try again.');
        return;
      }
      
      // If registration requires OTP verification (for other purposes)
      if (data.requiresVerification) {
        setRegistrationEmail(email.trim().toLowerCase());
        setShowOtpField(true);
        setLoading(false);
        return;
      }
      
      navigate('/college/login');
    } catch (err) {
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    
    if (!otp || otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP");
      return;
    }
    
    try {
      setLoading(true);
      const baseUrl = BASE_URL;
      
      const response = await fetch(`${baseUrl}/api/auth/admin/register-verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: registrationEmail,
          otp: otp
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setError(data?.error || 'OTP verification failed. Please try again.');
        return;
      }
      
      navigate('/college/login');
    } catch (err) {
      setError('OTP verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError("");
    
    try {
      setLoading(true);
      const baseUrl = BASE_URL;
      
      const response = await fetch(`${baseUrl}/api/auth/admin/register-resend-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: registrationEmail
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setError(data?.error || 'Failed to resend OTP. Please try again.');
        return;
      }
      
      setError("OTP has been resent to your email.");
    } catch (err) {
      setError('Failed to resend OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchColgOptions = async () => {
      try {
        setColgOptionsLoading(true);
        const baseUrl = process.env.REACT_APP_API_BASE_URL || BASE_URL;
        const res = await fetch(`${baseUrl}/api/colleges`);
        if (!res.ok) throw new Error('Failed to load colleges');
        const data = await res.json();
        
        // Check if the response has a colleges property and it's an array
        if (data && data.colleges && Array.isArray(data.colleges)) {
          setColgOptions(data.colleges);
        } else {
          console.error('API response does not contain a colleges array:', data);
          setColgOptions([]); // Set to empty array to prevent errors
          setError('Invalid colleges data format');
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load colleges');
        setColgOptions([]); // Set to empty array to prevent errors
      } finally {
        setColgOptionsLoading(false);
      }
    };
    fetchColgOptions();
  }, []);

  return (
    <div className="new-register-page">
      <div className="background-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>
      
      <div className="particles"></div>
      
      <div className="container">
        <div className="login-card">
          <div className="logo">
            <div className="icon"><FaUser /></div>
            <h1>{showOtpField ? "Verify Email" : "Create Account"}</h1>
            <p>{showOtpField ? "Enter the verification code sent to your email" : "Register to get started"}</p>
          </div>
          
          <form onSubmit={showOtpField ? handleVerifyOtp : handleSubmit}>
            {error && <p className="error-message">{error}</p>}
            
            {showOtpField ? (
              <>
                <div className="input-group">
                  <input
                    id="otp"
                    type="text"
                    className="input-field"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                    maxLength={6}
                    required
                  />
                  <i className="input-icon"><FaShieldAlt /></i>
                </div>
                
                <div className="otp-actions">
                  <button 
                    type="button" 
                    className="resend-btn"
                    onClick={handleResendOtp}
                    disabled={loading}
                  >
                    {loading ? "Sending..." : "Resend OTP"}
                  </button>
                </div>
                
                <button type="submit" className="login-btn" disabled={loading}>
                  {loading ? "Verifying..." : "Verify & Complete"}
                </button>
                
                <div className="signup-link">
                  <button 
                    type="button" 
                    className="back-btn"
                    onClick={() => {
                      setShowOtpField(false);
                      setOtp("");
                      setError("");
                    }}
                  >
                    Back to Registration
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="input-group">
                  <input
                    id="name"
                    type="text"
                    className="input-field"
                    placeholder="Enter full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                  <i className="input-icon"><FaUser /></i>
                </div>
                
                <div className="input-group">
                  <input
                    id="email"
                    type="email"
                    className="input-field"
                    placeholder="Enter email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isEmailVerified}
                    required
                  />
                  <i className="input-icon"><FaEnvelope /></i>
                  {isEmailVerified ? (
                    <div className="verified-indicator">
                      <FaCheck className="verified-icon" />
                      <span>Verified</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="verify-btn"
                      onClick={handleVerifyEmail}
                      disabled={emailVerificationLoading || !email.trim()}
                    >
                      {emailVerificationLoading ? "Sending..." : "Verify"}
                    </button>
                  )}
                </div>
                
                {showEmailOtpField && (
                  <div className="input-group">
                    <input
                      id="emailOtp"
                      type="text"
                      className="input-field"
                      placeholder="Enter 6-digit OTP"
                      value={emailOtp}
                      onChange={(e) => setEmailOtp(e.target.value.replace(/[^0-9]/g, ''))}
                      maxLength={6}
                      required
                    />
                    <i className="input-icon"><FaShieldAlt /></i>
                    <button
                      type="button"
                      className="verify-btn"
                      onClick={handleVerifyEmailOtp}
                      disabled={emailVerificationLoading || emailOtp.length !== 6}
                    >
                      {emailVerificationLoading ? "Verifying..." : "Verify OTP"}
                    </button>
                  </div>
                )}
                
                <div className="input-group">
                  <input
                    id="phone_no"
                    type="text"
                    className="input-field"
                    placeholder="Enter phone"
                    value={phoneNo}
                    onChange={(e) => setPhoneNo(e.target.value)}
                  />
                  <i className="input-icon"><FaPhone /></i>
                </div>
                
                <div className="input-group">
                  <select
                    id="colg_id"
                    className="input-field"
                    value={colgId}
                    onChange={(e) => setColgId(e.target.value)}
                    required
                  >
                    <option value="">{colgOptionsLoading ? "Loading..." : "Select College"}</option>
                    {/* Only map if colgOptions is an array */}
                    {Array.isArray(colgOptions) && colgOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.name}
                      </option>
                    ))}
                  </select>
                  <i className="input-icon"><FaUniversity /></i>
                </div>
                
                <div className="input-group">
                  <input
                    id="profile_photo"
                    type="file"
                    className="input-field"
                    accept="image/*"
                    onChange={(e) => setProfileFile(e.target.files?.[0] || null)}
                  />
                  <i className="input-icon"><FaImage /></i>
                </div>
                
                <div className="input-group">
                  <input
                    id="password"
                    type="password"
                    className="input-field"
                    placeholder="Create password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                  />
                  <i className="input-icon"><FaLock /></i>
                </div>
                
                <div className="input-group">
                  <input
                    id="confirmPassword"
                    type="password"
                    className="input-field"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                  />
                  <i className="input-icon"><FaLock /></i>
                </div>
                
                <button type="submit" className="login-btn" disabled={loading || !isEmailVerified}>
                  {loading ? "Creating..." : "Register Now"}
                </button>
                
                <div className="signup-link">
                  Already have an account? <Link to="/college/login">Login Now</Link>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

export default Register;