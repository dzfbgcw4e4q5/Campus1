import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BASE_URL } from '../../config';

const PartnerRegister = () => {
  const [searchParams] = useSearchParams();
  const referralId = searchParams.get('referral');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    companyName: "",
    companyType: "",
    gst: "",
    aadhaar: "",
    pan: "",
    bankName: "",
    accountNumber: "",
    ifsc: "",
    branch: "",
    email: "",
    password: "",
    confirmPassword: "",
    contactName: "",
    contactMobile: "",
    registeredOffice: "",
    branchOffice: "",
    college_commissions: "",
    partnerReferenceNumber: "",
    name: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    country: "",
    zipCode: ""
  });

  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState("email");
  const [isCompanyValid, setIsCompanyValid] = useState(false);
  const [isBankValid, setIsBankValid] = useState(false);
  const [isContactValid, setIsContactValid] = useState(false);

  // Referral system states
  const [linkExpired, setLinkExpired] = useState(false);
  const [error, setError] = useState('');
  const [referralEmail, setReferralEmail] = useState('');
  const [loading, setLoading] = useState(false);

  // Email verification states
  const [emailVerified, setEmailVerified] = useState(false);
  const [showVerificationInput, setShowVerificationInput] = useState(false);
  const [userVerificationCode, setUserVerificationCode] = useState('');
  const [emailVerificationLoading, setEmailVerificationLoading] = useState(false);

  // Debounce timer
  const debounceRef = useRef(null);

  // Check referral link validity on component mount
  useEffect(() => {
    if (!referralId) {
      setError('Invalid referral link');
      setLinkExpired(true);
    } else {
      checkLinkValidity();
    }
    // cleanup debounce on unmount
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [referralId]);

  const checkLinkValidity = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/partners/check-link?referralId=${referralId}`);
      const data = await response.json();

      if (!data.success) {
        setLinkExpired(true);
        setError(data.message || 'This link has expired or is invalid');
      } else {
        setReferralEmail(data.email);
        setFormData(prev => ({
          ...prev,
          email: data.email,
          partnerReferenceNumber: referralId
        }));
      }
    } catch (err) {
      setLinkExpired(true);
      setError('Unable to verify link status');
    }
  };

  // Function to check field uniqueness
  const checkFieldUniqueness = async (fieldName, value) => {
    if (!value || value.trim() === '' || value.length < 3) return true;

    try {
      const response = await fetch(`${BASE_URL}/api/partners/check-field-unique`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ field: fieldName, value })
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => null);
        console.error('Uniqueness check failed', errBody);
        return false;
      }

      const data = await response.json();
      if (!data.unique) {
        const friendly =
          fieldName === 'gst' ? 'GST Number' :
          fieldName === 'pan' ? 'PAN Number' :
          fieldName === 'aadhaar' ? 'Aadhaar Number' :
          fieldName === 'accountNumber' ? 'Account Number' :
          fieldName === 'contactMobile' ? 'Mobile Number' : 'Field';

        setErrors(prev => ({ ...prev, [fieldName]: `${friendly} is already registered` }));
        return false;
      } else {
        setErrors(prev => ({ ...prev, [fieldName]: null }));
        return true;
      }
    } catch (err) {
      console.error('Error checking field uniqueness:', err);
      setErrors(prev => ({ ...prev, [fieldName]: 'Unable to verify uniqueness right now' }));
      return false;
    }
  };

  // New helper to validate company-level unique fields before moving to Bank tab
  const checkCompanyUniqueFields = async () => {
    const aadhaarOk = await checkFieldUniqueness('aadhaar', formData.aadhaar);
    const panOk = await checkFieldUniqueness('pan', formData.pan);
    return aadhaarOk && panOk;
  };

  // Define fields for each tab
  const tabFields = {
    email: [],
    company: ['companyName', 'companyType', 'gst', 'aadhaar', 'pan', 'partnerReferenceNumber'],
    bank: ['bankName', 'accountNumber', 'ifsc', 'branch'],
    contact: ['email', 'password', 'confirmPassword', 'contactName', 'contactMobile', 'registeredOffice', 'branchOffice']
  };

  const validateTab = useCallback((tab) => {
    const newErrors = {};
    let isValid = true;

    if (tab === "company") {
      if (!formData.companyName) newErrors.companyName = "Company Name is required";
      if (!formData.companyType) newErrors.companyType = "Company Type is required";
      if (formData.gst && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formData.gst)) newErrors.gst = "Invalid GST format";

      if (!formData.aadhaar) newErrors.aadhaar = "Aadhaar is required";
      else if (!/^\d{12}$/.test(formData.aadhaar)) newErrors.aadhaar = "Aadhaar must be 12 digits";

      if (!formData.pan) newErrors.pan = "PAN is required";
      else if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.pan)) newErrors.pan = "Invalid PAN format";

      isValid = Object.keys(newErrors).length === 0 &&
                formData.companyName && formData.companyType &&
                formData.aadhaar && formData.pan;

      setIsCompanyValid(isValid);
    }
    else if (tab === "bank") {
      if (!formData.bankName) newErrors.bankName = "Bank Name is required";
      if (!formData.accountNumber) newErrors.accountNumber = "Account Number is required";
      else if (!/^\d{10,16}$/.test(formData.accountNumber)) newErrors.accountNumber = "Account Number must be 10-16 digits";
      if (!formData.ifsc) newErrors.ifsc = "IFSC is required";
      else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifsc)) newErrors.ifsc = "Invalid IFSC format";
      if (!formData.branch) newErrors.branch = "Branch is required";

      isValid = Object.keys(newErrors).length === 0 &&
                formData.bankName && formData.accountNumber &&
                formData.ifsc && formData.branch;

      setIsBankValid(isValid);
    }
    else if (tab === "contact") {
      if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Valid Email is required";

      if (!formData.password) {
        newErrors.password = "Password is required";
      } else if (formData.password.length < 8) {
        newErrors.password = "Password must be at least 8 characters";
      } else if (!/[A-Z]/.test(formData.password)) {
        newErrors.password = "Password must contain at least one uppercase letter";
      } else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password)) {
        newErrors.password = "Password must contain at least one special character";
      }

      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Passwords do not match";
      if (!formData.contactName) newErrors.contactName = "Contact Name is required";
      else if (!/^[a-zA-Z\s]+$/.test(formData.contactName)) newErrors.contactName = "Contact Name should contain only alphabets and spaces";

      if (!formData.contactMobile) newErrors.contactMobile = "Contact Mobile is required";
      else if (!/^\d{10}$/.test(formData.contactMobile)) newErrors.contactMobile = "Mobile must be exactly 10 digits";

      if (!formData.registeredOffice) newErrors.registeredOffice = "Registered Office is required";
      if (!formData.branchOffice) newErrors.branchOffice = "Branch Office is required";

      isValid = Object.keys(newErrors).length === 0 &&
                formData.email && formData.password && formData.confirmPassword &&
                formData.contactName && formData.contactMobile &&
                formData.registeredOffice && formData.branchOffice;

      setIsContactValid(isValid);
    }

    // Clear errors for this tab, then apply new ones
    const cleared = { ...errors };
    tabFields[tab].forEach(field => { delete cleared[field]; });
    setErrors({ ...cleared, ...newErrors });

    return isValid;
  }, [formData, errors]);

  // Validate current tab whenever formData or activeTab changes
  useEffect(() => {
    validateTab(activeTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData, activeTab]);

  const validateAllTabs = useCallback(() => {
    const companyValid = validateTab("company");
    const bankValid = validateTab("bank");
    const contactValid = validateTab("contact");

    setIsCompanyValid(companyValid);
    setIsBankValid(bankValid);
    setIsContactValid(contactValid);

    return companyValid && bankValid && contactValid;
  }, [validateTab]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setError('');

    if (name === 'contactMobile') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
      setFormData(prev => ({ ...prev, [name]: digitsOnly }));
      setErrors(prev => ({ ...prev, [name]: null }));

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        checkFieldUniqueness(name, digitsOnly);
      }, 500);

      if (tabFields.contact.includes(name)) validateTab("contact");
      if (activeTab === "contact") validateAllTabs();
      return;
    }

    if (name === 'contactName') {
      // Only allow alphabetic characters and spaces for contact name
      const alphabeticOnly = value.replace(/[^a-zA-Z\s]/g, '').replace(/\s+/g, ' ');
      setFormData(prev => ({ ...prev, [name]: alphabeticOnly }));
      setErrors(prev => ({ ...prev, [name]: null }));

      if (tabFields.contact.includes(name)) validateTab("contact");
      if (activeTab === "contact") validateAllTabs();
      return;
    }

    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: null }));

    if (['gst', 'pan', 'aadhaar', 'accountNumber'].includes(name)) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        checkFieldUniqueness(name, value);
      }, 500);
    }

    if (tabFields.company.includes(name)) {
      validateTab("company");
    } else if (tabFields.bank.includes(name)) {
      validateTab("bank");
    } else if (tabFields.contact.includes(name)) {
      validateTab("contact");
    }

    if (activeTab === "contact") validateAllTabs();
  };

  const handleTabChange = async (tab) => {
    if (tab === activeTab) return;
    if (!emailVerified) return;

    const currentTabValid = validateTab(activeTab);
    const hasErrors = tabFields[activeTab].some(field => errors[field]);

    if (activeTab === "company" && (tab === "bank" || tab === "contact")) {
      if (!currentTabValid || hasErrors) return;
      const unique = await checkCompanyUniqueFields();
      if (!unique) {
        setError("Please resolve duplicate Aadhaar/PAN before switching tabs.");
        return;
      }
    }

    if (activeTab === "bank" && tab === "contact") {
      if (!currentTabValid || hasErrors) return;
      const accountOk = await checkFieldUniqueness('accountNumber', formData.accountNumber);
      if (!accountOk) {
        setError("Account number already linked with another partner.");
        return;
      }
    }

    if (!currentTabValid || hasErrors) return;
    setActiveTab(tab);
    validateTab(tab);
    if (tab === "contact") validateAllTabs();
  };

  const handleNext = async () => {
    const currentTabValid = validateTab(activeTab);
    const hasErrors = tabFields[activeTab].some(field => errors[field]);
    if (!currentTabValid || hasErrors) return;

    if (activeTab === "company") {
      const unique = await checkCompanyUniqueFields();
      if (!unique) {
        setError("Please resolve duplicate Aadhaar/PAN before continuing.");
        return;
      }
      setActiveTab("bank");
    } else if (activeTab === "bank") {
      const accountOk = await checkFieldUniqueness('accountNumber', formData.accountNumber);
      if (!accountOk) {
        setError("Account number already linked with another partner.");
        return;
      }
      setActiveTab("contact");
    }
  };

  const sendVerificationEmail = async () => {
  if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    setErrors(prev => ({ ...prev, email: "Valid Email is required" }));
    return;
  }

  setEmailVerificationLoading(true);
  setError('');
  try {
    // First check if email already exists in the system
    const checkResponse = await fetch(`${BASE_URL}/api/auth/check-email-existence?email=${encodeURIComponent(formData.email)}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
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
    
    // If email doesn't exist, proceed with sending verification email
    const response = await fetch(`${BASE_URL}/api/partners/verify-email?referralId=${referralId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: formData.email })
    });
    
    const data = await response.json();
    
    if (data.success) {
      setShowVerificationInput(true);
      setError('');
    } else {
      setError(data.message || 'Failed to send verification email');
    }
  } catch (err) {
    console.error('Error in sendVerificationEmail:', err);
    setError('An error occurred while sending verification email');
  } finally {
    setEmailVerificationLoading(false);
  }
};

  const verifyEmailCode = async () => {
    setError('');
    try {
      const response = await fetch(`${BASE_URL}/api/partners/verify-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, code: userVerificationCode })
      });
      const data = await response.json();
      if (data.success) {
        setEmailVerified(true);
        setShowVerificationInput(false);
        setUserVerificationCode('');
        setActiveTab("company");
      } else {
        setError(data.message || 'Invalid verification code');
      }
    } catch {
      setError('An error occurred while verifying the code');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const allValid = validateAllTabs();
    const companyErrors = tabFields.company.some(field => errors[field]);
    const bankErrors = tabFields.bank.some(field => errors[field]);
    const contactErrors = tabFields.contact.some(field => errors[field]);

    if (!allValid || companyErrors || bankErrors || contactErrors) {
      setError("Please complete all required fields correctly before registering.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/partners/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.contactName || formData.companyName,
          email: formData.email,
          phone: formData.contactMobile,
          address: formData.registeredOffice || formData.address,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          zipCode: formData.zipCode,
          referralId,
          password: formData.password,
          companyName: formData.companyName,
          companyType: formData.companyType,
          gst: formData.gst,
          aadhaar: formData.aadhaar,
          pan: formData.pan,
          bankName: formData.bankName,
          accountNumber: formData.accountNumber,
          ifsc: formData.ifsc,
          branch: formData.branch,
          contactName: formData.contactName,
          contactMobile: formData.contactMobile,
          registeredOffice: formData.registeredOffice,
          branchOffice: formData.branchOffice,
          college_commissions: [],
          partnerReferenceNumber: formData.partnerReferenceNumber
        })
      });

      const data = await response.json();
      if (data.success) {
        alert("Registration successful! Please login.");
        navigate("/partner/login");
      } else {
        if (data.duplicateFields && data.duplicateFields.length > 0) {
          const newErrors = {};
          data.duplicateFields.forEach(field => {
            if (field === 'GST') newErrors.gst = "GST Number is already registered";
            if (field === 'PAN') newErrors.pan = "PAN Number is already registered";
            if (field === 'Aadhaar') newErrors.aadhaar = "Aadhaar Number is already registered";
            if (field === 'Bank Account') newErrors.accountNumber = "Bank Account Number is already registered";
            if (field === 'Mobile Number') newErrors.contactMobile = "Mobile Number is already registered";
          });
          setErrors(newErrors);
          setError(data.message || 'Registration failed due to duplicate information');
        } else {
          setError(data.message || 'Registration failed');
        }
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (linkExpired) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <h2 style={styles.title}>Link Expired</h2>
          <p style={styles.error}>{error}</p>
          <button style={styles.button} onClick={() => navigate('/')}>
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>📝 Partner Registration</h2>
        {error && <p style={styles.error}>{error}</p>}

        {!emailVerified && (
          <div style={styles.verificationContainer}>
            <div style={styles.emailContainer}>
              <input
                type="email"
                name="email"
                placeholder="Email ID *"
                value={formData.email}
                style={{ ...styles.input, borderColor: errors.email ? "red" : "#ccc", backgroundColor: '#f0f0f0' }}
                readOnly
              />
              {emailVerified && <span style={styles.verifiedBadge}>✓ Verified</span>}
              {errors.email && <p style={styles.error}>{errors.email}</p>}
            </div>
            <p style={styles.infoText}>This email is associated with your referral invitation</p>

            {!showVerificationInput ? (
              <button
                type="button"
                style={styles.verifyButton}
                onClick={sendVerificationEmail}
                disabled={emailVerificationLoading || !formData.email}
              >
                {emailVerificationLoading ? 'Sending...' : 'Verify Email'}
              </button>
            ) : (
              <>
                <p>Enter the verification code sent to your email:</p>
                <input
                  type="text"
                  placeholder="Verification Code"
                  value={userVerificationCode}
                  onChange={(e) => setUserVerificationCode(e.target.value)}
                  style={styles.input}
                />
                <button type="button" style={styles.button} onClick={verifyEmailCode}>
                  Verify Code
                </button>
                <button
                  type="button"
                  style={{ ...styles.button, marginTop: '10px' }}
                  onClick={sendVerificationEmail}
                  disabled={emailVerificationLoading}
                >
                  {emailVerificationLoading ? 'Sending...' : 'Resend Code'}
                </button>
              </>
            )}
          </div>
        )}

        {emailVerified && (
          <>
            <div style={styles.tabContainer}>
              <button
                style={{ ...styles.tab, backgroundColor: activeTab === "company" ? "#28a745" : "#e0e0e0" }}
                onClick={() => handleTabChange("company")}
              >
                Company Details
              </button>
              <button
                style={{ ...styles.tab, backgroundColor: activeTab === "bank" ? "#28a745" : "#e0e0e0" }}
                onClick={() => handleTabChange("bank")}
                disabled={!isCompanyValid}
              >
                Bank Details
              </button>
              <button
                style={{ ...styles.tab, backgroundColor: activeTab === "contact" ? "#28a745" : "#e0e0e0" }}
                onClick={() => handleTabChange("contact")}
                disabled={!isBankValid}
              >
                Contact Details
              </button>
            </div>

            <form style={styles.form} onSubmit={handleSubmit}>
              {activeTab === "company" && (
                <>
                  <input
                    type="text"
                    name="companyName"
                    placeholder="Company Name *"
                    value={formData.companyName}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.companyName ? "red" : "#ccc" }}
                    required
                  />
                  {errors.companyName && <p style={styles.error}>{errors.companyName}</p>}

                  <select
                    name="companyType"
                    value={formData.companyType}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.companyType ? "red" : "#ccc" }}
                    required
                  >
                    <option value="">Select Company Type *</option>
                    <option value="Private Limited">Private Limited</option>
                    <option value="Public Limited">Public Limited</option>
                    <option value="LLP">LLP</option>
                    <option value="Partnership">Partnership</option>
                    <option value="Proprietorship">Proprietorship</option>
                  </select>
                  {errors.companyType && <p style={styles.error}>{errors.companyType}</p>}

                  <input
                    type="text"
                    name="gst"
                    placeholder="GST Number (Optional)"
                    value={formData.gst}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.gst ? "red" : "#ccc" }}
                  />
                  {errors.gst && <p style={styles.error}>{errors.gst}</p>}

                  <input
                    type="text"
                    name="aadhaar"
                    placeholder="Aadhaar Number *"
                    value={formData.aadhaar}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.aadhaar ? "red" : "#ccc" }}
                    required
                  />
                  {errors.aadhaar && <p style={styles.error}>{errors.aadhaar}</p>}

                  <input
                    type="text"
                    name="pan"
                    placeholder="PAN Number *"
                    value={formData.pan}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.pan ? "red" : "#ccc" }}
                    required
                  />
                  {errors.pan && <p style={styles.error}>{errors.pan}</p>}

                  <input
                    type="text"
                    name="partnerReferenceNumber"
                    placeholder="Partner Reference Number"
                    value={formData.partnerReferenceNumber}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.partnerReferenceNumber ? "red" : "#ccc" }}
                  />
                  {errors.partnerReferenceNumber && <p style={styles.error}>{errors.partnerReferenceNumber}</p>}

                  <button type="button" style={styles.button} onClick={handleNext}>
                    Next
                  </button>
                </>
              )}

              {activeTab === "bank" && (
                <>
                  <input
                    type="text"
                    name="bankName"
                    placeholder="Bank Name *"
                    value={formData.bankName}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.bankName ? "red" : "#ccc" }}
                    required
                  />
                  {errors.bankName && <p style={styles.error}>{errors.bankName}</p>}

                  <input
                    type="text"
                    name="accountNumber"
                    placeholder="Account Number *"
                    value={formData.accountNumber}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.accountNumber ? "red" : "#ccc" }}
                    required
                  />
                  {errors.accountNumber && <p style={styles.error}>{errors.accountNumber}</p>}

                  <input
                    type="text"
                    name="ifsc"
                    placeholder="IFSC Code *"
                    value={formData.ifsc}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.ifsc ? "red" : "#ccc" }}
                    required
                  />
                  {errors.ifsc && <p style={styles.error}>{errors.ifsc}</p>}

                  <input
                    type="text"
                    name="branch"
                    placeholder="Branch *"
                    value={formData.branch}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.branch ? "red" : "#ccc" }}
                    required
                  />
                  {errors.branch && <p style={styles.error}>{errors.branch}</p>}

                  <div style={styles.buttonGroup}>
                    <button type="button" style={styles.button} onClick={() => setActiveTab("company")}>
                      Back
                    </button>
                    <button type="button" style={styles.button} onClick={handleNext}>
                      Next
                    </button>
                  </div>
                </>
              )}

              {activeTab === "contact" && (
                <>
                  <div style={styles.emailContainer}>
                    <input
                      type="email"
                      name="email"
                      placeholder="Email ID *"
                      value={formData.email}
                      style={{ ...styles.input, borderColor: errors.email ? "red" : "#ccc", backgroundColor: '#f0f0f0' }}
                      readOnly
                    />
                    <span style={styles.verifiedBadge}>✓ Verified</span>
                    {errors.email && <p style={styles.error}>{errors.email}</p>}
                  </div>

                  <p style={styles.infoText}>This email is associated with your referral invitation</p>

                  <input
                    type="text"
                    name="contactName"
                    placeholder="Contact Name *"
                    value={formData.contactName}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.contactName ? "red" : "#ccc" }}
                    required
                  />
                  {errors.contactName && <p style={styles.error}>{errors.contactName}</p>}
                  <p style={styles.infoText}>Contact Name should contain only alphabets and spaces</p>

                  <input
                    type="tel"
                    name="contactMobile"
                    placeholder="Contact Mobile *"
                    value={formData.contactMobile}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.contactMobile ? "red" : "#ccc" }}
                    required
                  />
                  {errors.contactMobile && <p style={styles.error}>{errors.contactMobile}</p>}
                  <p style={styles.infoText}>Mobile number must be exactly 10 digits</p>

                  <textarea
                    name="registeredOffice"
                    placeholder="Registered Office Address *"
                    value={formData.registeredOffice}
                    onChange={handleChange}
                    style={{ ...styles.textarea, borderColor: errors.registeredOffice ? "red" : "#ccc" }}
                    required
                  />
                  {errors.registeredOffice && <p style={styles.error}>{errors.registeredOffice}</p>}

                  <textarea
                    name="branchOffice"
                    placeholder="Branch Office Address *"
                    value={formData.branchOffice}
                    onChange={handleChange}
                    style={{ ...styles.textarea, borderColor: errors.branchOffice ? "red" : "#ccc" }}
                    required
                  />
                  {errors.branchOffice && <p style={styles.error}>{errors.branchOffice}</p>}

                  <input
                    type="password"
                    name="password"
                    placeholder="Password *"
                    value={formData.password}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.password ? "red" : "#ccc" }}
                    required
                  />
                  {errors.password && <p style={styles.error}>{errors.password}</p>}
                  <p style={styles.infoText}>Password must be at least 8 characters with one uppercase letter and one special character</p>

                  <input
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm Password *"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.confirmPassword ? "red" : "#ccc" }}
                    required
                  />
                  {errors.confirmPassword && <p style={styles.error}>{errors.confirmPassword}</p>}

                  <div style={styles.buttonGroup}>
                    <button type="button" style={styles.button} onClick={() => setActiveTab("bank")}>
                      Back
                    </button>
                    <button
                      type="submit"
                      style={{ ...styles.button, ...(!isContactValid ? styles.disabledButton : {}) }}
                      disabled={!isContactValid || loading}
                    >
                      {loading ? 'Registering...' : 'Register'}
                    </button>
                  </div>
                </>
              )}
            </form>
          </>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#f5f5f5", padding: "20px" },
  card: { background: "#fff", padding: "30px", borderRadius: "10px", width: "100%", maxWidth: "600px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", textAlign: "center" },
  title: { marginBottom: "20px", color: "#333", fontSize: "24px", fontWeight: "600" },
  tabContainer: { display: "flex", justifyContent: "space-between", marginBottom: "20px" },
  tab: { flex: 1, padding: "10px", border: "none", borderRadius: "6px", fontSize: "14px", cursor: "pointer", color: "#fff", margin: "0 5px", transition: "background 0.3s" },
  form: { display: "flex", flexDirection: "column" },
  input: { marginBottom: "15px", padding: "12px", border: "1px solid #ccc", borderRadius: "6px", fontSize: "16px", transition: "border-color 0.3s" },
  textarea: { marginBottom: "15px", padding: "12px", border: "1px solid #ccc", borderRadius: "6px", fontSize: "16px", minHeight: "80px", transition: "border-color 0.3s" },
  button: { padding: "12px", background: "#28a745", color: "#fff", border: "none", borderRadius: "6px", fontSize: "16px", cursor: "pointer", transition: "background 0.3s", margin: "10px 5px" },
  disabledButton: { background: "#cccccc", cursor: "not-allowed" },
  verifyButton: { padding: "12px", background: "#007bff", color: "#fff", border: "none", borderRadius: "6px", fontSize: "16px", cursor: "pointer", transition: "background 0.3s", marginTop: "5px" },
  buttonGroup: { display: "flex", justifyContent: "space-between" },
  error: { color: "red", fontSize: "14px", marginTop: "10px", marginBottom: "10px" },
  infoText: { color: "#007bff", fontSize: "12px", marginTop: "-10px", marginBottom: "10px" },
  emailContainer: { position: "relative", marginBottom: "15px" },
  verifiedBadge: { position: "absolute", right: "10px", top: "40px", color: "#28a745", fontWeight: "bold" },
  verificationContainer: { backgroundColor: "#f8f9fa", padding: "15px", borderRadius: "6px", marginBottom: "15px" },
};

export default PartnerRegister;