import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLock, faEye, faEyeSlash, faExclamationCircle, faCheckCircle, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';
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
        localStorage.setItem('user', JSON.stringify(response.data.user));
        console.log("User object stored:", response.data.user);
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
      }, 2000);
      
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
  
  return (
    <section className="auth-section">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Student Login</h1>
            <p>Welcome back! Please sign in to your account.</p>
          </div>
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
              <a href="/#" className="forgot-password">Forgot Password?</a>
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
              className={`btn btn-primary btn-full ${isLoading ? 'btn-loading' : ''}`}
              disabled={isLoading}
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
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