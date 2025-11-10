import React, { useEffect, useState } from "react";
import "../styles/Contact.css";
import { BASE_URL } from '../../config';

const Contact = () => {
  const [contactData, setContactData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [now, setNow] = useState(new Date());
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const fetchContactData = async () => {
      try {
        const token = localStorage.getItem('partnerToken');
        const response = await fetch(`${BASE_URL}/api/partners/contact`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        const data = await response.json();
        
        if (data.success) {
          setContactData(data.contact);
        } else {
          setError(data.message || 'Failed to fetch contact data');
        }
      } catch (err) {
        console.error(err);
        setError('An error occurred while fetching contact data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchContactData();
  }, []);

  // Function to validate password strength
  const validatePassword = (password) => {
    const errors = [];
    
    // Check length
    if (password.length < 8) {
      errors.push("at least 8 characters");
    }
    
    // Check for uppercase letter
    if (!/[A-Z]/.test(password)) {
      errors.push("at least one uppercase letter");
    }
    
    // Check for lowercase letter
    if (!/[a-z]/.test(password)) {
      errors.push("at least one lowercase letter");
    }
    
    // Check for number
    if (!/[0-9]/.test(password)) {
      errors.push("at least one number");
    }
    
    // Check for special character
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push("at least one special character");
    }
    
    return errors;
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');
    
    // Check if current password and new password are the same
    if (passwordData.currentPassword === passwordData.newPassword) {
      setPasswordError("New password must be different from current password");
      return;
    }
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("New passwords don't match");
      return;
    }
    
    // Validate password strength
    const passwordValidationErrors = validatePassword(passwordData.newPassword);
    if (passwordValidationErrors.length > 0) {
      setPasswordError(`Password must contain ${passwordValidationErrors.join(', ')}`);
      return;
    }
    
    setPasswordLoading(true);
    
    try {
      const token = localStorage.getItem('partnerToken');
      const response = await fetch(`${BASE_URL}/api/partners/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setPasswordSuccess('Password changed successfully');
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setTimeout(() => {
          setShowPasswordModal(false);
          setPasswordSuccess('');
        }, 2000);
      } else {
        setPasswordError(data.message || 'Failed to change password');
      }
    } catch (err) {
      console.error(err);
      setPasswordError('An error occurred while changing password');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handlePasswordInputChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const togglePasswordModal = () => {
    setShowPasswordModal(!showPasswordModal);
    setPasswordError('');
    setPasswordSuccess('');
  };

  const formattedTime = new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(now);

  const contactDetails = [
    { icon: "fa-solid fa-envelope", label: "Email", value: contactData.email || "N/A" },
    { icon: "fa-solid fa-user", label: "Name", value: contactData.name || "N/A" },
    { icon: "fa-solid fa-phone", label: "Contact Mobile", value: contactData.phone || "N/A" },
    { icon: "fa-solid fa-building", label: "Registered Office", value: contactData.registeredOffice || "N/A" },
    { icon: "fa-solid fa-map-marker-alt", label: "Branch Office", value: contactData.branchOffice || "N/A" },
  ];

  if (loading) {
    return (
      <div className="contact-container">
        <div className="loading-spinner">Loading contact details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="contact-container">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="contact-container">
      <div className="header-banner">
        <div className="header-banner__left">
          <div className="header-banner__icon" aria-hidden>📞</div>
          <div>
            <div className="header-banner__title">Contact Details</div>
          </div>
        </div>
        <div className="header-banner__right desktop-only">
          <div className="time-chip">
            <span className="time-chip__dot" />
            {formattedTime}
          </div>
        </div>
      </div>

      <div className="contact-section">
        <div className="contact-card">
          <h2 className="contact-title">Contact Details</h2>
          <div className="contact-details">
            {contactDetails.map((detail, index) => (
              <div key={index} className="contact-detail">
                <i className={detail.icon}></i>
                <span>{detail.label}: {detail.value}</span>
              </div>
            ))}
          </div>
          
          <div className="change-password-section">
            <button 
              type="button"
              className="change-password-btn"
              onClick={togglePasswordModal}
            >
              <i className="fa-solid fa-key"></i> Change Password
            </button>
          </div>
        </div>
      </div>

      {showPasswordModal && (
        <div className="password-modal-overlay">
          <div className="password-modal">
            <div className="password-modal-header">
              <h3>Change Password</h3>
              <button 
                type="button"
                className="password-modal-close"
                onClick={togglePasswordModal}
              >
                &times;
              </button>
            </div>
            
            {passwordSuccess ? (
              <div className="password-success-message">{passwordSuccess}</div>
            ) : (
              <form onSubmit={handlePasswordChange}>
                <div className="password-form-group">
                  <label htmlFor="currentPassword">Current Password</label>
                  <input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordInputChange}
                    required
                  />
                </div>
                
                <div className="password-form-group">
                  <label htmlFor="newPassword">New Password</label>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordInputChange}
                    required
                  />
                  <div className="password-requirements">
                    Password must contain:
                    <ul>
                      <li>At least 8 characters</li>
                      <li>At least one uppercase letter</li>
                      <li>At least one lowercase letter</li>
                      <li>At least one number</li>
                      <li>At least one special character</li>
                    </ul>
                  </div>
                </div>
                
                <div className="password-form-group">
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordInputChange}
                    required
                  />
                </div>
                
                {passwordError && <div className="password-error-message">{passwordError}</div>}
                
                <div className="password-form-actions">
                  <button 
                    type="button" 
                    onClick={togglePasswordModal}
                    disabled={passwordLoading}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={passwordLoading}
                  >
                    {passwordLoading ? 'Changing...' : 'Change Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Contact;