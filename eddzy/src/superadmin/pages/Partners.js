import React, { useState, useEffect } from 'react';
import { Card, Button, Table, Spinner, Alert, Modal, Form, Tabs, Tab, FormControl, InputGroup, Dropdown, ListGroup, Badge, Row, Col, Container } from 'react-bootstrap';
import { FaEnvelope, FaCopy, FaExternalLinkAlt, FaEdit, FaPlus, FaTrash, FaSearch, FaEye, FaInfinity, FaCheck } from 'react-icons/fa';
import { BASE_URL } from '../../config';

const Partners = () => {
  const [partners, setPartners] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [referralLink, setReferralLink] = useState('');
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [editingPartner, setEditingPartner] = useState({});
  const [editingPayment, setEditingPayment] = useState({});
  const [activeTab, setActiveTab] = useState('partners');
  const [isEditingPayment, setIsEditingPayment] = useState(false);
  const [partnerSearch, setPartnerSearch] = useState('');
  const [checkingPartnerEmail, setCheckingPartnerEmail] = useState(false);
  const [filteredPartners, setFilteredPartners] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [showPartnerDropdown, setShowPartnerDropdown] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState({});
  const [viewingPartner, setViewingPartner] = useState(null);
  const [partnerDashboardData, setPartnerDashboardData] = useState({ partnerId: "", commission: 0 });
  const [partnerStudents, setPartnerStudents] = useState([]);
  const [partnerPayments, setPartnerPayments] = useState([]);
  const [partnerLoading, setPartnerLoading] = useState(true);
  
  // New state for college assignment
  const [colleges, setColleges] = useState([]);
  const [selectedColleges, setSelectedColleges] = useState([]);
  const [collegeRanges, setCollegeRanges] = useState({});
  const [showCollegeDropdown, setShowCollegeDropdown] = useState(false);
  const [collegeSearch, setCollegeSearch] = useState('');
  const [filteredColleges, setFilteredColleges] = useState([]);

  // Form validation state
  const [formErrors, setFormErrors] = useState({});
  const [checkingDuplicates, setCheckingDuplicates] = useState({});
  const [duplicateErrors, setDuplicateErrors] = useState({});

  // Add state for referral ID validation
  const [referralIdValidating, setReferralIdValidating] = useState(false);
  const [referralIdError, setReferralIdError] = useState('');
  const [transactionIdError, setTransactionIdError] = useState('');

  // Payment form state
  const [paymentForm, setPaymentForm] = useState({
    transactionId: '',
    accountName: '',
    month: '',
    method: 'UPI',
    amount: '',
    status: 'Pending',
    date: new Date().toISOString().split('T')[0],
    partnerId: '',
    partnerEmail: '',
    partnerReferralId: ''
  });

  // New: validation errors for payment form
  const [paymentFormErrors, setPaymentFormErrors] = useState({});

  // New state for payment calculation
  const [totalPartnerAmount, setTotalPartnerAmount] = useState(0);
  const [paidAmount, setPaidAmount] = useState('');
  const [balanceAmount, setBalanceAmount] = useState(0);
  const [paymentStudentsLoading, setPaymentStudentsLoading] = useState(false);
  const [paymentPartnerStudents, setPaymentPartnerStudents] = useState([]);

  // Function to get auth token
  const getAuthToken = () => {
    return localStorage.getItem('adminToken');
  };

  // Validation functions
  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validateAadhaar = (aadhaar) => {
    const re = /^\d{12}$/;
    return re.test(aadhaar);
  };

  const validatePAN = (pan) => {
    const re = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    return re.test(pan);
  };

  const validateMobile = (mobile) => {
    const re = /^\d{10}$/;
    return re.test(mobile);
  };

  const validateIFSC = (ifsc) => {
    const re = /^[A-Z]{4}[0-9]{7}$/;
    return re.test(ifsc);
  };

  const validateAccountNumber = (accountNumber) => {
    // Account numbers are typically 9-18 digits
    const re = /^\d{9,18}$/;
    return re.test(accountNumber);
  };

  // Function to check if a field value is already taken
  const checkFieldDuplicate = async (field, value) => {
    if (!value || value === editingPartner[field]) return;
    
    setCheckingDuplicates(prev => ({ ...prev, [field]: true }));
    
    try {
      const token = getAuthToken();
      const response = await fetch(`${BASE_URL}/api/partners/check-field-duplicate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          field, 
          value, 
          excludeId: editingPartner.id 
        })
      });
      
      const data = await response.json();
      
      if (!data.unique) {
        setDuplicateErrors(prev => ({
          ...prev,
          [field]: `${field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1')} is already registered with another partner`
        }));
      } else {
        setDuplicateErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[field];
          return newErrors;
        });
      }
    } catch (err) {
      console.error('Error checking duplicate:', err);
    } finally {
      setCheckingDuplicates(prev => ({ ...prev, [field]: false }));
    }
  };

  // Add function to check referral ID uniqueness
  const checkReferralIdUnique = async (referralId) => {
    if (!referralId) {
      setReferralIdError('');
      return true;
    }
    
    setReferralIdValidating(true);
    try {
      const token = getAuthToken();
      const response = await fetch(`${BASE_URL}/api/partners/check-referral-id-unique`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          referralId, 
          partnerId: editingPartner.id 
        })
      });
      
      const data = await response.json();
      if (data.success) {
        setReferralIdError(data.unique ? '' : data.message);
        return data.unique;
      }
    } catch (err) {
      console.error('Error checking referral ID:', err);
    } finally {
      setReferralIdValidating(false);
    }
    return false;
  };

  const validateForm = () => {
    const errors = {};
    
    if (!editingPartner.name || editingPartner.name.trim() === '') {
      errors.name = 'Name is required';
    } else if (!/^[A-Za-z\s]+$/.test(editingPartner.name.trim())) {
      errors.name = 'Name should contain only letters and spaces';
    } else if (editingPartner.name.trim().length < 3) {
      errors.name = 'Name must be at least 3 characters long';
    }
    
    if (!editingPartner.email || editingPartner.email.trim() === '') {
      errors.email = 'Email is required';
    } else if (!validateEmail(editingPartner.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (!editingPartner.phone || editingPartner.phone.trim() === '') {
      errors.phone = 'Phone is required';
    } else if (!validateMobile(editingPartner.phone)) {
      errors.phone = 'Phone number must be exactly 10 digits';
    }
    
    if (editingPartner.aadhaar && !validateAadhaar(editingPartner.aadhaar)) {
      errors.aadhaar = 'Aadhaar must be exactly 12 digits';
    }
    
    if (editingPartner.pan && !validatePAN(editingPartner.pan)) {
      errors.pan = 'PAN must be in the format ABCDE1234F';
    }
    
    if (editingPartner.ifsc && !validateIFSC(editingPartner.ifsc)) {
      errors.ifsc = 'IFSC must be in the format ABCD0123456';
    }
    
    if (editingPartner.account_number && !validateAccountNumber(editingPartner.account_number)) {
      errors.account_number = 'Account number must be 9-18 digits';
    }
    
    // Check for duplicate errors
    Object.keys(duplicateErrors).forEach(field => {
      if (duplicateErrors[field]) {
        errors[field] = duplicateErrors[field];
      }
    });
    
    // Check for referral ID error
    if (referralIdError) {
      errors.referral_id = referralIdError;
    }

      if (editingPartner.newPassword) {
          const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

          if (!passwordRegex.test(editingPartner.newPassword)) {
            errors.newPassword = 'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.';
          }
          
          if (!editingPartner.confirmPassword) {
            errors.confirmPassword = 'Please confirm your password';
          } else if (editingPartner.newPassword !== editingPartner.confirmPassword) {
            errors.confirmPassword = 'Passwords do not match';
          }
        } else if (editingPartner.confirmPassword) {
          errors.newPassword = 'Please enter a new password';
        }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  useEffect(() => {
    fetchPartners();
    fetchPayments();
    fetchColleges();
  }, []);

  useEffect(() => {
    // Filter partners based on search term
    if (partnerSearch) {
      const filtered = partners.filter(partner => 
        partner.name.toLowerCase().includes(partnerSearch.toLowerCase()) ||
        partner.email.toLowerCase().includes(partnerSearch.toLowerCase()) ||
        partner.referral_id.toLowerCase().includes(partnerSearch.toLowerCase())
      );
      setFilteredPartners(filtered);
    } else {
      setFilteredPartners(partners);
    }
  }, [partnerSearch, partners]);

  useEffect(() => {
    // Filter colleges based on search term
    if (collegeSearch) {
      const filtered = colleges.filter(college => 
        college.name.toLowerCase().includes(collegeSearch.toLowerCase())
      );
      setFilteredColleges(filtered);
    } else {
      setFilteredColleges(colleges);
    }
  }, [collegeSearch, colleges]);

  const fetchColleges = async () => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${BASE_URL}/api/colleges`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setColleges(data.colleges);
        setFilteredColleges(data.colleges);
      } else {
        setError(data.message || 'Failed to fetch colleges');
      }
    } catch (err) {
      setError('An error occurred while fetching colleges');
    }
  };

  const fetchPartners = async () => {
    setLoading(true);
    try {
      const token = getAuthToken();
      const response = await fetch(`${BASE_URL}/api/partners`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        // Parse college_commissions for each partner
        const partnersWithParsedColleges = data.partners.map(partner => {
          if (partner.college_commissions) {
            try {
              partner.college_commissions = typeof partner.college_commissions === 'string' 
                ? JSON.parse(partner.college_commissions) 
                : partner.college_commissions;
            } catch (e) {
              console.error('Error parsing college commissions JSON:', e);
              partner.college_commissions = [];
            }
          } else {
            partner.college_commissions = [];
          }
          return partner;
        });
        
        setPartners(partnersWithParsedColleges);
        setFilteredPartners(partnersWithParsedColleges);
        
        // Initialize updating status for each partner
        const initialUpdatingStatus = {};
        partnersWithParsedColleges.forEach(partner => {
          initialUpdatingStatus[partner.id] = false;
        });
        setUpdatingStatus(initialUpdatingStatus);
      } else {
        setError(data.message || 'Failed to fetch partners');
      }
    } catch (err) {
      setError('An error occurred while fetching partners');
    } finally {
      setLoading(false);
    }
  };

  const fetchPayments = async () => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${BASE_URL}/api/partners/payments`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setPayments(data.payments);
      } else {
        setError(data.message || 'Failed to fetch payments');
      }
    } catch (err) {
      setError('An error occurred while fetching payments');
    }
  };

  const checkEmailInDb = async (email) => {
    if (!email) return false;
    setCheckingPartnerEmail(true);
    try {
      const resp = await fetch(`${BASE_URL}/api/programs/check-email?email=${encodeURIComponent(email)}`);
      const data = await resp.json();
      setCheckingPartnerEmail(false);
      return data.exists;
    } catch (e) {
      setCheckingPartnerEmail(false);
      return false;
    }
  };

  const sendReferralEmail = async (e) => {
    e.preventDefault();
    if (!email) return;
    // Check for duplicate email before sending
    if (await checkEmailInDb(email)) {
      setError('Email already exists in the system');
      return;
    }
    setEmailLoading(true);
    try {
      const token = getAuthToken();
      const response = await fetch(`${BASE_URL}/api/partners/send-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (data.success) {
        setReferralLink(data.registrationLink);
        setShowEmailModal(false);
        setShowLinkModal(true);
        setCopied(false);
        setEmail('');
      } else {
        setError(data.message || 'Failed to send referral email');
      }
    } catch (err) {
      setError('An error occurred while sending referral email');
    } finally {
      setEmailLoading(false);
    }
  };

  // Function to generate month options for dropdown
  const getMonthOptions = () => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    return months.map((month, index) => (
      <option key={index} value={month}>
        {month}
      </option>
    ));
  };

  // Helper: Get month number from month name
  const getMonthNumber = (monthName) => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months.indexOf(monthName) + 1;
  };

  const checkTransactionIdDuplicate = (transactionId, excludeId = null) => {
  if (!transactionId) return false;
  return payments.some(payment => 
    payment.transaction_id === transactionId && payment.id !== excludeId
  );
};

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEditClick = (partner) => {
    setEditingPartner(partner);
    
    // Initialize college selection and ranges
    const selectedIds = [];
    const ranges = {};
    
    if (partner.college_commissions && partner.college_commissions.length > 0) {
      partner.college_commissions.forEach(college => {
        selectedIds.push(college.collegeId);
        if (college.commissionRanges && college.commissionRanges.length > 0) {
          ranges[college.collegeId] = college.commissionRanges.map(range => ({
            range: `${range.min}:${range.max || '∞'}`,
            commission: range.commission.toString()
          }));
        }
      });
    }
    
    setSelectedColleges(selectedIds);
    setCollegeRanges(ranges);
    
    // Clear form errors when opening the modal
    setFormErrors({});
    setDuplicateErrors({});
    setReferralIdError('');
    
    setShowEditModal(true);
  };

  const handleViewClick = async (partner) => {
    setViewingPartner(partner);
    setShowViewModal(true);
    setPartnerLoading(true);
    
    try {
      const adminToken = getAuthToken();
      
      // First, get a temporary token for this partner
      const tokenResponse = await fetch(`${BASE_URL}/api/partners/${partner.id}/temp-token`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      
      if (!tokenResponse.ok) {
        throw new Error('Failed to get partner token');
      }
      
      const tokenData = await tokenResponse.json();
      const partnerToken = tokenData.token;
      
      // Now use this token to fetch dashboard, student and payment data
      const [dashboardRes, studentsRes, paymentsRes] = await Promise.all([
        fetch(`${BASE_URL}/api/partners/dashboard`, {
          headers: { 'Authorization': `Bearer ${partnerToken}` }
        }),
        fetch(`${BASE_URL}/api/partners/students`, {
          headers: { 'Authorization': `Bearer ${partnerToken}` }
        }),
        fetch(`${BASE_URL}/api/partners/payments`, {
          headers: { 'Authorization': `Bearer ${partnerToken}` }
        })
      ]);

      const dashboardJson = await dashboardRes.json();
      const studentsJson = await studentsRes.json();
      const paymentsJson = await paymentsRes.json();

      if (dashboardJson.success) {
        setPartnerDashboardData(dashboardJson.dashboard);
      } else {
        setError(dashboardJson.message || 'Failed to fetch dashboard data');
      }
      
      if (studentsJson.success) {
        setPartnerStudents(studentsJson.students || []);
      } else {
        setError(studentsJson.message || 'Failed to fetch students');
      }

      if (paymentsJson.success) {
        setPartnerPayments(paymentsJson.payments || []);
      } else {
        setError(paymentsJson.message || 'Failed to fetch payments');
      }
    } catch (err) {
      console.error('Error fetching partner data:', err);
      setError('Failed to load partner data. Please try again.');
    } finally {
      setPartnerLoading(false);
    }
  };

const handleInputChange = (e) => {
  const { name, value } = e.target;
  setEditingPartner({
    ...editingPartner,
    [name]: value
  });
  
  // Clear error for this field when user starts typing
  if (formErrors[name]) {
    setFormErrors({
      ...formErrors,
      [name]: null
    });
  }
  
  // Clear duplicate error for this field when user starts typing
  if (duplicateErrors[name]) {
    setDuplicateErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[name];
      return newErrors;
    });
  }
  
  // Clear referral ID error when user starts typing
  if (name === 'referral_id' && referralIdError) {
    setReferralIdError('');
  }
  
  // Check for duplicates after user stops typing (debounced)
  const timeoutId = setTimeout(() => {
    if (['email', 'phone', 'aadhaar', 'gst', 'pan', 'account_number'].includes(name)) {
      checkFieldDuplicate(name, value);
    } else if (name === 'referral_id') {
      checkReferralIdUnique(value);
    }
  }, 500);
  
  // Clear previous timeout
  return () => clearTimeout(timeoutId);
};

  const updatePartner = async (e) => {
    e.preventDefault();
    
    // Validate form before submission
    if (!validateForm()) {
      return;
    }
    
    setEditLoading(true);
    
    try {
      const token = getAuthToken();
      
      // Format the college commissions data
      const formattedPartnerColleges = selectedColleges.map(collegeId => {
        const college = colleges.find(c => c.id === collegeId);
        return {
          collegeId,
          collegeName: college?.name || '',
          commissionRanges: (collegeRanges[collegeId] || []).map(range => {
            const [min, max] = range.range.split(':');
            return {
              min: parseInt(min) || 0,
              max: max === '∞' ? null : parseInt(max) || null,
              commission: parseFloat(range.commission) || 0
            };
          })
        };
      });
      
      // Prepare update data
      const updateData = {
        ...editingPartner,
        college_commissions: formattedPartnerColleges
      };
      
      // Use the correct endpoint with partner ID
      const response = await fetch(`${BASE_URL}/api/partners/${editingPartner.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updateData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Update the partners list with the new data
        setPartners(partners.map(p => 
          p.id === editingPartner.id ? { 
            ...editingPartner, 
            college_commissions: formattedPartnerColleges 
          } : p
        ));
        
        // Show success message
        alert('Partner updated successfully!');
        setShowEditModal(false);
      } else {
        // Display more detailed error message
        const errorMessage = data.message || 'Failed to update partner';
        setError(errorMessage);
        
        // Handle duplicate fields error specifically
        if (data.duplicateFields && data.duplicateFields.length > 0) {
          const duplicateFieldsMessage = data.duplicateFields.join(', ');
          alert(`Error: The following fields are already registered with another partner: ${duplicateFieldsMessage}`);
        } else {
          alert(`Error: ${errorMessage}`);
        }
      }
    } catch (err) {
      console.error('Update partner error:', err);
      setError('An error occurred while updating partner');
      alert('An unexpected error occurred. Please try again.');
    } finally {
      setEditLoading(false);
    }
  };

  // Handle status change
  const handleStatusChange = async (partnerId, newStatus) => {
    setUpdatingStatus(prev => ({ ...prev, [partnerId]: true }));
    
    try {
      const token = getAuthToken();
      const response = await fetch(`${BASE_URL}/api/partners/${partnerId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Update partner status in local state
        setPartners(partners.map(p => 
          p.id === partnerId ? { ...p, status: newStatus } : p
        ));
      } else {
        setError(data.message || 'Failed to update partner status');
      }
    } catch (err) {
      setError('An error occurred while updating partner status');
    } finally {
      setUpdatingStatus(prev => ({ ...prev, [partnerId]: false }));
    }
  };

const handlePaymentInputChange = (e) => {
  const { name, value } = e.target;

  setPaymentForm({
    ...paymentForm,
    [name]: value
  });
  
  // Clear specific transactionId error when user types
  if (name === "transactionId" && transactionIdError) {
    setTransactionIdError('');
  }

  // Clear specific payment form field error when user types
  if (paymentFormErrors[name]) {
    setPaymentFormErrors(prev => {
      const newErr = { ...prev };
      delete newErr[name];
      return newErr;
    });
  }
  
  // Handle status change to adjust paid amount
  if (name === "status") {
    if (value === "Failed") {
      // When status is failed, set paid amount to 0
      setPaidAmount("0");
    } else if (paidAmount === "0") {
      // When changing from failed to another status, reset paid amount
      setPaidAmount("");
    }
  }
  
  if (name === "transactionId") {
    if (value.trim() !== "") {
      setTransactionIdError("");
    }
  }
};


  const resetPaymentForm = () => {
    setPaymentForm({
      transactionId: '',
      accountName: '',
      month: '',
      method: 'UPI',
      amount: '',
      status: 'Pending',
      date: new Date().toISOString().split('T')[0],
      partnerId: '',
      partnerEmail: '',
      partnerReferralId: ''
    });
    setSelectedPartner(null);
    setIsEditingPayment(false);
    setTotalPartnerAmount(0);
    setPaidAmount('');
    setBalanceAmount(0);
    setPaymentPartnerStudents([]);
    setTransactionIdError('');
  };

  const handleAddPayment = () => {
    resetPaymentForm();
    setShowPaymentModal(true);
  };

  const handleEditPayment = async (payment) => {
    setEditingPayment(payment);
    
    // Format the date to YYYY-MM-DD for the date input
    const formattedDate = payment.date ? 
      (payment.date.includes('T') ? payment.date.split('T')[0] : payment.date) : 
      new Date().toISOString().split('T')[0];
    
    setPaymentForm({
      transactionId: payment.transaction_id,
      accountName: payment.account_name,
      month: payment.month,
      method: payment.method,
      amount: payment.amount,
      status: payment.status,
      date: formattedDate, // Use the formatted date
      partnerId: payment.partner_id,
      partnerEmail: payment.partner_email,
      partnerReferralId: payment.partner_referral_id
    });
    
    // Rest of the function remains the same...
    // Set selected partner if partner_id exists
    if (payment.partner_id) {
      const partner = partners.find(p => p.id === payment.partner_id);
      setSelectedPartner(partner);
      
      // Fetch students for this partner
      setPaymentStudentsLoading(true);
      try {
        const adminToken = getAuthToken();
        // Get a temp token for the partner
        const tokenResponse = await fetch(`${BASE_URL}/api/partners/${partner.id}/temp-token`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${adminToken}`
          }
        });
        if (!tokenResponse.ok) {
          throw new Error('Failed to get partner token');
        }
        const tokenData = await tokenResponse.json();
        const partnerToken = tokenData.token;
        
        // Fetch students for this partner
        const studentsRes = await fetch(`${BASE_URL}/api/partners/students`, {
          headers: { 'Authorization': `Bearer ${partnerToken}` }
        });
        const studentsJson = await studentsRes.json();
        
        let students = [];
        if (studentsJson.success) {
          students = studentsJson.students || [];
          setPaymentPartnerStudents(students);
        } else {
          setPaymentPartnerStudents([]);
        }
        
        // Calculate payment values
        if (partner && payment.month) {
          const total = computePartnerCommissionForMonth(partner, payment.month, students);
          const paid = computePaidForMonth(partner, payment.month, payment.id);
          setTotalPartnerAmount(total);
          setBalanceAmount(Math.max(0, total - paid));
          setPaidAmount(payment.paid_amount?.toString() || '');
        }
      } catch (err) {
        console.error('Error fetching partner students for payment:', err);
        setPaymentPartnerStudents([]);
        if (partner && payment.month) {
          setTotalPartnerAmount(0);
          setBalanceAmount(0);
          setPaidAmount('');
        }
      } finally {
        setPaymentStudentsLoading(false);
      }
    } else {
      setSelectedPartner(null);
      setPaymentPartnerStudents([]);
      setTotalPartnerAmount(0);
      setPaidAmount('');
      setBalanceAmount(0);
    }
    
    setIsEditingPayment(true);
    setShowPaymentModal(true);
    setTransactionIdError('');
  };

  const handleDeletePayment = async (paymentId) => {
    if (window.confirm('Are you sure you want to delete this payment?')) {
      try {
        const token = getAuthToken();
        const response = await fetch(`${BASE_URL}/api/partners/payments/${paymentId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        const data = await response.json();
        
        if (data.success) {
          setPayments(payments.filter(p => p.id !== paymentId));
        } else {
          setError(data.message || 'Failed to delete payment');
        }
      } catch (err) {
        setError('An error occurred while deleting payment');
      }
    }
  };

  const handlePartnerSelect = async (partner) => {
    setSelectedPartner(partner);
    setPaymentForm({
      ...paymentForm,
      partnerId: partner.id,
      partnerEmail: partner.email,
      partnerReferralId: partner.referral_id
    });
    setPartnerSearch('');
    setShowPartnerDropdown(false);
    
    // Fetch students for this partner
    setPaymentStudentsLoading(true);
    try {
      const adminToken = getAuthToken();
      // Get a temp token for the partner
      const tokenResponse = await fetch(`${BASE_URL}/api/partners/${partner.id}/temp-token`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (!tokenResponse.ok) {
        throw new Error('Failed to get partner token');
      }
      const tokenData = await tokenResponse.json();
      const partnerToken = tokenData.token;
      
      // Fetch students for this partner
      const studentsRes = await fetch(`${BASE_URL}/api/partners/students`, {
        headers: { 'Authorization': `Bearer ${partnerToken}` }
      });
      const studentsJson = await studentsRes.json();
      
      if (studentsJson.success) {
        setPaymentPartnerStudents(studentsJson.students || []);
      } else {
        setPaymentPartnerStudents([]);
      }
    } catch (err) {
      console.error('Error fetching partner students for payment:', err);
      setPaymentPartnerStudents([]);
    } finally {
      setPaymentStudentsLoading(false);
    }
  };

  // Compute total partner commission for selected partner and month
  const computePartnerCommissionForMonth = (partner, month, students = []) => {
    if (!partner || !month) return 0;
    
    // Use the provided students array, or if not provided, use the partnerStudents (for view modal)
    const studentsToUse = students.length > 0 ? students : partnerStudents;
    
    // Find all students for this partner and month
    const monthStudents = studentsToUse.filter(s => {
      const d = new Date(s.date_joined);
      return d.getMonth() + 1 === getMonthNumber(month) && d.getFullYear() === new Date().getFullYear();
    });
    
    // Sum the partnerAmount (which is the commission amount) for each student
    return monthStudents.reduce((sum, s) => sum + (Number(s.partnerAmount) || 0), 0);
  };

  // Compute total paid for this partner/month
  const computePaidForMonth = (partner, month, excludePaymentId = null) => {
    if (!partner || !month) return 0;
    return payments
      .filter(p => 
        p.partner_id === partner.id && 
        p.month === month && 
        p.id !== excludePaymentId &&
        p.status === "Completed" // Only include completed payments
      )
      .reduce((sum, p) => sum + Number(p.paid_amount || p.amount || 0), 0);
  };

  // Modify the useEffect that updates totalPartnerAmount, paidAmount, and balanceAmount
  useEffect(() => {
    if (selectedPartner && paymentForm.month) {
      const total = computePartnerCommissionForMonth(selectedPartner, paymentForm.month, paymentPartnerStudents);
      // Only include completed payments in the paid amount calculation
      const paid = payments
        .filter(p => 
          p.partner_id === selectedPartner.id && 
          p.month === paymentForm.month && 
          p.id !== (isEditingPayment ? editingPayment.id : null) &&
          p.status === "Completed"
        )
        .reduce((sum, p) => sum + Number(p.paid_amount || p.amount || 0), 0);
      
      setTotalPartnerAmount(total);
      setBalanceAmount(Math.max(0, total - paid));
      
      // Only reset paid amount if it's not already set (for new payments)
      if (!isEditingPayment && !paidAmount) {
        setPaidAmount('');
        setPaymentForm(f => ({ ...f, amount: Math.max(0, total - paid) }));
      }
    } else {
      setTotalPartnerAmount(0);
      setBalanceAmount(0);
      setPaidAmount('');
      setPaymentForm(f => ({ ...f, amount: '' }));
    }
  }, [selectedPartner, paymentForm.month, payments, paymentPartnerStudents, isEditingPayment]);

  // Paid Amount change handler
  const handlePaidAmountChange = (e) => {
    const value = e.target.value;
    
    // Validate input is a number and doesn't exceed balance
    if (value === '' || (!isNaN(value) && Number(value) <= balanceAmount)) {
      setPaidAmount(value);
    }
  };

const savePayment = async (e) => {
  e.preventDefault();

  // Client-side validation before submitting
  const errors = {};

  if (!paymentForm.transactionId || paymentForm.transactionId.trim() === '') {
    errors.transactionId = 'Transaction ID is required';
  }

  if (!paymentForm.accountName || paymentForm.accountName.trim() === '') {
    errors.accountName = 'Account Name is required';
  }

  if (!paymentForm.month || paymentForm.month.trim() === '') {
    errors.month = 'Please select a month';
  }

  // If status is not Failed, require a paid amount and validate range
  if (paymentForm.status !== 'Failed') {
    const paidVal = paidAmount !== '' ? Number(paidAmount) : NaN;
    if (isNaN(paidVal)) {
      errors.paidAmount = 'Paid amount is required';
    } else if (paidVal < 0) {
      errors.paidAmount = 'Paid amount cannot be negative';
    } else if (typeof balanceAmount === 'number' && paidVal > (balanceAmount + 0.0001)) {
      errors.paidAmount = `Paid amount cannot exceed balance (₹${balanceAmount})`;
    }
  }

  // If there are validation errors, show them and abort
  if (Object.keys(errors).length > 0) {
    setPaymentFormErrors(errors);

    // Map transactionId error to existing transactionIdError state for consistent display
    if (errors.transactionId) {
      setTransactionIdError(errors.transactionId);
    }

    return;
  }

  // Transaction ID duplicate check
  if (checkTransactionIdDuplicate(paymentForm.transactionId, isEditingPayment ? editingPayment.id : null)) {
    setTransactionIdError('Transaction ID already exists');
    return;
  } else {
    setTransactionIdError('');
  }

  setPaymentLoading(true);

  try {
    const token = getAuthToken();
    const url = isEditingPayment 
      ? `${BASE_URL}/api/partners/payments/${editingPayment.id}`
      : `${BASE_URL}/api/partners/payments`;

    const method = isEditingPayment ? 'PUT' : 'POST';

    // Calculate the total commission for this partner/month
    const totalCommission = computePartnerCommissionForMonth(selectedPartner, paymentForm.month, paymentPartnerStudents);
    
    // Calculate the total paid amount for this partner/month (only completed payments)
    const totalPaid = payments
      .filter(p => 
        p.partner_id === selectedPartner.id && 
        p.month === paymentForm.month && 
        p.id !== (isEditingPayment ? editingPayment.id : null) &&
        p.status === "Completed"
      )
      .reduce((sum, p) => sum + Number(p.paid_amount || p.amount || 0), 0);
    
    // For failed payments, paid amount should be 0
    let paidAmt = 0;
    if (paymentForm.status !== 'Failed') {
      paidAmt = paidAmount !== '' ? Number(paidAmount) : 0;
    }
    
    // Calculate the new balance
    const newBalance = Math.max(0, totalCommission - totalPaid - paidAmt);

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        transactionId: paymentForm.transactionId,
        accountName: paymentForm.accountName,
        month: paymentForm.month,
        method: paymentForm.method,
        // Save paidAmount as paid_amount, amount as balance
        amount: newBalance,
        paidAmount: paidAmt,
        status: paymentForm.status,
        date: paymentForm.date,
        partnerId: paymentForm.partnerId,
        partnerEmail: paymentForm.partnerEmail,
        partnerReferralId: paymentForm.partnerReferralId
      })
    });

    const data = await response.json();

    if (data.success) {
      if (isEditingPayment) {
        setPayments(payments.map(p => 
          p.id === editingPayment.id ? { 
            ...p, 
            transaction_id: paymentForm.transactionId,
            account_name: paymentForm.accountName,
            month: paymentForm.month,
            method: paymentForm.method,
            amount: newBalance,
            paid_amount: paidAmt,
            status: paymentForm.status,
            date: paymentForm.date,
            partner_id: paymentForm.partnerId,
            partner_email: paymentForm.partnerEmail,
            partner_referral_id: paymentForm.partnerReferralId
          } : p
        ));
      } else {
        setPayments([{
          id: data.paymentId,
          transaction_id: paymentForm.transactionId,
          account_name: paymentForm.accountName,
          month: paymentForm.month,
          method: paymentForm.method,
          amount: newBalance,
          paid_amount: paidAmt,
          status: paymentForm.status,
          date: paymentForm.date,
          partner_id: paymentForm.partnerId,
          partner_email: paymentForm.partnerEmail,
          partner_referral_id: paymentForm.partnerReferralId,
          partner_name: selectedPartner ? selectedPartner.name : '',
          created_at: new Date().toISOString()
        }, ...payments]);
      }
      
      setShowPaymentModal(false);
      resetPaymentForm();
    } else {
      setError(data.message || `Failed to ${isEditingPayment ? 'update' : 'add'} payment`);
    }
  } catch (err) {
    setError(`An error occurred while ${isEditingPayment ? 'updating' : 'adding'} payment`);
  } finally {
    setPaymentLoading(false);
  }
};

  // College selection handlers
  const handleCollegeCheckboxChange = (collegeId) => {
    const isSelected = selectedColleges.includes(collegeId);
    
    if (isSelected) {
      // Remove college from selection
      setSelectedColleges(prev => prev.filter(id => id !== collegeId));
      // Remove ranges for this college
      setCollegeRanges(prevRanges => {
        const newRanges = { ...prevRanges };
        delete newRanges[collegeId];
        return newRanges;
      });
    } else {
      // Add college to selection
      setSelectedColleges(prev => [...prev, collegeId]);
      // Initialize ranges for this college
      setCollegeRanges(prevRanges => ({
        ...prevRanges,
        [collegeId]: [{ range: '', commission: '' }]
      }));
    }
  };

  const handleCollegeRangeChange = (collegeId, index, field, value) => {
    setCollegeRanges(prev => {
      const newRanges = { ...prev };
      if (!newRanges[collegeId]) {
        newRanges[collegeId] = [{ range: '', commission: '' }];
      }
      
      newRanges[collegeId][index] = {
        ...newRanges[collegeId][index],
        [field]: value
      };
      
      return newRanges;
    });
  };

  const addCollegeRange = (collegeId) => {
    setCollegeRanges(prev => {
      const newRanges = { ...prev };
      if (!newRanges[collegeId]) {
        newRanges[collegeId] = [];
      }
      
      newRanges[collegeId] = [
        ...newRanges[collegeId],
        { range: '', commission: '' }
      ];
      
      return newRanges;
    });
  };

  const removeCollegeRange = (collegeId, index) => {
    setCollegeRanges(prev => {
      const newRanges = { ...prev };
      if (newRanges[collegeId] && newRanges[collegeId].length > 1) {
        newRanges[collegeId] = newRanges[collegeId].filter((_, i) => i !== index);
      }
      return newRanges;
    });
  };

  const removeCollege = (collegeId) => {
    setSelectedColleges(prev => prev.filter(id => id !== collegeId));
    setCollegeRanges(prev => {
      const newRanges = { ...prev };
      delete newRanges[collegeId];
      return newRanges;
    });
  };

  // Function to get status badge color
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Active':
        return <Badge bg="success">Active</Badge>;
      case 'Hold':
        return <Badge bg="warning">Hold</Badge>;
      case 'Blocked':
        return <Badge bg="danger">Blocked</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };

  // Function to compute partner dashboard metrics
  const computePartnerMetrics = () => {
    const now = new Date();
    const monthDates = [];
    let curYear = now.getFullYear();
    let curMonth = now.getMonth();
    curMonth -= 11;
    if (curMonth < 0) {
      curYear -= 1;
      curMonth += 12;
    }
    for (let i = 0; i < 12; i++) {
      const monthStart = new Date(curYear, curMonth, 1);
      const monthEnd = new Date(curYear, curMonth + 1, 0);
      const label = new Intl.DateTimeFormat(undefined, { month: 'short' }).format(monthStart);
      monthDates.push({ start: monthStart, end: monthEnd, label });
      curMonth++;
      if (curMonth > 11) {
        curMonth = 0;
        curYear++;
      }
    }
    const months = monthDates.map(m => m.label);

    const studentData = partnerStudents
      .map(s => ({
        date: new Date(s.date_joined),
        amount: Number(s.amount) || 0,
        partnerAmount: Number(s.partnerAmount) || 0
      }))
      .filter(s => !isNaN(s.date.getTime()));
    studentData.sort((a, b) => a.date - b.date);

    const usersTrend = [];
    const revenuePerMonth = [];
    const commissionPerMonth = [];
    let idx = 0;
    let initialCum = 0;

    while (idx < studentData.length && studentData[idx].date < monthDates[0].start) {
      initialCum++;
      idx++;
    }

    let monthCum = initialCum;
    for (let m of monthDates) {
      let monthRev = 0;
      let monthComm = 0;
      while (idx < studentData.length && studentData[idx].date <= m.end) {
        if (studentData[idx].date >= m.start) {
          monthRev += studentData[idx].amount;
          monthComm += studentData[idx].partnerAmount;
        }
        monthCum++;
        idx++;
      }
      usersTrend.push(monthCum);
      revenuePerMonth.push(monthRev);
      commissionPerMonth.push(monthComm);
    }

    // Helper: get month number from month name (1-based)
    const getMonthNumber = (monthName) => {
      const months = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
      ];
      let idx = months.findIndex(
        (m) =>
          m.toLowerCase().startsWith(monthName.toLowerCase().slice(0, 3))
      );
      return idx + 1;
    };

    // For each month, calculate paid and balance amounts
    const paidPerMonth = [];
    const balancePerMonth = [];
    const totalCommissionPerMonth = [];

    for (let i = 0; i < 12; i++) {
      const m = monthDates[i];
      // Total commission for this month (from students)
      let monthCommission = 0;
      partnerStudents.forEach(s => {
        const d = new Date(s.date_joined);
        if (d >= m.start && d <= m.end) {
          monthCommission += (Number(s.amount) || 0) * (partnerDashboardData.commission / 100);
        }
      });
      monthCommission = Number(monthCommission.toFixed(2));
      totalCommissionPerMonth.push(monthCommission);

      // Paid amount for this month (from payments)
      let paid = 0;
      partnerPayments.forEach(p => {
        if (
          p.month &&
          p.status === "Completed" &&
          (
            getMonthNumber(p.month) === (m.start.getMonth() + 1) ||
            p.month.toLowerCase().startsWith(m.label.toLowerCase())
          )
        ) {
          paid += Number(p.paid_amount) || 0;
        }
      });
      paid = Number(paid.toFixed(2));
      paidPerMonth.push(paid);

      // Balance = total commission - paid
      balancePerMonth.push(Number((monthCommission - paid).toFixed(2)));
    }

    return {
      months,
      usersTrend,
      revenuePerMonth,
      commissionPerMonth,
      paidPerMonth,
      balancePerMonth,
      totalCommissionPerMonth,
      totalStudents: partnerStudents.length
    };
  };

  // Chart components
  const PartnerLineChart = ({ labels, data }) => {
    const width = 600;
    const height = 200;
    const m = { top: 20, right: 20, bottom: 30, left: 40 };
    const w = width - m.left - m.right;
    const h = height - m.top - m.bottom;
    const maxY = Math.max(1, Math.max(...data.map(v => Number(v) || 0)));
    const x = (i) => (i / (labels.length - 1)) * w;
    const y = (v) => h - (v / maxY) * h;
    const yTicks = 4;

    return (
      <div className="chart-content">
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="svg">
          <g transform={`translate(${m.left},${m.top})`}>
            {[...Array(yTicks + 1)].map((_, i) => {
              const yy = (i / yTicks) * h;
              const val = Math.round(maxY - (i / yTicks) * maxY);
              return (
                <g key={i}>
                  <line x1={0} y1={yy} x2={w} y2={yy} stroke="#e5e7eb" strokeDasharray="4 4" />
                  <text x={-8} y={yy + 4} textAnchor="end" fontSize={10} fill="#6b7280">{val}</text>
                </g>
              );
            })}

            <polyline 
              fill="none" 
              stroke="#6366f1" 
              strokeWidth={2} 
              points={data.map((v, i) => `${x(i)},${y(v)}`).join(" ")} 
            />
            
            {data.map((v, i) => (
              <g key={i} transform={`translate(${x(i)},${y(v)})`}>
                <circle r={3.5} fill="#6366f1" />
              </g>
            ))}

            {labels.map((l, i) => (
              <text key={l} x={x(i)} y={h + 18} textAnchor="middle" fontSize={11} fill="#6b7280">{l}</text>
            ))}
          </g>
        </svg>
      </div>
    );
  };

  const PartnerBarChart = ({ labels, series }) => {
    const width = 600;
    const height = 220;
    const marg = { top: 10, right: 20, bottom: 30, left: 40 };
    const w = width - marg.left - marg.right;
    const h = height - marg.top - marg.bottom;
    const maxY = Math.max(1, Math.max(...series.flatMap(s => s.values.map(v => Number(v) || 0))));
    const groupWidth = w / labels.length;
    const barWidth = (groupWidth / series.length) * 0.8;
    const xGroup = (i) => i * groupWidth;
    const xBar = (j) => (groupWidth / series.length) * j + (groupWidth / series.length - barWidth) / 2;
    const y = (v) => h - (v / maxY) * h;
    const yTicks = 4;

    return (
      <div className="chart-content">
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="svg">
          <g transform={`translate(${marg.left},${marg.top})`}>
            {[...Array(yTicks + 1)].map((_, i) => {
              const yy = (i / yTicks) * h;
              const val = Math.round(maxY - (i / yTicks) * maxY);
              return (
                <g key={i}>
                  <line x1={0} y1={yy} x2={w} y2={yy} stroke="#e5e7eb" strokeDasharray="4 4" />
                  <text x={-8} y={yy + 4} textAnchor="end" fontSize={10} fill="#6b7280">{val}</text>
                </g>
              );
            })}

            {labels.map((l, i) => (
              <g key={i} transform={`translate(${xGroup(i)},0)`}>
                {series.map((s, j) => {
                  const v = Number(s.values[i]) || 0;
                  return (
                    <g key={j}>
                      <rect
                        x={xBar(j)}
                        y={y(v)}
                        width={barWidth}
                        height={h - y(v)}
                        fill={s.color}
                        opacity={0.8}
                      />
                      <title>{`${s.label} - ${l}\n$${v.toLocaleString()}`}</title>
                    </g>
                  );
                })}
              </g>
            ))}

            {labels.map((l, i) => (
              <text key={l} x={xGroup(i) + groupWidth / 2} y={h + 18} textAnchor="middle" fontSize={11} fill="#6b7280">{l}</text>
            ))}
          </g>
        </svg>
        
        <div className="legend">
          {series.map((s) => {
            const vals = s.values.map(v => Number(v) || 0);
            const maxVal = vals.length ? Math.max(...vals) : 0;
            const maxIdx = vals.length ? vals.indexOf(maxVal) : -1;
            const maxMonth = maxIdx >= 0 ? labels[maxIdx] : "-";
            return (
              <div key={s.label} className="legend-item">
                <span className="color-dot" style={{ background: s.color }} />
                <span className="legend-label">{s.label}</span>
                <span className="legend-value">${maxVal.toLocaleString()}</span>
                <span className="legend-count">({maxMonth})</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <Container fluid className="p-3 p-md-4">
      <Row className="mb-4">
        <Col>
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
            <h3 className="mb-3 mb-md-0">Partners Management</h3>
            <div className="d-flex gap-2">
              {activeTab === 'partners' && (
                <Button variant="primary" onClick={() => setShowEmailModal(true)}>
                  <FaEnvelope className="me-2" /> Add Partner
                </Button>
              )}
              {activeTab === 'payments' && (
                <Button variant="primary" onClick={handleAddPayment}>
                  <FaPlus className="me-2" /> Add Payment
                </Button>
              )}
            </div>
          </div>

          {error && <Alert variant="danger">{error}</Alert>}

          <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-4">
            <Tab eventKey="partners" title="Partners">
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" />
                </div>
              ) : (
                <Card>
                  <Card.Body className="p-0">
                    <div className="table-responsive">
                      <Table striped bordered hover className="mb-0">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Referral ID</th>
                            <th>Status</th>
                            <th>Registered At</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {partners.map((partner) => (
                            <tr key={partner.id}>
                              <td>{partner.id}</td>
                              <td>{partner.name}</td>
                              <td>{partner.email}</td>
                              <td>{partner.phone}</td>
                              <td>{partner.referral_id}</td>
                              <td>
                                {updatingStatus[partner.id] ? (
                                  <Spinner animation="border" size="sm" />
                                ) : (
                                  <Form.Select
                                    size="sm"
                                    value={partner.status || 'Active'}
                                    onChange={(e) => handleStatusChange(partner.id, e.target.value)}
                                    style={{ width: '100px' }}
                                  >
                                    <option value="Active">Active</option>
                                    <option value="Hold">Hold</option>
                                    <option value="Blocked">Blocked</option>
                                  </Form.Select>
                                )}
                              </td>
                              <td>{new Date(partner.created_at).toLocaleDateString()}</td>
                              <td>
                                <div className="d-flex gap-1 flex-wrap">
                                  <Button 
                                    variant="outline-info" 
                                    size="sm"
                                    onClick={() => handleViewClick(partner)}
                                  >
                                    <FaEye /> View
                                  </Button>
                                  <Button 
                                    variant="outline-primary" 
                                    size="sm"
                                    onClick={() => handleEditClick(partner)}
                                  >
                                    <FaEdit /> Edit
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                    {partners.length === 0 && (
                      <div className="p-4 text-center text-muted">
                        No partners found.
                      </div>
                    )}
                  </Card.Body>
                </Card>
              )}
            </Tab>
            
            <Tab eventKey="payments" title="Payments">
              <Card className="shadow-sm">
                <Card.Body className="p-0">
                  <div className="table-responsive">
                    <Table striped bordered hover className="payment-table mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Transaction ID</th>
                          <th>Partner</th>

                          <th>Month</th>
                          <th>Method</th>
                          {/* <th className="text-end">Total Amount</th> */}
                          <th className="text-end">Paid Amount</th>
                          <th>Status</th>
                          <th>Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {payments.map((payment) => (
                          <tr key={payment.id}>
                            <td className="text-truncate" style={{ maxWidth: '100px' }}>{payment.transaction_id}</td>
                            <td>{payment.partner_name || 'N/A'}</td>

                            <td>{payment.month}</td>
                            <td>{payment.method}</td>
                            {/* <td className="text-end">₹{payment.amount}</td> */}
                            <td className="text-end">₹{payment.paid_amount}</td>
                            <td>
                              <span className={`badge ${payment.status === 'Completed' ? 'bg-success' : payment.status === 'Pending' ? 'bg-warning' : 'bg-danger'}`}>
                                {payment.status}
                              </span>
                            </td>
                            <td>{new Date(payment.date).toLocaleDateString()}</td>
                            <td>
                              <div className="d-flex gap-1">
                                <Button 
                                  variant="outline-primary" 
                                  size="sm"
                                  onClick={() => handleEditPayment(payment)}
                                  title="Edit Payment"
                                >
                                  <FaEdit />
                                </Button>
                                <Button 
                                  variant="outline-danger" 
                                  size="sm"
                                  onClick={() => handleDeletePayment(payment.id)}
                                  title="Delete Payment"
                                >
                                  <FaTrash />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                  {payments.length === 0 && (
                    <div className="p-4 text-center text-muted">
                      No payments found.
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Tab>
          </Tabs>
        </Col>
      </Row>

      {/* Email Modal */}
      <Modal show={showEmailModal} onHide={() => setShowEmailModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Send Referral Email</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={sendReferralEmail}>
            <Form.Group className="mb-3">
              <Form.Label>Partner Email</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter partner's email address"
                required
                disabled={checkingPartnerEmail}
              />
              {checkingPartnerEmail && (
                <Form.Text className="text-info ms-2">Checking email...</Form.Text>
              )}
              {error === 'Email already exists in the system' && (
                <Form.Text className="text-danger ms-2">{error}</Form.Text>
              )}
            </Form.Group>
            <div className="d-flex justify-content-end">
              <Button variant="secondary" className="me-2" onClick={() => setShowEmailModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={emailLoading || checkingPartnerEmail}>
                {emailLoading ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" className="me-2" />
                    Sending...
                  </>
                ) : (
                  'Generate & Send'
                )}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Referral Link Modal */}
      <Modal show={showLinkModal} onHide={() => setShowLinkModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Referral Link Sent</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>The referral link has been sent to the partner's email. You can also copy it here:</p>
          <div className="d-flex align-items-center">
            <Form.Control
              type="text"
              value={referralLink}
              readOnly
              className="me-2"
            />
            <Button variant="outline-secondary" onClick={copyToClipboard}>
              {copied ? 'Copied!' : <FaCopy />}
            </Button>
            <Button
              variant="outline-primary"
              href={referralLink}
              target="_blank"
              className="ms-2"
            >
              <FaExternalLinkAlt />
            </Button>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowLinkModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Partner Modal */}
      <Modal 
        show={showEditModal} 
        onHide={() => setShowEditModal(false)} 
        size="xl" 
        className="partner-edit-modal"
        dialogClassName="modal-dialog-scrollable"
      >
        <Modal.Header closeButton className="sticky-header">
          <Modal.Title>Edit Partner</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-scrollable">
          <Form onSubmit={updatePartner}>
            <Tabs defaultActiveKey="basic" id="partner-edit-tabs">
              {/* Basic Information Tab */}
              <Tab eventKey="basic" title="Basic Information">
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        value={editingPartner.name || ''}
                        onChange={handleInputChange}
                        required
                        isInvalid={!!formErrors.name}
                        readOnly
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.name}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Email</Form.Label>
                      <Form.Control
                        type="email"
                        name="email"
                        value={editingPartner.email || ''}
                        onChange={handleInputChange}
                        required
                        isInvalid={!!formErrors.email || !!duplicateErrors.email}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.email || duplicateErrors.email}
                      </Form.Control.Feedback>
                      {checkingDuplicates.email && (
                        <Form.Text className="text-info ms-2">Checking...</Form.Text>
                      )}
                    </Form.Group>
                  </Col>
                </Row>
                
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Phone</Form.Label>
                      <Form.Control
                        type="text"
                        name="phone"
                        value={editingPartner.phone || ''}
                        onChange={handleInputChange}
                        required
                        isInvalid={!!formErrors.phone || !!duplicateErrors.phone}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.phone || duplicateErrors.phone}
                      </Form.Control.Feedback>
                      {checkingDuplicates.phone && (
                        <Form.Text className="text-info ms-2">Checking...</Form.Text>
                      )}
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Referral ID</Form.Label>
                      <Form.Control
                        type="text"
                        name="referral_id"
                        value={editingPartner.referral_id || ''}
                        onChange={handleInputChange}
                        required
                        isInvalid={!!formErrors.referral_id || !!duplicateErrors.referralId || !!referralIdError}
                        // Remove the readonly attribute to allow editing
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.referral_id || duplicateErrors.referralId || referralIdError}
                      </Form.Control.Feedback>
                      {(checkingDuplicates.referralId || referralIdValidating) && (
                        <Form.Text className="text-info ms-2">Checking...</Form.Text>
                      )}
                    </Form.Group>
                  </Col>
                </Row>
                
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Address</Form.Label>
                      <Form.Control
                        type="text"
                        name="address"
                        value={editingPartner.address || ''}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Status</Form.Label>
                      <Form.Select
                        name="status"
                        value={editingPartner.status || 'Active'}
                        onChange={handleInputChange}
                      >
                        <option value="Active">Active</option>
                        <option value="Hold">Hold</option>
                        <option value="Blocked">Blocked</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>
                
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>New Password</Form.Label>
                      <Form.Control
                        type="password"
                        name="newPassword"
                        value={editingPartner.newPassword || ''}
                        onChange={handleInputChange}
                        isInvalid={!!formErrors.newPassword}
                        placeholder="Leave blank to keep current password"
                      />
                      <Form.Text className="text-muted">
                        Must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.
                      </Form.Text>
                      <Form.Control.Feedback type="invalid">
                        {formErrors.newPassword}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Confirm Password</Form.Label>
                      <Form.Control
                        type="password"
                        name="confirmPassword"
                        value={editingPartner.confirmPassword || ''}
                        onChange={handleInputChange}
                        isInvalid={!!formErrors.confirmPassword}
                        placeholder="Confirm new password"
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.confirmPassword}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>
              </Tab>
              
              {/* Company Details Tab */}
              <Tab eventKey="company" title="Company Details">
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Company Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="company_name"
                        value={editingPartner.company_name || ''}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Company Type</Form.Label>
                      <Form.Control
                        type="text"
                        name="company_type"
                        value={editingPartner.company_type || ''}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>GST</Form.Label>
                      <Form.Control
                        type="text"
                        name="gst"
                        value={editingPartner.gst || ''}
                        onChange={handleInputChange}
                        isInvalid={!!formErrors.gst || !!duplicateErrors.gst}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.gst || duplicateErrors.gst}
                      </Form.Control.Feedback>
                      {checkingDuplicates.gst && (
                        <Form.Text className="text-info ms-2">Checking...</Form.Text>
                      )}
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Aadhaar</Form.Label>
                      <Form.Control
                        type="text"
                        name="aadhaar"
                        value={editingPartner.aadhaar || ''}
                        onChange={handleInputChange}
                        isInvalid={!!formErrors.aadhaar || !!duplicateErrors.aadhaar}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.aadhaar || duplicateErrors.aadhaar}
                      </Form.Control.Feedback>
                      {checkingDuplicates.aadhaar && (
                        <Form.Text className="text-info ms-2">Checking...</Form.Text>
                      )}
                    </Form.Group>
                  </Col>
                </Row>
                
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>PAN</Form.Label>
                      <Form.Control
                        type="text"
                        name="pan"
                        value={editingPartner.pan || ''}
                        onChange={handleInputChange}
                        isInvalid={!!formErrors.pan || !!duplicateErrors.pan}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.pan || duplicateErrors.pan}
                      </Form.Control.Feedback>
                      {checkingDuplicates.pan && (
                        <Form.Text className="text-info ms-2">Checking...</Form.Text>
                      )}
                    </Form.Group>
                  </Col>
                </Row>
              </Tab>
              
              {/* Contact Details Tab - Removed Contact Person and Contact Mobile */}
              <Tab eventKey="contact" title="Office Details">
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Registered Office</Form.Label>
                      <Form.Control
                        type="text"
                        name="registered_office"
                        value={editingPartner.registered_office || ''}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Branch Office</Form.Label>
                      <Form.Control
                        type="text"
                        name="branch_office"
                        value={editingPartner.branch_office || ''}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Tab>
              
              {/* Bank Details Tab */}
              <Tab eventKey="bank" title="Bank Details">
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Bank Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="bank_name"
                        value={editingPartner.bank_name || ''}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Account Number</Form.Label>
                      <Form.Control
                        type="text"
                        name="account_number"
                        value={editingPartner.account_number || ''}
                        onChange={handleInputChange}
                        isInvalid={!!formErrors.account_number || !!duplicateErrors.account_number}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.account_number || duplicateErrors.account_number}
                      </Form.Control.Feedback>
                      {checkingDuplicates.account_number && (
                        <Form.Text className="text-info ms-2">Checking...</Form.Text>
                      )}
                    </Form.Group>
                  </Col>
                </Row>
                
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>IFSC</Form.Label>
                      <Form.Control
                        type="text"
                        name="ifsc"
                        value={editingPartner.ifsc || ''}
                        onChange={handleInputChange}
                        isInvalid={!!formErrors.ifsc}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.ifsc}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Branch</Form.Label>
                      <Form.Control
                        type="text"
                        name="branch"
                        value={editingPartner.branch || ''}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Tab>
              
              {/* College Assignments Tab */}
              <Tab eventKey="colleges" title="College Assignments">
                <Form.Group className="mb-3">
                  <Form.Label>Select Colleges</Form.Label>
                  <Dropdown show={showCollegeDropdown} onToggle={setShowCollegeDropdown}>
                    <Dropdown.Toggle variant="outline-secondary" className="w-100 text-start">
                      {selectedColleges.length > 0 
                        ? `${selectedColleges.length} college${selectedColleges.length > 1 ? 'es' : ''} selected` 
                        : 'Select colleges'}
                    </Dropdown.Toggle>
                    <Dropdown.Menu className="w-100 p-0" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                      <div className="p-2 border-bottom">
                        <FormControl
                          placeholder="Search colleges..."
                          value={collegeSearch}
                          onChange={(e) => setCollegeSearch(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                      {filteredColleges.length > 0 ? (
                        filteredColleges.map(college => (
                          <div key={college.id} className="px-3 py-2">
                            <Form.Check 
                              type="checkbox"
                              id={`college-${college.id}`}
                              label={college.name}
                              checked={selectedColleges.includes(college.id)}
                              onChange={() => handleCollegeCheckboxChange(college.id)}
                            />
                          </div>
                        ))
                      ) : (
                        <div className="px-3 py-2 text-muted">No colleges found</div>
                      )}
                    </Dropdown.Menu>
                  </Dropdown>
                </Form.Group>
                
                {selectedColleges.length > 0 && (
                  <div>
                    <h6>College Assignment</h6>
                    <div className="college-assignment-table" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                      <Table striped bordered hover size="sm">
                        <thead>
                          <tr>
                            <th>College Name</th>
                            <th>Range</th>
                            <th>Commission (%)</th>
                            <th style={{ width: '80px' }}>Action</th>
                            <th style={{ width: '80px' }}>Remove</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedColleges.map(collegeId => {
                            const college = colleges.find(c => c.id === collegeId);
                            const ranges = collegeRanges[collegeId] || [{ range: '', commission: '' }];
                            
                            return ranges.map((range, index) => (
                              <tr key={`${collegeId}-${index}`}>
                                {index === 0 && (
                                  <td rowSpan={ranges.length}>
                                    {college?.name}
                                  </td>
                                )}
                                <td>
                                  <Form.Control
                                    type="text"
                                    placeholder="Range (e.g., 1:10)"
                                    value={range.range}
                                    onChange={(e) => handleCollegeRangeChange(
                                      collegeId, index, 'range', e.target.value
                                    )}
                                  />
                                </td>
                                <td>
                                  <Form.Control
                                    type="number"
                                    placeholder="Commission %"
                                    value={range.commission}
                                    onChange={(e) => handleCollegeRangeChange(
                                      collegeId, index, 'commission', e.target.value
                                    )}
                                    min="0"
                                    max="100"
                                    step="0.1"
                                  />
                                </td>
                                <td>
                                  {index === ranges.length - 1 ? (
                                    <Button 
                                      variant="outline-primary" 
                                      size="sm"
                                      onClick={() => addCollegeRange(collegeId)}
                                      title="Add Range"
                                    >
                                      <FaPlus />
                                    </Button>
                                  ) : (
                                    <Button 
                                      variant="outline-danger" 
                                      size="sm"
                                      onClick={() => removeCollegeRange(collegeId, index)}
                                      title="Remove Range"
                                      disabled={ranges.length <= 1}
                                    >
                                      <FaTrash />
                                    </Button>
                                  )}
                                </td>
                                {index === 0 && (
                                  <td rowSpan={ranges.length}>
                                    <Button 
                                      variant="outline-danger" 
                                      size="sm"
                                      onClick={() => removeCollege(collegeId)}
                                      title="Remove College"
                                    >
                                      <FaTrash />
                                    </Button>
                                  </td>
                                )}
                              </tr>
                            ));
                          })}
                        </tbody>
                      </Table>
                    </div>
                  </div>
                )}
              </Tab>
            </Tabs>
          </Form>
        </Modal.Body>
        <Modal.Footer className="sticky-footer">
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={updatePartner} disabled={editLoading}>
            {editLoading ? (
              <>
                <Spinner as="span" animation="border" size="sm" className="me-2" />
                Updating...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Payment Modal */}
      <Modal 
        show={showPaymentModal} 
        onHide={() => setShowPaymentModal(false)} 
        size="lg" 
        className="payment-modal"
        dialogClassName="modal-dialog-scrollable"
      >
        <Modal.Header closeButton className="sticky-header">
          <Modal.Title>{isEditingPayment ? 'Edit Payment' : 'Add Payment'}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-scrollable">
          <Form onSubmit={savePayment}>
            <Row className="mb-4">
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Select Partner</Form.Label>
                  <Dropdown show={showPartnerDropdown} onToggle={(isOpen) => setShowPartnerDropdown(isOpen)}>
                    <Dropdown.Toggle variant="outline-secondary" className="w-100 text-start">
                      {selectedPartner ? selectedPartner.name : 'Select a partner'}
                    </Dropdown.Toggle>
                    <Dropdown.Menu className="w-100 p-0" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                      <div className="p-2 border-bottom">
                        <FormControl
                          placeholder="Search partner by name, email, or referral ID"
                          value={partnerSearch}
                          onChange={(e) => setPartnerSearch(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                      {filteredPartners.length > 0 ? (
                        filteredPartners.map(partner => (
                          <Dropdown.Item 
                            key={partner.id} 
                            onClick={() => handlePartnerSelect(partner)}
                            active={selectedPartner && selectedPartner.id === partner.id}
                          >
                            <div className="d-flex justify-content-between">
                              <div>
                                <strong>{partner.name}</strong>
                                <div className="text-muted small">{partner.email}</div>
                              </div>
                              <div className="text-muted small">{partner.referral_id}</div>
                            </div>
                          </Dropdown.Item>
                        ))
                      ) : (
                        <Dropdown.Item disabled>No partners found</Dropdown.Item>
                      )}
                    </Dropdown.Menu>
                  </Dropdown>
                  
                  {selectedPartner && (
                    <div className="selected-partner mt-2 p-2 bg-light rounded">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <strong>{selectedPartner.name}</strong>
                          <div className="text-muted small">{selectedPartner.email}</div>
                        </div>
                        <Button 
                          variant="outline-secondary" 
                          size="sm"
                          onClick={() => {
                            setSelectedPartner(null);
                            setPaymentForm({
                              ...paymentForm,
                              partnerId: '',
                              partnerEmail: '',
                              partnerReferralId: ''
                            });
                            setTotalPartnerAmount(0);
                            setPaidAmount('');
                            setBalanceAmount(0);
                            setPaymentPartnerStudents([]);
                          }}
                        >
                          Clear
                        </Button>
                      </div>
                    </div>
                  )}
                </Form.Group>
              </Col>
            </Row>
            
            <Row className="mb-4">
              <Col md={6}>
                <h6 className="fw-bold mb-3">Payment Details</h6>
                <Form.Group className="mb-3">
                  <Form.Label>Transaction ID *</Form.Label>
                  <Form.Control
                    type="text"
                    name="transactionId"
                    value={paymentForm.transactionId}
                    onChange={handlePaymentInputChange}
                    required
                    isInvalid={!!transactionIdError || !!paymentFormErrors.transactionId}
                  />
                  <Form.Control.Feedback type="invalid">
                    {transactionIdError || paymentFormErrors.transactionId}
                  </Form.Control.Feedback>
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Account Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="accountName"
                    value={paymentForm.accountName}
                    onChange={handlePaymentInputChange}
                    required
                    isInvalid={!!paymentFormErrors.accountName}
                  />
                  <Form.Control.Feedback type="invalid">
                    {paymentFormErrors.accountName}
                  </Form.Control.Feedback>
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="date"
                    value={paymentForm.date}
                    onChange={handlePaymentInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <h6 className="fw-bold mb-3">Payment Information</h6>
                <Form.Group className="mb-3">
                  <Form.Label>Month *</Form.Label>
                  <Form.Select
                    name="month"
                    value={paymentForm.month}
                    onChange={handlePaymentInputChange}
                    required
                    isInvalid={!!paymentFormErrors.month}
                  >
                    <option value="">Select Month</option>
                    {getMonthOptions()}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {paymentFormErrors.month}
                  </Form.Control.Feedback>
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Payment Method</Form.Label>
                  <Form.Select
                    name="method"
                    value={paymentForm.method}
                    onChange={handlePaymentInputChange}
                    required
                  >
                    <option value="UPI">UPI</option>
                    <option value="NEFT">NEFT</option>
                    <option value="IMPS">IMPS</option>
                    <option value="Card">Card</option>
                  </Form.Select>
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    name="status"
                    value={paymentForm.status}
                    onChange={handlePaymentInputChange}
                    required
                  >
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                    <option value="Failed">Failed</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            {selectedPartner && paymentForm.month && (
              <Row className="mb-4">
                <Col md={12}>
                  <h6 className="fw-bold mb-3">Amount Details</h6>
                  {paymentStudentsLoading ? (
                    <div className="text-center py-3">
                      <Spinner animation="border" size="sm" />
                      <span className="ms-2">Calculating amounts...</span>
                    </div>
                  ) : (
                    <Row>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>Total Partner Amount (₹)</Form.Label>
                          <Form.Control
                            type="number"
                            value={totalPartnerAmount}
                            readOnly
                            disabled
                            className="bg-light"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>Balance Amount (₹)</Form.Label>
                          <Form.Control
                            type="number"
                            value={balanceAmount}
                            readOnly
                            disabled
                            className="bg-light"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>Paid Amount (₹) *</Form.Label>
                          <Form.Control
                            type="number"
                            name="paidAmount"
                            value={paidAmount}
                            onChange={handlePaidAmountChange}
                            min="0"
                            max={balanceAmount}
                            step="0.01"
                            required={paymentForm.status !== 'Failed'}
                            placeholder={paymentForm.status === 'Failed' ? "0 (Failed payment)" : "Enter paid amount"}
                            disabled={paymentForm.status === 'Failed'}
                            isInvalid={!!paymentFormErrors.paidAmount}
                          />
                          <Form.Control.Feedback type="invalid">
                            {paymentFormErrors.paidAmount}
                          </Form.Control.Feedback>
                          {paymentForm.status !== 'Failed' && (
                            <Form.Text className="text-muted">
                              Maximum amount: ₹{balanceAmount}
                            </Form.Text>
                          )}
                        </Form.Group>
                      </Col>
                    </Row>
                  )}
                </Col>
              </Row>
            )} 
          </Form>
        </Modal.Body>
        <Modal.Footer className="sticky-footer">
          <Button variant="secondary" onClick={() => setShowPaymentModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={savePayment} disabled={paymentLoading}>
            {paymentLoading ? (
              <>
                <Spinner as="span" animation="border" size="sm" className="me-2" />
                {isEditingPayment ? 'Updating...' : 'Adding...'}
              </>
            ) : (
              isEditingPayment ? 'Update Payment' : 'Add Payment'
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Partner View Modal */}
      <Modal 
        show={showViewModal} 
        onHide={() => setShowViewModal(false)} 
        size="xl" 
        className="partner-view-modal"
        dialogClassName="modal-dialog-scrollable"
      >
        <Modal.Header closeButton className="sticky-header">
          <Modal.Title>Partner Details: {viewingPartner?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-scrollable">
          {partnerLoading ? (
            <div className="text-center py-4">
              <Spinner animation="border" />
              <p className="mt-2">Loading partner data...</p>
            </div>
          ) : (
            <Tabs defaultActiveKey="dashboard" id="partner-view-tabs">
              <Tab eventKey="dashboard" title="Dashboard">
                <div className="partner-dashboard">
                  <div className="header-row mb-4">
                    <h4 className="title">Dashboard</h4>
                    <div className="partner-badge">
                      <div className="badge-item"><strong>Partner ID:</strong> {partnerDashboardData.partnerId || "N/A"}</div>
                    </div>
                  </div>

                  <div className="cards-row mb-4">
                    <div className="card" style={{ backgroundColor: "#e8f5e9" }}>
                      <div className="card-label">Total Students</div>
                      <div className="card-value">{computePartnerMetrics().totalStudents}</div>
                    </div>
                  </div>

                  <div className="charts-spacing">
                    <div className="chart-panel">
                      <div className="chart-title">Student Growth</div>
                      <PartnerLineChart 
                        labels={computePartnerMetrics().months} 
                        data={computePartnerMetrics().usersTrend} 
                      />
                    </div>
                    <div className="chart-gap" />
                    <div className="chart-panel">
                      <div className="chart-title">Revenue & Commission</div>
                      <PartnerBarChart 
                        labels={computePartnerMetrics().months} 
                        series={[
                          { label: "Revenue", values: computePartnerMetrics().revenuePerMonth, color: "#86efac" },
                          { label: "Total Commission", values: computePartnerMetrics().totalCommissionPerMonth, color: "#6366f1" },
                          { label: "Paid Amount", values: computePartnerMetrics().paidPerMonth, color: "#22c55e" },
                          { label: "Balance Amount", values: computePartnerMetrics().balancePerMonth, color: "#f59e42" }
                        ]} 
                      />
                    </div>
                  </div>
                </div>
              </Tab>
              
              <Tab eventKey="users" title="Users">
                <div className="partner-users">
                  <h4 className="mb-3">Students for {viewingPartner?.name}</h4>
                  <div className="table-responsive">
                    <Table striped bordered hover>
                      <thead>
                        <tr>
                          <th>User ID</th>
                          <th>Name</th>
                          <th>Email</th>
                          <th>University</th>
                          <th>Course Name</th>
                          <th>Amount</th>
                          <th>Commission Rate</th>
                          <th>Partner Amount</th>
                          <th>Date Joined</th>
                        </tr>
                      </thead>
                      <tbody>
                        {partnerStudents.length > 0 ? (
                          partnerStudents.map((student) => (
                            <tr key={student.id}>
                              <td>{student.id}</td>
                              <td>{student.name}</td>
                              <td>{student.email}</td>
                              <td>{student.university}</td>
                              <td>{student.course}</td>
                              <td>${Number(student.amount || 0).toLocaleString()}</td>
                              <td>{student.commissionRate || 0}%</td>
                              <td>${Number(student.partnerAmount || 0).toLocaleString()}</td>
                              <td>{new Date(student.date_joined).toLocaleDateString()}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="8" className="text-center text-muted py-3">
                              No students found for this partner
                            </td>
                          </tr>
                        )}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td colSpan={5}><strong>Total</strong></td>
                          <td>
                            <strong>
                              ${partnerStudents.reduce((sum, student) => sum + Number(student.amount || 0), 0).toLocaleString()}
                            </strong>
                          </td>
                          <td></td>
                          <td>
                            <strong>
                              ${partnerStudents.reduce((sum, student) => sum + Number(student.partnerAmount || 0), 0).toLocaleString()}
                            </strong>
                          </td>
                          <td></td>
                        </tr>
                      </tfoot>
                    </Table>
                  </div>
                </div>
              </Tab>
              
              <Tab eventKey="details" title="Details">
                <div className="partner-details">
                  <h4 className="mb-3">Complete Partner Information</h4>
                  <Row>
                    <Col md={6}>
                      <Table striped bordered hover size="sm">
                        <tbody>
                          <tr>
                            <td><strong>Name</strong></td>
                            <td>{viewingPartner?.name || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td><strong>Email</strong></td>
                            <td>{viewingPartner?.email || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td><strong>Phone</strong></td>
                            <td>{viewingPartner?.phone || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td><strong>Address</strong></td>
                            <td>{viewingPartner?.address || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td><strong>Referral ID</strong></td>
                            <td>{viewingPartner?.referral_id || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td><strong>Company Name</strong></td>
                            <td>{viewingPartner?.company_name || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td><strong>Company Type</strong></td>
                            <td>{viewingPartner?.company_type || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td><strong>GST</strong></td>
                            <td>{viewingPartner?.gst || 'N/A'}</td>
                          </tr>
                        </tbody>
                      </Table>
                    </Col>
                    <Col md={6}>
                      <Table striped bordered hover size="sm">
                        <tbody>
                          <tr>
                            <td><strong>Aadhaar</strong></td>
                            <td>{viewingPartner?.aadhaar || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td><strong>PAN</strong></td>
                            <td>{viewingPartner?.pan || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td><strong>Bank Name</strong></td>
                            <td>{viewingPartner?.bank_name || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td><strong>Account Number</strong></td>
                            <td>{viewingPartner?.account_number || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td><strong>IFSC</strong></td>
                            <td>{viewingPartner?.ifsc || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td><strong>Branch</strong></td>
                            <td>{viewingPartner?.branch || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td><strong>Registered Office</strong></td>
                            <td>{viewingPartner?.registered_office || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td><strong>Branch Office</strong></td>
                            <td>{viewingPartner?.branch_office || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td><strong>Status</strong></td>
                            <td>{getStatusBadge(viewingPartner?.status)}</td>
                          </tr>
                          <tr>
                            <td><strong>Created At</strong></td>
                            <td>{viewingPartner?.created_at ? new Date(viewingPartner.created_at).toLocaleString() : 'N/A'}</td>
                          </tr>
                        </tbody>
                      </Table>
                    </Col>
                  </Row>
                </div>
              </Tab>
            </Tabs>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Partners;