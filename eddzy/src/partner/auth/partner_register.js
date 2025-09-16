import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

const PartnerRegister = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    companyName: "",
    companyType: "",
    gst: "",
    aadhaar: "",
    pan: "",
    companyPan: "",
    companyGst: "",
    bankName: "",
    accountNumber: "",
    ifsc: "",
    branch: "",
    email: "",
    password: "",
    confirmPassword: "",
    contactPerson: "",
    contactMobile: "",
    registeredOffice: "",
    branchOffice: "",
    commission: "",
    partnerReferenceNumber: ""
  });
  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState("company");
  const [verificationCode, setVerificationCode] = useState(null);
  const [userCode, setUserCode] = useState("");
  const [showVerification, setShowVerification] = useState(false);
  const [isCompanyValid, setIsCompanyValid] = useState(false);
  const [isBankValid, setIsBankValid] = useState(false);

  const validateTab = useCallback((tab) => {
    const newErrors = {};
    let isValid = true;
    if (tab === "company") {
      if (!formData.companyName) newErrors.companyName = "Company Name is required";
      if (!formData.companyType) newErrors.companyType = "Company Type is required";
      if (formData.gst && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formData.gst)) newErrors.gst = "Invalid GST format";
      if (formData.aadhaar && !/^\d{12}$/.test(formData.aadhaar)) newErrors.aadhaar = "Aadhaar must be 12 digits";
      if (formData.pan && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.pan)) newErrors.pan = "Invalid PAN format";
      if (formData.commission && (isNaN(formData.commission) || formData.commission < 0 || formData.commission > 100)) newErrors.commission = "Commission must be a number between 0 and 100";
      if (formData.partnerReferenceNumber && !/^[A-Z0-9]{6,12}$/.test(formData.partnerReferenceNumber)) newErrors.partnerReferenceNumber = "Partner Reference Number must be 6-12 alphanumeric characters";
      isValid = Object.keys(newErrors).length === 0 && formData.companyName && formData.companyType;
      setIsCompanyValid(isValid);
    } else if (tab === "bank") {
      if (formData.companyPan && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.companyPan)) newErrors.companyPan = "Invalid Company PAN format";
      if (formData.companyGst && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formData.companyGst)) newErrors.companyGst = "Invalid Company GST format";
      if (formData.accountNumber && !/^\d{9,18}$/.test(formData.accountNumber)) newErrors.accountNumber = "Account Number must be 9-18 digits";
      if (formData.ifsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifsc)) newErrors.ifsc = "Invalid IFSC format";
      isValid = Object.keys(newErrors).length === 0;
      setIsBankValid(isValid);
    } else if (tab === "contact") {
      if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Valid Email is required";
      if (!formData.password) newErrors.password = "Password is required";
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Passwords do not match";
      if (formData.contactMobile && !/^\d{10}$/.test(formData.contactMobile)) newErrors.contactMobile = "Mobile must be 10 digits";
      isValid = Object.keys(newErrors).length === 0 && formData.email && formData.password && formData.confirmPassword;
    }
    setErrors(newErrors);
    return isValid;
  }, [formData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: null }));
  };

  const handleTabChange = (tab) => {
    if (tab === activeTab) return;
    if (tab === "bank" && !isCompanyValid) {
      validateTab("company");
      return;
    }
    if (tab === "contact" && !isBankValid) {
      validateTab("bank");
      return;
    }
    setActiveTab(tab);
  };

  const handleNext = () => {
    if (validateTab(activeTab)) {
      if (activeTab === "company") setActiveTab("bank");
      else if (activeTab === "bank") setActiveTab("contact");
    }
  };

  const handleVerifyEmail = () => {
    if (validateTab("contact")) {
      const code = Math.floor(100000 + Math.random() * 900000);
      setVerificationCode(code);
      setShowVerification(true);
      alert("A verification code has been sent to your email. Check below for the code.");
    }
  };

  const handleVerify = (e) => {
    e.preventDefault();
    if (parseInt(userCode) === verificationCode) {
      localStorage.setItem("partnerUser", JSON.stringify(formData));
      alert("Verification successful! Registration complete. Please login.");
      navigate("/login");
    } else {
      alert("Invalid verification code. Please try again.");
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>📝 Partner Registration</h2>
        {!showVerification ? (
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
            <form style={styles.form}>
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
                    placeholder="GST Number"
                    value={formData.gst}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.gst ? "red" : "#ccc" }}
                  />
                  {errors.gst && <p style={styles.error}>{errors.gst}</p>}

                  <input
                    type="text"
                    name="aadhaar"
                    placeholder="Aadhaar Number"
                    value={formData.aadhaar}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.aadhaar ? "red" : "#ccc" }}
                  />
                  {errors.aadhaar && <p style={styles.error}>{errors.aadhaar}</p>}

                  <input
                    type="text"
                    name="pan"
                    placeholder="PAN Number"
                    value={formData.pan}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.pan ? "red" : "#ccc" }}
                  />
                  {errors.pan && <p style={styles.error}>{errors.pan}</p>}

                  <input
                    type="number"
                    name="commission"
                    placeholder="Commission (%)"
                    value={formData.commission}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.commission ? "red" : "#ccc" }}
                  />
                  {errors.commission && <p style={styles.error}>{errors.commission}</p>}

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
                    name="companyPan"
                    placeholder="Company PAN"
                    value={formData.companyPan}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.companyPan ? "red" : "#ccc" }}
                  />
                  {errors.companyPan && <p style={styles.error}>{errors.companyPan}</p>}

                  <input
                    type="text"
                    name="companyGst"
                    placeholder="Company GST"
                    value={formData.companyGst}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.companyGst ? "red" : "#ccc" }}
                  />
                  {errors.companyGst && <p style={styles.error}>{errors.companyGst}</p>}

                  <input
                    type="text"
                    name="bankName"
                    placeholder="Bank Name"
                    value={formData.bankName}
                    onChange={handleChange}
                    style={styles.input}
                  />

                  <input
                    type="text"
                    name="accountNumber"
                    placeholder="Account Number"
                    value={formData.accountNumber}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.accountNumber ? "red" : "#ccc" }}
                  />
                  {errors.accountNumber && <p style={styles.error}>{errors.accountNumber}</p>}

                  <input
                    type="text"
                    name="ifsc"
                    placeholder="IFSC Code"
                    value={formData.ifsc}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.ifsc ? "red" : "#ccc" }}
                  />
                  {errors.ifsc && <p style={styles.error}>{errors.ifsc}</p>}

                  <input
                    type="text"
                    name="branch"
                    placeholder="Branch"
                    value={formData.branch}
                    onChange={handleChange}
                    style={styles.input}
                  />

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
                  <input
                    type="email"
                    name="email"
                    placeholder="Email ID *"
                    value={formData.email}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.email ? "red" : "#ccc" }}
                    required
                  />
                  {errors.email && <p style={styles.error}>{errors.email}</p>}
                  {formData.email && !errors.email && (
                    <button type="button" style={styles.verifyButton} onClick={handleVerifyEmail}>
                      Verify Email
                    </button>
                  )}

                  <input
                    type="text"
                    name="contactPerson"
                    placeholder="Contact Person"
                    value={formData.contactPerson}
                    onChange={handleChange}
                    style={styles.input}
                  />

                  <input
                    type="text"
                    name="contactMobile"
                    placeholder="Contact Mobile"
                    value={formData.contactMobile}
                    onChange={handleChange}
                    style={{ ...styles.input, borderColor: errors.contactMobile ? "red" : "#ccc" }}
                  />
                  {errors.contactMobile && <p style={styles.error}>{errors.contactMobile}</p>}

                  <textarea
                    name="registeredOffice"
                    placeholder="Registered Office Address"
                    value={formData.registeredOffice}
                    onChange={handleChange}
                    style={styles.textarea}
                  />

                  <textarea
                    name="branchOffice"
                    placeholder="Branch Office Address"
                    value={formData.branchOffice}
                    onChange={handleChange}
                    style={styles.textarea}
                  />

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
                  </div>
                </>
              )}
            </form>
          </>
        ) : (
          <form style={styles.form} onSubmit={handleVerify}>
            {verificationCode && (
              <p style={styles.otpDisplay}>
                Your OTP: <strong>{verificationCode}</strong>
              </p>
            )}
            <input
              type="text"
              placeholder="Enter Verification Code"
              value={userCode}
              onChange={(e) => setUserCode(e.target.value)}
              style={styles.input}
              required
            />
            <button type="submit" style={styles.button}>Verify</button>
          </form>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    background: "#f5f5f5",
    padding: "20px",
  },
  card: {
    background: "#fff",
    padding: "30px",
    borderRadius: "10px",
    width: "100%",
    maxWidth: "600px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    textAlign: "center",
  },
  title: {
    marginBottom: "20px",
    color: "#333",
    fontSize: "24px",
    fontWeight: "600",
  },
  tabContainer: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "20px",
  },
  tab: {
    flex: 1,
    padding: "10px",
    border: "none",
    borderRadius: "6px",
    fontSize: "14px",
    cursor: "pointer",
    color: "#fff",
    margin: "0 5px",
    transition: "background 0.3s",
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
    transition: "border-color 0.3s",
  },
  textarea: {
    marginBottom: "15px",
    padding: "12px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    fontSize: "16px",
    minHeight: "80px",
    transition: "border-color 0.3s",
  },
  button: {
    padding: "12px",
    background: "#28a745",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "16px",
    cursor: "pointer",
    transition: "background 0.3s",
    margin: "10px 5px",
  },
  verifyButton: {
    padding: "12px",
    background: "#007bff",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "16px",
    cursor: "pointer",
    transition: "background 0.3s",
    marginBottom: "15px",
  },
  buttonGroup: {
    display: "flex",
    justifyContent: "space-between",
  },
  error: {
    color: "red",
    fontSize: "12px",
    marginTop: "-10px",
    marginBottom: "10px",
  },
  otpDisplay: {
    color: "#333",
    fontSize: "16px",
    marginBottom: "15px",
    backgroundColor: "#e8f0fe",
    padding: "10px",
    borderRadius: "6px",
  },
};

export default PartnerRegister;